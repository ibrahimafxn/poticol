import {
  IsBoolean,
  IsEnum,
  IsMongoId,
  IsNumber,
  IsOptional,
  IsString,
  Max,
  Min,
} from 'class-validator';
import { SerieLycee } from '../section.schema';

export class UpdateSectionDto {
  @IsOptional()
  @IsString()
  nom?: string;

  @IsOptional()
  @IsEnum(SerieLycee)
  serie?: SerieLycee | null;

  @IsOptional()
  @IsMongoId()
  enseignantId?: string;

  @IsOptional()
  @IsNumber()
  @Min(1)
  @Max(80)
  capacite?: number;

  @IsOptional()
  @IsBoolean()
  active?: boolean;
}
