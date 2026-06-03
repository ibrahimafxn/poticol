import { Component, inject, signal, computed, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { SmsApiService, SmsSettings, SmsLog } from '../../core/services/sms-api.service';
import { ToastService } from '../../core/services/toast.service';

interface TriggerRow {
  key: keyof SmsSettings;
  label: string;
  description: string;
}

@Component({
  selector: 'app-sms-settings',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './sms-settings.component.html',
  styleUrl: './sms-settings.component.scss',
})
export class SmsSettingsComponent implements OnInit {
  private smsApi = inject(SmsApiService);
  private toast = inject(ToastService);

  settings = signal<SmsSettings | null>(null);
  logs = signal<SmsLog[]>([]);
  loading = signal(true);
  saving = signal(false);
  errorMsg = signal<string | null>(null);
  activeTab = signal<'settings' | 'logs'>('settings');

  readonly triggers: TriggerRow[] = [
    {
      key: 'absenceEnabled',
      label: 'Absence élève',
      description: "Alerter les parents en cas d'absence.",
    },
    {
      key: 'messageEnabled',
      label: 'Nouveau message',
      description: "Notifier par SMS à la réception d'un message.",
    },
    {
      key: 'bulletinEnabled',
      label: 'Bulletin disponible',
      description: 'Prévenir les parents quand le bulletin est prêt.',
    },
    {
      key: 'paiementRetardEnabled',
      label: 'Retard de paiement',
      description: 'Rappeler les familles en retard de frais.',
    },
    {
      key: 'compteCreéEnabled',
      label: 'Création de compte',
      description: 'Envoyer les identifiants à la création du compte parent.',
    },
    {
      key: 'agendaJ1Enabled',
      label: 'Rappel agenda J-1',
      description: 'Rappeler les événements du lendemain.',
    },
  ];

  logStatusClass = computed(() => (status: string) => {
    const map: Record<string, string> = {
      sent: 'sent',
      delivered: 'delivered',
      failed: 'failed',
      queued: 'queued',
    };
    return map[status] ?? '';
  });

  ngOnInit() {
    this.load();
  }

  load() {
    this.loading.set(true);
    this.smsApi.getSettings().subscribe({
      next: (s) => {
        this.settings.set(s);
        this.loading.set(false);
      },
      error: () => {
        this.errorMsg.set('Impossible de charger les paramètres SMS.');
        this.loading.set(false);
      },
    });
    this.smsApi.getLogs(50).subscribe({
      next: (l) => this.logs.set(l),
      error: () => {},
    });
  }

  toggle(key: keyof SmsSettings) {
    const s = this.settings();
    if (!s) return;
    this.settings.set({ ...s, [key]: !s[key] });
  }

  save() {
    const s = this.settings();
    if (!s || this.saving()) return;
    this.saving.set(true);
    this.smsApi.updateSettings(s).subscribe({
      next: (updated) => {
        this.settings.set(updated);
        this.saving.set(false);
        this.toast.show('Paramètres SMS enregistrés.', 'success');
      },
      error: () => {
        this.saving.set(false);
        this.toast.show('Erreur lors de la sauvegarde.', 'error');
      },
    });
  }

  setTab(t: 'settings' | 'logs') {
    this.activeTab.set(t);
  }
}
