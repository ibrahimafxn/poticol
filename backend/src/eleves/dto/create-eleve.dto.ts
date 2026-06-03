import {
  IsString,
  IsDateString,
  IsOptional,
  IsMongoId,
  IsEnum,
} from 'class-validator';

export class CreateEleveDto {
  @IsMongoId()
  ecoleId: string;

  @IsString()
  prenom: string;

  @IsString()
  nom: string;

  @IsDateString()
  dateNaissance: string;

  @IsEnum(['Garçon', 'Fille'])
  genre: 'Garçon' | 'Fille';

  @IsOptional()
  @IsMongoId()
  sectionId?: string;

  @IsOptional()
  @IsString()
  nationalite?: string;
}
