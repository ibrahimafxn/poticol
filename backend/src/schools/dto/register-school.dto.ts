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

  @IsEnum(['maternelle', 'primaire', 'college'])
  typeEtablissement: TypeEtablissement;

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
