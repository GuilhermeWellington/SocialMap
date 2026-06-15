FROM node:20-alpine

WORKDIR /app

COPY shared/package.json shared/package-lock.json shared/
COPY web/package.json web/package-lock.json web/

RUN cd shared && npm install && cd ../web && npm install

COPY shared/ shared/
COPY web/ web/

RUN cd web && npm run build

EXPOSE 3000

WORKDIR /app/web
CMD ["npm", "start"]
