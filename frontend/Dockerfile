FROM node:20-slim

WORKDIR /app

# Install dependencies
COPY package*.json ./
RUN npm install

# Copy source code
COPY . .

# Build assets
RUN npm run build

EXPOSE 5173

# Start development server exposing it to host bindings
CMD ["npm", "run", "dev", "--", "--host"]
