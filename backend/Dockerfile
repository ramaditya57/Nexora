# Use Node.js LTS
FROM node:20-alpine

# Working directory
WORKDIR /app

# Install dependencies
COPY package*.json ./
RUN npm install --legacy-peer-deps

# Copy source code
COPY . .

# Build TYpescript
RUN npm run build

# Expose backend port
EXPOSE 5000

# Run the server
CMD [ "npm", "start" ]