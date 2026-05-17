import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';
import { Role } from '../common/enums/roles.enum';

export type UserDocument = HydratedDocument<User>;

@Schema({ timestamps: true })
export class User {
  @Prop({ required: true, unique: true, lowercase: true, trim: true })
  email: string;

  @Prop({ required: true })
  passwordHash: string;

  @Prop({ type: [String], enum: Role, default: [Role.PARENT] })
  roles: Role[];

  @Prop({ required: true })
  ecoleId: string;

  @Prop({ type: String, default: null })
  nom: string | null;

  @Prop({ type: String, default: null })
  prenom: string | null;

  @Prop({ type: String, default: null })
  mfaSecret: string | null;

  @Prop({ type: String, default: null })
  telephone: string | null;

  @Prop({ default: true })
  smsOptIn: boolean;

  /**
   * Périmètre du superviseur IEPP (code IEPP délimitant les écoles
   * accessibles en lecture consolidée). Requis pour le rôle SUPERVISEUR_IEPP.
   */
  @Prop({ type: String, default: null, index: true })
  scopeIepp: string | null;

  /**
   * Périmètre du superviseur DRENA (région). Requis pour le rôle
   * SUPERVISEUR_DRENA.
   */
  @Prop({ type: String, default: null, index: true })
  scopeRegion: string | null;
}

export const UserSchema = SchemaFactory.createForClass(User);
