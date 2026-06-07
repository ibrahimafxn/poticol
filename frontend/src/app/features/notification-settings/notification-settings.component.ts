import { Component, OnDestroy, OnInit, inject, signal } from '@angular/core';
import { CommonModule, Location } from '@angular/common';
import { finalize, Subscription } from 'rxjs';
import {
  NotificationSettingKey,
  NotificationSettings,
  NotificationsApiService,
} from '../../core/services/notifications-api.service';
import { NotificationsRealtimeService } from '../../core/services/notifications-realtime.service';
import { AuthService } from '../../core/auth/auth.service';
import { PushNotificationsService } from '../../core/services/push-notifications.service';

interface PreferenceItem {
  key: NotificationSettingKey;
  label: string;
  detail: string;
  icon: string;
  color:
    | 'blue'
    | 'green'
    | 'orange'
    | 'red'
    | 'purple'
    | 'gray'
    | 'teal'
    | 'pink'
    | 'indigo'
    | 'yellow';
}

const ITEMS: PreferenceItem[] = [
  {
    key: 'presence',
    label: 'Présences',
    detail: 'Arrivée, sortie et pointage du jour',
    icon: '✓',
    color: 'green',
  },
  {
    key: 'absence',
    label: 'Absences',
    detail: 'Absence ou retard signalé par l’école',
    icon: '!',
    color: 'red',
  },
  {
    key: 'photo',
    label: 'Photos',
    detail: 'Nouvelle photo ou vidéo ajoutée',
    icon: '◧',
    color: 'pink',
  },
  {
    key: 'message',
    label: 'Messages',
    detail: 'Message reçu depuis l’école',
    icon: '✉',
    color: 'blue',
  },
  {
    key: 'evenement',
    label: 'Événements',
    detail: 'Rappel ou ajout au calendrier',
    icon: '◐',
    color: 'orange',
  },
  {
    key: 'devoir',
    label: 'Devoirs',
    detail: 'Activité à faire à la maison',
    icon: '✎',
    color: 'purple',
  },
];

const DEFAULT_SETTINGS: NotificationSettings = {
  presence: true,
  absence: true,
  photo: true,
  message: true,
  evenement: true,
  devoir: true,
};

@Component({
  selector: 'app-notification-settings',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './notification-settings.component.html',
  styleUrl: './notification-settings.component.scss',
})
export class NotificationSettingsComponent implements OnInit, OnDestroy {
  private notifApi = inject(NotificationsApiService);
  private realtime = inject(NotificationsRealtimeService);
  private auth = inject(AuthService);
  private location = inject(Location);
  private push = inject(PushNotificationsService);

  goBack(): void {
    this.location.back();
  }

  readonly items = ITEMS;
  readonly ecoleId = this.auth.currentUser()?.ecoleId ?? '';

  settings = signal<NotificationSettings>(DEFAULT_SETTINGS);
  loading = signal(true);
  savingKey = signal<NotificationSettingKey | null>(null);
  pushLoading = signal(false);
  pushMessage = signal('');
  pushPermission = signal<NotificationPermission | 'unsupported'>('unsupported');
  error = signal('');
  private settingsSub?: Subscription;

  ngOnInit(): void {
    this.refreshPushPermission();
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
    this.notifApi
      .getSettings(this.ecoleId)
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

    this.notifApi
      .updateSettings(this.ecoleId, { [key]: checked })
      .pipe(finalize(() => this.savingKey.set(null)))
      .subscribe({
        next: (settings) => this.settings.set(settings),
        error: () => {
          this.settings.set(previous);
          this.error.set('Modification non enregistrée.');
        },
      });
  }

  activatePush(): void {
    this.pushLoading.set(true);
    this.pushMessage.set('');
    this.error.set('');
    this.push
      .activateWebPush()
      .then((result) => {
        this.pushMessage.set(result.message);
        if (!result.ok) this.error.set(result.message);
        this.refreshPushPermission();
      })
      .catch((error: unknown) => {
        this.error.set(this.describePushError(error));
        this.refreshPushPermission();
      })
      .finally(() => this.pushLoading.set(false));
  }

  deactivatePush(): void {
    this.pushLoading.set(true);
    this.pushMessage.set('');
    this.push
      .deactivateWebPush()
      .then(() => {
        this.pushMessage.set('Notifications désactivées sur cet appareil.');
        this.refreshPushPermission();
      })
      .catch(() => this.error.set('Désactivation impossible pour le moment.'))
      .finally(() => this.pushLoading.set(false));
  }

  pushStatusLabel(): string {
    const permission = this.pushPermission();
    if (permission === 'granted') return 'Activées sur cet appareil';
    if (permission === 'denied') return 'Bloquées par le téléphone';
    if (permission === 'default') return 'Non activées';
    return 'Non supportées sur cet appareil';
  }

  canActivatePush(): boolean {
    const permission = this.pushPermission();
    return permission === 'default' || permission === 'granted';
  }

  private refreshPushPermission(): void {
    this.pushPermission.set(this.push.webPushPermission());
  }

  private describePushError(error: unknown): string {
    if (error instanceof Error && error.message) return error.message;
    return "Activation des notifications impossible pour le moment.";
  }
}
