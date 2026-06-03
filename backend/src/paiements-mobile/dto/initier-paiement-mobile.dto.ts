import {
  ArrayMinSize,
  ArrayMaxSize,
  IsArray,
  IsMongoId,
  IsOptional,
  IsString,
  Length,
} from 'class-validator';

export class InitierPaiementMobileDto {
  @IsMongoId()
  eleveId: string;

  @IsArray()
  @ArrayMinSize(1)
  @ArrayMaxSize(20)
  @IsMongoId({ each: true })
  fraisIds: string[];

  /** Numéro de téléphone Mobile Money du parent (format international ou local). */
  @IsString()
  @Length(8, 20)
  telephone: string;

  @IsOptional()
  @IsString()
  emailContact?: string;
}
