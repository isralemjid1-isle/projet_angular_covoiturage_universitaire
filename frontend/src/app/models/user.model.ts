export type Role = 'etudiant' | 'admin';

export interface User {
  id: number;
  nom: string;
  email: string;
  /** 8 chiffres, ex. "22123456" */
  telephone: string;
  role: Role;
}

export interface AuthResponse {
  token: string;
  user: User;
}

export interface LoginInput {
  email: string;
  motDePasse: string;
}

export interface RegisterInput extends LoginInput {
  nom: string;
  telephone: string;
}
