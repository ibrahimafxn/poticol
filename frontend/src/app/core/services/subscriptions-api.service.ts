import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../environments/environment';
import { firstValueFrom } from 'rxjs';

export interface PlanInfo {
  id:      string;
  label:   string;
  montant: number;
  devise:  string;
}

export interface AbonnementStatut {
  statut:   string;
  plan?:    string;
  dateFin?: string;
  montant?: number;
  message?: string;
}

export interface PaiementHistorique {
  _id:             string;
  montant:         number;
  statut:          string;
  cinetpayTransId: string;
  createdAt:       string;
}

export interface InitierPaiementResult {
  paymentUrl:    string;
  transactionId: string;
}

@Injectable({ providedIn: 'root' })
export class SubscriptionsApiService {
  private readonly http = inject(HttpClient);
  private readonly base = `${environment.apiUrl}/api/v1/subscriptions`;

  plans(): Promise<PlanInfo[]> {
    return firstValueFrom(this.http.get<PlanInfo[]>(`${this.base}/plans`));
  }

  statut(): Promise<AbonnementStatut> {
    return firstValueFrom(this.http.get<AbonnementStatut>(`${this.base}/statut`));
  }

  historique(): Promise<PaiementHistorique[]> {
    return firstValueFrom(this.http.get<PaiementHistorique[]>(`${this.base}/historique`));
  }

  initierPaiement(plan: string): Promise<InitierPaiementResult> {
    return firstValueFrom(
      this.http.post<InitierPaiementResult>(`${this.base}/initier`, { plan }),
    );
  }
}
