import { Component, inject, signal, Input, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../../core/auth/auth.service';
import { TranslationService } from '../../core/services/translation.service';
import { VieQuotidienneApiService, VieQuotidienne, Repas, Sieste, Humeur } from '../../core/services/vie-quotidienne-api.service';
import { ToastService } from '../../core/services/toast.service';

@Component({
  selector: 'app-vie-quotidienne',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './vie-quotidienne.component.html',
})
export class VieQuotidienneComponent implements OnInit {
  @Input() eleveId!: string;
  @Input() elevePrenom = '';

  private auth   = inject(AuthService);
  readonly ts    = inject(TranslationService);
  private api    = inject(VieQuotidienneApiService);
  private toast  = inject(ToastService);

  readonly ecoleId = this.auth.currentUser()?.ecoleId ?? '';
  readonly today   = new Date().toISOString().slice(0, 10);

  vq        = signal<VieQuotidienne | null>(null);
  loading   = signal(true);
  saving    = signal(false);

  repas       = signal<Repas | null>(null);
  sieste      = signal<Sieste | null>(null);
  humeur      = signal<Humeur | null>(null);
  commentaire = signal('');

  readonly REPAS_OPTIONS:  { value: Repas;  label: string; icon: string }[] = [
    { value: 'rien', label: 'Rien',  icon: '😞' },
    { value: 'peu',  label: 'Peu',   icon: '😐' },
    { value: 'bien', label: 'Bien',  icon: '😊' },
    { value: 'tout', label: 'Tout',  icon: '😄' },
  ];
  readonly SIESTE_OPTIONS: { value: Sieste; label: string; icon: string }[] = [
    { value: 'aucune',  label: 'Aucune',  icon: '😵' },
    { value: 'courte',  label: 'Courte',  icon: '😴' },
    { value: 'normale', label: 'Normale', icon: '😌' },
    { value: 'longue',  label: 'Longue',  icon: '💤' },
  ];
  readonly HUMEUR_OPTIONS: { value: Humeur; label: string; icon: string }[] = [
    { value: 'triste',  label: 'Triste',  icon: '😢' },
    { value: 'neutre',  label: 'Neutre',  icon: '😐' },
    { value: 'heureux', label: 'Heureux', icon: '😊' },
    { value: 'excite',  label: 'Excité',  icon: '🤩' },
    { value: 'fatigue', label: 'Fatigué', icon: '😪' },
  ];

  ngOnInit(): void {
    this.api.getByEleveDate(this.eleveId, this.today).subscribe({
      next: (data) => {
        if (data) {
          this.vq.set(data);
          this.repas.set(data.repas);
          this.sieste.set(data.sieste);
          this.humeur.set(data.humeur);
          this.commentaire.set(data.commentaire ?? '');
        }
        this.loading.set(false);
      },
      error: () => this.loading.set(false),
    });
  }

  save(): void {
    this.saving.set(true);
    this.api.upsert({
      ecoleId:     this.ecoleId,
      eleveId:     this.eleveId,
      date:        this.today,
      repas:       this.repas(),
      sieste:      this.sieste(),
      humeur:      this.humeur(),
      commentaire: this.commentaire() || null,
    }).subscribe({
      next: (saved) => {
        this.vq.set(saved);
        this.saving.set(false);
        this.toast.success(`Compte rendu de ${this.elevePrenom} enregistré ✅`);
      },
      error: () => {
        this.saving.set(false);
        this.toast.error('Erreur lors de l\'enregistrement');
      },
    });
  }
}
