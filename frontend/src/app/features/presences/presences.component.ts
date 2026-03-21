import { Component, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { finalize } from 'rxjs';
import { PresencesApiService, PresenceStats } from '../../core/services/presences-api.service';
import { AuthService } from '../../core/auth/auth.service';
import { ConfirmService } from '../../core/services/confirm.service';
import { ElevesApiService, Eleve } from '../../core/services/eleves-api.service';


@Component({
  selector: 'app-presences',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './presences.component.html',
})
export class PresencesComponent implements OnInit {
  private presencesApi = inject(PresencesApiService);
  readonly auth = inject(AuthService);
  private confirmSvc = inject(ConfirmService);
  private elevesApi = inject(ElevesApiService);

  readonly ecoleId = this.auth.currentUser()?.ecoleId ?? '';

  selectedDate = signal(new Date().toISOString().slice(0, 10));
  eleves = signal<Eleve[]>([]);
  presences = signal<Record<string, string>>({});
  stats = signal<PresenceStats | null>(null);

  loading = signal(false);
  error = signal<string | null>(null);
  success = signal<string | null>(null);

  readonly statutOptions = ['PRESENT', 'ABSENT', 'JUSTIFIE', 'CANTINE'];

  ngOnInit(): void {
    this.loadEleves();
  }

  loadEleves(): void {
    this.loading.set(true);
    this.error.set(null);

    this.elevesApi
      .getEleves(this.ecoleId)
      .pipe(finalize(() => this.loading.set(false)))
      .subscribe({
        next: (data) => {
          this.eleves.set(data.filter((e) => e.actif));
          const initial: Record<string, string> = {};
          data.filter((e) => e.actif).forEach((e) => (initial[e._id] = 'PRESENT'));
          this.presences.set(initial);
        },
        error: () => this.error.set('Impossible de charger la liste des élèves.'),
      });
  }

  setStatut(eleveId: string, statut: string): void {
    this.presences.update((p) => ({ ...p, [eleveId]: statut }));
  }

  async submitPresences(): Promise<void> {
    const presencesMap = this.presences();
    const entries = this.eleves().map((e) => ({
      eleveId: e._id,
      statut: (presencesMap[e._id] ?? 'PRESENT') as 'PRESENT' | 'ABSENT' | 'JUSTIFIE' | 'CANTINE',
      date: this.selectedDate(),
    }));
    const ok = await this.confirmSvc.confirm({ title: 'Enregistrer les présences', message: `Enregistrer les présences du ${this.selectedDate()} pour ${entries.length} élève(s) ?` });
    if (!ok) return;

    this.loading.set(true);
    this.error.set(null);
    this.success.set(null);

    this.presencesApi
      .saveBulk({ ecoleId: this.ecoleId, date: this.selectedDate(), presences: entries })
      .pipe(finalize(() => this.loading.set(false)))
      .subscribe({
        next: () => {
          this.success.set('Présences enregistrées.');
          this.loadStats();
        },
        error: () => this.error.set("Impossible d'enregistrer les présences."),
      });
  }

  loadStats(): void {
    const today = this.selectedDate();
    this.presencesApi.getStats(this.ecoleId, today, today).subscribe({
      next: (s) => this.stats.set(s),
      error: () => {},
    });
  }
}
