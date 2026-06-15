export enum UserRole {
  USER = 'USER',
  ADMIN = 'ADMIN',
  ESTABLISHMENT_OWNER = 'ESTABLISHMENT_OWNER',
}

export enum EstablishmentStatus {
  PENDING = 'PENDING',
  APPROVED = 'APPROVED',
  REJECTED = 'REJECTED',
}

export enum SubscriptionStatus {
  ACTIVE = 'ACTIVE',
  CANCELED = 'CANCELED',
  EXPIRED = 'EXPIRED',
  TRIAL = 'TRIAL',
}

export interface JwtPayload {
  userId: string;
  role: UserRole;
  iat?: number;
  exp?: number;
}

export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  name: string;
  email: string;
  password: string;
}

export interface NearbyQuery {
  latitude: number;
  longitude: number;
  radius?: number;
  categoryId?: string;
}

export interface SearchQuery {
  q?: string;
  categoryId?: string;
  sort?: 'rating' | 'distance' | 'name';
  order?: 'asc' | 'desc';
  latitude?: number;
  longitude?: number;
}
