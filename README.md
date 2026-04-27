## Backend Delivery Project (Supabase)

This backend is ready to run publicly with either:

1. Render (quickest)
2. VPS + Docker (full control)

## Prerequisites

- Node.js 20+
- A Supabase project with URL and keys
- Environment variables in `.env`

## Required Environment Variables

Set these in your hosting provider (or local `.env`):

```env
PORT=3000
HOST=0.0.0.0

# Comma-separated frontend origins allowed by CORS
CORS_ORIGINS=https://your-frontend-domain.com,http://localhost:5173

# Existing project variables (keep your real values)
SUPABASE_URL=...
SUPABASE_KEY=...
SUPABASE_SERVICE_ROLE_KEY=...
JWT_SECRET=...
```

## Run Locally

```bash
npm install
npm run start
```

Health check:

```bash
GET /health
```

## Deploy Option 1: Render (Recommended)

This repository includes `render.yaml`, so Render can auto-detect service settings.

1. Push this repository to GitHub.
2. In Render, click New -> Web Service.
3. Connect your repo.
4. Use these settings:
   - Runtime: Node
   - Build Command: `npm install`
   - Start Command: `npm run start`
5. Add all environment variables from the section above.
6. Deploy.

After deploy, your backend base URL will be something like:

```text
https://your-service-name.onrender.com
```

Use that URL in your frontend API config.

## Deploy Option 2: VPS with Docker

On your server:

```bash
git clone <your-repo-url>
cd Backend_Delivery_Project_Supabase
docker compose up -d --build
```

Open firewall for your host port (`3001` in `docker-compose.yml`).

Public URL format (without reverse proxy):

```text
http://<your-server-ip>:3001
```

For production, place Nginx/Caddy in front with HTTPS and map a domain.

## Notes

- CORS is controlled by `CORS_ORIGINS`.
- Server binds on `0.0.0.0` for container/public access.
- Socket.IO now uses the same HTTP server process as Express.
