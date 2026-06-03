import { Component, inject, signal, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { OfflineSyncService } from '../../core/services/offline-sync.service';

@Component({
  selector: 'app-offline-banner',
  standalone: true,
  imports: [CommonModule],
  template: `
    @if (!online() || pendingCount() > 0) {
      <div class="offline-banner" [class.syncing]="syncing()">
        <span class="offline-dot"></span>
        @if (!online()) {
          <span
            >Hors ligne — {{ pendingCount() }} action{{ pendingCount() > 1 ? 's' : '' }} en
            attente</span
          >
        } @else if (syncing()) {
          <span>Synchronisation en cours…</span>
        } @else if (pendingCount() > 0) {
          <span>{{ pendingCount() }} action{{ pendingCount() > 1 ? 's' : '' }} à synchroniser</span>
          <button type="button" class="sync-btn" (click)="sync()">Synchroniser</button>
        }
      </div>
    }
  `,
  styles: [
    `
      .offline-banner {
        position: fixed;
        left: 0.75rem;
        right: 0.75rem;
        bottom: calc(0.75rem + env(safe-area-inset-bottom));
        z-index: 9999;
        background: rgba(15, 23, 42, 0.94);
        color: #f8fafc;
        display: flex;
        align-items: center;
        gap: 0.6rem;
        padding: 0.7rem 0.9rem;
        font-size: 0.82rem;
        font-weight: 600;
        border-radius: 16px;
        box-shadow: 0 14px 30px rgba(15, 23, 42, 0.26);
        backdrop-filter: blur(14px);
      }
      .offline-banner.syncing {
        background: rgba(13, 148, 136, 0.95);
      }
      .offline-dot {
        width: 8px;
        height: 8px;
        border-radius: 50%;
        background: #f59e0b;
        flex-shrink: 0;
        animation: pulse 1.4s infinite;
      }
      .syncing .offline-dot {
        background: #6ee7b7;
      }
      .sync-btn {
        margin-left: auto;
        padding: 0.28rem 0.75rem;
        border-radius: 999px;
        border: 1px solid rgba(255, 255, 255, 0.28);
        background: rgba(255, 255, 255, 0.12);
        color: #fff;
        font-size: 0.78rem;
        font-weight: 700;
        cursor: pointer;
        min-height: 36px;
        &:hover {
          background: rgba(255, 255, 255, 0.2);
        }
      }
      @keyframes pulse {
        0%,
        100% {
          opacity: 1;
        }
        50% {
          opacity: 0.35;
        }
      }
      @media (max-width: 768px) {
        .offline-banner {
          bottom: calc(5.8rem + env(safe-area-inset-bottom));
          left: 0.75rem;
          right: 0.75rem;
        }
      }
    `,
  ],
})
export class OfflineBannerComponent implements OnInit, OnDestroy {
  private syncSvc = inject(OfflineSyncService);

  readonly online = signal(navigator.onLine);
  readonly pendingCount = this.syncSvc.pendingCount;
  readonly syncing = this.syncSvc.isSyncing;

  private onOnline = () => this.online.set(true);
  private onOffline = () => this.online.set(false);

  ngOnInit(): void {
    window.addEventListener('online', this.onOnline);
    window.addEventListener('offline', this.onOffline);
  }

  ngOnDestroy(): void {
    window.removeEventListener('online', this.onOnline);
    window.removeEventListener('offline', this.onOffline);
  }

  sync(): void {
    this.syncSvc.sync();
  }
}
