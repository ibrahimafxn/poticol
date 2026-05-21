import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { Capacitor } from '@capacitor/core';
import {
  PushNotifications,
  Token,
  ActionPerformed,
  PushNotificationSchema,
} from '@capacitor/push-notifications';
import { environment } from '../../../environments/environment';

const NOTIFICATION_ROUTES: Record<string, string> = {
  NOUVEAU_MESSAGE:     '/messages',
  PRESENCE_ENREGISTREE:'/presences',
  ABSENCE_ENREGISTREE: '/presences',
  PHOTO_AJOUTEE:       '/journal-de-vie',
  EVENEMENT_AJOUTE:    '/agenda',
  DEVOIR_AJOUTE:       '/parent/dashboard',
  NOUVEAU_ACQUIS:      '/acquis',
  CONSENTEMENT_EXPIRE: '/consentements',
  EXPORT_DISPONIBLE:   '/profil',
  ALERTE_ACCES:        '/notifications',
};

@Injectable({ providedIn: 'root' })
export class PushNotificationsService {
  private http   = inject(HttpClient);
  private router = inject(Router);

  async init(): Promise<void> {
    if (!Capacitor.isNativePlatform() || !environment.pushNotificationsEnabled) return;

    try {
      const { receive } = await PushNotifications.checkPermissions();

      if (receive === 'prompt') {
        const { receive: granted } = await PushNotifications.requestPermissions();
        if (granted !== 'granted') return;
      }

      if (receive !== 'granted') return;

      await PushNotifications.register();

      PushNotifications.addListener('registration', (token: Token) => {
        this.registerToken(token.value);
      });

      PushNotifications.addListener('registrationError', (err) => {
        console.error('[Push] Registration error:', err);
      });

      PushNotifications.addListener(
        'pushNotificationReceived',
        (notification: PushNotificationSchema) => {
          console.log('[Push] Received in foreground:', notification);
        },
      );

      PushNotifications.addListener(
        'pushNotificationActionPerformed',
        (action: ActionPerformed) => {
          const type  = action.notification.data?.['type'] as string | undefined;
          const route = type ? (NOTIFICATION_ROUTES[type] ?? '/notifications') : '/notifications';
          this.router.navigateByUrl(route);
        },
      );
    } catch (error) {
      console.warn('[Push] Disabled or unavailable:', error);
    }
  }

  private registerToken(fcmToken: string): void {
    const platform = Capacitor.getPlatform();
    this.http
      .post(`${environment.apiUrl}/devices/push-token`, { fcmToken, platform })
      .subscribe({ error: (e) => console.error('[Push] Token registration failed:', e) });
  }

  async removeToken(): Promise<void> {
    if (!Capacitor.isNativePlatform()) return;
    await PushNotifications.removeAllListeners();
    await PushNotifications.unregister();
  }
}
