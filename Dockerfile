FROM node:18-alpine

# Set working directory
WORKDIR /app

# Copy package files
COPY package*.json ./

# Install dependencies
RUN npm install --production

# Copy application code
COPY . .

# Expose ports
EXPOSE 7000 7001

# Start the application
CMD ["npm", "start"]

