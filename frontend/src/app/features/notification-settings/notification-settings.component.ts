import { Component, OnDestroy, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { finalize, Subscription } from 'rxjs';
import {
  NotificationSettingKey,
  NotificationSettings,
  NotificationsApiService,
} from '../../core/services/notifications-api.service';
import { NotificationsRealtimeService } from '../../core/services/notifications-realtime.service';
import { AuthService } from '../../core/auth/auth.service';

interface PreferenceItem {
  key: NotificationSettingKey;
  label: string;
  detail: string;
}

const ITEMS: PreferenceItem[] = [
  { key: 'presence',  label: 'Présences',  detail: 'Arrivée, sortie et pointage du jour' },
  { key: 'absence',   label: 'Absences',   detail: 'Absence ou retard signalé par l’école' },
  { key: 'photo',     label: 'Photos',     detail: 'Nouvelle photo ou vidéo ajoutée' },
  { key: 'message',   label: 'Messages',   detail: 'Message reçu depuis l’école' },
  { key: 'evenement', label: 'Événements', detail: 'Rappel ou ajout au calendrier' },
  { key: 'devoir',    label: 'Devoirs',    detail: 'Activité à faire à la maison' },
];

const DEFAULT_SETTINGS: NotificationSettings = {
  presence:  true,
  absence:   true,
  photo:     true,
  message:   true,
  evenement: true,
  devoir:    true,
};

@Component({
  selector: 'app-notification-settings',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './notification-settings.component.html',
  styleUrl: './notification-settings.component.scss',
})
export class NotificationSettingsComponent implements OnInit, OnDestroy {
  private notifApi = inject(NotificationsApiService);
  private realtime = inject(NotificationsRealtimeService);
  private auth = inject(AuthService);

  readonly items = ITEMS;
  readonly ecoleId = this.auth.currentUser()?.ecoleId ?? '';

  settings = signal<NotificationSettings>(DEFAULT_SETTINGS);
  loading = signal(true);
  savingKey = signal<NotificationSettingKey | null>(null);
  error = signal('');
  private settingsSub?: Subscription;

  ngOnInit(): void {
    this.load();
    this.settingsSub = this.realtime.settingsUpdated$.subscribe((settings) => {
      this.settings.set(settings);
    });
  }

  ngOnDestroy(): void {
    this.settingsSub?.unsubscribe();
  }

  load(): void {
    this.loading.set(true);
    this.error.set('');
    this.notifApi.getSettings(this.ecoleId)
      .pipe(finalize(() => this.loading.set(false)))
      .subscribe({
        next: (settings) => this.settings.set(settings),
        error: () => this.error.set('Préférences indisponibles.'),
      });
  }

  toggle(key: NotificationSettingKey, event: Event): void {
    const checked = (event.target as HTMLInputElement).checked;
    const previous = this.settings();
    this.settings.set({ ...previous, [key]: checked });
    this.savingKey.set(key);
    this.error.set('');

    this.notifApi.updateSettings(this.ecoleId, { [key]: checked })
      .pipe(finalize(() => this.savingKey.set(null)))
      .subscribe({
        next: (settings) => this.settings.set(settings),
        error: () => {
          this.settings.set(previous);
          this.error.set('Modification non enregistrée.');
        },
      });
  }
}
