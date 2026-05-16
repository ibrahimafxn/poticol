import { IsEnum, IsMongoId, IsNotEmpty, IsNumber, IsOptional, IsString, Max, Min } from 'class-validator';
import { NiveauSection } from '../section.schema';

export class CreateSectionDto {
  @IsMongoId()
  ecoleId: string;

  @IsString()
  @IsNotEmpty()
  nom: string;

  @IsEnum(NiveauSection)
  niveau: NiveauSection;

  @IsOptional()
  @IsMongoId()
  enseignantId?: string;

  @IsOptional()
  @IsNumber()
  @Min(1)
  @Max(80)
  capacite?: number;

  @IsString()
  @IsNotEmpty()
  anneeScol: string;
}
