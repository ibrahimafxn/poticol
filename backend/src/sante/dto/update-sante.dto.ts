import { IsOptional, IsString } from 'class-validator';

export class UpdateSanteDto {
  @IsOptional()
  @IsString()
  allergies?: string;

  @IsOptional()
  @IsString()
  pathologies?: string;

  @IsOptional()
  @IsString()
  traitements?: string;

  @IsOptional()
  @IsString()
  medecinContact?: string;
}
