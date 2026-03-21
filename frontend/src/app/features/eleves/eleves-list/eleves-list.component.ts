import { Component, inject, signal, computed, OnInit } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CommonModule } from '@angular/common';
import { finalize } from 'rxjs';
import { ElevesApiService, Eleve } from '../../../core/services/eleves-api.service';
import { AuthService } from '../../../core/auth/auth.service';

// TODO Sprint 1 : récupérer ecoleId depuis le profil utilisateur (JWT claim)
const ECOLE_ID_PLACEHOLDER = 'ecole-id-from-jwt';

@Component({
  selector: 'app-eleves-list',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './eleves-list.component.html',
})
export class ElevesListComponent implements OnInit {
  private elevesApi = inject(ElevesApiService);
  readonly auth = inject(AuthService);

  eleves = signal<Eleve[]>([]);
  loading = signal(false);
  error = signal<string | null>(null);

  elevesActifs = computed(() => this.eleves().filter((e) => e.actif));

  ngOnInit() {
    this.loadEleves();
  }

  loadEleves() {
    this.loading.set(true);
    this.error.set(null);

    this.elevesApi
      .getEleves(ECOLE_ID_PLACEHOLDER)
      .pipe(finalize(() => this.loading.set(false)))
      .subscribe({
        next: (data) => this.eleves.set(data),
        error: () => this.error.set('Impossible de charger la liste des élèves.'),
      });
  }
}
