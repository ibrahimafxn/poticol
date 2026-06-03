import {
  IsBoolean,
  IsEnum,
  IsOptional,
  IsString,
  MaxLength,
} from 'class-validator';

/**
 * Mise à jour des marqueurs d'inclusion / vulnérabilité d'un élève.
 * Tous les champs sont optionnels : seuls ceux fournis sont mis à jour.
 */
export class UpdateVulnerabiliteDto {
  @IsOptional()
  @IsBoolean()
  situationHandicap?: boolean;

  @IsOptional()
  @IsEnum(
    [
      'moteur',
      'visuel',
      'auditif',
      'intellectuel',
      'langage',
      'multiple',
      'autre',
    ],
    {
      message: 'Type de handicap invalide.',
    },
  )
  typeHandicap?: string | null;

  @IsOptional()
  @IsBoolean()
  amenagementRequis?: boolean;

  @IsOptional()
  @IsEnum(['non', 'partiel', 'total'], { message: 'Statut orphelin invalide.' })
  orphelin?: string;

  @IsOptional()
  @IsBoolean()
  deplaceInterne?: boolean;

  @IsOptional()
  @IsBoolean()
  enfantRefugie?: boolean;

  @IsOptional()
  @IsEnum(['aucun', 'surveille', 'eleve'], {
    message: 'Niveau de risque invalide.',
  })
  risqueDecrochage?: string;

  @IsOptional()
  @IsBoolean()
  priseEnChargeSociale?: boolean;

  @IsOptional()
  @IsString()
  @MaxLength(500)
  observations?: string | null;
}
