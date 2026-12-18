FROM node:20-alpine

WORKDIR /app

COPY package*.json ./
RUN npm install --omit=dev

COPY . .

EXPOSE 5000

# Adds the sample users and videos on the first start, then runs the API.
CMD ["sh", "-c", "node seed.js && node server.js"]
