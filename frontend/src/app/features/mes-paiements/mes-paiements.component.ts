import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { CommonModule, Location } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { finalize, forkJoin } from 'rxjs';
import { FraisApiService, Frais } from '../../core/services/frais-api.service';
import { ElevesApiService, Eleve } from '../../core/services/eleves-api.service';
import {
  PaiementsMobileApiService,
  PaiementMobileHistorique,
} from '../../core/services/paiements-mobile-api.service';
import { AuthService } from '../../core/auth/auth.service';
import { ConfirmService } from '../../core/services/confirm.service';

const STATUT_LABEL: Record<string, string> = {
  pending: 'En attente',
  success: 'Succès',
  failed: 'Échec',
  cancelled: 'Annulé',
  expired: 'Expiré',
};

@Component({
  selector: 'app-mes-paiements',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './mes-paiements.component.html',
  styleUrls: ['./mes-paiements.component.scss'],
})
export class MesPaiementsComponent implements OnInit {
  private fraisApi = inject(FraisApiService);
  private elevesApi = inject(ElevesApiService);
  private paiementsMobile = inject(PaiementsMobileApiService);
  private auth = inject(AuthService);
  private location = inject(Location);

  goBack(): void {
    this.location.back();
  }
  private confirm = inject(ConfirmService);

  readonly statutLabel = STATUT_LABEL;
  readonly ecoleId = this.auth.currentUser()?.ecoleId ?? '';
  readonly userId = this.auth.currentUser()?.userId ?? '';

  eleves = signal<Eleve[]>([]);
  selectedEleve = signal<string>('');

  fraisList = signal<Frais[]>([]);
  selectedFraisIds = signal<Set<string>>(new Set());
  telephone = signal('');

  historique = signal<PaiementMobileHistorique[]>([]);

  loading = signal(false);
  initLoading = signal(false);
  error = signal<string | null>(null);

  /** Frais payables = IMPAYE ou PARTIEL. */
  fraisAPayer = computed(() => this.fraisList().filter((f) => f.statut !== 'SOLDE'));

  /** Montant total des frais cochés. */
  totalSelectionne = computed(() => {
    const set = this.selectedFraisIds();
    return this.fraisAPayer()
      .filter((f) => set.has(f._id))
      .reduce((s, f) => s + (f.montantDu - f.montantPaye), 0);
  });

  ngOnInit(): void {
    this.elevesApi.getEleves(this.ecoleId).subscribe({
      next: (list) => {
        // Le backend filtre déjà au parent connecté
        this.eleves.set(list);
        if (list.length === 1) {
          this.selectedEleve.set(list[0]._id);
          this.loadFrais();
        }
      },
    });
    this.loadHistorique();
  }

  onSelectEleve(eleveId: string): void {
    this.selectedEleve.set(eleveId);
    this.fraisList.set([]);
    this.selectedFraisIds.set(new Set());
    this.loadFrais();
  }

  private loadFrais(): void {
    const eid = this.selectedEleve();
    if (!eid) return;
    this.loading.set(true);
    this.error.set(null);
    forkJoin({
      frais: this.fraisApi.listEleve(eid),
    })
      .pipe(finalize(() => this.loading.set(false)))
      .subscribe({
        next: ({ frais }) => this.fraisList.set(frais),
        error: () => this.error.set('Impossible de charger les frais.'),
      });
  }

  private loadHistorique(): void {
    this.paiementsMobile.listForParent(this.userId).subscribe({
      next: (h) => this.historique.set(h),
      error: () => {},
    });
  }

  toggleFrais(id: string): void {
    this.selectedFraisIds.update((set) => {
      const next = new Set(set);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  async payerMobile(): Promise<void> {
    const set = this.selectedFraisIds();
    if (set.size === 0) {
      this.error.set('Sélectionnez au moins un frais à régler.');
      return;
    }
    const tel = this.telephone().trim();
    if (!tel || tel.length < 8) {
      this.error.set('Numéro Mobile Money invalide.');
      return;
    }

    const ok = await this.confirm.confirm({
      title: 'Confirmer le paiement Mobile Money',
      message:
        `Vous allez être redirigé vers CinetPay pour régler ${this.totalSelectionne().toLocaleString('fr-FR')} FCFA. ` +
        `Mobile Money depuis le numéro ${tel}.`,
      confirmLabel: 'Payer',
    });
    if (!ok) return;

    this.initLoading.set(true);
    this.error.set(null);
    this.paiementsMobile
      .initier({
        eleveId: this.selectedEleve(),
        fraisIds: Array.from(set),
        telephone: tel,
      })
      .pipe(finalize(() => this.initLoading.set(false)))
      .subscribe({
        next: (res) => {
          // Redirection vers CinetPay
          window.location.assign(res.paymentUrl);
        },
        error: (err) => {
          const msg = err?.error?.message ?? "Échec de l'initiation Mobile Money.";
          this.error.set(msg);
        },
      });
  }

  statutBadge(s: string): string {
    return s === 'success'
      ? 'np-badge--green'
      : s === 'pending'
        ? 'np-badge--orange'
        : 'np-badge--red';
  }

  eleveLabel(eleveId: string): string {
    const e = this.eleves().find((x) => x._id === eleveId);
    return e ? `${e.prenom} ${e.nom}` : eleveId;
  }
}
