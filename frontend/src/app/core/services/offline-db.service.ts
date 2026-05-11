import { Injectable } from '@angular/core';
import Dexie, { Table } from 'dexie';

export interface OfflineRequest {
  id?: number;
  url: string;
  method: string;
  body: string;       // JSON.stringify du body
  headers: string;    // JSON.stringify des headers pertinents
  queuedAt: number;   // Date.now()
  retries: number;
}

@Injectable({ providedIn: 'root' })
export class OfflineDbService extends Dexie {
  requests!: Table<OfflineRequest, number>;

  constructor() {
    super('doniso-offline');
    this.version(1).stores({
      requests: '++id, url, queuedAt',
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
    await this.requests.where('id').equals(id).modify((r) => { r.retries += 1; });
  }

  async count(): Promise<number> {
    return this.requests.count();
  }

  async clear(): Promise<void> {
    await this.requests.clear();
  }
}
