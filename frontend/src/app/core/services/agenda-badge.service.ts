import { Injectable, inject, signal } from '@angular/core';
import { AgendaApiService, Evenement } from './agenda-api.service';

const LS_KEY = 'agendaSeenIds';

@Injectable({ providedIn: 'root' })
export class AgendaBadgeService {
  private agendaApi = inject(AgendaApiService);

  readonly count = signal(0);

  private getSeenIds(): Set<string> {
    try {
      return new Set(JSON.parse(localStorage.getItem(LS_KEY) ?? '[]') as string[]);
    } catch {
      return new Set();
    }
  }

  refresh(ecoleId: string): void {
    const today = new Date().toISOString().slice(0, 10);
    const in90 = new Date(Date.now() + 90 * 86400_000).toISOString().slice(0, 10);
    this.agendaApi.getByEcole(ecoleId, today, in90).subscribe({
      next: (evts) => {
        const seen = this.getSeenIds();
        const unseen = evts.filter((e) => e.visibleParents && !seen.has(e._id));
        this.count.set(unseen.length);
      },
      error: () => {},
    });
  }

  /** À appeler quand le parent visite l'agenda */
  markAllAsSeen(evts: Evenement[]): void {
    const ids = evts.map((e) => e._id);
    localStorage.setItem(LS_KEY, JSON.stringify(ids));
    this.count.set(0);
  }
}
