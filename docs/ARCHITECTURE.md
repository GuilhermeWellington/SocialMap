# BGT Platform Architecture

## Stack

| Layer | Technology |
|-------|-----------|
| Mobile | React Native + Expo + Expo Router |
| Web | Next.js 14 + TailwindCSS |
| Backend | Node.js + Express + TypeScript |
| Database | PostgreSQL + Prisma ORM |
| Auth | JWT (Access + Refresh Token) |
| Maps | React Native Maps (dark mode) |
| State | Zustand (mobile) |
| HTTP | Axios + React Query |
| Forms | React Hook Form + Zod |
| Upload | Multer + AWS S3 (future) |
| Push | Firebase Cloud Messaging |
| Real-time | Socket.IO (future) |
| Infra | Docker + Nginx + PM2 |

## Project Structure

```
bgt-platform/
├── mobile/          # React Native Expo app
├── web/             # Next.js admin panel
├── backend/         # Express API server
├── shared/          # Shared TypeScript types
├── docker/          # Docker compose & configs
├── nginx/           # Nginx reverse proxy
└── docs/            # Documentation
```

## Backend Modules

| Module | Routes | Description |
|--------|--------|-------------|
| Auth | POST /auth/login, /register, /refresh-token, /forgot-password | JWT authentication |
| Users | GET/PUT /users/profile, /settings, /password | User management |
| Establishments | GET /establishments/nearby, /search, /:id | CRUD + geolocation |
| Categories | GET /categories | List categories |
| Reviews | POST /reviews, GET /reviews, PUT/DELETE /reviews/:id | Rating system |
| Check-ins | POST /checkins, GET /checkins/history | Location validation + points |
| Favorites | POST /favorites, GET /favorites, DELETE /favorites/:id | Save places |
| Events | GET /events, POST /events, POST /events/:id/join | Event management |
| Notifications | GET /notifications, PUT /notifications/:id/read | Push notifications |
| Plans | GET /plans, POST /plans/subscribe | Subscription plans |
| Dashboard | GET /dashboard/stats, /analytics | Analytics KPIs |
| Admin | GET /admin/users, /establishments, /reports | Super admin |
| Uploads | POST /uploads | Image upload |

## Database Models

- User, UserSettings, Category, Establishment, Photo
- Review, Favorite, Checkin, Event, EventParticipant
- Notification, Plan, Subscription, Reward, Redemption

## API Base URL

```
Development: http://localhost:3333/api/v1
Production:  https://api.bgt.app/api/v1
```

## Authentication

All protected routes require:
```
Authorization: Bearer <accessToken>
```

Refresh flow:
1. Access token expires (15min)
2. Client sends POST /auth/refresh-token with refreshToken
3. Server returns new access + refresh tokens
4. Axios interceptor handles this automatically

## Color System

```css
--background: #050816
--card:        #0F172A
--primary:     #FF6B00
--secondary:   #FF8C42
--text:        #FFFFFF
--gray:        #94A3B8
--border:      #1E293B
--success:     #22C55E
--danger:      #EF4444
```

## Quick Start

```bash
# Backend
cd backend
cp .env.example .env
npm install
npx prisma migrate dev
npm run dev

# Mobile
cd mobile
npm install
npx expo start

# Web
cd web
npm install
npm run dev

# Docker
cd docker
docker-compose up -d
```
