# SocialMAP

Plataforma social de descoberta de bares, restaurantes e eventos.

## Stack

| Layer | Tecnologia |
|-------|-----------|
| **Backend** | Node.js + Express + Prisma + PostgreSQL |
| **Mobile** | React Native + Expo Router |
| **Web Admin** | Next.js 14 + Tailwind CSS |
| **Infra** | Docker + Nginx |

## Início rápido

```bash
# Pré-requisitos: Node.js 20+, PostgreSQL rodando, dependências instaladas

# Rodar tudo de uma vez (backend + web admin + mobile web)
chmod +x run.sh
./run.sh
```

> **Antes de rodar o script**, certifique-se de que o PostgreSQL está no ar e as dependências já foram instaladas em cada pasta (`npm install` em `backend/`, `web/` e `mobile/`). Veja o [GUIDE.md](./GUIDE.md) para o passo a passo completo.

## Acesso

| Serviço | URL |
|---------|-----|
| Web Admin (painel) | http://localhost:3000 |
| Mobile Web | http://localhost:8081 |
| Backend API | http://localhost:3333 |

### Credenciais de teste

| Tipo | Email | Senha |
|------|-------|-------|
| Admin | admin@bgt.com | admin123 |
| Usuário | user@bgt.com | user123 |

## Scripts úteis

```bash
# Rodar tudo
./run.sh

# Backend
cd backend && npm run dev              # → :3333
cd backend && npx prisma studio        # interface do banco

# Mobile
cd mobile && npx expo start            # Expo dev server
cd mobile && npx tsc --noEmit          # verificar tipos

# Web Admin
cd web && npm run dev                  # → :3000
```

## Docker (produção)

```bash
docker compose -f docker/docker-compose.yml up -d
```

Sobe PostgreSQL (5432), Backend (3333), Web Admin (3000), Nginx (80/443).

## Chaves necessárias

| Serviço | Onde configurar | Para quê |
|---------|----------------|----------|
| **SMTP** | `backend/.env` (`SMTP_USER`, `SMTP_PASS`) | Email de recuperação de senha |
| **Firebase** | `backend/.env` (`FIREBASE_*`) | Login com Google |
| **Google Maps** | `mobile/app.json` (`googleMapsApiKey`) | Mapas no app |
