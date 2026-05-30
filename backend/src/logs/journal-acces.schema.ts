import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

export type JournalAccesDocument = JournalAcces & Document;

export enum ActionLog {
  // Auth
  LOGIN               = 'LOGIN',
  // Santé
  ACCESS_SANTE        = 'ACCESS_SANTE',
  CREATE_SANTE        = 'CREATE_SANTE',
  UPDATE_SANTE        = 'UPDATE_SANTE',
  // Famille
  ACCESS_FAMILLE      = 'ACCESS_FAMILLE',
  UPDATE_FAMILLE      = 'UPDATE_FAMILLE',
  // Consentements
  ACCESS_CONSENTEMENT = 'ACCESS_CONSENTEMENT',
  CREATE_CONSENTEMENT = 'CREATE_CONSENTEMENT',
  REVOKE_CONSENTEMENT = 'REVOKE_CONSENTEMENT',
  // Export / Delete générique
  EXPORT              = 'EXPORT',
  DELETE              = 'DELETE',
  // Élèves
  CREATE_ELEVE        = 'CREATE_ELEVE',
  UPDATE_ELEVE        = 'UPDATE_ELEVE',
  DELETE_ELEVE        = 'DELETE_ELEVE',
  // Sections
  CREATE_SECTION      = 'CREATE_SECTION',
  UPDATE_SECTION      = 'UPDATE_SECTION',
  DELETE_SECTION      = 'DELETE_SECTION',
  // Présences
  CREATE_PRESENCE     = 'CREATE_PRESENCE',
  UPDATE_PRESENCE     = 'UPDATE_PRESENCE',
  DELETE_PRESENCE     = 'DELETE_PRESENCE',
  // Utilisateurs
  CREATE_UTILISATEUR  = 'CREATE_UTILISATEUR',
  UPDATE_UTILISATEUR  = 'UPDATE_UTILISATEUR',
  DELETE_UTILISATEUR  = 'DELETE_UTILISATEUR',
  // Inscriptions
  CREATE_INSCRIPTION  = 'CREATE_INSCRIPTION',
  DELETE_INSCRIPTION  = 'DELETE_INSCRIPTION',
  // Messages
  ACCESS_MESSAGE      = 'ACCESS_MESSAGE',
  CREATE_MESSAGE      = 'CREATE_MESSAGE',
  DELETE_MESSAGE      = 'DELETE_MESSAGE',
  // Agenda
  CREATE_AGENDA       = 'CREATE_AGENDA',
  UPDATE_AGENDA       = 'UPDATE_AGENDA',
  DELETE_AGENDA       = 'DELETE_AGENDA',
  // Acquis
  CREATE_ACQUIS       = 'CREATE_ACQUIS',
  UPDATE_ACQUIS       = 'UPDATE_ACQUIS',
  // Portfolio
  CREATE_PORTFOLIO    = 'CREATE_PORTFOLIO',
  DELETE_PORTFOLIO    = 'DELETE_PORTFOLIO',
  // Compétences (référentiel)
  CREATE_COMPETENCE   = 'CREATE_COMPETENCE',
  UPDATE_COMPETENCE   = 'UPDATE_COMPETENCE',
  DELETE_COMPETENCE   = 'DELETE_COMPETENCE',
  // Galerie
  CREATE_GALERIE      = 'CREATE_GALERIE',
  DELETE_GALERIE      = 'DELETE_GALERIE',
  // Emploi du temps
  CREATE_EMPLOI_DU_TEMPS = 'CREATE_EMPLOI_DU_TEMPS',
  UPDATE_EMPLOI_DU_TEMPS = 'UPDATE_EMPLOI_DU_TEMPS',
  DELETE_EMPLOI_DU_TEMPS = 'DELETE_EMPLOI_DU_TEMPS',
  // Infrastructures
  CREATE_INFRASTRUCTURE = 'CREATE_INFRASTRUCTURE',
  UPDATE_INFRASTRUCTURE = 'UPDATE_INFRASTRUCTURE',
  DELETE_INFRASTRUCTURE = 'DELETE_INFRASTRUCTURE',
}

@Schema({ collection: 'journal_acces' })
export class JournalAcces {
  @Prop({ type: Types.ObjectId, required: true, index: true })
  ecoleId: Types.ObjectId;

  @Prop({ required: true })
  userId: string;

  @Prop({ type: String, default: null })
  userEmail: string | null;

  @Prop({ required: true, enum: ActionLog })
  action: ActionLog;

  @Prop({ required: true })
  ressource: string;

  @Prop({ type: String, default: null })
  resourceId: string | null;

  @Prop({ type: String, default: null })
  details: string | null;

  @Prop({ type: String, default: null })
  ipAddress: string | null;

  @Prop({ type: String, default: null })
  userAgent: string | null;

  @Prop({ default: () => new Date() })
  timestamp: Date;

  @Prop({ default: false })
  alerteGeneree: boolean;
}

export const JournalAccesSchema = SchemaFactory.createForClass(JournalAcces);

// TTL : purge automatique après 12 mois
JournalAccesSchema.index({ timestamp: 1 }, { expireAfterSeconds: 31_536_000 });
// Index de lecture
JournalAccesSchema.index({ ecoleId: 1, userId: 1, timestamp: -1 });
JournalAccesSchema.index({ ecoleId: 1, action: 1, timestamp: -1 });
