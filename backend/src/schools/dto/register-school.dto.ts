import {
  IsEmail,
  IsEnum,
  IsNotEmpty,
  IsOptional,
  IsString,
  MinLength,
} from 'class-validator';
import type { TypeEtablissement } from '../school.schema';

export class RegisterSchoolDto {
  @IsString()
  @IsNotEmpty()
  nom: string;

  @IsString()
  @IsNotEmpty()
  ville: string;

  @IsString()
  @IsOptional()
  pays?: string;

  @IsEnum([
    'prescolaire',
    'maternelle',
    'maternelle_primaire',
    'primaire',
    'college',
    'lycee',
    'mixte',
  ])
  typeEtablissement: TypeEtablissement;

  @IsEnum([
    'prive_laic',
    'prive_catholique',
    'prive_protestant',
    'prive_musulman',
    'public',
    'communautaire',
  ])
  @IsOptional()
  typeGestion?: string;

  @IsEmail()
  adminEmail: string;

  @IsString()
  @MinLength(10)
  @IsOptional()
  telephone?: string;

  @IsString()
  @IsOptional()
  adresse?: string;
}
