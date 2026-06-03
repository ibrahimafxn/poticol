import {
  IsEnum,
  IsNumber,
  IsOptional,
  IsString,
  Length,
  Max,
  MaxLength,
  Min,
} from 'class-validator';
import { Type } from 'class-transformer';
import type { TypeEtablissement } from '../school.schema';

/**
 * Champs modifiables par le DIRECTEUR sur sa propre école.
 *
 * Volontairement restreint : le directeur ne peut PAS toucher à
 * `adminEmail`, `statut`, `trialEndsAt`, `setupToken`, `adminCompteActif`
 * — ces champs relèvent de l'administration SaaS Doniso. Il ne peut
 * pas non plus changer `pays` (fixé à CI).
 */
export class UpdateMonEcoleDto {
  @IsOptional()
  @IsString()
  @Length(1, 200)
  nom?: string;

  @IsOptional()
  @IsString()
  @Length(1, 120)
  ville?: string;

  @IsOptional()
  @IsString()
  @MaxLength(40)
  telephone?: string;

  @IsOptional()
  @IsString()
  @MaxLength(300)
  adresse?: string;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(-90)
  @Max(90)
  latitude?: number;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(-180)
  @Max(180)
  longitude?: number;

  @IsOptional()
  @IsEnum(['non_renseignee', 'a_verifier', 'a_valider', 'validee'])
  statutGeolocalisation?: string;

  @IsOptional()
  @IsString()
  @MaxLength(80)
  sourceGeolocalisation?: string;

  @IsOptional()
  @IsEnum([
    'prescolaire',
    'maternelle',
    'maternelle_primaire',
    'primaire',
    'college',
    'lycee',
    'mixte',
  ])
  typeEtablissement?: TypeEtablissement;

  @IsOptional()
  @IsEnum([
    'prive_laic',
    'prive_catholique',
    'prive_protestant',
    'prive_musulman',
    'public',
    'communautaire',
  ])
  typeGestion?: string;

  @IsOptional()
  @IsString()
  @MaxLength(60)
  numeroAgrement?: string;

  @IsOptional()
  @IsString()
  @MaxLength(60)
  codeIepp?: string;

  @IsOptional()
  @IsString()
  @MaxLength(80)
  regionDrena?: string;

  @IsOptional()
  @IsString()
  @MaxLength(500)
  logoMinioPath?: string;

  @IsOptional()
  @IsString()
  @MaxLength(500)
  loginMarketingMinioPath?: string;
}
