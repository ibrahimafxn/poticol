export interface RequestUser {
  userId: string;
  email: string;
  prenom: string | null;
  nom: string | null;
  roles: string[];
  mfaVerified: boolean;
  ecoleId: string;
  scopeIepp?: string | null;
  scopeRegion?: string | null;
  institutionalProfileCode?: string | null;
  isDemo?: boolean;
}

export interface AuthRequest {
  user: RequestUser;
}
