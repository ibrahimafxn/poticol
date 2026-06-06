import { IsEnum, IsOptional, IsString, MaxLength } from 'class-validator';

export enum ObjectifAssistantIa {
  AIDE_PARENT = 'aide_parent',
  ANALYSE_BULLETIN = 'analyse_bulletin',
  PLAN_ETUDE = 'plan_etude',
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
