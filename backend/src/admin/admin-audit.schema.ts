import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';

export type AdminAuditDocument = HydratedDocument<AdminAudit>;

/**
 * Trace d'une action sensible exécutée par un SUPER_ADMIN (concepteur SaaS)
 * ou par un ADMIN d'école. Append-only : aucune méthode de mise à jour
 * n'est exposée, et la rétention est gérée par la politique RGPD (purge
 * trimestrielle des entrées > 24 mois).
 *
 * Exigence ARTCI / loi 2013-450 : traçabilité de toute opération
 * exécutée sur des données à caractère personnel ou structurant le
 * système d'information éducatif.
 */
@Schema({ timestamps: true, collection: 'admin_audit' })
export class AdminAudit {
  /** Email de l'acteur — copie figée (un user supprimé reste traçable). */
  @Prop({ required: true, index: true })
  actorEmail: string;

  /** ID Mongo de l'acteur. */
  @Prop({ required: true, index: true })
  actorId: string;

  /** Rôles de l'acteur au moment de l'action (snapshot). */
  @Prop({ type: [String], default: [] })
  actorRoles: string[];

  /**
   * Code action standardisé. Convention :
   *   SCHOOL.CREATE | SCHOOL.ACTIVATE | SCHOOL.SUSPEND
   *   USER.REGISTER | USER.REVOKE_TOKENS
   *   SIGE.EXPORT
   *   AUTH.MFA_SETUP | AUTH.MFA_FAIL
   */
  @Prop({ required: true, index: true })
  action: string;

  /** ID de la ressource cible (école, user, etc.) — facultatif. */
  @Prop({ type: String, default: null, index: true })
  targetId: string | null;

  /** Libellé humain de la cible (nom école, email user…). */
  @Prop({ type: String, default: null })
  targetLabel: string | null;

  /** Métadonnées libres (ancien statut, nouveau statut, formats d'export…). */
  @Prop({ type: Object, default: {} })
  metadata: Record<string, unknown>;

  /** IP de la requête (best-effort, dépend du reverse proxy). */
  @Prop({ type: String, default: null })
  ip: string | null;

  /** User-Agent. */
  @Prop({ type: String, default: null })
  userAgent: string | null;

  /**
   * Chaînage append-only de la chaîne globale admin_audit (pas de tenant :
   * une seule chaîne pour les actions plateforme). `prevHash` = currentHash
   * de l'entrée précédente, `currentHash` = SHA-256(prevHash || payload).
   * Les entrées pré-migration ont prevHash/currentHash = null.
   */
  @Prop({ type: String, default: null })
  prevHash: string | null;

  @Prop({ type: String, default: null, index: true })
  currentHash: string | null;
}

export const AdminAuditSchema = SchemaFactory.createForClass(AdminAudit);
AdminAuditSchema.index({ createdAt: -1 });
