#!/usr/bin/env bash
set -e

ROOT_DIR="$(cd "$(dirname "$0")" && pwd)"

GREEN='\033[0;32m'
BLUE='\033[0;34m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
NC='\033[0m'

cleanup() {
  echo -e "\n${YELLOW}Parando serviços...${NC}"
  [ -n "$BACKEND_PID" ] && kill "$BACKEND_PID" 2>/dev/null
  [ -n "$WEB_PID" ] && kill "$WEB_PID" 2>/dev/null
  [ -n "$MOBILE_PID" ] && kill "$MOBILE_PID" 2>/dev/null
  wait 2>/dev/null
  echo -e "${GREEN}Todos os serviços parados.${NC}"
  exit 0
}
trap cleanup SIGINT SIGTERM

echo -e "${BLUE}============================================${NC}"
echo -e "${BLUE}         SocialMAP — Início Rápido          ${NC}"
echo -e "${BLUE}============================================${NC}"
echo ""

# ─── Backend ──────────────────────────────────────────────
echo -e "${YELLOW}[1/3] Iniciando Backend (porta 3333)...${NC}"
cd "$ROOT_DIR/backend"
if [ ! -f .env ]; then
  echo -e "${RED}.env não encontrado. Copiando de .env.example...${NC}"
  cp .env.example .env
fi
npx tsx src/server.ts &
BACKEND_PID=$!
sleep 3
if curl -s -o /dev/null -w "%{http_code}" http://localhost:3333/health | grep -q 200; then
  echo -e "${GREEN}  ✅ Backend rodando em http://localhost:3333${NC}"
else
  echo -e "${RED}  ❌ Backend não respondeu. Verifique o log em /tmp/backend.log${NC}"
fi

# ─── Web Admin ────────────────────────────────────────────
echo -e "${YELLOW}[2/3] Iniciando Web Admin (porta 3000)...${NC}"
cd "$ROOT_DIR/web"
npx next dev -p 3000 &
WEB_PID=$!
sleep 4
if curl -s -o /dev/null -w "%{http_code}" http://localhost:3000 2>/dev/null | grep -q 200; then
  echo -e "${GREEN}  ✅ Web Admin rodando em http://localhost:3000${NC}"
else
  echo -e "${YELLOW}  ⚠️  Web Admin pode ainda estar compilando...${NC}"
fi

# ─── Mobile Web ──────────────────────────────────────────
echo -e "${YELLOW}[3/3] Iniciando Mobile Web (porta 8081)...${NC}"
cd "$ROOT_DIR/mobile"
npx expo start --web --port 8081 &
MOBILE_PID=$!
sleep 5
if curl -s -o /dev/null -w "%{http_code}" http://localhost:8081 2>/dev/null | grep -q 200; then
  echo -e "${GREEN}  ✅ Mobile Web rodando em http://localhost:8081${NC}"
else
  echo -e "${YELLOW}  ⚠️  Mobile Web pode ainda estar compilando...${NC}"
fi

echo ""
echo -e "${BLUE}============================================${NC}"
echo -e "${GREEN}  Todos os serviços foram iniciados!${NC}"
echo -e "${BLUE}============================================${NC}"
echo ""
echo -e "  ${GREEN}Backend:${NC}  http://localhost:3333"
echo -e "  ${GREEN}Web Admin:${NC} http://localhost:3000"
echo -e "  ${GREEN}Mobile:${NC}    http://localhost:8081"
echo ""
echo -e "  ${YELLOW}Admin:${NC} admin@bgt.com / admin123"
echo -e "  ${YELLOW}Usuário:${NC} user@bgt.com / user123"
echo ""
echo -e "  Pressione ${RED}Ctrl+C${NC} para parar todos os serviços."
echo ""

wait
