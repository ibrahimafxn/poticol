import { Component, inject, signal, computed, OnDestroy, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { finalize, forkJoin } from 'rxjs';
import { PresencesApiService, PresenceStats, PresenceRecord, SessionPresence, StatEleveRow } from '../../core/services/presences-api.service';
import { exportCsv } from '../../shared/utils/export-csv';
import { AuthService } from '../../core/auth/auth.service';
import { ConfirmService } from '../../core/services/confirm.service';
import { ElevesApiService, Eleve } from '../../core/services/eleves-api.service';
import { NativeUiService } from '../../core/services/native-ui.service';
import { SectionsApiService, Section } from '../../core/services/sections-api.service';
import { TranslationService } from '../../core/services/translation.service';

@Component({
  selector: 'app-presences',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './presences.component.html',
  styleUrls: ['./presences.component.scss'],
})
export class PresencesComponent implements OnInit, OnDestroy {
  private presencesApi = inject(PresencesApiService);
  readonly auth = inject(AuthService);
  readonly ts   = inject(TranslationService);
  private confirmSvc = inject(ConfirmService);
  private nativeUi = inject(NativeUiService);
  private elevesApi = inject(ElevesApiService);
  private sectionsApi = inject(SectionsApiService);
  private readonly cardGestureStart = new Map<string, { x: number; y: number }>();
  private readonly cardTapEligible = new Set<string>();
  private readonly suppressNextCardTap = new Set<string>();
  private sessionGestureStart: { x: number; y: number } | null = null;
  private sessionTransitionTimer: ReturnType<typeof setTimeout> | null = null;

  readonly ecoleId = this.auth.currentUser()?.ecoleId ?? '';

  selectedDate    = signal(new Date().toISOString().slice(0, 10));
  selectedSession = signal<SessionPresence>('matin');
  sessionMeta = computed(() => (
    this.selectedSession() === 'matin'
      ? {
          key: 'matin',
          label: 'Matin',
          icon: '🌅',
          hint: 'Repère bleu-menthe pour la tournée du matin.',
        }
      : {
          key: 'apres-midi',
          label: 'Après-midi',
          icon: '🌤',
          hint: 'Repère orange-doré pour la tournée de l’après-midi.',
        }
  ));
  eleves    = signal<Eleve[]>([]);
  sections  = signal<Section[]>([]);
  presences = signal<Record<string, string>>({});
  notes     = signal<Record<string, string | undefined>>({});
  stats = signal<PresenceStats | null>(null);
  draftStats = computed(() => {
    const counts = { total: this.eleves().length, present: 0, absent: 0, justifie: 0, cantine: 0 };
    const presences = this.presences();

    for (const eleve of this.eleves()) {
      const statut = presences[eleve._id] ?? 'present';
      if (statut === 'present') counts.present += 1;
      if (statut === 'absent') counts.absent += 1;
      if (statut === 'justifie') counts.justifie += 1;
      if (statut === 'cantine') counts.cantine += 1;
    }

    return counts;
  });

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

  historyDate    = signal(new Date().toISOString().slice(0, 10));
  historySession = signal<SessionPresence>('matin');
  historyRecords = signal<import('../../core/services/presences-api.service').PresenceRecord[]>([]);
  historyLoading = signal(false);
  historyError   = signal<string | null>(null);

  // Stats par élève / période
  activeTab       = signal<'saisie' | 'stats' | 'historique'>('saisie');
  statsDateDebut  = signal(new Date(new Date().getFullYear(), new Date().getMonth(), 1).toISOString().slice(0, 10));
  statsDateFin    = signal(new Date().toISOString().slice(0, 10));
  statsRows       = signal<StatEleveRow[]>([]);
  statsLoading    = signal(false);
  statsError      = signal<string | null>(null);

  // Historique par plage
  histoDateDebut  = signal(new Date(new Date().setDate(new Date().getDate() - 6)).toISOString().slice(0, 10));
  histoDateFin    = signal(new Date().toISOString().slice(0, 10));
  histoSession    = signal<SessionPresence | ''>('');
  histoRecords    = signal<(PresenceRecord & { prenom: string; nom: string })[]>([]);
  histoLoading    = signal(false);
  histoError      = signal<string | null>(null);
  sessionSwipePreview = signal<-1 | 0 | 1>(0);
  sessionTransitionDirection = signal<-1 | 0 | 1>(0);

  readonly statutOptions = ['present', 'absent', 'justifie', 'cantine'] as const;

  ngOnInit(): void {
    this.loadEleves();
    this.loadHistory();
  }

  ngOnDestroy(): void {
    if (this.sessionTransitionTimer) clearTimeout(this.sessionTransitionTimer);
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

  nextStatut(current: string, direction: 1 | -1 = 1): (typeof this.statutOptions)[number] {
    const options = [...this.statutOptions];
    const currentIndex = Math.max(options.indexOf(current as (typeof this.statutOptions)[number]), 0);
    const nextIndex = (currentIndex + direction + options.length) % options.length;
    return options[nextIndex];
  }

  cycleStatut(eleveId: string, direction: 1 | -1 = 1): void {
    const current = this.presences()[eleveId] ?? 'present';
    this.setStatut(eleveId, this.nextStatut(current, direction));
    void this.nativeUi.impact('light');
  }

  nextSession(current: SessionPresence, direction: 1 | -1 = 1): SessionPresence {
    const sessions: SessionPresence[] = ['matin', 'apres_midi'];
    const currentIndex = Math.max(sessions.indexOf(current), 0);
    const nextIndex = (currentIndex + direction + sessions.length) % sessions.length;
    return sessions[nextIndex];
  }

  cycleSession(direction: 1 | -1 = 1): void {
    this.selectedSession.set(this.nextSession(this.selectedSession(), direction));
    this.startSessionTransition(direction);
    void this.nativeUi.impact('medium');
  }

  setSession(session: SessionPresence): void {
    if (session === this.selectedSession()) return;
    const direction: 1 | -1 = session === 'apres_midi' ? 1 : -1;
    this.selectedSession.set(session);
    this.startSessionTransition(direction);
    void this.nativeUi.impact('medium');
  }

  handleCardTap(eleveId: string, event: MouseEvent): void {
    if (this.shouldIgnoreCardGesture(event.target)) return;
    if (!this.cardTapEligible.delete(eleveId)) return;
    if (this.suppressNextCardTap.delete(eleveId)) return;
    this.cycleStatut(eleveId, 1);
  }

  onCardPointerDown(event: PointerEvent, eleveId: string): void {
    if (event.pointerType === 'mouse' || this.shouldIgnoreCardGesture(event.target)) return;
    this.cardGestureStart.set(eleveId, { x: event.clientX, y: event.clientY });
    this.cardTapEligible.add(eleveId);
  }

  onCardPointerUp(event: PointerEvent, eleveId: string): void {
    if (event.pointerType === 'mouse' || this.shouldIgnoreCardGesture(event.target)) return;

    const start = this.cardGestureStart.get(eleveId);
    this.cardGestureStart.delete(eleveId);
    if (!start) return;

    const deltaX = event.clientX - start.x;
    const deltaY = event.clientY - start.y;
    const isHorizontalSwipe = Math.abs(deltaX) >= 44 && Math.abs(deltaX) > Math.abs(deltaY) * 1.2;
    if (!isHorizontalSwipe) return;

    this.cardTapEligible.delete(eleveId);
    this.suppressNextCardTap.add(eleveId);
    this.cycleStatut(eleveId, deltaX < 0 ? 1 : -1);
  }

  onCardPointerCancel(eleveId: string): void {
    this.cardGestureStart.delete(eleveId);
    this.cardTapEligible.delete(eleveId);
  }

  onSessionPointerDown(event: PointerEvent): void {
    if (this.activeTab() !== 'saisie') return;
    if (event.pointerType === 'mouse' || this.shouldIgnoreSessionGesture(event.target)) return;
    this.sessionGestureStart = { x: event.clientX, y: event.clientY };
    this.sessionSwipePreview.set(0);
  }

  onSessionPointerMove(event: PointerEvent): void {
    if (this.activeTab() !== 'saisie') return;
    if (event.pointerType === 'mouse') return;

    const start = this.sessionGestureStart;
    if (!start) return;

    const deltaX = event.clientX - start.x;
    const deltaY = event.clientY - start.y;
    const isHorizontalIntent = Math.abs(deltaX) >= 18 && Math.abs(deltaX) > Math.abs(deltaY) * 1.15;
    if (!isHorizontalIntent) {
      this.sessionSwipePreview.set(0);
      return;
    }

    this.sessionSwipePreview.set(deltaX < 0 ? 1 : -1);
  }

  onSessionPointerUp(event: PointerEvent): void {
    if (this.activeTab() !== 'saisie') return;
    if (event.pointerType === 'mouse' || this.shouldIgnoreSessionGesture(event.target)) return;

    const start = this.sessionGestureStart;
    this.sessionGestureStart = null;
    this.sessionSwipePreview.set(0);
    if (!start) return;

    const deltaX = event.clientX - start.x;
    const deltaY = event.clientY - start.y;
    const isHorizontalSwipe = Math.abs(deltaX) >= 72 && Math.abs(deltaX) > Math.abs(deltaY) * 1.4;
    if (!isHorizontalSwipe) return;

    this.cycleSession(deltaX < 0 ? 1 : -1);
  }

  onSessionPointerCancel(): void {
    this.sessionGestureStart = null;
    this.sessionSwipePreview.set(0);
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
    const sessionLabel = this.sessionMeta().label;
    const ok = await this.confirmSvc.confirm({ title: 'Enregistrer les présences', message: `Enregistrer les présences du ${this.selectedDate()} (${sessionLabel}) pour ${entries.length} élève(s) ?` });
    if (!ok) return;

    this.loading.set(true);
    this.error.set(null);
    this.success.set(null);

    const dateEnregistree = this.selectedDate();
    this.presencesApi
      .saveBulk({ ecoleId: this.ecoleId, date: dateEnregistree, session: this.selectedSession(), presences: entries })
      .pipe(finalize(() => this.loading.set(false)))
      .subscribe({
        next: () => {
          this.success.set('Présences enregistrées.');
          void this.nativeUi.success();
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
    this.presencesApi.getByDate(this.ecoleId, requestedDate, this.historySession()).subscribe({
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
        Classe:  eleve?.sectionId ? (sectionMap.get(eleve.sectionId) ?? '') : '',
        Statut:  this.statutLabel(r.statut),
        Note:    r.note ?? '',
      };
    });
    exportCsv(`presences_${this.historyDate()}.csv`, rows);
  }

  // ── Stats par élève (S9-03) ──

  loadStatsEleves(): void {
    this.statsLoading.set(true);
    this.statsError.set(null);
    this.statsRows.set([]);
    this.presencesApi
      .getStatsEleves(this.ecoleId, this.statsDateDebut(), this.statsDateFin())
      .subscribe({
        next:  (rows) => { this.statsRows.set(rows); this.statsLoading.set(false); },
        error: () => { this.statsError.set('Impossible de charger les statistiques.'); this.statsLoading.set(false); },
      });
  }

  // Lignes enrichies avec nom + section, groupées par section
  get statsRowsEnriched(): { sectionNom: string; rows: (StatEleveRow & { prenom: string; nom: string })[] }[] {
    const eleveMap   = new Map(this.eleves().map((e) => [e._id, e]));
    const sectionMap = new Map(this.sections().map((s) => [s._id, s]));

    const grouped = new Map<string, { sectionNom: string; rows: (StatEleveRow & { prenom: string; nom: string })[] }>();
    for (const row of this.statsRows()) {
      const eleve   = eleveMap.get(row.eleveId);
      const section = eleve?.sectionId ? sectionMap.get(eleve.sectionId) : undefined;
      const key     = section?._id ?? '__none__';
      if (!grouped.has(key)) {
        grouped.set(key, { sectionNom: section ? `${section.nom} (${section.niveau})` : 'Sans classe', rows: [] });
      }
      grouped.get(key)!.rows.push({
        ...row,
        prenom: eleve?.prenom ?? '—',
        nom:    eleve?.nom    ?? '—',
      });
    }
    // Tri alphabétique par section
    return [...grouped.values()].sort((a, b) => a.sectionNom.localeCompare(b.sectionNom));
  }

  loadHistorique(): void {
    this.histoLoading.set(true);
    this.histoError.set(null);
    this.presencesApi
      .getHistorique(
        this.ecoleId,
        this.histoDateDebut(),
        this.histoDateFin(),
        this.histoSession() || undefined,
      )
      .subscribe({
        next:  (r) => { this.histoRecords.set(r); this.histoLoading.set(false); },
        error: () => { this.histoError.set('Impossible de charger l\'historique.'); this.histoLoading.set(false); },
      });
  }

  exportHistorique(): void {
    const rows = this.histoRecords().map((r) => ({
      Date:     new Date(r.date).toLocaleDateString('fr-FR'),
      Session:  r.session === 'matin' ? 'Matin' : 'Après-midi',
      Prénom:   r.prenom,
      Nom:      r.nom,
      Statut:   this.statutLabel(r.statut),
      Note:     r.note ?? '',
      'Saisi par': r.saisiPar,
    }));
    exportCsv(`historique_presences_${this.histoDateDebut()}_${this.histoDateFin()}.csv`, rows);
  }

  exportStats(): void {
    const rows = this.statsRowsEnriched.flatMap((g) =>
      g.rows.map((r) => ({
        Classe:      g.sectionNom,
        Prénom:      r.prenom,
        Nom:         r.nom,
        Présents:    r.present,
        Absents:     r.absent,
        Justifiés:   r.justifie,
        Cantine:     r.cantine,
        Total:       r.total,
        '% présence': r.pctPresent,
        '% absence':  r.pctAbsent,
      }))
    );
    exportCsv(`stats_presences_${this.statsDateDebut()}_${this.statsDateFin()}.csv`, rows);
  }

  private shouldIgnoreCardGesture(target: EventTarget | null): boolean {
    return target instanceof Element
      ? Boolean(target.closest('button, input, textarea, select, a, label'))
      : false;
  }

  private shouldIgnoreSessionGesture(target: EventTarget | null): boolean {
    return target instanceof Element
      ? Boolean(target.closest('.pr-eleve-card, .pr-section-card, button, input, textarea, select, a, label'))
      : false;
  }

  private startSessionTransition(direction: 1 | -1): void {
    this.sessionTransitionDirection.set(direction);
    if (this.sessionTransitionTimer) clearTimeout(this.sessionTransitionTimer);
    this.sessionTransitionTimer = setTimeout(() => {
      this.sessionTransitionDirection.set(0);
      this.sessionTransitionTimer = null;
    }, 260);
  }
}
