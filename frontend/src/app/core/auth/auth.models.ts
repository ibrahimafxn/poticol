export type Role = 'PARENT' | 'ENSEIGNANT' | 'ATSEM' | 'DIRECTEUR' | 'ADMIN';

export interface User {
  userId: string;
  email: string;
  prenom: string | null;
  nom: string | null;
  roles: Role[];
  mfaVerified: boolean;
  ecoleId: string;
  telephone?: string | null;
  smsOptIn?: boolean;
}

export interface TokenResponse {
  access_token: string;
  refresh_token: string;
  expires_in: number;
}
