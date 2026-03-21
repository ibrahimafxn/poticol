import { Component, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { finalize } from 'rxjs';
import { AgendaApiService, Evenement } from '../../core/services/agenda-api.service';
import { AuthService } from '../../core/auth/auth.service';
import { ConfirmService } from '../../core/services/confirm.service';


@Component({
  selector: 'app-agenda',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './agenda.component.html',
})
export class AgendaComponent implements OnInit {
  private agendaApi = inject(AgendaApiService);
  readonly auth = inject(AuthService);
  private confirmSvc = inject(ConfirmService);

  readonly ecoleId = this.auth.currentUser()?.ecoleId ?? '';

  evenements = signal<Evenement[]>([]);
  showForm = signal(false);

  titre = signal('');
  description = signal('');
  dateDebut = signal('');
  dateFin = signal('');
  type = signal<'REUNION' | 'SORTIE' | 'CONGE' | 'EXAMEN' | 'AUTRE'>('AUTRE');
  visibleParents = signal(true);

  loading = signal(false);
  error = signal<string | null>(null);
  success = signal<string | null>(null);

  readonly typeOptions: Array<'REUNION' | 'SORTIE' | 'CONGE' | 'EXAMEN' | 'AUTRE'> = [
    'REUNION',
    'SORTIE',
    'CONGE',
    'EXAMEN',
    'AUTRE',
  ];

  ngOnInit(): void {
    this.loadEvenements();
  }

  loadEvenements(): void {
    this.loading.set(true);
    this.error.set(null);

    this.agendaApi
      .getByEcole(this.ecoleId)
      .pipe(finalize(() => this.loading.set(false)))
      .subscribe({
        next: (data) => this.evenements.set(data),
        error: () => this.error.set('Impossible de charger les événements.'),
      });
  }

  async createEvenement(): Promise<void> {
    if (!this.titre() || !this.dateDebut() || !this.dateFin()) return;
    const ok = await this.confirmSvc.confirm({
      title: 'Créer un événement',
      message: `Créer l'événement "${this.titre()}" ?`,
    });
    if (!ok) return;

    this.loading.set(true);
    this.error.set(null);
    this.success.set(null);

    this.agendaApi
      .create({
        ecoleId: this.ecoleId,
        titre: this.titre(),
        description: this.description(),
        dateDebut: this.dateDebut(),
        dateFin: this.dateFin(),
        type: this.type(),
        visibleParents: this.visibleParents(),
      })
      .pipe(finalize(() => this.loading.set(false)))
      .subscribe({
        next: () => {
          this.success.set('Événement créé.');
          this.titre.set('');
          this.description.set('');
          this.dateDebut.set('');
          this.dateFin.set('');
          this.showForm.set(false);
          this.loadEvenements();
        },
        error: () => this.error.set("Impossible de créer l'événement."),
      });
  }

  async removeEvenement(id: string): Promise<void> {
    const ok = await this.confirmSvc.confirm({
      title: 'Supprimer l\'événement',
      message: 'Supprimer définitivement cet événement ?',
      confirmLabel: 'Supprimer',
      type: 'danger',
    });
    if (!ok) return;
    this.agendaApi.remove(id).subscribe({
      next: () => this.evenements.update((evs) => evs.filter((e) => e._id !== id)),
      error: () => this.error.set("Impossible de supprimer l'événement."),
    });
  }
}
