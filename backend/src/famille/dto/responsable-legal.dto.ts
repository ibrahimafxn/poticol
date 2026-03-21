import {
  IsEnum,
  IsString,
  IsNotEmpty,
  IsOptional,
  IsBoolean,
  IsEmail,
} from 'class-validator';
import { TypeResponsable } from '../../eleves/eleve.schema';

export class ResponsableLegalDto {
  @IsEnum(TypeResponsable)
  type: TypeResponsable;

  @IsString()
  @IsNotEmpty()
  prenom: string;

  @IsString()
  @IsNotEmpty()
  nom: string;

  @IsOptional()
  @IsString()
  telephone?: string;

  @IsOptional()
  @IsEmail()
  email?: string;

  @IsOptional()
  @IsString()
  adresse?: string;

  @IsOptional()
  @IsString()
  situationFamiliale?: string;

  @IsOptional()
  @IsBoolean()
  autoriteParentale?: boolean;
}
