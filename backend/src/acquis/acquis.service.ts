import { Injectable, ForbiddenException, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Acquis, AcquisDocument, NiveauMaitrise } from './acquis.schema';
import { Eleve, EleveDocument } from '../eleves/eleve.schema';
import { UpsertAcquisDto } from './dto/upsert-acquis.dto';
import { NotificationsService } from '../notifications/notifications.service';
import { TypeNotification } from '../notifications/notification.schema';

@Injectable()
export class AcquisService {
  constructor(
    @InjectModel(Acquis.name) private acquisModel: Model<AcquisDocument>,
    @InjectModel(Eleve.name)  private eleveModel:  Model<EleveDocument>,
    private notifService: NotificationsService,
  ) {}

  async remove(id: string, ecoleId?: string) {
    if (ecoleId) {
      const acquis = await this.acquisModel.findById(id).select('ecoleId').lean().exec();
      if (!acquis) throw new NotFoundException('Acquis introuvable');
      if (acquis.ecoleId.toString() !== ecoleId) {
        throw new ForbiddenException('Accès refusé : école non autorisée');
      }
    }
    await this.acquisModel.findByIdAndDelete(id).exec();
    return { deleted: true };
  }

  async findByEleve(eleveId: string, periode?: string, parentId?: string, ecoleId?: string) {
    // Vérification école : l'élève doit appartenir à l'école du token
    if (ecoleId) {
      const eleve = await this.eleveModel
        .findById(eleveId).select('ecoleId').lean().exec();
      if (!eleve) throw new NotFoundException('Élève introuvable');
      if (eleve.ecoleId.toString() !== ecoleId) {
        throw new ForbiddenException('Accès refusé : école non autorisée');
      }
    }
    if (parentId) {
      const eleve = await this.eleveModel
        .findOne({ _id: new Types.ObjectId(eleveId), parentIds: new Types.ObjectId(parentId) })
        .select('_id').lean().exec();
      if (!eleve) throw new ForbiddenException('Accès refusé à cet élève');
    }
    const filter: Record<string, unknown> = { eleveId: new Types.ObjectId(eleveId) };
    if (periode) filter.periode = periode;
    return this.acquisModel.find(filter).sort({ domaine: 1, competence: 1 }).lean().exec();
  }

  async upsert(dto: UpsertAcquisDto, saisiPar: string) {
    const setFields: Record<string, unknown> = {
      ecoleId:     new Types.ObjectId(dto.ecoleId),
      eleveId:     new Types.ObjectId(dto.eleveId),
      competence:  dto.competence,
      niveau:      dto.niveau,
      commentaire: dto.commentaire ?? null,
      saisiPar,
      periode:     dto.periode,
    };
    // Ne mettre à jour le domaine que s'il est explicitement fourni,
    // pour ne pas écraser un domaine existant lors d'un simple changement de niveau
    if (dto.domaine !== undefined) setFields['domaine'] = dto.domaine;

    const result = await this.acquisModel.findOneAndUpdate(
      {
        eleveId:    new Types.ObjectId(dto.eleveId),
        competence: dto.competence,
        periode:    dto.periode,
      },
      { $set: setFields },
      { upsert: true, returnDocument: 'after' },
    ).lean().exec();

    // Notifier les parents si la compétence est nouvellement acquise
    if (dto.niveau === NiveauMaitrise.ACQUIS) {
      const eleve = await this.eleveModel.findById(dto.eleveId).select('prenom nom parentIds').lean().exec();
      if (eleve?.parentIds?.length) {
        for (const parentId of eleve.parentIds) {
          this.notifService.create({
            ecoleId:        dto.ecoleId,
            destinataireId: parentId.toString(),
            type:           TypeNotification.NOUVEAU_ACQUIS,
            titre:          `Nouvelle compétence acquise — ${eleve.prenom}`,
            corps:          `${eleve.prenom} a acquis : « ${dto.competence} ».`,
            ressourceId:    dto.eleveId,
          }).catch(() => {});
        }
      }
    }

    return result;
  }

  async applyFromReferentiel(
    ecoleId: string,
    eleveId: string,
    entries: { libelle: string; domaine?: string | null }[],
    periode: string,
    saisiPar: string,
  ) {
    const ops = entries.map((e) => ({
      updateOne: {
        filter: {
          eleveId: new Types.ObjectId(eleveId),
          competence: e.libelle,
          periode,
        },
        update: {
          $setOnInsert: {
            ecoleId: new Types.ObjectId(ecoleId),
            eleveId: new Types.ObjectId(eleveId),
            competence: e.libelle,
            domaine: e.domaine ?? null,
            niveau: NiveauMaitrise.NON_EVALUE,
            commentaire: null,
            saisiPar,
            periode,
          },
        },
        upsert: true,
      },
    }));
    return this.acquisModel.bulkWrite(ops);
  }

  /** Répare les acquis qui ont domaine: null en les reliant aux domaines du référentiel */
  async repairDomaines(ecoleId: string, entries: Array<{ libelle: string; domaine: string }>) {
    if (entries.length === 0) return { fixed: 0 };
    const libelleMap = new Map(entries.map((e) => [e.libelle, e.domaine]));
    const acquis = await this.acquisModel
      .find({ ecoleId: new Types.ObjectId(ecoleId), domaine: null })
      .lean()
      .exec();
    const ops = acquis
      .filter((a) => libelleMap.has(a.competence))
      .map((a) => ({
        updateOne: {
          filter: { _id: a._id },
          update: { $set: { domaine: libelleMap.get(a.competence) } },
        },
      }));
    if (ops.length === 0) return { fixed: 0 };
    await this.acquisModel.bulkWrite(ops);
    return { fixed: ops.length };
  }

  async getSyntheseSection(ecoleId: string, periode: string, sectionId?: string) {
    const ecoleObjId = new Types.ObjectId(ecoleId);

    // 1. Elèves actifs (filtrés par section si fournie)
    const eleveFilter: Record<string, unknown> = { ecoleId: ecoleObjId, actif: true };
    if (sectionId) eleveFilter.sectionId = new Types.ObjectId(sectionId);
    const eleves = await this.eleveModel.find(eleveFilter).select('_id prenom nom sectionId').lean().exec();
    if (eleves.length === 0) return { eleves: [], totaux: { acquis: 0, enCours: 0, nonEvalue: 0, total: 0 } };

    const eleveIds = eleves.map((e) => e._id);

    // 2. Tous les acquis de ces élèves pour la période
    const allAcquis = await this.acquisModel
      .find({ eleveId: { $in: eleveIds }, periode })
      .lean()
      .exec();

    // 3. Regrouper par élève
    const acquisParEleve = new Map<string, typeof allAcquis>();
    for (const a of allAcquis) {
      const key = a.eleveId.toString();
      if (!acquisParEleve.has(key)) acquisParEleve.set(key, []);
      acquisParEleve.get(key)!.push(a);
    }

    const rows = eleves.map((eleve) => {
      const list = acquisParEleve.get(eleve._id.toString()) ?? [];
      const acquis    = list.filter((a) => a.niveau === NiveauMaitrise.ACQUIS).length;
      const enCours   = list.filter((a) => a.niveau === NiveauMaitrise.EN_COURS).length;
      const nonEvalue = list.filter((a) => a.niveau === NiveauMaitrise.NON_EVALUE).length;
      const total     = list.length;
      const pct       = total > 0 ? Math.round((acquis / total) * 100) : 0;
      return {
        eleveId:    eleve._id.toString(),
        prenom:     eleve.prenom,
        nom:        eleve.nom,
        sectionId:  eleve.sectionId?.toString() ?? null,
        acquis, enCours, nonEvalue, total, pct,
      };
    });

    const totaux = rows.reduce(
      (acc, r) => ({
        acquis:    acc.acquis    + r.acquis,
        enCours:   acc.enCours   + r.enCours,
        nonEvalue: acc.nonEvalue + r.nonEvalue,
        total:     acc.total     + r.total,
      }),
      { acquis: 0, enCours: 0, nonEvalue: 0, total: 0 },
    );

    return { eleves: rows, totaux };
  }

  async countByCompetenceLibelle(ecoleId: string, libelle: string): Promise<number> {
    return this.acquisModel.countDocuments({
      ecoleId:    new Types.ObjectId(ecoleId),
      competence: libelle,
    }).exec();
  }

  async getSynthese(eleveId: string, periode: string, ecoleId?: string) {
    if (ecoleId) {
      const eleve = await this.eleveModel
        .findById(eleveId).select('ecoleId').lean().exec();
      if (!eleve) throw new NotFoundException('Élève introuvable');
      if (eleve.ecoleId.toString() !== ecoleId) {
        throw new ForbiddenException('Accès refusé : école non autorisée');
      }
    }
    const items = await this.acquisModel
      .find({ eleveId: new Types.ObjectId(eleveId), periode })
      .lean()
      .exec();

    const parDomaine: Record<string, { acquis: number; total: number }> = {};
    for (const item of items) {
      const d = item.domaine ?? 'Général';
      if (!parDomaine[d]) parDomaine[d] = { acquis: 0, total: 0 };
      parDomaine[d].total++;
      if (item.niveau === 'acquis') {
        parDomaine[d].acquis++;
      }
    }
    return { eleveId, periode, total: items.length, parDomaine };
  }
}
