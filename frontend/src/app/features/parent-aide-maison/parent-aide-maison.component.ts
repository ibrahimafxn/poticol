import { CommonModule, Location } from '@angular/common';
import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { catchError, finalize, of } from 'rxjs';
import { AuthService } from '../../core/auth/auth.service';
import {
  AideMaisonApiService,
  RecommandationParent,
  StatutFeedbackAideMaison,
} from '../../core/services/aide-maison-api.service';
import { Eleve, ElevesApiService } from '../../core/services/eleves-api.service';

@Component({
  selector: 'app-parent-aide-maison',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './parent-aide-maison.component.html',
  styleUrls: ['./parent-aide-maison.component.scss'],
})
export class ParentAideMaisonComponent implements OnInit {
  private readonly auth = inject(AuthService);
  private readonly elevesApi = inject(ElevesApiService);
  private readonly aideMaisonApi = inject(AideMaisonApiService);
  private readonly location = inject(Location);

  readonly ecoleId = this.auth.currentUser()?.ecoleId ?? '';
  private readonly cacheTtl = 24 * 60 * 60 * 1000;

  enfants = signal<Eleve[]>([]);
  selectedChildId = signal('');
  recommandations = signal<RecommandationParent[]>([]);
  expandedId = signal<string | null>(null);
  loading = signal(true);
  syncLoading = signal(false);
  error = signal<string | null>(null);
  success = signal<string | null>(null);
  pendingFeedbackId = signal<string | null>(null);

  selectedChild = computed(
    () => this.enfants().find((enfant) => enfant._id === this.selectedChildId()) ?? null,
  );

  stats = computed(() => {
    const recos = this.recommandations();
    return {
      total: recos.length,
      done: recos.filter((r) => r.feedback?.statut === 'termine').length,
      minutes: recos.reduce((sum, r) => sum + (r.guide?.dureeMinutes ?? 0), 0),
    };
  });

  ngOnInit(): void {
    this.loadChildren();
  }

  goBack(): void {
    this.location.back();
  }

  onChildChange(childId: string): void {
    if (!childId || childId === this.selectedChildId()) return;
    this.selectedChildId.set(childId);
    this.loadGuides(childId);
  }

  toggle(recoId: string): void {
    this.expandedId.set(this.expandedId() === recoId ? null : recoId);
  }

  mark(reco: RecommandationParent, statut: StatutFeedbackAideMaison): void {
    this.pendingFeedbackId.set(reco._id);
    this.success.set(null);
    this.aideMaisonApi
      .recordFeedback(reco._id, statut)
      .pipe(finalize(() => this.pendingFeedbackId.set(null)))
      .subscribe({
        next: (feedback) => {
          this.recommandations.update((list) =>
            list.map((item) => (item._id === reco._id ? { ...item, feedback } : item)),
          );
          this.saveGuidesToCache(this.selectedChildId(), this.recommandations());
          this.success.set(this.feedbackMessage(statut));
        },
        error: () => {
          this.error.set("Impossible d'enregistrer le retour pour le moment.");
        },
      });
  }

  feedbackLabel(statut: string | null | undefined): string {
    switch (statut) {
      case 'termine':
        return 'Activité faite';
      case 'utile':
        return 'Utile';
      case 'difficile':
        return 'Difficile';
      case 'vu':
        return 'Vu';
      default:
        return 'À faire';
    }
  }

  formatDate(value: string | null): string {
    if (!value) return 'Date non renseignée';
    return new Date(value).toLocaleDateString('fr-FR', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    });
  }

  private loadChildren(): void {
    this.loading.set(true);
    this.error.set(null);
    this.elevesApi.getEleves(this.ecoleId).subscribe({
      next: (enfants) => {
        this.enfants.set(enfants);
        const selected = enfants[0]?._id ?? '';
        this.selectedChildId.set(selected);
        if (selected) this.loadGuides(selected);
        else this.loading.set(false);
      },
      error: () => {
        this.error.set('Impossible de charger les enfants rattaches a ce compte.');
        this.loading.set(false);
      },
    });
  }

  private loadGuides(childId: string): void {
    const cached = this.loadGuidesFromCache(childId);
    if (cached) {
      this.recommandations.set(cached);
      this.loading.set(false);
      this.syncGuides(childId);
      return;
    }
    this.loading.set(true);
    this.syncGuides(childId, true);
  }

  private syncGuides(childId: string, showLoading = false): void {
    this.syncLoading.set(true);
    this.aideMaisonApi
      .getForParent(childId)
      .pipe(
        catchError(() => {
          if (showLoading) {
            this.error.set("Impossible de charger l'aide maison.");
          }
          return of<RecommandationParent[]>([]);
        }),
        finalize(() => {
          this.syncLoading.set(false);
          this.loading.set(false);
        }),
      )
      .subscribe((list) => {
        if (list.length > 0 || showLoading) {
          this.recommandations.set(list);
          this.saveGuidesToCache(childId, list);
          this.expandedId.set(list[0]?._id ?? null);
        }
      });
  }

  private feedbackMessage(statut: StatutFeedbackAideMaison): string {
    if (statut === 'termine') return 'Activité enregistrée.';
    if (statut === 'utile') return 'Retour utile enregistré.';
    if (statut === 'difficile') return 'Retour transmis à l’école.';
    return 'Guide marqué comme vu.';
  }

  private cacheKey(childId: string): string {
    const user = this.auth.currentUser();
    return `aide-maison:${user?.ecoleId ?? 'ecole'}:${user?.userId ?? 'parent'}:${childId}`;
  }

  private loadGuidesFromCache(childId: string): RecommandationParent[] | null {
    try {
      const raw = localStorage.getItem(this.cacheKey(childId));
      if (!raw) return null;
      const parsed = JSON.parse(raw) as { list: RecommandationParent[]; timestamp: number };
      if (Date.now() - parsed.timestamp > this.cacheTtl) {
        localStorage.removeItem(this.cacheKey(childId));
        return null;
      }
      return parsed.list;
    } catch {
      localStorage.removeItem(this.cacheKey(childId));
      return null;
    }
  }

  private saveGuidesToCache(childId: string, list: RecommandationParent[]): void {
    try {
      localStorage.setItem(this.cacheKey(childId), JSON.stringify({ list, timestamp: Date.now() }));
    } catch {
      // ignore storage failures
    }
  }
}
