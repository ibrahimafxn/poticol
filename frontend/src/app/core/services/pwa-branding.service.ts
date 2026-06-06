import { DOCUMENT } from '@angular/common';
import { Injectable, inject } from '@angular/core';
import { environment } from '../../../environments/environment';
import { SchoolLoginBranding } from './schools-api.service';

@Injectable({ providedIn: 'root' })
export class PwaBrandingService {
  private readonly document = inject(DOCUMENT);
  private readonly defaultManifest = 'manifest.webmanifest';
  private readonly defaultIcon = 'assets/icons/doniso-symbol.svg';
  private readonly schoolStorageKey = 'doniso-pwa-school-id';

  applySchoolBranding(schoolId: string, branding?: SchoolLoginBranding | null): void {
    if (!schoolId) {
      this.useDefaultBranding();
      return;
    }

    this.rememberSchoolContext(schoolId);
    const manifestHref = `${environment.apiUrl}/schools/public/${encodeURIComponent(schoolId)}/manifest.webmanifest`;
    this.setLink('manifest', manifestHref);

    const iconUrl = branding?.logoUrl || this.defaultIcon;
    this.setLink('apple-touch-icon', iconUrl);

    const appTitle = branding?.nom || 'Doniso';
    this.setMeta('apple-mobile-web-app-title', this.shortTitle(appTitle));
    this.setMeta('theme-color', '#0f766e');
    this.document.title = `${appTitle} - Doniso`;
  }

  rememberSchoolContext(schoolId: string): void {
    const normalized = schoolId.trim();
    if (!normalized) return;
    try {
      this.document.defaultView?.localStorage.setItem(this.schoolStorageKey, normalized);
    } catch {
      // Storage can be unavailable in private browsing.
    }
  }

  preferredSchoolId(): string | null {
    try {
      return this.document.defaultView?.localStorage.getItem(this.schoolStorageKey) || null;
    } catch {
      return null;
    }
  }

  isStandaloneApp(): boolean {
    const win = this.document.defaultView;
    if (!win) return false;
    const navigatorWithStandalone = win.navigator as Navigator & { standalone?: boolean };
    return (
      win.matchMedia('(display-mode: standalone)').matches ||
      navigatorWithStandalone.standalone === true
    );
  }

  useDefaultBranding(): void {
    this.setLink('manifest', this.defaultManifest);
    this.setLink('apple-touch-icon', this.defaultIcon);
    this.setMeta('apple-mobile-web-app-title', 'Doniso');
    this.setMeta('theme-color', '#0f5f46');
  }

  private setLink(rel: string, href: string): void {
    let link = this.document.querySelector<HTMLLinkElement>(`link[rel="${rel}"]`);
    if (!link) {
      link = this.document.createElement('link');
      link.rel = rel;
      this.document.head.appendChild(link);
    }
    link.href = href;
  }

  private setMeta(name: string, content: string): void {
    let meta = this.document.querySelector<HTMLMetaElement>(`meta[name="${name}"]`);
    if (!meta) {
      meta = this.document.createElement('meta');
      meta.name = name;
      this.document.head.appendChild(meta);
    }
    meta.content = content;
  }

  private shortTitle(value: string): string {
    return (
      value
        .replace(/\b(abidjan|maternelle|primaire|college|lycee|ecole|école)\b/gi, '')
        .replace(/\s+/g, ' ')
        .trim()
        .slice(0, 24) || 'Doniso'
    );
  }
}
