import { Injectable } from '@angular/core';
import Dexie, { Table } from 'dexie';

export interface OfflineRequest {
  id?: number;
  url: string;
  method: string;
  body: string; // JSON.stringify du body
  headers: string; // JSON.stringify des headers pertinents
  queuedAt: number; // Date.now()
  retries: number;
}

export interface OfflineCachedResponse {
  key: string;
  url: string;
  scope: string;
  body: string;
  status: number;
  statusText: string;
  savedAt: number;
}

@Injectable({ providedIn: 'root' })
export class OfflineDbService extends Dexie {
  requests!: Table<OfflineRequest, number>;
  cachedResponses!: Table<OfflineCachedResponse, string>;

  constructor() {
    super('doniso-offline');
    this.version(1).stores({
      requests: '++id, url, queuedAt',
    });
    this.version(2).stores({
      requests: '++id, url, queuedAt',
      cachedResponses: 'key, url, scope, savedAt',
    });
  }

  async enqueue(req: Omit<OfflineRequest, 'id' | 'retries' | 'queuedAt'>): Promise<void> {
    await this.requests.add({ ...req, retries: 0, queuedAt: Date.now() });
  }

  async getAll(): Promise<OfflineRequest[]> {
    return this.requests.orderBy('queuedAt').toArray();
  }

  async remove(id: number): Promise<void> {
    await this.requests.delete(id);
  }

  async incrementRetry(id: number): Promise<void> {
    await this.requests
      .where('id')
      .equals(id)
      .modify((r) => {
        r.retries += 1;
      });
  }

  async count(): Promise<number> {
    return this.requests.count();
  }

  async clear(): Promise<void> {
    await this.requests.clear();
  }

  async putCachedResponse(response: OfflineCachedResponse): Promise<void> {
    await this.cachedResponses.put(response);
  }

  async getCachedResponse(key: string): Promise<OfflineCachedResponse | undefined> {
    return this.cachedResponses.get(key);
  }

  async clearCachedResponses(scope?: string): Promise<void> {
    if (!scope) {
      await this.cachedResponses.clear();
      return;
    }
    await this.cachedResponses.where('scope').equals(scope).delete();
  }
}
