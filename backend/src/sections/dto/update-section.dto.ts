import { IsBoolean, IsMongoId, IsNumber, IsOptional, IsString, Max, Min } from 'class-validator';

export class UpdateSectionDto {
  @IsOptional()
  @IsString()
  nom?: string;

  @IsOptional()
  @IsMongoId()
  enseignantId?: string;

  @IsOptional()
  @IsNumber()
  @Min(1)
  @Max(40)
  capacite?: number;

  @IsOptional()
  @IsBoolean()
  active?: boolean;
}
