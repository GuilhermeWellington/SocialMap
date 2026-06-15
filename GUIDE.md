# 📱 SocialMAP — Guia de Instalação e Execução

## 📋 Pré-requisitos

| Ferramenta | Versão Mínima | Como verificar |
|------------|---------------|----------------|
| Node.js | 20.x | `node -v` |
| npm | 10.x | `npm -v` |
| PostgreSQL | 16.x | `psql --version` |
| Docker (opcional) | 24.x | `docker --version` |
| Expo CLI | latest | `npx expo --version` |
| iOS Simulator (macOS) | - | Xcode >= 16 | Isso é para emular direto na maquina (Não Recomendado)
| Android Emulator | - | Android Studio | Isso é para emular direto na maquina (Não Recomendado)

---

## 🚀 1. Backend

### 1.1 Acessar a pasta

```bash
cd backend
```

### 1.2 Instalar dependências

```bash
npm install
```

### 1.3 Configurar variáveis de ambiente

```bash
cp .env.example .env
```

O `.env` já vem com valores padrão funcionais para desenvolvimento local:

```
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/bgt?schema=public"
JWT_SECRET="bgt-super-secret-jwt-key-2024"
JWT_REFRESH_SECRET="bgt-refresh-secret-key-2024"
JWT_EXPIRES_IN="15m"
JWT_REFRESH_EXPIRES_IN="7d"
PORT=3333
NODE_ENV=development
```

> **Nota:** As variáveis `AWS_*` e `FIREBASE_*` são opcionais para desenvolvimento.

### 1.4 Subir o banco PostgreSQL

**Opção A — Docker (recomendado):**

```bash
# Na raiz do projeto
docker compose -f docker/docker-compose.yml up postgres -d
```

**Opção B — Local:**

```bash
# Certifique-se de ter o PostgreSQL rodando na porta 5432
# Crie o banco manualmente:
createdb bgt
```

### 1.5 Rodar migrations e seed

```bash
npx prisma generate
npx prisma migrate dev
npm run prisma:seed
```

### 1.6 Iniciar o servidor

```bash
npm run dev
```

O backend será iniciado em **http://localhost:3333**.

Verifique se está no ar:

```bash
curl http://localhost:3333/health
# → { "status": "ok", "timestamp": "..." }
```

### 1.7 Credenciais de teste (seed)

| Tipo | Email | Senha |
|------|-------|-------|
| Admin | admin@bgt.com | admin123 | (Conta Teste)
| Usuário | user@bgt.com | user123 | (Conta Teste)

---

## 📱 2. Mobile (Expo)

### 2.1 Acessar a pasta

```bash
cd mobile
```

### 2.2 Instalar dependências

```bash
npm install
```

### 2.3 Configurar Google Maps (opcional, mas recomendado)

Edite `app.json` e adicione sua chave da API do Google Maps:

```json
{
  "expo": {
    "ios": {
      "config": { "googleMapsApiKey": "SUA_CHAVE_AQUI" }
    },
    "android": {
      "config": { "googleMaps": { "apiKey": "SUA_CHAVE_AQUI" } }
    }
  }
}
```

> Sem a chave, o mapa funciona em modo padrão sem clustering.

### 2.4 Iniciar o app

```bash
npx expo start
```

Escolha uma das opções no terminal:

| Tecla | Plataforma |
|-------|------------|
| `i` | iOS Simulator (macOS) |
| `a` | Android Emulator |
| `w` | Web (navegador) |

### 2.5 API URL automática

O app detecta automaticamente o endereço do backend:

- **Expo Go / Dev:** usa o IP da sua máquina via `expo-constants` (hostUri)
- **Produção:** usa o endereço configurado em `constants/api.ts`

---

## 🐳 3. Docker (ambiente completo)

Para subir **todos os serviços** (PostgreSQL + Backend + Nginx):

```bash
docker compose -f docker/docker-compose.yml up -d
```

Verificar status:

```bash
docker compose -f docker/docker-compose.yml ps
```

Para parar:

```bash
docker compose -f docker/docker-compose.yml down
```

---

## 🏗️ 4. Estrutura do Projeto

```
bgt-platform/
├── backend/
│   ├── prisma/            # Schema + migrations + seed
│   ├── src/
│   │   ├── config/        # Variáveis de ambiente
│   │   ├── middlewares/    # Auth, error, upload
│   │   ├── modules/       # 13 módulos (auth, establishments, etc.)
│   │   ├── routes/        # Agregador de rotas
│   │   └── server.ts      # Entrypoint
│   ├── .env               # Configurações locais
│   └── package.json
├── mobile/
│   ├── app/               # Expo Router (screens)
│   │   ├── (auth)/        # Splash, Login, Register
│   │   └── (tabs)/        # Home (mapa), Search, Feed, Favorites, Profile
│   ├── components/        # UI components
│   │   ├── auth/          # Componentes de autenticação
│   │   └── map/           # Mapa, SearchBar, CategoryTabs, etc.
│   ├── hooks/             # useLocation, useMap, useEstablishments
│   ├── store/             # Zustand (authStore)
│   ├── services/          # API (axios), auth.service
│   ├── styles/            # colors, typography, spacing
│   ├── types/             # Interfaces TypeScript
│   ├── assets/            # Imagens, fontes, ícones
│   └── package.json
├── web/                   # Next.js admin dashboard
├── docker/
│   └── docker-compose.yml # PostgreSQL + Backend + Nginx
├── nginx/                 # Reverse proxy config
└── shared/                # Tipos e utilitários compartilhados
```

---

## 🔧 5. Comandos Úteis

### Backend

| Comando | Descrição |
|---------|-----------|
| `npm run dev` | Iniciar dev server com hot-reload |
| `npm run build` | Compilar TypeScript |
| `npm start` | Rodar em produção |
| `npx prisma generate` | Gerar Prisma Client |
| `npx prisma migrate dev` | Rodar migrations |
| `npm run prisma:seed` | Popular banco com dados iniciais |
| `npx prisma studio` | Abrir interface gráfica do banco |

### Mobile

| Comando | Descrição |
|---------|-----------|
| `npx expo start` | Iniciar Expo dev server |
| `npx expo start --ios` | Iniciar e abrir no iOS Simulator |
| `npx expo start --android` | Iniciar e abrir no Android Emulator |
| `npx tsc --noEmit` | Verificar tipos sem compilar |
| `npx expo build` | Gerar build de produção |

---

## ⚠️ 6. Solução de Problemas

### "Porta 3333 já está em uso"

```bash
# Encontrar processo usando a porta
lsof -i :3333
# Matar o processo
kill -9 <PID>
```

### "Erro de conexão com o banco"

Verifique se o PostgreSQL está rodando:

```bash
# Docker
docker ps | grep postgres

# Local
pg_isready
```

### "Mapa não carrega no mobile"

- Certifique-se de ter configurado a chave da API do Google Maps no `app.json`
- No iOS Simulator, o mapa nativo da Apple funciona sem chave

### "Erro de typecheck no mobile"

```bash
cd mobile
npx tsc --noEmit
```

### "Localização não funciona no simulador"

- **iOS:** Simulator > Features > Location > Custom Location
- **Android:** Configurar localização fake no Android Studio

### "Dependências conflitam"

```bash
cd mobile
npm install --legacy-peer-deps
```

---

## 🔐 7. Variáveis de Ambiente (Produção)

Para deploy em produção, configure estas variáveis no backend:

```
DATABASE_URL=                    # PostgreSQL connection string
JWT_SECRET=                      # Chave secreta para JWT
JWT_REFRESH_SECRET=              # Chave secreta para refresh token
PORT=3333
NODE_ENV=production
AWS_ACCESS_KEY_ID=               # (opcional) S3 para uploads
AWS_SECRET_ACCESS_KEY=           # (opcional)
AWS_BUCKET_NAME=                 # (opcional)
AWS_REGION=                      # (opcional)
FIREBASE_PROJECT_ID=             # (opcional) Push notifications
FIREBASE_PRIVATE_KEY=            # (opcional)
FIREBASE_CLIENT_EMAIL=           # (opcional)
```

---

## 📄 8. Licença

Proprietário — BGT Platform / SocialMAP.
