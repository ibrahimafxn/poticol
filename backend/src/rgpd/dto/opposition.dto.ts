import { IsMongoId, IsString, IsNotEmpty } from 'class-validator';

export class OppositionDto {
  @IsMongoId()
  eleveId: string;

  @IsString()
  @IsNotEmpty()
  module: string; // ex: 'sante', 'famille', 'presences'

  @IsString()
  @IsNotEmpty()
  motif: string;
}
