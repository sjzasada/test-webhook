# Webhook Display App

A Docker-contained webhook application that receives webhook data and displays it in a beautiful UI.

## Features

- **Webhook Endpoint**: Receives POST requests on port 7000
- **Real-time UI**: Beautiful web interface on port 7001 to view webhook data
- **Auto-refresh**: UI automatically updates every 2 seconds
- **Persistent Storage**: Keeps last 100 webhook entries in memory
- **Multiple Formats**: Supports JSON, form data, and plain text payloads

## Quick Start

### Using Docker Compose (Recommended)

```bash
# Build and start the application
docker-compose up --build

# Run in background
docker-compose up -d --build
```

### Using Docker directly

```bash
# Build the image
docker build -t webhook-display-app .

# Run the container
docker run -p 7000:7000 -p 7001:7001 webhook-display-app
```

## Usage

1. **Start the application** using one of the methods above
2. **View the UI** at: http://localhost:7001
3. **Send webhooks** to: http://localhost:7000/

### Example webhook requests

```bash
# JSON payload
curl -X POST http://localhost:7000/webhook \
  -H "Content-Type: application/json" \
  -d '{"message": "Hello World", "timestamp": "2024-01-01T00:00:00Z"}'

# Form data
curl -X POST http://localhost:7000/webhook \
  -d "name=John&email=john@example.com"

# Plain text
curl -X POST http://localhost:7000/webhook \
  -H "Content-Type: text/plain" \
  -d "This is a plain text webhook"
```

## API Endpoints

- `POST /*` (port 7000) - Webhook endpoint (accepts any path)
- `GET /*` (port 7000) - Health check for webhook server
- `GET /` (port 7001) - Web UI
- `GET /api/webhooks` (port 7001) - JSON API to get webhook data

## Stopping the Application

```bash
# If using docker-compose
docker-compose down

# If using docker directly
docker stop <container-id>
```

## Development

For development with auto-reload:

```bash
npm install
npm run dev
```

## Ports

- **7000**: Webhook endpoint
- **7001**: Web UI

## Data Storage

The application stores webhook data in memory and keeps the last 100 entries. Data is lost when the container is restarted.

