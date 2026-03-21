import { Component, inject, signal, computed, OnInit } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CommonModule } from '@angular/common';
import { finalize } from 'rxjs';
import { ElevesApiService, Eleve, CreateElevePayload, Genre } from '../../../core/services/eleves-api.service';
import { AuthService } from '../../../core/auth/auth.service';
import { ConfirmService } from '../../../core/services/confirm.service';

@Component({
  selector: 'app-eleves-list',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './eleves-list.component.html',
})
export class ElevesListComponent implements OnInit {
  private elevesApi = inject(ElevesApiService);
  readonly auth = inject(AuthService);
  private confirmSvc = inject(ConfirmService);

  eleves    = signal<Eleve[]>([]);
  loading   = signal(false);
  saving    = signal(false);
  error     = signal<string | null>(null);
  showForm  = signal(false);

  // Champs du formulaire
  prenom        = signal('');
  nom           = signal('');
  dateNaissance = signal('');
  genre         = signal<Genre>('Garçon');

  readonly genreOptions: Genre[] = ['Garçon', 'Fille'];

  elevesActifs = computed(() => this.eleves().filter((e) => e.actif));

  ngOnInit() {
    this.loadEleves();
  }

  loadEleves() {
    this.loading.set(true);
    this.error.set(null);
    this.elevesApi
      .getEleves(this.auth.currentUser()?.ecoleId ?? '')
      .pipe(finalize(() => this.loading.set(false)))
      .subscribe({
        next: (data) => this.eleves.set(data),
        error: () => this.error.set('Impossible de charger la liste des élèves.'),
      });
  }

  openForm() {
    this.prenom.set('');
    this.nom.set('');
    this.dateNaissance.set('');
    this.genre.set('Garçon');
    this.showForm.set(true);
  }

  async createEleve() {
    if (!this.prenom() || !this.nom() || !this.dateNaissance()) return;
    const ok = await this.confirmSvc.confirm({
      title: 'Créer un élève',
      message: `Créer le dossier de ${this.prenom()} ${this.nom()} ?`,
    });
    if (!ok) return;
    this.saving.set(true);
    const payload: CreateElevePayload = {
      ecoleId:       this.auth.currentUser()?.ecoleId ?? '',
      prenom:        this.prenom(),
      nom:           this.nom(),
      dateNaissance: this.dateNaissance(),
      genre:         this.genre(),
    };
    this.elevesApi
      .createEleve(payload)
      .pipe(finalize(() => this.saving.set(false)))
      .subscribe({
        next: (eleve) => {
          this.eleves.update((list) => [...list, eleve]);
          this.showForm.set(false);
        },
        error: () => this.error.set('Erreur lors de la création de l\'élève.'),
      });
  }
}
