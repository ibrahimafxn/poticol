export interface RequestUser {
  userId: string;
  email: string;
  prenom: string | null;
  nom: string | null;
  roles: string[];
  mfaVerified: boolean;
  ecoleId: string;
}

export interface AuthRequest {
  user: RequestUser;
}
