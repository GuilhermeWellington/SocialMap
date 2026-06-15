import type { ApiResponse, PaginatedResponse } from '@bgt/shared';

export interface User {
  id: string;
  name: string;
  email: string;
  role: 'USER' | 'ADMIN' | 'ESTABLISHMENT_OWNER';
  points: number;
  avatar?: string;
  createdAt: string;
}

export interface Establishment {
  id: string;
  name: string;
  description?: string;
  category?: { id: string; name: string };
  owner?: { id: string; name: string; email?: string };
  rating?: number;
  reviewCount?: number;
  status: 'PENDING' | 'APPROVED' | 'REJECTED';
  latitude?: number;
  longitude?: number;
  address?: string;
  phone?: string;
  website?: string;
  whatsapp?: string;
  instagram?: string;
  priceRange?: number;
  featured?: boolean;
  viewCount?: number;
  openTime?: string;
  closeTime?: string;
  openOnWeekends?: boolean;
  createdAt: string;
  _count?: { reviews: number; checkins: number };
}

export interface Review {
  id: string;
  rating: number;
  comment?: string;
  user?: { id: string; name: string };
  establishment?: { id: string; name: string };
  createdAt: string;
}

export interface Plan {
  id: string;
  name: string;
  slug: string;
  description?: string;
  price: number;
  features: Record<string, unknown>;
  highlighted: boolean;
  order: number;
  active: boolean;
  createdAt?: string;
  _count?: { subscriptions: number };
}

export interface DashboardStats {
  totalUsers: number;
  totalEstablishments: number;
  totalCheckins: number;
  totalReviews: number;
  pendingEstablishments?: number;
  totalSubscriptions?: number;
  monthlyRevenue?: number;
  topEstablishments: Array<{
    id: string;
    name: string;
    rating: number;
    reviewCount: number;
    category?: { id: string; name: string };
    address?: string;
    phone?: string;
    openTime?: string;
    closeTime?: string;
  }>;
  recentCheckins: Array<{
    id: string;
    createdAt: string;
    user?: { id: string; name: string };
    establishment?: { id: string; name: string };
  }>;
}

export interface RevenueByPlan {
  plan: string;
  slug: string;
  price: number;
  subscribers: number;
  revenue: number;
}

export interface FinanceOverview {
  mrr: number;
  activeSubscribers: number;
  newSubscribersThisMonth: number;
  churnRate: number;
  totalRevenue: number;
  avgRevenuePerUser: number;
  revenueByPlan: RevenueByPlan[];
}

export interface FinanceMonthly {
  month: string;
  revenue: number;
  subscriptions: number;
}

export interface TransactionItem {
  id: string;
  user: { id: string; name: string; email: string };
  plan: { id: string; name: string; price: number };
  status: string;
  value: number;
  startDate: string;
  endDate: string | null;
  paymentMethod: string | null;
  autoRenew: boolean;
  createdAt: string;
}

export interface TransactionsResponse {
  items: TransactionItem[];
  total: number;
  take: number;
  skip: number;
}

export interface ReportData {
  totalUsers: number;
  totalEstablishments: number;
  totalCheckins: number;
  totalReviews: number;
  pendingEstablishments: number;
  usersByMonth: Array<{ month: string; count: number }>;
}

export type { ApiResponse, PaginatedResponse };
