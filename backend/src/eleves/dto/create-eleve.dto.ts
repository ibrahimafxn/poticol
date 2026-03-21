import { IsString, IsDateString, IsOptional, IsMongoId } from 'class-validator';

export class CreateEleveDto {
  @IsMongoId()
  ecoleId: string;

  @IsString()
  prenom: string;

  @IsString()
  nom: string;

  @IsDateString()
  dateNaissance: string;

  @IsOptional()
  @IsMongoId()
  sectionId?: string;
}
