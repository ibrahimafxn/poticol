import {
  IsEnum,
  IsMongoId,
  IsOptional,
  IsString,
  MaxLength,
  MinLength,
} from 'class-validator';
import { CycleScolaire } from '../../sections/section.schema';

export class CreateObservationDto {
  @IsMongoId()
  eleveId: string;

  /** Période pédagogique, ex. "2025-S1". */
  @IsString()
  @MinLength(1)
  @MaxLength(20)
  periode: string;

  @IsString()
  @MinLength(1)
  @MaxLength(2000)
  texte: string;

  /**
   * Cycle facultatif : s'il est absent, il est dérivé de la section de
   * l'élève. Fourni explicitement, il doit appartenir au référentiel.
   */
  @IsOptional()
  @IsEnum(CycleScolaire)
  cycle?: CycleScolaire;
}
