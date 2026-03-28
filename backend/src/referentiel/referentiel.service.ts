import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { CompetenceRef, CompetenceRefDocument } from './competence-ref.schema';
import { CreateCompetenceRefDto } from './dto/create-competence-ref.dto';
import { UpdateCompetenceRefDto } from './dto/update-competence-ref.dto';
import { AcquisService } from '../acquis/acquis.service';
import { ApplyReferentielDto } from './dto/apply-referentiel.dto';
import { UploadService } from '../upload/upload.service';
import { v4 as uuidv4 } from 'uuid';

@Injectable()
export class ReferentielService {
  constructor(
    @InjectModel(CompetenceRef.name) private model: Model<CompetenceRefDocument>,
    private acquisService: AcquisService,
    private uploadService: UploadService,
  ) {}

  findByEcole(ecoleId: string, niveau?: string) {
    const filter: Record<string, unknown> = { ecoleId: new Types.ObjectId(ecoleId) };
    if (niveau) filter.niveau = niveau;
    return this.model.find(filter).sort({ niveau: 1, domaine: 1, ordre: 1 }).lean().exec();
  }

  async create(dto: CreateCompetenceRefDto) {
    return this.model.create({
      ecoleId: new Types.ObjectId(dto.ecoleId),
      niveau: dto.niveau,
      domaine: dto.domaine,
      libelle: dto.libelle,
      ordre: dto.ordre ?? 0,
    });
  }

  async update(id: string, dto: UpdateCompetenceRefDto) {
    const doc = await this.model
      .findByIdAndUpdate(id, { $set: dto }, { returnDocument: 'after' })
      .lean()
      .exec();
    if (!doc) throw new NotFoundException('Compétence introuvable');
    return doc;
  }

  async remove(id: string) {
    const doc = await this.model.findById(id).lean().exec();
    if (!doc) throw new NotFoundException('Compétence introuvable');

    const usages = await this.acquisService.countByCompetenceLibelle(
      doc.ecoleId.toString(),
      doc.libelle,
    );
    if (usages > 0) {
      throw new ConflictException(
        `Impossible de supprimer : cette compétence est utilisée dans ${usages} acquis d'élève(s).`,
      );
    }

    await this.model.findByIdAndDelete(id).exec();
    return { deleted: true };
  }

  async seed(ecoleId: string) {
    const existing = await this.model.countDocuments({ ecoleId: new Types.ObjectId(ecoleId) });
    if (existing > 0) {
      return { skipped: true, count: existing };
    }

    const oid = new Types.ObjectId(ecoleId);

    const competences = [
      // ── TPS ──
      { ecoleId: oid, niveau: 'TPS', domaine: 'Langage', libelle: "S'exprime par des phrases simples", ordre: 1 },
      { ecoleId: oid, niveau: 'TPS', domaine: 'Langage', libelle: 'Comprend une consigne simple', ordre: 2 },
      { ecoleId: oid, niveau: 'TPS', domaine: 'Langage', libelle: 'Nomme des objets courants', ordre: 3 },
      { ecoleId: oid, niveau: 'TPS', domaine: 'Mathématiques', libelle: 'Distingue les quantités (beaucoup/peu)', ordre: 1 },
      { ecoleId: oid, niveau: 'TPS', domaine: 'Mathématiques', libelle: 'Reconnaît les formes simples (rond, carré)', ordre: 2 },
      { ecoleId: oid, niveau: 'TPS', domaine: 'Activités artistiques', libelle: 'Explore les matières et les outils', ordre: 1 },
      { ecoleId: oid, niveau: 'TPS', domaine: 'Activités artistiques', libelle: 'Produit des traces graphiques', ordre: 2 },
      { ecoleId: oid, niveau: 'TPS', domaine: 'Éducation physique', libelle: 'Court, saute, grimpe avec plaisir', ordre: 1 },
      { ecoleId: oid, niveau: 'TPS', domaine: 'Éducation physique', libelle: 'Coordonne ses gestes simples', ordre: 2 },
      { ecoleId: oid, niveau: 'TPS', domaine: 'Découverte du monde', libelle: "S'intéresse aux êtres vivants", ordre: 1 },
      { ecoleId: oid, niveau: 'TPS', domaine: 'Découverte du monde', libelle: 'Manipule et explore des objets', ordre: 2 },
      { ecoleId: oid, niveau: 'TPS', domaine: 'Comportement / Vie de classe', libelle: "S'adapte à la séparation", ordre: 1 },
      { ecoleId: oid, niveau: 'TPS', domaine: 'Comportement / Vie de classe', libelle: 'Participe aux rituels de classe', ordre: 2 },

      // ── PS ──
      { ecoleId: oid, niveau: 'PS', domaine: 'Langage', libelle: 'Raconte un événement vécu', ordre: 1 },
      { ecoleId: oid, niveau: 'PS', domaine: 'Langage', libelle: 'Comprend une histoire courte', ordre: 2 },
      { ecoleId: oid, niveau: 'PS', domaine: 'Langage', libelle: 'Pose des questions', ordre: 3 },
      { ecoleId: oid, niveau: 'PS', domaine: 'Langage', libelle: "Utilise le 'je'", ordre: 4 },
      { ecoleId: oid, niveau: 'PS', domaine: 'Mathématiques', libelle: "Compte jusqu'à 5", ordre: 1 },
      { ecoleId: oid, niveau: 'PS', domaine: 'Mathématiques', libelle: 'Compare des quantités', ordre: 2 },
      { ecoleId: oid, niveau: 'PS', domaine: 'Mathématiques', libelle: 'Reconnaît cercle, carré, triangle', ordre: 3 },
      { ecoleId: oid, niveau: 'PS', domaine: 'Activités artistiques', libelle: 'Utilise peinture, crayon, collage', ordre: 1 },
      { ecoleId: oid, niveau: 'PS', domaine: 'Activités artistiques', libelle: 'Chante des comptines', ordre: 2 },
      { ecoleId: oid, niveau: 'PS', domaine: 'Activités artistiques', libelle: "Participe à des jeux d'imitation", ordre: 3 },
      { ecoleId: oid, niveau: 'PS', domaine: 'Éducation physique', libelle: 'Lance et attrape un ballon', ordre: 1 },
      { ecoleId: oid, niveau: 'PS', domaine: 'Éducation physique', libelle: "Se déplace en équilibre", ordre: 2 },
      { ecoleId: oid, niveau: 'PS', domaine: 'Éducation physique', libelle: "Respecte les règles d'un jeu collectif", ordre: 3 },
      { ecoleId: oid, niveau: 'PS', domaine: 'Découverte du monde', libelle: 'Observe et décrit la nature', ordre: 1 },
      { ecoleId: oid, niveau: 'PS', domaine: 'Découverte du monde', libelle: 'Distingue le passé et le présent', ordre: 2 },
      { ecoleId: oid, niveau: 'PS', domaine: 'Découverte du monde', libelle: 'Nomme les parties du corps', ordre: 3 },
      { ecoleId: oid, niveau: 'PS', domaine: 'Comportement / Vie de classe', libelle: 'Respecte les règles de vie', ordre: 1 },
      { ecoleId: oid, niveau: 'PS', domaine: 'Comportement / Vie de classe', libelle: 'Aide ses camarades', ordre: 2 },
      { ecoleId: oid, niveau: 'PS', domaine: 'Comportement / Vie de classe', libelle: 'Range le matériel', ordre: 3 },

      // ── MS ──
      { ecoleId: oid, niveau: 'MS', domaine: 'Langage', libelle: 'Décrit une image en détail', ordre: 1 },
      { ecoleId: oid, niveau: 'MS', domaine: 'Langage', libelle: 'Comprend et reformule un texte lu', ordre: 2 },
      { ecoleId: oid, niveau: 'MS', domaine: 'Langage', libelle: 'Invente une histoire simple', ordre: 3 },
      { ecoleId: oid, niveau: 'MS', domaine: 'Langage', libelle: 'Distingue réel et imaginaire', ordre: 4 },
      { ecoleId: oid, niveau: 'MS', domaine: 'Mathématiques', libelle: "Compte jusqu'à 10", ordre: 1 },
      { ecoleId: oid, niveau: 'MS', domaine: 'Mathématiques', libelle: 'Résout des problèmes simples', ordre: 2 },
      { ecoleId: oid, niveau: 'MS', domaine: 'Mathématiques', libelle: 'Compare et classe par taille/masse', ordre: 3 },
      { ecoleId: oid, niveau: 'MS', domaine: 'Mathématiques', libelle: 'Reconnaît les solides simples', ordre: 4 },
      { ecoleId: oid, niveau: 'MS', domaine: 'Activités artistiques', libelle: 'Réalise un dessin expressif', ordre: 1 },
      { ecoleId: oid, niveau: 'MS', domaine: 'Activités artistiques', libelle: 'Joue un rôle dans un jeu dramatique', ordre: 2 },
      { ecoleId: oid, niveau: 'MS', domaine: 'Activités artistiques', libelle: 'Compose une image en choisissant couleurs et formes', ordre: 3 },
      { ecoleId: oid, niveau: 'MS', domaine: 'Éducation physique', libelle: "Maîtrise des enchaînements de mouvements", ordre: 1 },
      { ecoleId: oid, niveau: 'MS', domaine: 'Éducation physique', libelle: "Nage ou s'initie à l'eau", ordre: 2 },
      { ecoleId: oid, niveau: 'MS', domaine: 'Éducation physique', libelle: "Coopère dans un jeu d'équipe", ordre: 3 },
      { ecoleId: oid, niveau: 'MS', domaine: 'Découverte du monde', libelle: 'Classe des êtres vivants', ordre: 1 },
      { ecoleId: oid, niveau: 'MS', domaine: 'Découverte du monde', libelle: 'Comprend le cycle des saisons', ordre: 2 },
      { ecoleId: oid, niveau: 'MS', domaine: 'Découverte du monde', libelle: 'Utilise des outils numériques simples', ordre: 3 },
      { ecoleId: oid, niveau: 'MS', domaine: 'Comportement / Vie de classe', libelle: 'Gère ses émotions', ordre: 1 },
      { ecoleId: oid, niveau: 'MS', domaine: 'Comportement / Vie de classe', libelle: 'Résout un conflit par la parole', ordre: 2 },
      { ecoleId: oid, niveau: 'MS', domaine: 'Comportement / Vie de classe', libelle: 'Prend des responsabilités dans la classe', ordre: 3 },

      // ── GS ──
      { ecoleId: oid, niveau: 'GS', domaine: 'Langage', libelle: 'Produit des phrases complexes', ordre: 1 },
      { ecoleId: oid, niveau: 'GS', domaine: 'Langage', libelle: 'Comprend des textes variés', ordre: 2 },
      { ecoleId: oid, niveau: 'GS', domaine: 'Langage', libelle: 'Discrimine les sons (phonologie)', ordre: 3 },
      { ecoleId: oid, niveau: 'GS', domaine: 'Langage', libelle: 'Reconnaît et écrit son prénom', ordre: 4 },
      { ecoleId: oid, niveau: 'GS', domaine: 'Langage', libelle: 'Associe lettres et sons', ordre: 5 },
      { ecoleId: oid, niveau: 'GS', domaine: 'Mathématiques', libelle: "Compte jusqu'à 30 et au-delà", ordre: 1 },
      { ecoleId: oid, niveau: 'GS', domaine: 'Mathématiques', libelle: "Connaît les nombres en chiffres jusqu'à 10", ordre: 2 },
      { ecoleId: oid, niveau: 'GS', domaine: 'Mathématiques', libelle: 'Résout des problèmes à deux étapes', ordre: 3 },
      { ecoleId: oid, niveau: 'GS', domaine: 'Mathématiques', libelle: 'Mesure avec des unités non standards', ordre: 4 },
      { ecoleId: oid, niveau: 'GS', domaine: 'Mathématiques', libelle: "Repère dans l'espace et le temps", ordre: 5 },
      { ecoleId: oid, niveau: 'GS', domaine: 'Activités artistiques', libelle: 'Réalise une œuvre personnelle aboutie', ordre: 1 },
      { ecoleId: oid, niveau: 'GS', domaine: 'Activités artistiques', libelle: 'Interprète un texte chanté ou parlé', ordre: 2 },
      { ecoleId: oid, niveau: 'GS', domaine: 'Activités artistiques', libelle: 'Apprécie et commente des œuvres', ordre: 3 },
      { ecoleId: oid, niveau: 'GS', domaine: 'Éducation physique', libelle: 'Réalise un parcours complexe', ordre: 1 },
      { ecoleId: oid, niveau: 'GS', domaine: 'Éducation physique', libelle: 'Pratique une activité artistique (danse)', ordre: 2 },
      { ecoleId: oid, niveau: 'GS', domaine: 'Éducation physique', libelle: "Respecte l'arbitrage dans un jeu", ordre: 3 },
      { ecoleId: oid, niveau: 'GS', domaine: 'Découverte du monde', libelle: 'Comprend les grandes étapes de sa croissance', ordre: 1 },
      { ecoleId: oid, niveau: 'GS', domaine: 'Découverte du monde', libelle: 'Utilise une règle et un compas', ordre: 2 },
      { ecoleId: oid, niveau: 'GS', domaine: 'Découverte du monde', libelle: 'S\'initie au codage simple (algorithme)', ordre: 3 },
      { ecoleId: oid, niveau: 'GS', domaine: 'Comportement / Vie de classe', libelle: "Fait preuve d'empathie", ordre: 1 },
      { ecoleId: oid, niveau: 'GS', domaine: 'Comportement / Vie de classe', libelle: 'Contribue à la vie collective', ordre: 2 },
      { ecoleId: oid, niveau: 'GS', domaine: 'Comportement / Vie de classe', libelle: "S'organise de façon autonome", ordre: 3 },
    ];

    const result = await this.model.insertMany(competences, { ordered: false });
    return { inserted: result.length };
  }

  /** Répare les acquis à domaine null en les reliant aux domaines du référentiel */
  async repairAcquisDomaines(ecoleId: string) {
    const refs = await this.model
      .find({ ecoleId: new Types.ObjectId(ecoleId), domaine: { $ne: null } })
      .lean()
      .exec();
    const entries = refs
      .filter((r) => r.domaine)
      .map((r) => ({ libelle: r.libelle, domaine: r.domaine as string }));
    return this.acquisService.repairDomaines(ecoleId, entries);
  }

  async addPhoto(id: string, buffer: Buffer, mimeType: string): Promise<string[]> {
    const doc = await this.model.findById(id).exec();
    if (!doc) throw new NotFoundException('Compétence introuvable');
    const ext = mimeType.split('/')[1] ?? 'jpg';
    const objectPath = `competences/${id}/${uuidv4()}.${ext}`;
    await this.uploadService.uploadFile(objectPath, buffer, mimeType);
    doc.photos = [...(doc.photos ?? []), objectPath];
    await doc.save();
    return doc.photos;
  }

  async removePhoto(id: string, minioPath: string): Promise<string[]> {
    const doc = await this.model.findById(id).exec();
    if (!doc) throw new NotFoundException('Compétence introuvable');
    await this.uploadService.deletePhoto(minioPath);
    doc.photos = (doc.photos ?? []).filter((p) => p !== minioPath);
    await doc.save();
    return doc.photos;
  }

  async getPhotoUrl(minioPath: string): Promise<string> {
    return this.uploadService.getSignedUrl(minioPath);
  }

  async apply(dto: ApplyReferentielDto, saisiPar: string) {
    const competences = await this.model
      .find({ ecoleId: new Types.ObjectId(dto.ecoleId), niveau: dto.niveau })
      .lean()
      .exec();

    if (competences.length === 0) {
      return { inserted: 0, message: 'Aucune compétence dans le référentiel pour ce niveau.' };
    }

    const result = await this.acquisService.applyFromReferentiel(
      dto.ecoleId,
      dto.eleveId,
      competences.map((c) => ({ libelle: c.libelle, domaine: c.domaine })),
      dto.periode,
      saisiPar,
    );

    return { inserted: result.upsertedCount, total: competences.length };
  }
}
