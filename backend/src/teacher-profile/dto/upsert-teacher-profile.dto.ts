import {
  IsString,
  IsOptional,
  IsEnum,
  IsNumber,
  IsArray,
  ValidateNested,
  IsDateString,
  IsMongoId,
  Min,
  Max,
} from 'class-validator';
import { Type } from 'class-transformer';
import { StatutEmploi, NiveauDiplome } from '../teacher-profile.schema';

export class DiplomeDto {
  @IsEnum(NiveauDiplome)
  niveau: NiveauDiplome;

  @IsOptional()
  @IsString()
  institution?: string;

  @IsOptional()
  @IsNumber()
  @Min(1950)
  @Max(2100)
  anneeObtention?: number;

  @IsOptional()
  @IsString()
  intitule?: string;
}

export class UpsertTeacherProfileDto {
  @IsMongoId()
  enseignantId: string;

  @IsEnum(StatutEmploi)
  statutEmploi: StatutEmploi;

  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => DiplomeDto)
  diplomes?: DiplomeDto[];

  @IsOptional()
  @IsString()
  specialisation?: string;

  @IsOptional()
  @IsNumber()
  @Min(0)
  anneeExperience?: number;

  @IsOptional()
  @IsDateString()
  dateEmbauche?: string;

  // `diplomePrincipal` n'est PAS accepté en entrée : il est dérivé côté
  // serveur à partir de `diplomes` (le plus élevé), pour rester cohérent
  // avec les agrégations STATMEN.
}
