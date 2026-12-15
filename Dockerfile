FROM node:22-bookworm-slim AS build
WORKDIR /src
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
RUN npm run build:pages

FROM nginx:alpine
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /src/docs/index.html /src/docs/404.html /src/docs/favicon.svg /src/docs/og.jpg /src/docs/.nojekyll /src/docs/sw.js /src/docs/version.json /usr/share/nginx/html/kotoba/
COPY --from=build /src/docs/assets /usr/share/nginx/html/kotoba/assets
