import {
  IsEmail,
  IsEnum,
  IsNotEmpty,
  IsOptional,
  IsString,
} from 'class-validator';
import type { TypeEtablissement } from '../school.schema';

export class CreateSchoolDto {
  @IsString()
  @IsNotEmpty()
  nom: string;

  @IsString()
  @IsNotEmpty()
  ville: string;

  @IsString()
  @IsOptional()
  pays?: string;

  @IsEnum(['maternelle', 'primaire', 'college'])
  typeEtablissement: TypeEtablissement;

  @IsEmail()
  adminEmail: string;

  @IsString()
  @IsOptional()
  telephone?: string;

  @IsString()
  @IsOptional()
  adresse?: string;
}
