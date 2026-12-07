FROM node:22-alpine

WORKDIR /

COPY package.json package-lock.json ./

RUN npm ci

COPY . .

RUN npm run build

CMD [ "npm", "run", "start" ]