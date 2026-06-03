import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { environment } from '../../../environments/environment';

export interface JournalEntry {
  _id: string;
  userId: string;
  userEmail: string | null;
  action: string;
  ressource: string;
  resourceId: string | null;
  details: string | null;
  ipAddress: string | null;
  timestamp: string;
}

export interface JournalPage {
  items: JournalEntry[];
  total: number;
  page: number;
  limit: number;
  pages: number;
}

export type AuditDisiFormat = 'json' | 'csv';

@Injectable({ providedIn: 'root' })
export class LogsApiService {
  private http = inject(HttpClient);
  private base = `${environment.apiUrl}/logs`;

  getAll(
    ecoleId: string,
    opts: {
      page?: number;
      limit?: number;
      action?: string;
      userId?: string;
      from?: string;
      to?: string;
    } = {},
  ) {
    let params = new HttpParams()
      .set('page', String(opts.page ?? 1))
      .set('limit', String(opts.limit ?? 50));
    if (opts.action) params = params.set('action', opts.action);
    if (opts.userId) params = params.set('userId', opts.userId);
    if (opts.from) params = params.set('from', opts.from);
    if (opts.to) params = params.set('to', opts.to);
    return this.http.get<JournalPage>(`${this.base}/${ecoleId}`, { params });
  }

  getSchoolLogs(
    ecoleId: string,
    opts: {
      page?: number;
      limit?: number;
      action?: string;
      userId?: string;
      from?: string;
      to?: string;
    } = {},
  ) {
    return this.getAll(ecoleId, opts);
  }

  auditDisiUrl(
    format: AuditDisiFormat,
    opts: { from?: string; to?: string; action?: string; ecoleId?: string } = {},
  ) {
    let params = new HttpParams().set('format', format);
    if (opts.from) params = params.set('from', opts.from);
    if (opts.to) params = params.set('to', opts.to);
    if (opts.action) params = params.set('action', opts.action);
    if (opts.ecoleId) params = params.set('ecoleId', opts.ecoleId);
    return `${this.base}/export/disi?${params.toString()}`;
  }

  async telechargerAuditDisi(
    format: AuditDisiFormat,
    token: string,
    opts: { from?: string; to?: string; action?: string; ecoleId?: string } = {},
  ) {
    const res = await fetch(this.auditDisiUrl(format, opts), {
      headers: { Authorization: `Bearer ${token}` },
    });
    if (!res.ok) throw new Error(`Export DISI refusé : ${res.status}`);
    const blob = await res.blob();
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `audit-disi-${new Date().toISOString().slice(0, 10)}.${format}`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  }
}
