import { Injectable, computed, signal } from '@angular/core';

export type ViewportMode = 'mobile' | 'tablet' | 'desktop';

const MOBILE_MAX = 768;
const TABLET_MAX = 1023;

@Injectable({ providedIn: 'root' })
export class ViewportService {
  private readonly width = signal(this.readWidth());

  readonly mode = computed<ViewportMode>(() => {
    const width = this.width();
    if (width <= MOBILE_MAX) return 'mobile';
    if (width <= TABLET_MAX) return 'tablet';
    return 'desktop';
  });

  readonly isMobile = computed(() => this.mode() === 'mobile');
  readonly isTablet = computed(() => this.mode() === 'tablet');
  readonly isDesktop = computed(() => this.mode() === 'desktop');

  private readonly onResize = () => this.width.set(this.readWidth());

  constructor() {
    if (typeof window === 'undefined') return;

    window.addEventListener('resize', this.onResize, { passive: true });
    window.addEventListener('orientationchange', this.onResize, { passive: true });
  }

  private readWidth(): number {
    if (typeof window === 'undefined') return 1280;
    return window.innerWidth;
  }
}
