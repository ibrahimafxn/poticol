import { IsString, IsOptional, IsEnum, IsNumber, IsArray, Min } from 'class-validator';
import { TypeLocal, EtatLocal } from '../facility.schema';

export class CreateFacilityDto {
  @IsString()
  nom: string;

  @IsEnum(TypeLocal)
  type: TypeLocal;

  @IsOptional()
  @IsNumber()
  @Min(0)
  superficie?: number;

  @IsOptional()
  @IsNumber()
  @Min(1)
  capacite?: number;

  @IsOptional()
  @IsEnum(EtatLocal)
  etat?: EtatLocal;

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  equipements?: string[];
}
