FROM node:20-alpine

WORKDIR /app

COPY package.json package-lock.json* ./
RUN npm install

COPY tsconfig.json ./
COPY src/ ./src/

RUN npm run build

# SQLite data persisted via volume
RUN mkdir -p /app/data

EXPOSE 8080

CMD ["node", "dist/index.js"]

