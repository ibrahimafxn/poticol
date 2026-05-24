import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

export type EmploiDuTempsDocument = EmploiDuTemps & Document;

@Schema({ timestamps: true, collection: 'emploi_du_temps' })
export class EmploiDuTemps {
  @Prop({ type: Types.ObjectId, required: true, index: true })
  ecoleId: Types.ObjectId;

  @Prop({ type: Types.ObjectId, required: true, index: true })
  sectionId: Types.ObjectId;

  @Prop({ required: true, min: 0, max: 4 })
  jour: number; // 0=Lundi 1=Mardi 2=Mercredi 3=Jeudi 4=Vendredi

  @Prop({ required: true })
  heureDebut: string; // HH:MM

  @Prop({ required: true })
  heureFin: string; // HH:MM

  @Prop({ required: true })
  matiere: string;

  // Enseignant en charge de ce créneau (collège/lycée : un prof par matière).
  // Null = non assigné (typique en maternelle/primaire, prof unique de section).
  @Prop({ type: Types.ObjectId, default: null })
  enseignantId: Types.ObjectId | null;

  // Salle / local où se tient le cours. Null = non précisée.
  @Prop({ type: String, default: null })
  salle: string | null;

  /**
   * Portée temporelle du créneau :
   *  - null            → créneau récurrent (modèle, valable toutes les semaines) ;
   *  - 'YYYY-MM-DD'    → séance exceptionnelle propre à la semaine commençant
   *                      ce lundi (compo, sortie, remplacement ponctuel…).
   */
  @Prop({ type: String, default: null, index: true })
  semaine: string | null;

  /**
   * Pour un créneau récurrent : liste des lundis ('YYYY-MM-DD') où ce créneau
   * est annulé (jour férié, semaine de composition…). Ignoré pour une séance
   * exceptionnelle.
   */
  @Prop({ type: [String], default: [] })
  semainesAnnulees: string[];

  @Prop({ type: String, default: null })
  description: string | null;

  @Prop({ type: String, default: '#1565c0' })
  couleur: string;
}

export const EmploiDuTempsSchema = SchemaFactory.createForClass(EmploiDuTemps);
EmploiDuTempsSchema.index({ sectionId: 1, jour: 1, heureDebut: 1 });
EmploiDuTempsSchema.index({ ecoleId: 1, sectionId: 1, semaine: 1 });
