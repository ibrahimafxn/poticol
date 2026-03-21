import { Injectable, signal } from '@angular/core';

export interface ConfirmOptions {
  title: string;
  message: string;
  confirmLabel?: string;
  type?: 'danger' | 'primary';
}

interface ModalState extends ConfirmOptions {
  resolve: (value: boolean) => void;
}

@Injectable({ providedIn: 'root' })
export class ConfirmService {
  readonly modal = signal<ModalState | null>(null);

  confirm(options: ConfirmOptions): Promise<boolean> {
    return new Promise((resolve) => {
      this.modal.set({ ...options, resolve });
    });
  }

  accept(): void {
    this.modal()?.resolve(true);
    this.modal.set(null);
  }

  cancel(): void {
    this.modal()?.resolve(false);
    this.modal.set(null);
  }
}
