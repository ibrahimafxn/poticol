import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';

export type IeppDocument = HydratedDocument<Iepp>;

/**
 * IEPP — Inspection de l'Enseignement Préscolaire et Primaire.
 * Échelon local rattaché à exactement une DRENA. C'est ce rattachement
 * (`drenaId`) qui matérialise la hiérarchie territoriale et garantit
 * qu'une école taguée avec un IEPP appartient bien à la bonne DRENA.
 */
@Schema({ timestamps: true, collection: 'iepp' })
export class Iepp {
  /** Code interne unique (ex : "IEPP-ABJ-1-ADJAME-220-LOGEMENTS"). */
  @Prop({ required: true, unique: true, trim: true })
  code: string;

  /** Libellé affiché. */
  @Prop({ required: true, trim: true })
  nom: string;

  /** DRENA de rattachement — clé de la hiérarchie. */
  @Prop({ type: Types.ObjectId, ref: 'Drena', required: true, index: true })
  drenaId: Types.ObjectId;

  /** Email public de l'IEPP lorsque publié par l'annuaire source. */
  @Prop({ type: String, trim: true, default: null })
  email?: string | null;

  /** Source publique utilisée pour officialiser l'entrée. */
  @Prop({ type: String, trim: true, default: null })
  source?: string | null;

  @Prop({ type: String, trim: true, default: null })
  sourceUrl?: string | null;

  @Prop({ type: Number, default: null })
  sourcePage?: number | null;

  @Prop({ type: Number, default: null })
  sourceRow?: number | null;

  @Prop({ type: String, trim: true, default: null })
  niveauValidation?: string | null;

  @Prop({ type: Number, default: null })
  sourceDuplicateIndex?: number | null;

  @Prop({ default: true })
  actif: boolean;
}

export const IeppSchema = SchemaFactory.createForClass(Iepp);
