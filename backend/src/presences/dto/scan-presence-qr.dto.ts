import { IsDateString, IsEnum, IsOptional, IsString } from 'class-validator';
import { SessionPresence, StatutPresence } from '../presence.schema';

export class ScanPresenceQrDto {
  @IsString()
  token: string;

  @IsOptional()
  @IsDateString()
  date?: string;

  @IsOptional()
  @IsEnum(SessionPresence)
  session?: SessionPresence;

  @IsOptional()
  @IsEnum(StatutPresence)
  statut?: StatutPresence;
}
