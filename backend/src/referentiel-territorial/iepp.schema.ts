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
  /** Code court unique (ex : "IEPP-ABJ-01-A"). */
  @Prop({ required: true, unique: true, trim: true })
  code: string;

  /** Libellé affiché. */
  @Prop({ required: true, trim: true })
  nom: string;

  /** DRENA de rattachement — clé de la hiérarchie. */
  @Prop({ type: Types.ObjectId, ref: 'Drena', required: true, index: true })
  drenaId: Types.ObjectId;

  @Prop({ default: true })
  actif: boolean;
}

export const IeppSchema = SchemaFactory.createForClass(Iepp);
