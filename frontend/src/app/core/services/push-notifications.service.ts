import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Capacitor } from '@capacitor/core';
import {
  PushNotifications,
  Token,
  ActionPerformed,
  PushNotificationSchema,
} from '@capacitor/push-notifications';
import { environment } from '../../../environments/environment';

@Injectable({ providedIn: 'root' })
export class PushNotificationsService {
  private http = inject(HttpClient);

  async init(): Promise<void> {
    if (!Capacitor.isNativePlatform()) return;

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
        console.log('[Push] Action performed:', action);
      },
    );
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
