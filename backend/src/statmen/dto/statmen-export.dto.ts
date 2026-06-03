import { IsString, Matches } from 'class-validator';

export class StatmenExportDto {
  @IsString()
  @Matches(/^\d{4}-\d{4}$/, {
    message: 'anneeScol doit être au format "2025-2026"',
  })
  anneeScol: string;
}
