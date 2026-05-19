import { Injectable } from '@angular/core';
import { Capacitor } from '@capacitor/core';
import { StatusBar, Style } from '@capacitor/status-bar';
import { Haptics, ImpactStyle, NotificationType } from '@capacitor/haptics';

@Injectable({ providedIn: 'root' })
export class NativeUiService {
  readonly isNative = Capacitor.isNativePlatform();

  async setStatusBarColor(hex: string, style: 'dark' | 'light' = 'light'): Promise<void> {
    if (!this.isNative) return;
    await StatusBar.setBackgroundColor({ color: hex });
    await StatusBar.setStyle({ style: style === 'light' ? Style.Light : Style.Dark });
  }

  async impact(level: 'light' | 'medium' | 'heavy' = 'medium'): Promise<void> {
    if (!this.isNative) return;
    const styleMap: Record<string, ImpactStyle> = {
      light:  ImpactStyle.Light,
      medium: ImpactStyle.Medium,
      heavy:  ImpactStyle.Heavy,
    };
    await Haptics.impact({ style: styleMap[level] });
  }

  async success(): Promise<void> {
    if (!this.isNative) return;
    await Haptics.notification({ type: NotificationType.Success });
  }
}
