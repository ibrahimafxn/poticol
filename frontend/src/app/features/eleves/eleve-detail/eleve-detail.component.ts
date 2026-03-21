import { Component, inject, signal, OnInit, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { ElevesApiService, Eleve } from '../../../core/services/eleves-api.service';

@Component({
  selector: 'app-eleve-detail',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './eleve-detail.component.html',
})
export class EleveDetailComponent implements OnInit {
  @Input() id!: string;

  private elevesApi = inject(ElevesApiService);

  eleve = signal<Eleve | null>(null);
  loading = signal(false);
  error = signal<string | null>(null);

  ngOnInit() {
    this.loadEleve();
  }

  loadEleve() {
    if (!this.id) return;

    this.loading.set(true);
    this.error.set(null);

    this.elevesApi.getEleve(this.id).subscribe({
      next: (data) => {
        this.eleve.set(data);
        this.loading.set(false);
      },
      error: () => {
        this.error.set('Impossible de charger le dossier de cet élève.');
        this.loading.set(false);
      },
    });
  }
}
