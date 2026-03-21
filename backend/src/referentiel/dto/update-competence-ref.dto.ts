import { IsNumber, IsOptional, IsString, Min } from 'class-validator';

export class UpdateCompetenceRefDto {
  @IsOptional()
  @IsString()
  domaine?: string;

  @IsOptional()
  @IsString()
  libelle?: string;

  @IsOptional()
  @IsNumber()
  @Min(0)
  ordre?: number;
}
