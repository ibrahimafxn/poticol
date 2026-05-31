import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';
import { CycleScolaire } from '../sections/section.schema';

export type ObservationDocument = Observation & Document;

/**
 * Observation qualitative d'un enseignant sur un élève (V2-22, carnet
 * numérique). Transverse aux registres compétences/notes. Le texte est une
 * donnée personnelle d'enfant : stocké CHIFFRÉ (AES-256-GCM via CryptoService)
 * et exposé au parent uniquement après validation de la direction
 * (`visibleParent`), comme le workflow de modération du journal de vie (V2-21).
 */
@Schema({ timestamps: true, collection: 'observations' })
export class Observation {
  @Prop({ type: Types.ObjectId, required: true, index: true })
  ecoleId: Types.ObjectId;

  @Prop({ type: Types.ObjectId, required: true, index: true })
  eleveId: Types.ObjectId;

  /** userId de l'enseignant auteur. */
  @Prop({ required: true })
  auteurId: string;

  /** Nom de l'auteur figé au moment de la saisie (un compte supprimé reste lisible). */
  @Prop({ type: String, default: null })
  auteurNom: string | null;

  @Prop({ type: String, required: true, enum: CycleScolaire })
  cycle: CycleScolaire;

  /** Période pédagogique, ex. "2025-S1", "2025-T1". */
  @Prop({ required: true })
  periode: string;

  /** Texte de l'observation — CHIFFRÉ au repos. Jamais stocké en clair. */
  @Prop({ required: true })
  texteChiffre: string;

  /** Exposé au parent uniquement après validation direction. */
  @Prop({ default: false })
  visibleParent: boolean;

  /** userId de la direction ayant validé (null tant que non validé). */
  @Prop({ type: String, default: null })
  valideePar: string | null;

  @Prop({ type: Date, default: null })
  valideeAt: Date | null;
}

export const ObservationSchema = SchemaFactory.createForClass(Observation);

// Lecture par élève, triée par période récente.
ObservationSchema.index({ ecoleId: 1, eleveId: 1, periode: -1 });
