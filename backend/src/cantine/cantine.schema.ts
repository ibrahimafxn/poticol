import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';

export type CantineMenuDocument = HydratedDocument<CantineMenu>;

export enum StatutCantineMenu {
  BROUILLON = 'brouillon',
  PUBLIE = 'publie',
  ARCHIVE = 'archive',
}

export enum ActionHistoriqueCantine {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  PUBLISH = 'publish',
  ARCHIVE = 'archive',
  RESTORE = 'restore',
}

@Schema({ _id: false })
export class CantineMenuHistorique {
  @Prop({ required: true, enum: ActionHistoriqueCantine })
  action: ActionHistoriqueCantine;

  @Prop({ required: true })
  at: Date;

  @Prop({ type: String, default: null })
  auteurId: string | null;

  @Prop({ type: String, default: null })
  auteurEmail: string | null;

  @Prop({ type: String, default: null })
  resume: string | null;

  @Prop({ type: Object, default: null })
  snapshot: Record<string, unknown> | null;
}

@Schema({ timestamps: true, collection: 'cantine_menus' })
export class CantineMenu {
  @Prop({ type: Types.ObjectId, required: true, index: true })
  ecoleId: Types.ObjectId;

  @Prop({ required: true, trim: true, index: true })
  date: string; // YYYY-MM-DD

  @Prop({ required: true, trim: true })
  titre: string;

  @Prop({
    type: String,
    enum: StatutCantineMenu,
    default: StatutCantineMenu.BROUILLON,
  })
  statut: StatutCantineMenu;

  @Prop({ type: [String], default: [] })
  menuCantine: string[];

  @Prop({ type: String, default: null, trim: true })
  platPrincipal: string | null;

  @Prop({ type: String, default: null, trim: true })
  accompagnement: string | null;

  @Prop({ type: String, default: null, trim: true })
  dessert: string | null;

  @Prop({ type: String, default: null, trim: true })
  boisson: string | null;

  @Prop({ type: [String], default: [] })
  allergenes: string[];

  @Prop({ type: Number, default: 0, min: 0, max: 100 })
  nutritionScore: number;

  @Prop({ type: Number, default: null, min: 0 })
  portions: number | null;

  @Prop({ type: String, default: null, trim: true })
  notes: string | null;

  @Prop({ default: true })
  actif: boolean;

  @Prop({ type: [CantineMenuHistorique], default: [] })
  historique: CantineMenuHistorique[];
}

export const CantineMenuSchema = SchemaFactory.createForClass(CantineMenu);
CantineMenuSchema.index({ ecoleId: 1, date: -1 });
CantineMenuSchema.index({ ecoleId: 1, date: 1 }, { unique: true });
