import { Component, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../core/auth/auth.service';
import { TranslationService } from '../../core/services/translation.service';
import { ElevesApiService, Eleve } from '../../core/services/eleves-api.service';
import { ConsentsApiService, Consentement } from '../../core/services/consentements-api.service';
import { RgpdApiService } from '../../core/services/rgpd-api.service';

interface EnfantConsent { enfant: Eleve; consent: Consentement | null; }

@Component({
  selector: 'app-consentements',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './consentements.component.html',
})
export class ConsentsComponent implements OnInit {
  readonly auth         = inject(AuthService);
  readonly ts           = inject(TranslationService);
  private elevesApi     = inject(ElevesApiService);
  private consentsApi   = inject(ConsentsApiService);
  private rgpdApi       = inject(RgpdApiService);

  readonly ecoleId = this.auth.currentUser()?.ecoleId ?? '';

  rows     = signal<EnfantConsent[]>([]);
  loading  = signal(true);
  exporting    = signal<string | null>(null);   // eleveId en cours d'export JSON
  exportingPdf = signal<string | null>(null);   // eleveId en cours d'export PDF
  exportMsg    = signal<string | null>(null);

  ngOnInit(): void {
    this.elevesApi.getEleves(this.ecoleId).subscribe({
      next: (enfants) => {
        let remaining = enfants.length;
        if (remaining === 0) { this.loading.set(false); return; }
        const result: EnfantConsent[] = [];
        enfants.forEach(enfant => {
          this.consentsApi.getByEleve(enfant._id).subscribe({
            next: (consent) => {
              result.push({ enfant, consent });
              if (--remaining === 0) { this.rows.set(result); this.loading.set(false); }
            },
            error: () => {
              result.push({ enfant, consent: null });
              if (--remaining === 0) { this.rows.set(result); this.loading.set(false); }
            },
          });
        });
      },
      error: () => this.loading.set(false),
    });
  }

  exportRGPD(eleveId: string, prenom: string): void {
    this.exporting.set(eleveId);
    this.exportMsg.set(null);
    this.rgpdApi.exportPortabilite(eleveId).subscribe({
      next: (data) => {
        const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
        const url  = URL.createObjectURL(blob);
        const a    = document.createElement('a');
        a.href     = url;
        a.download = `export-rgpd-${prenom.toLowerCase()}.json`;
        a.click();
        URL.revokeObjectURL(url);
        this.exporting.set(null);
        this.exportMsg.set(`Données de ${prenom} exportées.`);
      },
      error: () => {
        this.exporting.set(null);
        this.exportMsg.set('Erreur lors de l\'export.');
      },
    });
  }

  exportRGPDPdf(eleveId: string, prenom: string): void {
    this.exportingPdf.set(eleveId);
    this.exportMsg.set(null);
    this.rgpdApi.exportPortabilitePdf(eleveId).subscribe({
      next: (blob) => {
        const url = URL.createObjectURL(blob as Blob);
        const a   = document.createElement('a');
        a.href     = url;
        a.download = `export-rgpd-${prenom.toLowerCase()}.pdf`;
        a.click();
        URL.revokeObjectURL(url);
        this.exportingPdf.set(null);
        this.exportMsg.set(`PDF de ${prenom} exporté.`);
      },
      error: () => {
        this.exportingPdf.set(null);
        this.exportMsg.set('Erreur lors de l\'export PDF.');
      },
    });
  }

  formatDate(d: string | null | undefined): string {
    if (!d) return '—';
    return new Date(d).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' });
  }
}
