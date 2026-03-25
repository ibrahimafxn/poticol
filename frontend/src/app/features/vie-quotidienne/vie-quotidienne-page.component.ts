import { Component, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AuthService } from '../../core/auth/auth.service';
import { ElevesApiService, Eleve } from '../../core/services/eleves-api.service';
import { VieQuotidienneComponent } from './vie-quotidienne.component';

@Component({
  selector: 'app-vie-quotidienne-page',
  standalone: true,
  imports: [CommonModule, VieQuotidienneComponent],
  template: `
    <div class="vq-page">
      <h2 class="page-title">📋 Comptes rendus journaliers</h2>
      @if (loading()) {
        <p class="loading">Chargement…</p>
      } @else if (eleves().length === 0) {
        <div class="empty-state">
          <svg class="empty-state-svg" viewBox="0 0 120 120" fill="none" xmlns="http://www.w3.org/2000/svg">
            <circle cx="60" cy="45" r="28" fill="#e0e7ff"/>
            <path d="M20 100 Q60 65 100 100" fill="#c7d2fe"/>
            <circle cx="50" cy="40" r="4" fill="#6366f1"/>
            <circle cx="70" cy="40" r="4" fill="#6366f1"/>
            <path d="M50 55 Q60 63 70 55" stroke="#6366f1" stroke-width="2.5" stroke-linecap="round" fill="none"/>
          </svg>
          <p class="empty-state-title">Aucun élève dans votre classe</p>
          <p class="empty-state-sub">Les élèves apparaissent ici une fois assignés à votre section.</p>
        </div>
      } @else {
        <div class="vq-grid">
          @for (eleve of eleves(); track eleve._id) {
            <div>
              <div class="vq-eleve-header">
                <div class="vq-eleve-avatar">{{ initiales(eleve) }}</div>
                <strong>{{ eleve.prenom }} {{ eleve.nom }}</strong>
              </div>
              <app-vie-quotidienne [eleveId]="eleve._id" [elevePrenom]="eleve.prenom" />
            </div>
          }
        </div>
      }
    </div>
  `,
  styles: [`
    .vq-page { max-width: 900px; margin: 0 auto; padding: 1.5rem 1rem; }
    .page-title { font-size: 1.4rem; font-weight: 800; margin-bottom: 1.5rem; }
    .vq-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(340px, 1fr)); gap: 1.5rem; }
    .vq-eleve-header { display: flex; align-items: center; gap: .75rem; margin-bottom: .75rem; }
    .vq-eleve-avatar {
      width: 40px; height: 40px; border-radius: 50%;
      background: linear-gradient(135deg, #60a5fa, #818cf8);
      color: #fff; font-weight: 800; font-size: .95rem;
      display: flex; align-items: center; justify-content: center;
    }
  `],
})
export class VieQuotidiennePageComponent implements OnInit {
  private auth     = inject(AuthService);
  private elevesApi = inject(ElevesApiService);

  readonly ecoleId = this.auth.currentUser()?.ecoleId ?? '';
  eleves  = signal<Eleve[]>([]);
  loading = signal(true);

  ngOnInit(): void {
    this.elevesApi.getEleves(this.ecoleId).subscribe({
      next: (list) => { this.eleves.set(list); this.loading.set(false); },
      error: () => this.loading.set(false),
    });
  }

  initiales(e: Eleve): string {
    return `${e.prenom[0] ?? ''}${e.nom[0] ?? ''}`.toUpperCase();
  }
}
