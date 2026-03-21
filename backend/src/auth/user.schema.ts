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
}

export const UserSchema = SchemaFactory.createForClass(User);
