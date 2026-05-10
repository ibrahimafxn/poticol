import { IsNotEmpty, IsOptional, IsString, MinLength } from 'class-validator';

export class SetupSchoolDto {
  @IsString()
  @MinLength(8)
  password: string;

  @IsString()
  @IsNotEmpty()
  prenom: string;

  @IsString()
  @IsNotEmpty()
  nom: string;

  @IsString()
  @IsOptional()
  telephone?: string;
}
