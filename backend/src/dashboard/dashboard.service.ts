import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Eleve, EleveDocument } from '../eleves/eleve.schema';
import { Presence, PresenceDocument, StatutPresence } from '../presences/presence.schema';
import { Acquis, AcquisDocument, NiveauMaitrise } from '../acquis/acquis.schema';
import { Message, MessageDocument } from '../messages/message.schema';

@Injectable()
export class DashboardService {
  constructor(
    @InjectModel(Eleve.name)    private eleveModel:    Model<EleveDocument>,
    @InjectModel(Presence.name) private presenceModel: Model<PresenceDocument>,
    @InjectModel(Acquis.name)   private acquisModel:   Model<AcquisDocument>,
    @InjectModel(Message.name)  private messageModel:  Model<MessageDocument>,
  ) {}

  /** Compteurs généraux de l'école */
  async getCompteurs(ecoleId: string) {
    const id = new Types.ObjectId(ecoleId);
    const [elevesActifs, messagesNonLus] = await Promise.all([
      this.eleveModel.countDocuments({ ecoleId: id, actif: true }).exec(),
      this.messageModel.countDocuments({ ecoleId: id, lu: false }).exec(),
    ]);
    return { elevesActifs, messagesNonLus };
  }

  /** Taux de présence pour une date donnée */
  async getPresencesJour(ecoleId: string, date: string) {
    const id        = new Types.ObjectId(ecoleId);
    const dateObj   = new Date(date);

    const presences = await this.presenceModel.find({
      ecoleId: id,
      date:    dateObj,
    }).lean().exec();

    const total   = presences.length;
    const present = presences.filter((p) => p.statut === StatutPresence.PRESENT).length;
    const absent  = presences.filter((p) => [StatutPresence.ABSENT, StatutPresence.JUSTIFIE].includes(p.statut)).length;
    const cantine = presences.filter((p) => p.statut === StatutPresence.CANTINE).length;

    return {
      date,
      total,
      present,
      absent,
      cantine,
      tauxPresence: total > 0 ? Math.round((present / total) * 100) : 0,
    };
  }

  /** Synthèse des acquis par niveau pour une école et une période */
  async getSyntheseAcquis(ecoleId: string, periode: string) {
    const id     = new Types.ObjectId(ecoleId);

    const acquis = await this.acquisModel.find({
      ecoleId: id,
      periode,
    }).lean().exec();

    const total = acquis.length;
    const parNiveau: Record<string, number> = {
      [NiveauMaitrise.NON_ACQUIS]: 0,
      [NiveauMaitrise.EN_COURS]:   0,
      [NiveauMaitrise.ACQUIS]:     0,
      [NiveauMaitrise.DEPASSE]:    0,
    };
    for (const a of acquis) {
      parNiveau[a.niveau] = (parNiveau[a.niveau] ?? 0) + 1;
    }

    const acquis_total = (parNiveau[NiveauMaitrise.ACQUIS] ?? 0) + (parNiveau[NiveauMaitrise.DEPASSE] ?? 0);

    return {
      periode,
      total,
      parNiveau,
      tauxAcquis: total > 0 ? Math.round((acquis_total / total) * 100) : 0,
    };
  }

  /** Vue d'ensemble pour le directeur */
  async getVueEnsemble(ecoleId: string, periode: string) {
    const today = new Date().toISOString().slice(0, 10);
    const [compteurs, presences, acquis] = await Promise.all([
      this.getCompteurs(ecoleId),
      this.getPresencesJour(ecoleId, today),
      this.getSyntheseAcquis(ecoleId, periode),
    ]);
    return { compteurs, presencesAujourdhui: presences, acquis };
  }
}
