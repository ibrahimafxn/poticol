import { Component, inject, signal, OnInit, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import { finalize } from 'rxjs';
import { ElevesApiService, Eleve, Genre } from '../../../core/services/eleves-api.service';
import { AuthService } from '../../../core/auth/auth.service';
import { ConfirmService } from '../../../core/services/confirm.service';

@Component({
  selector: 'app-eleve-detail',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './eleve-detail.component.html',
})
export class EleveDetailComponent implements OnInit {
  @Input() id!: string;

  private elevesApi  = inject(ElevesApiService);
  private router     = inject(Router);
  readonly auth      = inject(AuthService);
  private confirmSvc = inject(ConfirmService);

  eleve    = signal<Eleve | null>(null);
  loading  = signal(false);
  saving   = signal(false);
  deleting = signal(false);
  error    = signal<string | null>(null);
  editMode = signal(false);

  // Champs d'édition
  prenom        = signal('');
  nom           = signal('');
  dateNaissance = signal('');
  genre         = signal<Genre>('Garçon');

  readonly genreOptions: Genre[] = ['Garçon', 'Fille'];

  ngOnInit() {
    this.loadEleve();
  }

  loadEleve() {
    if (!this.id) return;
    this.loading.set(true);
    this.elevesApi.getEleve(this.id).subscribe({
      next: (data) => { this.eleve.set(data); this.loading.set(false); },
      error: () => { this.error.set('Impossible de charger le dossier.'); this.loading.set(false); },
    });
  }

  startEdit() {
    const e = this.eleve();
    if (!e) return;
    this.prenom.set(e.prenom);
    this.nom.set(e.nom);
    this.dateNaissance.set(e.dateNaissance.slice(0, 10));
    this.genre.set(e.genre);
    this.editMode.set(true);
  }

  async saveEdit() {
    const ok = await this.confirmSvc.confirm({
      title: 'Sauvegarder les modifications',
      message: `Modifier le dossier de ${this.prenom()} ${this.nom()} ?`,
    });
    if (!ok) return;
    this.saving.set(true);
    this.elevesApi
      .updateEleve(this.id, {
        prenom:        this.prenom(),
        nom:           this.nom(),
        dateNaissance: this.dateNaissance(),
        genre:         this.genre(),
      })
      .pipe(finalize(() => this.saving.set(false)))
      .subscribe({
        next: (updated) => { this.eleve.set(updated); this.editMode.set(false); },
        error: () => this.error.set('Erreur lors de la modification.'),
      });
  }

  async archiver() {
    const e = this.eleve();
    const ok = await this.confirmSvc.confirm({
      title: 'Archiver l\'élève',
      message: `Archiver le dossier de ${e?.prenom} ${e?.nom} ? Cette action est irréversible.`,
      confirmLabel: 'Archiver',
      type: 'danger',
    });
    if (!ok) return;
    this.deleting.set(true);
    this.elevesApi
      .archiveEleve(this.id)
      .pipe(finalize(() => this.deleting.set(false)))
      .subscribe({
        next: () => void this.router.navigate(['/eleves']),
        error: () => this.error.set('Erreur lors de l\'archivage.'),
      });
  }
}
