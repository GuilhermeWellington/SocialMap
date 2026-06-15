import Constants from 'expo-constants';
import { Platform } from 'react-native';

const IP_REGEX = /^\d{1,3}\.\d{1,3}\.\d{1,3}\.\d{1,3}$/;

function getBaseUrl(): string {
  const extra = Constants.expoConfig?.extra as Record<string, unknown> | undefined;
  const apiUrl = extra?.apiUrl as string | undefined;
  if (apiUrl) return apiUrl;

  if (__DEV__) {
    const hostUri = Constants.expoConfig?.hostUri;
    if (hostUri) {
      const ip = hostUri.split(':')[0];
      if (IP_REGEX.test(ip) && ip !== 'localhost' && ip !== '127.0.0.1') {
        return `http://${ip}:3333`;
      }
    }

    const experienceUrl = Constants.experienceUrl || '';
    const hostname = experienceUrl.split('://')[1]?.split(':')[0];
    if (hostname && IP_REGEX.test(hostname) && hostname !== 'localhost' && hostname !== '127.0.0.1') {
      return `http://${hostname}:3333`;
    }

    if (Platform.OS === 'android') return 'http://10.0.2.2:3333';
    return 'http://localhost:3333';
  }
  return 'http://localhost:3333';
}

export const API_URL = `${getBaseUrl()}/api/v1`;

const extra = Constants.expoConfig?.extra as Record<string, unknown> | undefined;
export const GOOGLE_CLIENT_ID = (extra?.googleClientId as string) || '270053226581-s5u948jqm1q1smfvk1jhp7c0lldk493h.apps.googleusercontent.com';

export const endpoints = {
  auth: {
    login: '/auth/login',
    register: '/auth/register',
    refreshToken: '/auth/refresh-token',
    forgotPassword: '/auth/forgot-password',
    google: '/auth/google',
    profile: '/auth/profile',
  },
  users: {
    profile: '/users/profile',
    password: '/users/password',
    avatar: '/users/avatar',
    settings: '/users/settings',
    onboarding: '/users/onboarding',
    pushToken: '/users/push-token',
  },
  establishments: {
    nearby: '/establishments/nearby',
    search: '/establishments/search',
    list: '/establishments',
    details: (id: string) => `/establishments/${id}`,
  },
  categories: '/categories',
  reviews: {
    list: '/reviews',
    my: '/reviews/my',
    create: '/reviews',
    update: (id: string) => `/reviews/${id}`,
    delete: (id: string) => `/reviews/${id}`,
  },
  checkins: {
    create: '/checkins',
    history: '/checkins/history',
    userCheckin: (id: string) => `/checkins/establishment/${id}/user`,
    establishmentStats: (id: string) => `/checkins/establishment/${id}/stats`,
  },
  favorites: {
    list: '/favorites',
    add: '/favorites',
    check: (id: string) => `/favorites/${id}/check`,
    remove: (id: string) => `/favorites/${id}`,
  },
  events: {
    list: '/events',
    details: (id: string) => `/events/${id}`,
    join: (id: string) => `/events/${id}/join`,
    byEstablishment: (id: string) => `/events/establishment/${id}`,
  },
  notifications: {
    list: '/notifications',
    markRead: (id: string) => `/notifications/${id}/read`,
    markAllRead: '/notifications/read-all',
  },
  plans: {
    list: '/plans',
    subscribe: '/plans/subscribe',
    current: '/plans/current',
    billing: '/plans/billing',
  },
  uploads: {
    single: '/uploads',
    multiple: '/uploads/multiple',
  },
  dashboard: {
    stats: '/dashboard/stats',
    analytics: '/dashboard/analytics',
  },
  feed: '/feed',
  rewards: {
    list: '/rewards',
    myRedemptions: '/rewards/my-redemptions',
    claim: '/rewards/claim',
    myPoints: '/rewards/my-points',
  },
  admin: {
    users: '/admin/users',
    establishments: '/admin/establishments',
    approve: (id: string) => `/admin/establishments/${id}/approve`,
    reject: (id: string) => `/admin/establishments/${id}/reject`,
    deleteReview: (id: string) => `/admin/reviews/${id}`,
    reports: '/admin/reports',
  },
};
