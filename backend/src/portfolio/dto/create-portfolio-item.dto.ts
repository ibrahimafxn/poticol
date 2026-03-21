import { IsEnum, IsMongoId, IsOptional, IsString, IsNotEmpty } from 'class-validator';
import { TypeFichier } from '../portfolio-item.schema';

export class CreatePortfolioItemDto {
  @IsMongoId()
  eleveId: string;

  @IsMongoId()
  ecoleId: string;

  @IsString()
  @IsNotEmpty()
  titre: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsEnum(TypeFichier)
  typeFichier: TypeFichier;
}
