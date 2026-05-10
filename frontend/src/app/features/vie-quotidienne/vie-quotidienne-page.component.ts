import { Component, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../core/auth/auth.service';
import { ElevesApiService, Eleve } from '../../core/services/eleves-api.service';
import { VieQuotidienneComponent } from './vie-quotidienne.component';

@Component({
  selector: 'app-vie-quotidienne-page',
  standalone: true,
  imports: [CommonModule, RouterLink, VieQuotidienneComponent],
  template: `
    <div class="vqp-page">

      <header class="vqp-hero">
        <a routerLink="/tableau-de-bord-enseignant" class="vqp-hero__back">← Tableau de bord</a>
        <h1 class="vqp-hero__title">📋 Comptes rendus journaliers</h1>
        <p class="vqp-hero__sub">Renseignez le repas, la sieste et l'humeur de chaque élève</p>
      </header>

      <div class="vqp-body">
        @if (loading()) {
          <div class="vqp-loading">Chargement…</div>
        } @else if (eleves().length === 0) {
          <div class="vqp-empty">
            <div class="vqp-empty__icon">📭</div>
            <p>Aucun élève dans votre classe.</p>
            <small>Les élèves apparaissent ici une fois assignés à votre section.</small>
          </div>
        } @else {
          <div class="vqp-grid">
            @for (eleve of eleves(); track eleve._id) {
              <div>
                <div class="vqp-eleve-header">
                  <div class="vqp-eleve-avatar vqp-eleve-avatar--{{ eleve.genre === 'Fille' ? 'fille' : 'garcon' }}">
                    {{ initiales(eleve) }}
                  </div>
                  <strong class="vqp-eleve-name">{{ eleve.prenom }} {{ eleve.nom }}</strong>
                </div>
                <app-vie-quotidienne [eleveId]="eleve._id" [elevePrenom]="eleve.prenom" />
              </div>
            }
          </div>
        }
      </div>
    </div>
  `,
  styles: [`
    .vqp-page { background: #f1f5f9; min-height: 100vh; padding-bottom: 3rem; }

    .vqp-hero {
      background: linear-gradient(135deg, #134e4a 0%, #0d9488 60%, #0891b2 100%);
      padding: 1.5rem 1.5rem 2.5rem;
      color: #fff;
      position: relative;
      overflow: hidden;
    }
    .vqp-hero::before {
      content: '';
      position: absolute; inset: 0;
      background: radial-gradient(circle at 80% 20%, rgba(94,234,212,.18) 0%, transparent 50%);
      pointer-events: none;
    }
    .vqp-hero__back {
      display: inline-flex; align-items: center;
      color: rgba(255,255,255,.7); text-decoration: none;
      font-size: .8rem; font-weight: 600; margin-bottom: .85rem;
      position: relative; transition: color .15s;
    }
    .vqp-hero__back:hover { color: #fff; }
    .vqp-hero__title {
      font-size: 1.5rem; font-weight: 900; margin: 0 0 .2rem;
      letter-spacing: -.02em; color: #fff; position: relative;
    }
    .vqp-hero__sub {
      font-size: .82rem; color: rgba(255,255,255,.65); margin: 0; position: relative;
    }

    .vqp-body {
      max-width: 900px; margin: -1.25rem auto 0; padding: 0 1.5rem; position: relative;
    }

    .vqp-loading {
      text-align: center; color: #94a3b8; padding: 3rem; font-size: .9rem;
    }

    .vqp-empty {
      background: #fff; border-radius: 12px;
      box-shadow: 0 1px 4px rgba(15,23,42,.06), 0 4px 16px rgba(15,23,42,.08);
      padding: 3rem 2rem; text-align: center;
    }
    .vqp-empty__icon { font-size: 3rem; margin-bottom: .75rem; }
    .vqp-empty p { font-weight: 700; color: #0f172a; margin: 0 0 .25rem; }
    .vqp-empty small { color: #94a3b8; font-size: .82rem; }

    .vqp-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(340px, 1fr));
      gap: 1.25rem;
    }

    .vqp-eleve-header {
      display: flex; align-items: center; gap: .75rem; margin-bottom: .6rem;
    }

    .vqp-eleve-avatar {
      width: 38px; height: 38px; border-radius: 50%;
      background: linear-gradient(135deg, #60a5fa, #818cf8);
      color: #fff; font-weight: 800; font-size: .88rem;
      display: flex; align-items: center; justify-content: center;
      flex-shrink: 0;
    }
    .vqp-eleve-avatar--fille { background: linear-gradient(135deg, #f9a8d4, #c084fc); }

    .vqp-eleve-name { font-size: .92rem; font-weight: 700; color: #0f172a; }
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
