import {
  IsMongoId,
  IsOptional,
  IsString,
  IsNotEmpty,
  IsInt,
  Min,
  Max,
} from 'class-validator';
import { Type, Transform } from 'class-transformer';

export class CreatePortfolioItemDto {
  @IsMongoId()
  eleveId: string;

  @IsMongoId()
  ecoleId: string;

  @IsString()
  @IsNotEmpty()
  titre: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsOptional()
  @IsString()
  domaine?: string;

  // Coerce string → string[] (FormData envoie une string si un seul élément)
  @IsOptional()
  @Transform(({ value }) =>
    value ? (Array.isArray(value) ? value : [value]) : [],
  )
  @IsMongoId({ each: true })
  competenceIds?: string[];

  @IsOptional()
  @IsString()
  commentaireEnseignant?: string;

  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(3)
  @Type(() => Number)
  niveauEleve?: number;
}
