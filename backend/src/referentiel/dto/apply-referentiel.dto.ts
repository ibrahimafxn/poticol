import { IsEnum, IsMongoId, IsString } from 'class-validator';

export class ApplyReferentielDto {
  @IsMongoId()
  ecoleId: string;

  @IsMongoId()
  eleveId: string;

  @IsEnum(['TPS', 'PS', 'MS', 'GS'])
  niveau: 'TPS' | 'PS' | 'MS' | 'GS';

  @IsString()
  periode: string;
}
