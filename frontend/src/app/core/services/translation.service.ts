import { Injectable, signal, computed, effect } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';

export type Lang = 'fr' | 'ar' | 'en';

@Injectable({ providedIn: 'root' })
export class TranslationService {
  private translations = signal<Record<string, unknown>>({});
  readonly lang = signal<Lang>((localStorage.getItem('lang') as Lang) ?? 'fr');
  readonly isRtl = computed(() => this.lang() === 'ar');
  readonly langLabel = computed(() => ({ fr: '🇫🇷 FR', ar: '🇲🇦 AR', en: '🇬🇧 EN' })[this.lang()]);

  constructor(private http: HttpClient) {
    // Apply RTL + lang attr on init and when lang changes
    effect(() => {
      const l = this.lang();
      document.documentElement.setAttribute('lang', l);
      document.documentElement.setAttribute('dir', l === 'ar' ? 'rtl' : 'ltr');
    });
    void this.load(this.lang());
  }

  async setLang(lang: Lang): Promise<void> {
    this.lang.set(lang);
    localStorage.setItem('lang', lang);
    await this.load(lang);
  }

  private async load(lang: Lang): Promise<void> {
    try {
      const data = await firstValueFrom(
        this.http.get<Record<string, unknown>>(`/assets/i18n/${lang}.json`),
      );
      this.translations.set(data);
    } catch {
      const proc = (
        globalThis as unknown as { process?: { env?: Record<string, string | undefined> } }
      ).process;
      const isJestRuntime = !!proc?.env?.['JEST_WORKER_ID'];

      if (!isJestRuntime) {
        console.warn('[TranslationService] Failed to load', lang);
      }
    }
  }

  t(key: string): string {
    const parts = key.split('.');
    let node: unknown = this.translations();
    for (const p of parts) {
      if (node == null || typeof node !== 'object') return key;
      node = (node as Record<string, unknown>)[p];
    }
    return typeof node === 'string' ? node : key;
  }
}
