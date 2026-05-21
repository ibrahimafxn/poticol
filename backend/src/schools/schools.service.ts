import {
  Injectable,
  NotFoundException,
  ConflictException,
  BadRequestException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { randomUUID } from 'crypto';
import { hash } from 'bcryptjs';
import { School, SchoolDocument, StatutEcole } from './school.schema';
import { User, UserDocument } from '../auth/user.schema';
import { Role } from '../common/enums/roles.enum';
import { MailService } from '../mail/mail.service';
import { CreateSchoolDto } from './dto/create-school.dto';
import { RegisterSchoolDto } from './dto/register-school.dto';
import { SetupSchoolDto } from './dto/setup-school.dto';
import { UpdateMonEcoleDto } from './dto/update-mon-ecole.dto';
import { ReferentielTerritorialService } from '../referentiel-territorial/referentiel-territorial.service';

const SETUP_TOKEN_TTL_MS = 24 * 60 * 60 * 1000; // 24h
const SALT_ROUNDS = 12;

@Injectable()
export class SchoolsService {
  constructor(
    @InjectModel(School.name) private schoolModel: Model<SchoolDocument>,
    @InjectModel(User.name)   private userModel:   Model<UserDocument>,
    private readonly mailService: MailService,
    private readonly referentiel: ReferentielTerritorialService,
  ) {}

  // ── Admin : création directe ─────────────────────────────────────────────
  /**
   * Crée un établissement. Si `dto.adminPassword` est fourni, crée
   * également le compte de connexion ADMIN rattaché à l'école dans la
   * foulée (email = adminEmail). L'opération est best-effort cohérente :
   * si le compte ne peut être créé, l'école est supprimée pour ne pas
   * laisser d'établissement orphelin.
   */
  async create(dto: CreateSchoolDto): Promise<SchoolDocument> {
    const adminEmail = dto.adminEmail.toLowerCase();

    const exists = await this.schoolModel.findOne({ adminEmail });
    if (exists) throw new ConflictException('Un établissement existe déjà pour cet email admin');

    // Si on doit créer le compte, on refuse d'avancer si l'email est déjà pris.
    if (dto.adminPassword) {
      const userExists = await this.userModel.findOne({ email: adminEmail });
      if (userExists) {
        throw new ConflictException('Un compte utilisateur existe déjà pour cet email.');
      }
    }

    // Champs école uniquement — on retire les champs du compte admin
    // et l'ieppId (qui sert seulement à dériver le rattachement).
    const { adminPassword, adminNom, adminPrenom, ieppId, ...ecoleFields } = dto;

    // Si un IEPP du référentiel est fourni, il fait autorité : codeIepp et
    // regionDrena en sont dérivés de façon cohérente (IEPP ⊂ DRENA).
    if (ieppId) {
      const rattachement = await this.referentiel.resoudreRattachement(ieppId);
      ecoleFields.codeIepp    = rattachement.codeIepp;
      ecoleFields.regionDrena = rattachement.regionDrena;
    }

    const ecole = await this.schoolModel.create({
      ...ecoleFields,
      typeEtablissement: ecoleFields.typeEtablissement ?? 'prescolaire',
      typeGestion:       ecoleFields.typeGestion ?? 'prive_laic',
      adminEmail,
      statut: 'trial',
      adminCompteActif: !!adminPassword,
    });

    if (adminPassword) {
      try {
        const passwordHash = await hash(adminPassword, SALT_ROUNDS);
        await this.userModel.create({
          email:     adminEmail,
          passwordHash,
          roles:     [Role.ADMIN],
          ecoleId:   ecole._id.toString(),
          nom:       adminNom ?? null,
          prenom:    adminPrenom ?? null,
          mfaSecret: null,
        });
      } catch (err) {
        // Rollback : pas d'école orpheline sans compte.
        await this.schoolModel.deleteOne({ _id: ecole._id });
        throw err;
      }
    }

    return ecole;
  }

  // ── Inscription publique ─────────────────────────────────────────────────
  async register(dto: RegisterSchoolDto): Promise<{ message: string }> {
    const email = dto.adminEmail.toLowerCase();

    const exists = await this.schoolModel.findOne({ adminEmail: email });
    if (exists) throw new ConflictException('Un établissement existe déjà pour cet email');

    const setupToken       = randomUUID();
    const setupTokenExpiresAt = new Date(Date.now() + SETUP_TOKEN_TTL_MS);

    await this.schoolModel.create({
      nom:              dto.nom,
      ville:            dto.ville,
      pays:             dto.pays ?? 'CI',
      typeEtablissement: dto.typeEtablissement,
      typeGestion:      dto.typeGestion ?? 'prive_laic',
      adminEmail:       email,
      telephone:        dto.telephone ?? null,
      adresse:          dto.adresse ?? null,
      statut:           'trial',
      setupToken,
      setupTokenExpiresAt,
      adminCompteActif: false,
    });

    await this.mailService.sendSetupInvitation({
      to:               email,
      nomEcole:         dto.nom,
      setupToken,
      typeEtablissement: dto.typeEtablissement,
    });

    return { message: 'Inscription reçue. Vérifiez votre email pour activer votre compte.' };
  }

  // ── Finalisation du compte directeur ────────────────────────────────────
  async setup(token: string, dto: SetupSchoolDto): Promise<{ message: string }> {
    const school = await this.schoolModel.findOne({ setupToken: token });

    if (!school) {
      throw new BadRequestException('Lien d\'activation invalide ou déjà utilisé');
    }
    if (school.setupTokenExpiresAt && school.setupTokenExpiresAt < new Date()) {
      throw new BadRequestException('Lien d\'activation expiré. Contactez le support.');
    }
    if (school.adminCompteActif) {
      throw new BadRequestException('Ce compte a déjà été activé');
    }

    const existingUser = await this.userModel.findOne({ email: school.adminEmail });
    if (existingUser) throw new ConflictException('Un compte existe déjà pour cet email');

    const passwordHash = await hash(dto.password, SALT_ROUNDS);

    await this.userModel.create({
      email:        school.adminEmail,
      passwordHash,
      roles:        [Role.DIRECTEUR],
      ecoleId:      school._id.toString(),
      nom:          dto.nom,
      prenom:       dto.prenom,
      mfaSecret:    null,
    });

    await this.schoolModel.findByIdAndUpdate(school._id, {
      setupToken:       null,
      setupTokenExpiresAt: null,
      adminCompteActif: true,
    });

    await this.mailService.sendWelcome({
      to:       school.adminEmail,
      prenom:   dto.prenom,
      nomEcole: school.nom,
    });

    return { message: 'Compte activé avec succès. Vous pouvez maintenant vous connecter.' };
  }

  // ── Lecture ──────────────────────────────────────────────────────────────
  async findAll(): Promise<SchoolDocument[]> {
    return this.schoolModel.find().sort({ createdAt: -1 }).lean().exec();
  }

  async findById(id: string): Promise<SchoolDocument> {
    const school = await this.schoolModel.findById(id).lean().exec();
    if (!school) throw new NotFoundException('Établissement introuvable');
    return school;
  }

  async findByEcoleId(ecoleId: string): Promise<SchoolDocument> {
    return this.findById(ecoleId);
  }

  /**
   * Met à jour les informations descriptives de l'école par son directeur.
   * Les champs sensibles (adminEmail, statut, tokens) ne sont pas exposés
   * via le DTO et sont donc protégés naturellement.
   */
  async updateMonEcole(ecoleId: string, dto: UpdateMonEcoleDto): Promise<SchoolDocument> {
    // Ne pousser que les clés réellement fournies — évite d'écraser un champ
    // existant avec `undefined` quand le directeur n'a modifié qu'une partie
    // du formulaire.
    const $set: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(dto)) {
      if (v !== undefined) $set[k] = v;
    }
    if (Object.keys($set).length === 0) {
      return this.findByEcoleId(ecoleId);
    }
    const school = await this.schoolModel
      .findByIdAndUpdate(ecoleId, { $set }, { returnDocument: 'after' })
      .lean()
      .exec();
    if (!school) throw new NotFoundException('Établissement introuvable');
    return school;
  }

  // ── Gestion du statut ────────────────────────────────────────────────────
  async updateStatut(id: string, statut: StatutEcole): Promise<SchoolDocument> {
    const school = await this.schoolModel
      .findByIdAndUpdate(id, { statut }, { returnDocument: 'after' })
      .lean()
      .exec();
    if (!school) throw new NotFoundException('Établissement introuvable');
    return school;
  }

  async activate(id: string): Promise<SchoolDocument> {
    return this.updateStatut(id, 'active');
  }

  async suspend(id: string): Promise<SchoolDocument> {
    return this.updateStatut(id, 'suspended');
  }

  // ── Renvoi du lien d'activation ─────────────────────────────────────────
  async resendSetupEmail(adminEmail: string): Promise<{ message: string }> {
    const school = await this.schoolModel.findOne({ adminEmail: adminEmail.toLowerCase() });
    if (!school) throw new NotFoundException('Aucun établissement trouvé pour cet email');
    if (school.adminCompteActif) {
      throw new BadRequestException('Ce compte est déjà activé');
    }

    const setupToken       = randomUUID();
    const setupTokenExpiresAt = new Date(Date.now() + SETUP_TOKEN_TTL_MS);

    await this.schoolModel.findByIdAndUpdate(school._id, { setupToken, setupTokenExpiresAt });

    await this.mailService.sendSetupInvitation({
      to:               school.adminEmail,
      nomEcole:         school.nom,
      setupToken,
      typeEtablissement: school.typeEtablissement,
    });

    return { message: 'Email de configuration renvoyé.' };
  }
}
