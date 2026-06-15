export interface User {
  id: string;
  name: string;
  email: string;
  avatar?: string;
  phone?: string;
  role: 'USER' | 'ADMIN' | 'ESTABLISHMENT_OWNER';
  points: number;
  settings?: UserSettings;
  _count?: {
    reviews: number;
    favorites: number;
    checkins: number;
  };
  createdAt: string;
}

export interface UserSettings {
  pushEnabled: boolean;
  emailEnabled: boolean;
  darkMode: boolean;
  locationEnabled: boolean;
  privacyProfile: boolean;
  interests?: string;
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  icon?: string;
  image?: string;
  order: number;
  _count?: { establishments: number };
}

export interface Photo {
  id: string;
  url: string;
  thumbUrl?: string;
  order: number;
}

export interface Establishment {
  id: string;
  name: string;
  description: string;
  latitude: number;
  longitude: number;
  address?: string;
  phone?: string;
  website?: string;
  whatsapp?: string;
  instagram?: string;
  category: Category;
  categoryId: string;
  status: 'PENDING' | 'APPROVED' | 'REJECTED';
  rating: number;
  reviewCount: number;
  priceRange?: number;
  featured: boolean;
  viewCount: number;
  openTime?: string;
  closeTime?: string;
  openOnWeekends: boolean;
  photos: Photo[];
  distance?: number;
  _count: {
    reviews: number;
    favorites: number;
    checkins: number;
  };
  events?: Event[];
  reviews?: Review[];
  createdAt: string;
}

export interface Review {
  id: string;
  rating: number;
  comment?: string;
  user: {
    id: string;
    name: string;
    avatar?: string;
  };
  establishmentId: string;
  photos: Photo[];
  likes: number;
  createdAt: string;
}

export interface Checkin {
  id: string;
  userId: string;
  establishment: {
    id: string;
    name: string;
    category?: { name: string };
  };
  pointsEarned: number;
  createdAt: string;
}

export interface Favorite {
  id: string;
  establishment: Establishment;
  createdAt: string;
}

export interface Event {
  id: string;
  title: string;
  description?: string;
  image?: string;
  date: string;
  endDate?: string;
  latitude?: number;
  longitude?: number;
  address?: string;
  establishment: {
    id: string;
    name: string;
    category?: { name: string };
    address?: string;
  };
  maxParticipants?: number;
  _count: { participants: number };
  createdAt: string;
}

export interface Notification {
  id: string;
  title: string;
  body: string;
  type?: string;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  data?: Record<string, unknown>;
  read: boolean;
  createdAt: string;
}

export interface Plan {
  id: string;
  name: string;
  slug: string;
  description?: string;
  price: number;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  features: Record<string, any>;
  highlighted: boolean;
  order: number;
  active: boolean;
}

export interface Subscription {
  id: string;
  plan: Plan;
  status: 'ACTIVE' | 'CANCELED' | 'EXPIRED' | 'TRIAL';
  startDate: string;
  endDate?: string;
  autoRenew: boolean;
}

export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
}

export interface PaginatedResponse<T> {
  total: number;
  limit: number;
  offset: number;
  data?: T[];
}

export interface FeedData {
  events: Event[];
  newPlaces: Establishment[];
  trending: Establishment[];
  reviews: Review[];
}
