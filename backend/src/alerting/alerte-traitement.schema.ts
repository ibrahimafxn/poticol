import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';

export type AlerteTraitementDocument = HydratedDocument<AlerteTraitement>;

/**
 * Trace du traitement d'une anomalie par un opérateur.
 *
 * Les anomalies elles-mêmes ne sont jamais persistées (calculées à la
 * volée). On persiste seulement la DÉCISION humaine prise à leur sujet,
 * indexée par l'identifiant stable de l'anomalie.
 *
 * `descriptionTraitee` fige le libellé de l'anomalie au moment de la
 * décision : si l'anomalie est re-détectée plus tard avec une
 * description différente (la situation a évolué), le traitement est
 * considéré comme périmé et l'anomalie redevient active.
 */
@Schema({ timestamps: true, collection: 'alerte_traitement' })
export class AlerteTraitement {
  /** Identifiant stable de l'anomalie (ex : "SUREFFECTIF:65f…"). */
  @Prop({ required: true, unique: true, index: true })
  anomalieId: string;

  @Prop({ required: true, enum: ['acquittee', 'resolue', 'ignoree'] })
  statut: string;

  @Prop({ required: true })
  acteurEmail: string;

  @Prop({ required: true })
  acteurId: string;

  @Prop({ type: String, default: null })
  note: string | null;

  /** Libellé de l'anomalie au moment du traitement (détection de péremption). */
  @Prop({ required: true })
  descriptionTraitee: string;

  @Prop({ type: Date, default: () => new Date() })
  traiteLe: Date;
}

export const AlerteTraitementSchema =
  SchemaFactory.createForClass(AlerteTraitement);
