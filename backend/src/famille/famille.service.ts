import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Eleve, EleveDocument, ResponsableLegalSubdoc } from '../eleves/eleve.schema';
import { User, UserDocument } from '../auth/user.schema';
import { CryptoService } from '../crypto/crypto.service';
import { UpdateFamilleDto } from './dto/update-famille.dto';
import { ResponsableLegalDto } from './dto/responsable-legal.dto';
import { CreateParentDto } from './dto/create-parent.dto';
import { Role } from '../common/enums/roles.enum';
import { hash } from 'bcryptjs';

@Injectable()
export class FamilleService {
  constructor(
    @InjectModel(Eleve.name) private eleveModel: Model<EleveDocument>,
    @InjectModel(User.name)  private userModel:  Model<UserDocument>,
    private crypto: CryptoService,
  ) {}

  async getFamille(eleveId: string) {
    const eleve = await this.eleveModel.findById(eleveId).lean().exec();
    if (!eleve) throw new NotFoundException('Élève introuvable');

    return eleve.responsablesLegaux.map((r) => this.decrypt(r));
  }

  async updateFamille(eleveId: string, dto: UpdateFamilleDto) {
    const eleve = await this.eleveModel.findById(eleveId).exec();
    if (!eleve) throw new NotFoundException('Élève introuvable');

    eleve.responsablesLegaux = dto.responsablesLegaux.map((r) => this.encrypt(r));
    await eleve.save();

    return eleve.responsablesLegaux.map((r) => this.decrypt(r));
  }

  async getParents(eleveId: string) {
    const eleve = await this.eleveModel.findById(eleveId).lean().exec();
    if (!eleve) throw new NotFoundException('Élève introuvable');

    const parents = await this.userModel
      .find({ _id: { $in: eleve.parentIds ?? [] } })
      .select('_id email nom prenom roles createdAt')
      .lean()
      .exec();

    return parents;
  }

  async createParent(eleveId: string, dto: CreateParentDto, ecoleId: string) {
    const eleve = await this.eleveModel.findById(eleveId).exec();
    if (!eleve) throw new NotFoundException('Élève introuvable');

    const existing = await this.userModel.findOne({ email: dto.email.toLowerCase() });
    if (existing) {
      // Le compte existe déjà : on le lie simplement s'il ne l'est pas encore
      const uid = existing._id as Types.ObjectId;
      if (!eleve.parentIds.some((id) => id.equals(uid))) {
        eleve.parentIds.push(uid);
        await eleve.save();
      }
      return { userId: uid.toString(), email: existing.email, nom: existing.nom, prenom: existing.prenom, linked: true };
    }

    if (!dto.password) throw new ConflictException('Un mot de passe est requis pour créer un nouveau compte.');

    const passwordHash = await hash(dto.password, 12);
    const user = await this.userModel.create({
      email:    dto.email.toLowerCase(),
      passwordHash,
      roles:    [Role.PARENT],
      ecoleId,
      nom:      dto.nom ?? null,
      prenom:   dto.prenom ?? null,
      mfaSecret: null,
    });

    eleve.parentIds.push(user._id as Types.ObjectId);
    await eleve.save();

    return { userId: user._id.toString(), email: user.email, nom: user.nom, prenom: user.prenom, linked: false };
  }

  async listAllParents(ecoleId: string) {
    return this.userModel
      .find({ ecoleId, roles: Role.PARENT })
      .select('_id email nom prenom roles createdAt')
      .lean()
      .exec();
  }

  async resetPassword(userId: string, newPassword: string) {
    if (!newPassword || newPassword.length < 8) {
      throw new ConflictException('Le mot de passe doit contenir au moins 8 caractères.');
    }
    // Le champ de connexion lu par AuthService est `passwordHash` — écrire
    // dans `password` laissait le hash inopérant (réinitialisation sans effet).
    const passwordHash = await hash(newPassword, 12);
    const updated = await this.userModel.findByIdAndUpdate(userId, { $set: { passwordHash } }, { new: true }).lean().exec();
    if (!updated) throw new NotFoundException('Utilisateur introuvable');
    return { message: 'Mot de passe réinitialisé.' };
  }

  async updateUser(userId: string, dto: { nom?: string; prenom?: string; email?: string; roles?: string[] }) {
    const update: Record<string, unknown> = {};
    if (dto.nom   !== undefined) update.nom   = dto.nom;
    if (dto.prenom !== undefined) update.prenom = dto.prenom;
    if (dto.email  !== undefined) update.email  = dto.email;
    if (dto.roles  !== undefined) update.roles  = dto.roles;
    const updated = await this.userModel
      .findByIdAndUpdate(userId, { $set: update }, { new: true })
      .select('_id email nom prenom roles createdAt')
      .lean()
      .exec();
    if (!updated) throw new NotFoundException('Utilisateur introuvable');
    return updated;
  }

  async deleteUser(userId: string, requestingUserId: string) {
    if (userId === requestingUserId) {
      throw new ConflictException('Impossible de supprimer son propre compte.');
    }
    await this.userModel.findByIdAndDelete(userId).exec();
    return { message: 'Compte supprimé.' };
  }

  /**
   * Liste les utilisateurs, scopés par école pour les ADMIN/DIRECTEUR
   * d'établissement, ou en multi-tenant complet quand `ecoleId` est
   * vide (cas d'un SUPER_ADMIN qui interroge la base globale).
   */
  async listUsersByRole(ecoleId: string, role?: string) {
    const filter: Record<string, unknown> = {};
    if (ecoleId) filter.ecoleId = ecoleId;
    if (role)    filter.roles   = role;
    return this.userModel
      .find(filter)
      .select('_id email nom prenom roles ecoleId createdAt')
      .lean()
      .exec();
  }

  async unlinkParent(eleveId: string, userId: string) {
    const eleve = await this.eleveModel.findById(eleveId).exec();
    if (!eleve) throw new NotFoundException('Élève introuvable');

    eleve.parentIds = eleve.parentIds.filter((id) => !id.equals(new Types.ObjectId(userId)));
    await eleve.save();
    return { message: 'Compte parent délié.' };
  }

  private encrypt(r: ResponsableLegalDto): ResponsableLegalSubdoc {
    return {
      type:               r.type,
      prenom:             r.prenom,
      nom:                r.nom,
      telephone:          r.telephone ?? null,
      email:              r.email ?? null,
      adresse:            r.adresse ?? null,
      situationFamiliale: this.crypto.encryptIfPresent(r.situationFamiliale ?? null),
      autoriteParentale:  r.autoriteParentale ?? false,
    };
  }

  private decrypt(r: ResponsableLegalSubdoc): Omit<ResponsableLegalSubdoc, 'situationFamiliale'> & { situationFamiliale: string | null } {
    return {
      type:               r.type,
      prenom:             r.prenom,
      nom:                r.nom,
      telephone:          r.telephone,
      email:              r.email,
      adresse:            r.adresse,
      situationFamiliale: this.crypto.decryptIfPresent(r.situationFamiliale),
      autoriteParentale:  r.autoriteParentale,
    };
  }
}
