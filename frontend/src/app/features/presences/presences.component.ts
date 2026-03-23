import { Component, inject, signal, computed, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { finalize, forkJoin } from 'rxjs';
import { PresencesApiService, PresenceStats } from '../../core/services/presences-api.service';
import { exportCsv } from '../../shared/utils/export-csv';
import { AuthService } from '../../core/auth/auth.service';
import { ConfirmService } from '../../core/services/confirm.service';
import { ElevesApiService, Eleve } from '../../core/services/eleves-api.service';
import { SectionsApiService, Section } from '../../core/services/sections-api.service';
import { TranslationService } from '../../core/services/translation.service';

@Component({
  selector: 'app-presences',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './presences.component.html',
})
export class PresencesComponent implements OnInit {
  private presencesApi = inject(PresencesApiService);
  readonly auth = inject(AuthService);
  readonly ts   = inject(TranslationService);
  private confirmSvc = inject(ConfirmService);
  private elevesApi = inject(ElevesApiService);
  private sectionsApi = inject(SectionsApiService);

  readonly ecoleId = this.auth.currentUser()?.ecoleId ?? '';

  selectedDate = signal(new Date().toISOString().slice(0, 10));
  eleves = signal<Eleve[]>([]);
  sections = signal<Section[]>([]);
  presences = signal<Record<string, string>>({});
  notes = signal<Record<string, string | undefined>>({});
  stats = signal<PresenceStats | null>(null);

  elevesParSection = computed(() => {
    const sectionMap = new Map(this.sections().map((s) => [s._id, s]));
    const groups = new Map<string, { label: string; niveau: string; eleves: Eleve[] }>();

    for (const eleve of this.eleves()) {
      const key = eleve.sectionId ?? '__none__';
      if (!groups.has(key)) {
        const section = eleve.sectionId ? sectionMap.get(eleve.sectionId) : undefined;
        groups.set(key, {
          label: section ? `${section.nom} (${section.niveau})` : 'Sans section',
          niveau: section?.niveau ?? 'ZZ',
          eleves: [],
        });
      }
      groups.get(key)!.eleves.push(eleve);
    }

    return [...groups.values()].sort((a, b) => a.niveau.localeCompare(b.niveau));
  });

  loading = signal(false);
  error = signal<string | null>(null);
  success = signal<string | null>(null);

  historyDate = signal(new Date().toISOString().slice(0, 10));
  historyRecords = signal<import('../../core/services/presences-api.service').PresenceRecord[]>([]);
  historyLoading = signal(false);
  historyError = signal<string | null>(null);

  readonly statutOptions = ['present', 'absent', 'justifie', 'cantine'] as const;

  ngOnInit(): void {
    this.loadEleves();
    this.loadHistory();
  }

  loadEleves(): void {
    this.loading.set(true);
    this.error.set(null);

    forkJoin({
      eleves: this.elevesApi.getEleves(this.ecoleId),
      sections: this.sectionsApi.getByEcole(this.ecoleId),
    })
      .pipe(finalize(() => this.loading.set(false)))
      .subscribe({
        next: ({ eleves, sections }) => {
          this.sections.set(sections);
          const actifs = eleves.filter((e) => e.actif);
          this.eleves.set(actifs);
          const initial: Record<string, string> = {};
          actifs.forEach((e) => (initial[e._id] = 'present'));
          this.presences.set(initial);
        },
        error: () => this.error.set('Impossible de charger la liste des élèves.'),
      });
  }

  setStatut(eleveId: string, statut: string): void {
    this.presences.update((p) => ({ ...p, [eleveId]: statut }));
  }

  setAllStatut(statut: string, eleveIds?: string[]): void {
    const ids = eleveIds ?? this.eleves().map((e) => e._id);
    this.presences.update((p) => {
      const updated = { ...p };
      ids.forEach((id) => (updated[id] = statut));
      return updated;
    });
  }

  setNote(eleveId: string, note: string): void {
    this.notes.update((n) => ({ ...n, [eleveId]: note }));
  }

  async submitPresences(): Promise<void> {
    const presencesMap = this.presences();
    const notesMap = this.notes();
    const entries = this.eleves().map((e) => ({
      eleveId: e._id,
      statut: (presencesMap[e._id] ?? 'present') as 'present' | 'absent' | 'justifie' | 'cantine',
      ...(notesMap[e._id] ? { note: notesMap[e._id] } : {}),
    }));
    const ok = await this.confirmSvc.confirm({ title: 'Enregistrer les présences', message: `Enregistrer les présences du ${this.selectedDate()} pour ${entries.length} élève(s) ?` });
    if (!ok) return;

    this.loading.set(true);
    this.error.set(null);
    this.success.set(null);

    const dateEnregistree = this.selectedDate();
    this.presencesApi
      .saveBulk({ ecoleId: this.ecoleId, date: dateEnregistree, presences: entries })
      .pipe(finalize(() => this.loading.set(false)))
      .subscribe({
        next: () => {
          this.success.set('Présences enregistrées.');
          this.loadStats();
          // Synchroniser l'historique si la date correspond
          this.historyDate.set(dateEnregistree);
          this.loadHistory(dateEnregistree);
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

  loadHistory(date?: string): void {
    if (date) this.historyDate.set(date);
    const requestedDate = this.historyDate();
    this.historyLoading.set(true);
    this.historyError.set(null);
    this.presencesApi.getByDate(this.ecoleId, requestedDate).subscribe({
      next: (records) => {
        // Ignorer les réponses obsolètes (changement de date rapide)
        if (this.historyDate() !== requestedDate) return;
        this.historyRecords.set(records);
        this.historyLoading.set(false);
      },
      error: () => {
        this.historyError.set('Impossible de charger l\'historique.');
        this.historyLoading.set(false);
      },
    });
  }

  statutLabel(statut: string): string {
    const map: Record<string, string> = {
      present:  this.ts.t('presences.present'),
      absent:   this.ts.t('presences.absent'),
      justifie: this.ts.t('presences.justifie'),
      cantine:  this.ts.t('presences.cantine'),
    };
    return map[statut] ?? statut;
  }

  eleveNom(eleveId: string): string {
    const e = this.eleves().find((el) => el._id === eleveId);
    return e ? `${e.prenom} ${e.nom}` : eleveId;
  }

  exportHistory(): void {
    const sectionMap = new Map(this.sections().map((s) => [s._id, s.nom]));
    const eleveMap   = new Map(this.eleves().map((e) => [e._id, e]));
    const rows = this.historyRecords().map((r) => {
      const eleve = eleveMap.get(r.eleveId);
      return {
        Date:    r.date,
        Prénom:  eleve?.prenom ?? '',
        Nom:     eleve?.nom ?? '',
        Section: eleve?.sectionId ? (sectionMap.get(eleve.sectionId) ?? '') : '',
        Statut:  this.statutLabel(r.statut),
        Note:    r.note ?? '',
      };
    });
    exportCsv(`presences_${this.historyDate()}.csv`, rows);
  }
}
