import { IsEnum, IsOptional, IsString, MaxLength } from 'class-validator';

export enum ObjectifAssistantIa {
  AIDE_PARENT = 'aide_parent',
  ANALYSE_BULLETIN = 'analyse_bulletin',
  PLAN_ETUDE = 'plan_etude',
  RESUME_ENSEIGNANT = 'resume_enseignant',
  PRIORITES_DIRECTION = 'priorites_direction',
}

export class AssistantIaDto {
  @IsOptional()
  @IsEnum(ObjectifAssistantIa)
  objectif?: ObjectifAssistantIa;

  @IsOptional()
  @IsString()
  @MaxLength(500)
  question?: string;
}
