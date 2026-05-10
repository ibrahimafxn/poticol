import { Component, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { SubscriptionsApiService } from '../../core/services/subscriptions-api.service';

@Component({
  selector: 'app-abonnement-confirmation',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './abonnement-confirmation.component.html',
  styleUrls: ['./abonnement-confirmation.component.scss'],
})
export class AbonnementConfirmationComponent implements OnInit {
  private readonly router = inject(Router);
  private readonly api    = inject(SubscriptionsApiService);

  statut  = signal<'loading' | 'active' | 'pending' | 'error'>('loading');
  dateFin = signal<string | null>(null);

  async ngOnInit() {
    try {
      const sub = await this.api.statut();
      if (sub.statut === 'active') {
        this.dateFin.set(sub.dateFin ?? null);
        this.statut.set('active');
      } else {
        this.statut.set('pending');
      }
    } catch {
      this.statut.set('error');
    }
  }

  allerTableauDeBord() {
    this.router.navigate(['/dashboard']);
  }

  allerAbonnement() {
    this.router.navigate(['/abonnement']);
  }

  formatDate(d: string | null): string {
    if (!d) return '—';
    return new Date(d).toLocaleDateString('fr-FR', { day: '2-digit', month: 'long', year: 'numeric' });
  }
}
