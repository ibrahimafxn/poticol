import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';
import { NiveauSection, SerieLycee } from '../sections/section.schema';

export type EcoleProgrammeDocument = HydratedDocument<EcoleProgramme>;

/**
 * Matière enregistrée dans le programme d'une école.
 * Initialisée à partir du catalogue officiel MENA-CI puis modifiable
 * (coefficient, horaire, ajout/suppression) à la discrétion du directeur.
 */
@Schema({ _id: false })
export class MatiereEcole {
  @Prop({ required: true })
  code: string;

  @Prop({ required: true })
  libelle: string;

  @Prop({ required: true, min: 0, max: 20 })
  coefficient: number;

  @Prop({ default: null })
  horaireHebdo?: number;

  @Prop({ default: true })
  obligatoire: boolean;
}

const MatiereEcoleSchema = SchemaFactory.createForClass(MatiereEcole);

/**
 * Programme d'une école pour un (niveau, série?) donné. Snapshot
 * customisable — chaque école part du catalogue officiel et peut
 * ajuster coefficients/horaires/matières selon son projet pédagogique.
 *
 * Unicité : (ecoleId, niveau, serie). Une école = un programme par
 * couple (niveau, série).
 */
@Schema({ timestamps: true, collection: 'ecole_programmes' })
export class EcoleProgramme {
  @Prop({ type: Types.ObjectId, required: true, index: true })
  ecoleId: Types.ObjectId;

  @Prop({ type: String, required: true, enum: NiveauSection })
  niveau: NiveauSection;

  @Prop({ type: String, enum: SerieLycee, default: null })
  serie?: SerieLycee | null;

  @Prop({ type: [MatiereEcoleSchema], default: [] })
  matieres: MatiereEcole[];

  /** Domaines pour le préscolaire (pas de matières notées). */
  @Prop({ type: [String], default: [] })
  domaines: string[];

  /** Indique si l'école a déjà customisé ce programme (vs. snapshot brut). */
  @Prop({ default: false })
  customise: boolean;
}

export const EcoleProgrammeSchema =
  SchemaFactory.createForClass(EcoleProgramme);
EcoleProgrammeSchema.index(
  { ecoleId: 1, niveau: 1, serie: 1 },
  { unique: true, partialFilterExpression: { serie: { $exists: true } } },
);
