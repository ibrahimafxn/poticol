import { Injectable, inject, signal } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { environment } from '../../../environments/environment';

export interface AppNotification {
  _id: string;
  type: string;
  titre: string;
  corps: string;
  lue: boolean;
  createdAt: string;
  ressourceId?: string | null;
}

export interface NotifPage {
  items: AppNotification[];
  total: number;
  page: number;
  limit: number;
}

@Injectable({ providedIn: 'root' })
export class NotificationsApiService {
  private http = inject(HttpClient);
  private base = `${environment.apiUrl}/notifications`;

  readonly unreadCount = signal(0);

  getAll(ecoleId: string, page = 1, limit = 20) {
    const params = new HttpParams().set('ecoleId', ecoleId).set('page', page).set('limit', limit);
    return this.http.get<NotifPage>(this.base, { params });
  }

  countUnread(ecoleId: string) {
    const params = new HttpParams().set('ecoleId', ecoleId);
    return this.http.get<{ nonLues: number }>(`${this.base}/non-lues`, { params });
  }

  markAsRead(id: string) {
    return this.http.patch<AppNotification>(`${this.base}/${id}/lue`, {});
  }

  markAllAsRead(ecoleId: string) {
    const params = new HttpParams().set('ecoleId', ecoleId);
    return this.http.patch<{ updated: number }>(`${this.base}/lue-tout`, {}, { params });
  }

  refresh(ecoleId: string): void {
    this.countUnread(ecoleId).subscribe({
      next: (r) => this.unreadCount.set(r.nonLues),
      error: () => {},
    });
  }
}
