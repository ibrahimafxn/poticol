import { Component, inject, signal, computed, OnInit } from '@angular/core';
import { CommonModule, Location } from '@angular/common';
import {
  SubscriptionsApiService,
  PlanInfo,
  AbonnementStatut,
  PaiementHistorique,
} from '../../core/services/subscriptions-api.service';

@Component({
  selector: 'app-abonnement',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './abonnement.component.html',
  styleUrls: ['./abonnement.component.scss'],
})
export class AbonnementComponent implements OnInit {
  private readonly api = inject(SubscriptionsApiService);
  private readonly location = inject(Location);

  goBack(): void {
    this.location.back();
  }

  plans = signal<PlanInfo[]>([]);
  statut = signal<AbonnementStatut | null>(null);
  historique = signal<PaiementHistorique[]>([]);
  loading = signal(true);
  paying = signal(false);
  error = signal<string | null>(null);

  isActif = computed(() => this.statut()?.statut === 'active');
  joursRestants = computed(() => {
    const fin = this.statut()?.dateFin;
    if (!fin) return null;
    const diff = new Date(fin).getTime() - Date.now();
    return Math.max(0, Math.ceil(diff / 86_400_000));
  });

  async ngOnInit() {
    try {
      const [plans, statut, historique] = await Promise.all([
        this.api.plans(),
        this.api.statut(),
        this.api.historique(),
      ]);
      this.plans.set(plans);
      this.statut.set(statut);
      this.historique.set(historique);
    } catch {
      this.error.set("Impossible de charger les informations d'abonnement.");
    } finally {
      this.loading.set(false);
    }
  }

  async souscrire(planId: string) {
    this.paying.set(true);
    this.error.set(null);
    try {
      const result = await this.api.initierPaiement(planId);
      window.location.href = result.paymentUrl;
    } catch {
      this.error.set("Erreur lors de l'initiation du paiement. Veuillez réessayer.");
      this.paying.set(false);
    }
  }

  formatDate(d?: string): string {
    if (!d) return '—';
    return new Date(d).toLocaleDateString('fr-FR', {
      day: '2-digit',
      month: 'long',
      year: 'numeric',
    });
  }

  formatMontant(m?: number): string {
    if (m == null) return '—';
    return m.toLocaleString('fr-FR') + ' XOF';
  }

  statutLabel(s: string): string {
    const labels: Record<string, string> = {
      success: 'Réussi',
      pending: 'En attente',
      failed: 'Échoué',
      cancelled: 'Annulé',
    };
    return labels[s] ?? s;
  }
}
