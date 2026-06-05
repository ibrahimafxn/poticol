import {
  IsArray,
  IsInt,
  IsOptional,
  IsString,
  Max,
  Min,
  ValidateNested,
} from 'class-validator';
import { Type } from 'class-transformer';

export class ActiviteMaisonDto {
  @IsString()
  titre: string;

  @IsString()
  consigne: string;

  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(60)
  dureeMinutes?: number;
}

export class CreateGuideDto {
  @IsString()
  titre: string;

  @IsOptional()
  @IsString()
  domaine?: string | null;

  @IsOptional()
  @IsString()
  matiere?: string | null;

  @IsOptional()
  @IsString()
  competence?: string | null;

  @IsOptional()
  @IsString()
  langue?: string;

  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(90)
  dureeMinutes?: number;

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  materiel?: string[];

  @IsString()
  objectifParent: string;

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => ActiviteMaisonDto)
  activites: ActiviteMaisonDto[];
}
