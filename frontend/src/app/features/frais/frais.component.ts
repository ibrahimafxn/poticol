import { Component, inject, signal, computed, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import {
  FraisApiService,
  Frais,
  Paiement,
  DashboardFrais,
  ImpayeFamille,
  TypeFrais,
  StatutFrais,
  ModePaiement,
} from '../../core/services/frais-api.service';
import { ElevesApiService, Eleve } from '../../core/services/eleves-api.service';
import { AuthService } from '../../core/auth/auth.service';
import { ToastService } from '../../core/services/toast.service';
import { ConfirmService } from '../../core/services/confirm.service';
import { schoolYearOptions, currentSchoolYear } from '../../shared/utils/school-year';

type Tab = 'dashboard' | 'frais' | 'impayes';

@Component({
  selector: 'app-frais',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './frais.component.html',
  styleUrl: './frais.component.scss',
})
export class FraisComponent implements OnInit {
  private fraisApi = inject(FraisApiService);
  private elevesApi = inject(ElevesApiService);
  private auth = inject(AuthService);
  private toast = inject(ToastService);
  private confirm = inject(ConfirmService);

  readonly ANNEES = schoolYearOptions();
  readonly TYPES: { value: TypeFrais; label: string }[] = [
    { value: 'INSCRIPTION', label: 'Inscription' },
    { value: 'MENSUALITE', label: 'Mensualité' },
    { value: 'SORTIE', label: 'Sortie scolaire' },
    { value: 'MATERIEL', label: 'Matériel' },
    { value: 'CANTINE', label: 'Cantine' },
    { value: 'AUTRE', label: 'Autre' },
  ];
  readonly MODES: { value: ModePaiement; label: string }[] = [
    { value: 'ESPECES', label: 'Espèces' },
    { value: 'MOBILE_MONEY', label: 'Mobile Money' },
    { value: 'VIREMENT', label: 'Virement' },
    { value: 'CHEQUE', label: 'Chèque' },
  ];

  activeTab = signal<Tab>('dashboard');
  /* Année par défaut : l'année scolaire COURANTE, pas la précédente.
     `schoolYearOptions()` retourne [prev, current, next] dans cet ordre. */
  anneeScol = signal(currentSchoolYear());
  filterStatut = signal('');

  dashboard = signal<DashboardFrais | null>(null);
  impayes = signal<ImpayeFamille[]>([]);
  fraisList = signal<Frais[]>([]);
  eleves = signal<Eleve[]>([]);

  loading = signal(false);
  errorMsg = signal<string | null>(null);

  // ── Formulaire création frais ─────────────────────────────────────────
  showCreateForm = signal(false);
  fEleveId = signal('');
  fLibelle = signal('');
  fType = signal<TypeFrais>('MENSUALITE');
  fMontant = signal<number | null>(null);
  fEcheance = signal('');
  fSaving = signal(false);

  // ── Formulaire paiement ───────────────────────────────────────────────
  selectedFrais = signal<Frais | null>(null);
  paiements = signal<Paiement[]>([]);
  pMontant = signal<number | null>(null);
  pMode = signal<ModePaiement>('ESPECES');
  pReference = signal('');
  pSaving = signal(false);
  downloadingId = signal<string | null>(null);
  sendingRappels = signal(false);

  readonly restantDu = computed(() => {
    const f = this.selectedFrais();
    return f ? f.montantDu - f.montantPaye : 0;
  });

  readonly filteredFrais = computed(() => {
    const s = this.filterStatut();
    return s ? this.fraisList().filter((f) => f.statut === s) : this.fraisList();
  });

  get ecoleId() {
    return this.auth.currentUser()?.ecoleId ?? '';
  }

  ngOnInit() {
    this.loadAll();
  }

  setTab(t: Tab) {
    this.activeTab.set(t);
    this.loadAll();
  }

  loadAll() {
    this.loadDashboard();
    this.loadFrais();
    this.loadImpayes();
    if (!this.eleves().length) this.loadEleves();
  }

  loadDashboard() {
    this.fraisApi.getDashboard(this.anneeScol()).subscribe({
      next: (d) => this.dashboard.set(d),
      error: () => {},
    });
  }

  loadFrais() {
    this.loading.set(true);
    this.fraisApi.listEcole(this.anneeScol(), this.filterStatut() || undefined).subscribe({
      next: (list) => {
        this.fraisList.set(list);
        this.loading.set(false);
      },
      error: () => {
        this.loading.set(false);
      },
    });
  }

  loadImpayes() {
    this.fraisApi.getImpayes(this.anneeScol()).subscribe({
      next: (list) => this.impayes.set(list),
      error: () => {},
    });
  }

  loadEleves() {
    this.elevesApi.getEleves(this.ecoleId).subscribe({
      next: (list) => this.eleves.set(list),
      error: () => {},
    });
  }

  onAnneeChange(a: string) {
    this.anneeScol.set(a);
    this.loadAll();
  }

  // ── Création frais ────────────────────────────────────────────────────
  submitCreateFrais() {
    if (!this.fEleveId() || !this.fLibelle() || !this.fMontant() || this.fSaving()) return;
    this.fSaving.set(true);
    this.fraisApi
      .createFrais({
        eleveId: this.fEleveId(),
        libelle: this.fLibelle(),
        type: this.fType(),
        montantDu: this.fMontant()!,
        anneeScol: this.anneeScol(),
        dateEcheance: this.fEcheance() || undefined,
      })
      .subscribe({
        next: () => {
          this.fSaving.set(false);
          this.showCreateForm.set(false);
          this.resetCreateForm();
          this.toast.show('Frais créé.', 'success');
          this.loadAll();
        },
        error: () => {
          this.fSaving.set(false);
          this.toast.show('Erreur lors de la création.', 'error');
        },
      });
  }

  resetCreateForm() {
    this.fEleveId.set('');
    this.fLibelle.set('');
    this.fType.set('MENSUALITE');
    this.fMontant.set(null);
    this.fEcheance.set('');
  }

  async deleteFrais(f: Frais) {
    const ok = await this.confirm.confirm({
      title: 'Supprimer',
      message: `Supprimer les frais "${f.libelle}" ?`,
    });
    if (!ok) return;
    this.fraisApi.deleteFrais(f._id).subscribe({
      next: () => {
        this.toast.show('Frais supprimé.', 'success');
        this.loadAll();
      },
      error: () => this.toast.show('Erreur lors de la suppression.', 'error'),
    });
  }

  // ── Paiement ──────────────────────────────────────────────────────────
  openPaiement(f: Frais) {
    this.selectedFrais.set(f);
    this.pMontant.set(null);
    this.pMode.set('ESPECES');
    this.pReference.set('');
    this.fraisApi.listPaiements(f._id).subscribe({ next: (p) => this.paiements.set(p) });
  }

  closePaiement() {
    this.selectedFrais.set(null);
    this.paiements.set([]);
  }

  submitPaiement() {
    if (!this.pMontant() || this.pSaving()) return;
    this.pSaving.set(true);
    this.fraisApi
      .enregistrerPaiement({
        fraisId: this.selectedFrais()!._id,
        montant: this.pMontant()!,
        modePaiement: this.pMode(),
        reference: this.pReference() || undefined,
      })
      .subscribe({
        next: () => {
          this.pSaving.set(false);
          this.toast.show('Paiement enregistré.', 'success');
          this.closePaiement();
          this.loadAll();
        },
        error: (err) => {
          this.pSaving.set(false);
          const msg = err?.error?.message ?? 'Erreur lors du paiement.';
          this.toast.show(msg, 'error');
        },
      });
  }

  downloadRecu(paiement: Paiement) {
    this.downloadingId.set(paiement._id);
    this.fraisApi.downloadRecu(paiement._id).subscribe({
      next: (blob) => {
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `recu-${paiement.numeroRecu}.pdf`;
        a.click();
        URL.revokeObjectURL(url);
        this.downloadingId.set(null);
      },
      error: () => {
        this.downloadingId.set(null);
        this.toast.show('Erreur téléchargement.', 'error');
      },
    });
  }

  // ── Utilitaires ───────────────────────────────────────────────────────
  statutLabel(s: StatutFrais): string {
    return { IMPAYE: 'Impayé', PARTIEL: 'Partiel', SOLDE: 'Soldé' }[s] ?? s;
  }

  typeLabel(t: TypeFrais): string {
    return this.TYPES.find((x) => x.value === t)?.label ?? t;
  }

  formatFCFA(n: number): string {
    return n.toLocaleString('fr-FR') + ' FCFA';
  }

  pct(encaisse: number, du: number): number {
    return du > 0 ? Math.round((encaisse / du) * 100) : 0;
  }

  sendRappels() {
    if (this.sendingRappels()) return;
    this.sendingRappels.set(true);
    this.fraisApi.sendRappels(this.anneeScol()).subscribe({
      next: (res) => {
        this.sendingRappels.set(false);
        this.toast.show(`${res.envoyes} rappel(s) SMS envoyé(s).`, 'success');
      },
      error: () => {
        this.sendingRappels.set(false);
        this.toast.show("Erreur lors de l'envoi des rappels.", 'error');
      },
    });
  }
}
