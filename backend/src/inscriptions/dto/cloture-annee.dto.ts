import { IsMongoId, IsString, IsNotEmpty } from 'class-validator';

export class ClotureAnneeDto {
  @IsMongoId()
  ecoleId: string;

  @IsString()
  @IsNotEmpty()
  anneeScol: string; // année à clôturer, ex: "2025-2026"
}
