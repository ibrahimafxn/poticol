import { IsEnum, IsMongoId, IsNumber, IsOptional, IsString, Min } from 'class-validator';

export class CreateCompetenceRefDto {
  @IsMongoId()
  ecoleId: string;

  @IsEnum(['TPS', 'PS', 'MS', 'GS'])
  niveau: 'TPS' | 'PS' | 'MS' | 'GS';

  @IsOptional()
  @IsString()
  domaine?: string;

  @IsString()
  libelle: string;

  @IsOptional()
  @IsNumber()
  @Min(0)
  ordre?: number;
}
