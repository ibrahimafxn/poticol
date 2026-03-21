import { IsBoolean, IsMongoId, IsOptional, IsString } from 'class-validator';

export class CreateConsentementDto {
  @IsMongoId()
  eleveId: string;

  @IsBoolean()
  accord: boolean;

  @IsOptional()
  @IsString()
  fichierSigneUrl?: string;
}
