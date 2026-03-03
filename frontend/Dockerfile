# Base IMage
FROM node:20-alpine

# Working directory
WORKDIR /app

# Install dependencies
COPY package*.json ./
RUN npm install --legacy-peer-deps

# Copy source code
COPY . .

# BUild Next.js
RUN npm run build

# Expose port
EXPOSE 3000

# Run the server
CMD [ "npm", "start" ]