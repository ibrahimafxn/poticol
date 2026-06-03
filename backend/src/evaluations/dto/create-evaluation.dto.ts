import {
  IsDateString,
  IsEnum,
  IsMongoId,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  Min,
} from 'class-validator';
import { Trimestre, TypeEvaluation } from '../evaluation.schema';

export class CreateEvaluationDto {
  @IsMongoId()
  eleveId: string;

  @IsMongoId()
  sectionId: string;

  @IsString()
  @IsNotEmpty()
  matiere: string;

  @IsEnum(TypeEvaluation)
  type: TypeEvaluation;

  @IsNumber()
  @Min(0)
  note: number;

  @IsOptional()
  @IsNumber()
  @Min(1)
  bareme?: number; // défaut 20

  @IsOptional()
  @IsNumber()
  @Min(0)
  coefficient?: number; // défaut 1

  @IsEnum(Trimestre)
  trimestre: Trimestre;

  @IsString()
  @IsNotEmpty()
  anneeScol: string;

  @IsOptional()
  @IsDateString()
  dateEval?: string;

  @IsOptional()
  @IsString()
  commentaire?: string;
}
