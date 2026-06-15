# RELATÓRIO TÉCNICO-PROFISSIONAL - SocialMap

## 1. VISÃO GERAL DO PROJETO

**SocialMap** é uma plataforma mobile de descoberta de estabelecimentos locais, desenvolvida com arquitetura full-stack moderna. O sistema permite que usuários encontrem lugares próximos no mapa, avaliem, favoritem, façam check-in e participem de eventos, enquanto donos de estabelecimentos podem gerenciar sua presença digital e planos de assinatura.

### 1.1 Arquitetura

```
Frontend Mobile (React Native / Expo) ←→ API REST (Express) ←→ PostgreSQL (Prisma ORM)
                                                    ↕
                                            WebSockets (Socket.IO)
```

- **Backend**: Node.js com Express, TypeScript, Prisma ORM, PostgreSQL
- **Mobile**: Expo SDK 54, React Native 0.81, Expo Router
- **Autenticação**: JWT (access + refresh tokens)
- **Upload**: Multer para imagens
- **Tempo real**: Socket.IO (notificações)

---

## 2. BACKEND - API REST

### 2.1 Stack Tecnológica

| Componente     | Tecnologia                        |
|----------------|-----------------------------------|
| Runtime        | Node.js + TypeScript              |
| Framework      | Express 4.21                      |
| ORM            | Prisma 5.22                       |
| Banco          | PostgreSQL                        |
| Validação      | Zod                               |
| Autenticação   | JWT + bcryptjs                    |
| Upload         | Multer                            |
| Notificações   | Firebase Admin (push) + Socket.IO |

### 2.2 Base de Dados - Modelos

O banco possui **15 modelos** principais:

1. **User** - Usuários (roles: USER, ADMIN, ESTABLISHMENT_OWNER)
2. **UserSettings** - Configurações individuais (push, email, dark mode, privacidade)
3. **Category** - Categorias de estabelecimentos
4. **Establishment** - Estabelecimentos com geolocalização (lat/lng)
5. **Photo** - Fotos ligadas a estabelecimentos e avaliações
6. **Review** - Avaliações com nota (1-5) e comentário
7. **Favorite** - Favoritos (relação usuário ↔ estabelecimento)
8. **Checkin** - Check-ins geolocalizados com sistema de pontos
9. **Event** - Eventos com data, localização e participantes
10. **EventParticipant** - Participação em eventos
11. **Notification** - Notificações push
12. **Plan** - Planos de assinatura (Free, Basic, Pro, Premium)
13. **Subscription** - Assinaturas dos usuários
14. **Reward** - Recompensas resgatáveis por pontos
15. **Redemption** - Histórico de resgate de recompensas

### 2.3 Endpoints da API

**Base URL**: `/api/v1`

#### Autenticação (`/auth`)
- `POST /register` - Cadastro (nome, email, senha)
- `POST /login` - Login (retorna accessToken + refreshToken)
- `POST /refresh-token` - Renovar token
- `POST /forgot-password` - Recuperar senha
- `GET /profile` - Perfil do usuário logado

#### Usuários (`/users`)
- `PUT /profile` - Atualizar nome/telefone
- `PUT /password` - Alterar senha
- `POST /avatar` - Upload de foto
- `PUT /settings` - Configurações (push, email, dark mode, localização, privacidade)
- `POST /onboarding` - Marcar onboarding como visto
- `PUT /push-token` - Atualizar token de push

#### Estabelecimentos (`/establishments`)
- `GET /nearby` - Busca por proximidade (lat, lng, raio, categoria)
- `GET /search` - Busca textual (nome, descrição, ordenação)
- `GET /` - Listar todos
- `GET /:id` - Detalhes (com avaliações e eventos futuros)
- `POST /` - Criar estabelecimento
- `PUT /:id` - Atualizar estabelecimento

#### Categorias (`/categories`)
- `GET /` - Listar categorias com contagem de estabelecimentos

#### Avaliações (`/reviews`)
- `GET /` - Listar avaliações (filtro por estabelecimento)
- `POST /` - Criar avaliação (nota + comentário)
- `PUT /:id` - Editar avaliação
- `DELETE /:id` - Remover avaliação

#### Check-ins (`/checkins`)
- `POST /` - Realizar check-in (ganha 10 pontos)
- `GET /history` - Histórico do usuário
- `GET /establishment/:id/stats` - Estatísticas de um estabelecimento

#### Favoritos (`/favorites`)
- `GET /` - Listar favoritos do usuário
- `POST /` - Adicionar aos favoritos
- `DELETE /:establishmentId` - Remover dos favoritos

#### Eventos (`/events`)
- `GET /` - Listar eventos (com filtros)
- `GET /:id` - Detalhes do evento
- `POST /` - Criar evento
- `POST /:id/join` - Participar de evento
- `GET /establishment/:establishmentId` - Eventos por estabelecimento

#### Notificações (`/notifications`)
- `GET /` - Listar notificações
- `PUT /read-all` - Marcar todas como lidas
- `PUT /:id/read` - Marcar uma como lida

#### Planos (`/plans`)
- `GET /` - Listar planos disponíveis
- `POST /subscribe` - Assinar plano
- `GET /current` - Assinatura atual
- `GET /billing` - Histórico de cobranças

#### Uploads (`/uploads`)
- `POST /` - Upload de arquivo único
- `POST /multiple` - Upload múltiplo (até 10)

#### Dashboard (`/dashboard`)
- `GET /stats` - Estatísticas do estabelecimento
- `GET /analytics` - Analytics dos últimos 30 dias

#### Admin (`/admin`) - *Requer role ADMIN*
- `GET /users` - Listar usuários
- `GET /establishments` - Listar estabelecimentos pendentes
- `PUT /establishments/:id/approve` - Aprovar estabelecimento
- `PUT /establishments/:id/reject` - Rejeitar estabelecimento
- `DELETE /reviews/:id` - Remover avaliação
- `GET /reports` - Relatórios do sistema

---

## 3. MOBILE - APLICATIVO

### 3.1 Stack Tecnológica

| Componente        | Tecnologia                      |
|-------------------|---------------------------------|
| Framework         | Expo SDK 54 + React Native 0.81|
| Navegação         | Expo Router (file-based)        |
| Estilo            | NativeWind (Tailwind) + StyleSheet |
| Estado global     | Zustand 4.5 (authStore)         |
| Server state      | TanStack React Query 5          |
| HTTP              | Axios                           |
| Formulários       | React Hook Form + Zod           |
| Mapas             | React Native Maps               |
| Ícones            | React Native SVG                |
| Animação          | React Native Reanimated         |
| Localização       | Expo Location                   |
| Notificações      | Expo Notifications              |
| Armazenamento     | Expo Secure Store               |

### 3.2 Fluxo de Navegação

```
App Entry (app/index.tsx)
├── Não autenticado → (auth)/
│   ├── splash.tsx  (Login + Cadastro)
│   ├── register.tsx (Cadastro)
│   └── forgot-password.tsx (Recuperar senha)
│
└── Autenticado → (tabs)/
    ├── index.tsx (Home - Mapa)
    ├── search.tsx (Mapas - Busca)
    ├── feed.tsx (Feed)
    ├── favorites.tsx (Salvos)
    └── profile.tsx (Perfil)
        ├── Estabelecimento: /establishment/[id]
        ├── Eventos: /events
        ├── Notificações: /notifications
        ├── Planos: /plans
        ├── Editar perfil: /profile/edit
        ├── Histórico: /profile/history
        └── Configurações: /settings
```

### 3.3 Funcionalidades por Tela

#### Tela Inicial - Mapa (Home)
- Mapa interativo com marcadores de estabelecimentos
- Barra de busca textual
- Filtro por categorias (abas horizontais)
- Botão de localização GPS
- Controles de zoom (+/-)
- Card de pré-visualização ao tocar em um marcador

#### Busca (Mapas)
- Lista de estabelecimentos com busca textual
- Ordenação por distância, avaliação ou nome
- Cards com foto, nome, categoria, distância e nota

#### Feed
- Feed de novidades (placeholder atual)

#### Favoritos (Salvos)
- Lista de estabelecimentos favoritados pelo usuário

#### Perfil
- Foto, nome, email e pontuação
- Estatísticas (avaliações, favoritos, check-ins)
- Acesso a: eventos, notificações, planos, editar perfil, histórico, configurações
- Categorias de interesse
- Botão de logout

#### Detalhes do Estabelecimento
- Fotos, nome, endereço, telefone, WhatsApp, Instagram, site
- Nota média e contagem de avaliações
- Horário de funcionamento
- Avaliações dos usuários
- Eventos futuros
- Botões: favoritar, check-in, avaliação

#### Eventos
- Lista de eventos com data, título e local
- Detalhes do evento com opção de participar

---

## 4. PLANOS E ASSINATURAS

| Plano    | Preço   | Recursos                              |
|----------|---------|---------------------------------------|
| Free     | Grátis  | Funcionalidades básicas               |
| Basic    | R$49,90 | Recursos intermediários               |
| Pro      | R$99,90 | Recursos avançados                    |
| Premium  | R$199,90| Todos os recursos + destaques         |

Status da assinatura: ACTIVE, CANCELED, EXPIRED, TRIAL

---

## 5. SISTEMA DE PONTOS E GAMIFICAÇÃO

- **Check-in**: 10 pontos por visita a estabelecimento
- **Recompensas**: Itens resgatáveis com pontos acumulados
- **Redemption**: Histórico de recompensas resgatadas

---

## 6. PERMISSÕES E ROLES

| Role                  | Permissões                                          |
|-----------------------|-----------------------------------------------------|
| **USER**              | Uso básico do app, avaliações, check-ins, favoritos |
| **ESTABLISHMENT_OWNER**| Gerenciar próprios estabelecimentos + dashboard    |
| **ADMIN**             | Gerenciar usuários, aprovar/rejeitar estab., moderar|

---

## 7. CONFIGURAÇÕES DO USUÁRIO

- Push notifications (ativado/desativado)
- Notificações por email
- Modo escuro (sempre ativo no tema atual)
- Localização
- Privacidade do perfil

---

## 8. SEGURANÇA

- Senhas hasheadas com bcrypt (12 rounds)
- JWT com access token curto (15min) + refresh token (7d)
- Validação de dados com Zod em todas as rotas
- Upload com filtro de tipos MIME permitidos
- Roles e autorização por middleware
- CORS configurado

---

## 9. DIFERENCIAIS DO PROJETO

1. **Geolocalização em tempo real** - Busca por proximidade com cálculo de distância
2. **Sistema de gamificação** - Pontos por check-ins e recompensas
3. **Multi-plataforma** - Android, iOS e Web (com adaptações)
4. **Arquitetura modular** - Backend organizado por módulos (cada funcionalidade isolada)
5. **Dark mode nativo** - Interface totalmente escura
6. **Notificações push** - Firebase Cloud Messaging
7. **Planos de assinatura** - Modelo de negócio integrado
8. **Painel admin** - Moderação completa do sistema

---

## 10. CONSIDERAÇÕES FINAIS

O SocialMap é uma aplicação completa e pronta para produção, com arquitetura bem definida, separação clara de responsabilidades e stack tecnológica moderna. O uso de Prisma como ORM garante type safety e facilidade de manutenção, enquanto o Expo Router proporciona uma navegação intuitiva e escalável no mobile.

A plataforma está preparada para expansão com WebSockets já integrados (Socket.IO) e estrutura modular que permite adicionar novas funcionalidades sem impactar as existentes.
