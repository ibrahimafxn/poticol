import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { environment } from '../../../environments/environment';

export interface Message {
  _id: string;
  expediteurId: string;
  destinataireId: string;
  sujet: string;
  corps: string;
  lu: boolean;
  createdAt: string;
}

export interface SendMessageDto {
  ecoleId: string;
  destinataireId: string;
  sujet: string;
  corps: string;
}

@Injectable({ providedIn: 'root' })
export class MessagesApiService {
  private http = inject(HttpClient);
  private base = `${environment.apiUrl}/messages`;

  getInbox(ecoleId: string, page = 1) {
    const params = new HttpParams().set('ecoleId', ecoleId).set('page', page);
    return this.http.get<Message[]>(`${this.base}/inbox`, { params });
  }

  getSent(ecoleId: string, page = 1) {
    const params = new HttpParams().set('ecoleId', ecoleId).set('page', page);
    return this.http.get<Message[]>(`${this.base}/envoyes`, { params });
  }

  countUnread(ecoleId: string) {
    const params = new HttpParams().set('ecoleId', ecoleId);
    return this.http.get<{ nonLus: number }>(`${this.base}/non-lus`, { params });
  }

  send(dto: SendMessageDto) {
    return this.http.post<Message>(this.base, dto);
  }

  markAsRead(id: string) {
    return this.http.patch<Message>(`${this.base}/${id}/lu`, {});
  }

  deleteMessage(id: string) {
    return this.http.delete(`${this.base}/${id}`);
  }
}
