import { IsMongoId, IsString, IsNotEmpty } from 'class-validator';

export class InscrireEleveDto {
  @IsMongoId()
  eleveId: string;

  @IsMongoId()
  sectionId: string;

  @IsString()
  @IsNotEmpty()
  anneeScol: string; // "2025-2026"
}
