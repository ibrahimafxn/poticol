import { Type } from 'class-transformer';
import {
  ArrayMaxSize,
  IsArray,
  IsBoolean,
  IsEnum,
  IsNumber,
  IsOptional,
  IsString,
  Max,
  Min,
  ValidateNested,
} from 'class-validator';
import { NiveauSection, SerieLycee } from '../../sections/section.schema';

export class MatiereEcoleDto {
  @IsString()
  code: string;

  @IsString()
  libelle: string;

  @IsNumber()
  @Min(0)
  @Max(20)
  coefficient: number;

  @IsOptional()
  @IsNumber()
  @Min(0)
  @Max(40)
  horaireHebdo?: number;

  @IsOptional()
  @IsBoolean()
  obligatoire?: boolean;
}

export class UpsertProgrammeDto {
  @IsEnum(NiveauSection)
  niveau: NiveauSection;

  @IsOptional()
  @IsEnum(SerieLycee)
  serie?: SerieLycee | null;

  @IsArray()
  @ArrayMaxSize(40)
  @ValidateNested({ each: true })
  @Type(() => MatiereEcoleDto)
  matieres: MatiereEcoleDto[];

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  domaines?: string[];
}
