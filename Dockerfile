FROM node:22-alpine

WORKDIR /app

COPY package.json package-lock.json* ./
RUN npm install

COPY . .

EXPOSE 3003

CMD ["npm", "run", "dev", "--", "-p", "3003", "-H", "0.0.0.0"]
