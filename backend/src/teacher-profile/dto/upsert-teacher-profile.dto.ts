import { IsString, IsOptional, IsEnum, IsNumber, IsArray, ValidateNested, IsDateString, Min, Max } from 'class-validator';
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
  @IsString()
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

  @IsOptional()
  @IsEnum(NiveauDiplome)
  diplomePrincipal?: NiveauDiplome;
}
