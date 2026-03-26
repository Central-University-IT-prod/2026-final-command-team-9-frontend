FROM node:23-alpine AS build-stage

WORKDIR /app/game

COPY game/package.json game/package-lock.json ./
RUN npm ci

COPY game/ ./
RUN npm run build

FROM nginx:stable-alpine AS production-stage

COPY --from=build-stage /app/game/dist /usr/share/nginx/html

RUN rm /etc/nginx/conf.d/default.conf
COPY default.conf /etc/nginx/conf.d/default.conf

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]