import {
  IsEnum,
  IsMongoId,
  IsNotEmpty,
  IsOptional,
  IsString,
} from 'class-validator';
import { NiveauMaitrise } from '../acquis.schema';

export class UpsertAcquisDto {
  @IsMongoId()
  ecoleId: string;

  @IsMongoId()
  eleveId: string;

  @IsString()
  @IsNotEmpty()
  competence: string;

  @IsOptional()
  @IsString()
  domaine?: string;

  @IsEnum(NiveauMaitrise)
  niveau: NiveauMaitrise;

  @IsOptional()
  @IsString()
  commentaire?: string;

  @IsString()
  @IsNotEmpty()
  periode: string;
}
