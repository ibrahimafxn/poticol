import { Component, inject, signal, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../core/auth/auth.service';
import { SectionsApiService, Section } from '../../core/services/sections-api.service';
import { PointageApiService, PointageEntry } from '../../core/services/pointage-api.service';

@Component({
  selector: 'app-pointage',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './pointage.component.html',
  styleUrl: './pointage.component.scss',
})
export class PointageComponent implements OnInit, OnDestroy {
  private auth        = inject(AuthService);
  private sectionsApi = inject(SectionsApiService);
  private pointageApi = inject(PointageApiService);

  sections          = signal<Section[]>([]);
  selectedSectionId = signal<string | null>(null);
  entries           = signal<PointageEntry[]>([]);
  loading           = signal(false);
  error             = signal<string | null>(null);

  today = signal(this.todayStr());
  clock = signal(this.currentTime());

  private clockTimer?: ReturnType<typeof setInterval>;
  private saving = new Set<string>();

  ngOnInit(): void {
    this.clockTimer = setInterval(() => this.clock.set(this.currentTime()), 30_000);
    const ecoleId = this.auth.currentUser()?.ecoleId;
    if (!ecoleId) return;
    this.sectionsApi.getByEcole(ecoleId).subscribe({
      next: (list) => {
        this.sections.set(list.filter(s => s.active));
        if (list.length > 0) this.selectSection(list[0]._id);
      },
    });
  }

  ngOnDestroy(): void {
    clearInterval(this.clockTimer);
  }

  selectSection(sectionId: string): void {
    this.selectedSectionId.set(sectionId);
    this.load();
  }

  load(): void {
    const sectionId = this.selectedSectionId();
    if (!sectionId) return;
    this.loading.set(true);
    this.error.set(null);
    this.pointageApi.getBySection(sectionId, this.today()).subscribe({
      next: (list) => { this.entries.set(list); this.loading.set(false); },
      error: () => { this.error.set('Impossible de charger le pointage.'); this.loading.set(false); },
    });
  }

  pointerArrivee(eleveId: string): void {
    if (this.saving.has(eleveId + 'A')) return;
    this.saving.add(eleveId + 'A');
    this.pointageApi.pointerArrivee(eleveId, this.today()).subscribe({
      next: () => { this.saving.delete(eleveId + 'A'); this.load(); },
      error: () => this.saving.delete(eleveId + 'A'),
    });
  }

  pointerDepart(eleveId: string): void {
    if (this.saving.has(eleveId + 'D')) return;
    this.saving.add(eleveId + 'D');
    this.pointageApi.pointerDepart(eleveId, this.today()).subscribe({
      next: () => { this.saving.delete(eleveId + 'D'); this.load(); },
      error: () => this.saving.delete(eleveId + 'D'),
    });
  }

  reset(eleveId: string): void {
    this.pointageApi.reset(eleveId, this.today()).subscribe({ next: () => this.load() });
  }

  isSaving(eleveId: string, type: 'A' | 'D'): boolean {
    return this.saving.has(eleveId + type);
  }

  initiales(e: PointageEntry): string {
    return `${e.prenom[0] ?? ''}${e.nom[0] ?? ''}`.toUpperCase();
  }

  statut(e: PointageEntry): 'absent' | 'present' | 'parti' {
    if (!e.heureArrivee) return 'absent';
    if (e.heureDepart)   return 'parti';
    return 'present';
  }

  private todayStr(): string {
    return new Date().toISOString().slice(0, 10);
  }

  private currentTime(): string {
    const d = new Date();
    return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
  }

  get canReset(): boolean {
    return this.auth.hasRole('DIRECTEUR') || this.auth.hasRole('ADMIN');
  }

  // Stats
  get nbPresents():  number { return this.entries().filter(e => e.heureArrivee && !e.heureDepart).length; }
  get nbPartis():    number { return this.entries().filter(e => !!e.heureDepart).length; }
  get nbAbsents():   number { return this.entries().filter(e => !e.heureArrivee).length; }
}
