import { IsOptional, IsString } from 'class-validator';

export class RefuseRecommandationDto {
  @IsOptional()
  @IsString()
  motif?: string | null;
}
