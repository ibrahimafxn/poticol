import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';

export type DrenaDocument = HydratedDocument<Drena>;

/**
 * DRENA — Direction Régionale de l'Éducation Nationale et de
 * l'Alphabétisation. Échelon régional du système éducatif ivoirien :
 *   MENA → DRENA → IEPP → École.
 */
@Schema({ timestamps: true, collection: 'drena' })
export class Drena {
  /** Code court unique (ex : "DRENA-ABJ-1"). */
  @Prop({ required: true, unique: true, trim: true })
  code: string;

  /** Libellé affiché (ex : "Abidjan 1"). */
  @Prop({ required: true, trim: true })
  nom: string;

  /** Ville siège de la direction régionale. */
  @Prop({ type: String, default: null })
  villeSiege: string | null;

  /** Région ou district administratif auquel la DRENA est rattachée. */
  @Prop({ type: String, default: null })
  territoireAdministratif: string | null;

  @Prop({ default: true })
  actif: boolean;
}

export const DrenaSchema = SchemaFactory.createForClass(Drena);
