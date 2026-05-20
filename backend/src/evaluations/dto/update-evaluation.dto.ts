import { IsEnum, IsNumber, IsOptional, IsString, Min } from 'class-validator';
import { TypeEvaluation } from '../evaluation.schema';

export class UpdateEvaluationDto {
  @IsOptional()
  @IsString()
  matiere?: string;

  @IsOptional()
  @IsEnum(TypeEvaluation)
  type?: TypeEvaluation;

  @IsOptional()
  @IsNumber()
  @Min(0)
  note?: number;

  @IsOptional()
  @IsNumber()
  @Min(1)
  bareme?: number;

  @IsOptional()
  @IsNumber()
  @Min(0)
  coefficient?: number;

  @IsOptional()
  @IsString()
  commentaire?: string;
}
