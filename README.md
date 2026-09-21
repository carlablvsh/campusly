# Campusly

Campusly is a student productivity and academic companion web app.

## Structure

- `client/` — React 19 + Vite frontend
- `server/` — Express + LibSQL/Turso backend
- `api/` — Serverless entrypoint for Vercel deployment

## Database (Turso LibSQL)

Campusly supports persistent cloud storage via [Turso](https://turso.tech).
- `TURSO_DATABASE_URL`: `libsql://campusly-carlablvsh.aws-ap-south-1.turso.io`
- `TURSO_AUTH_TOKEN`: `<your-turso-jwt-token>`

## Deployment to Vercel

1. Import the repository `https://github.com/carlablvsh/campusly` in Vercel.
2. Under **Project Settings > Environment Variables**, add:
   - `TURSO_DATABASE_URL` = `libsql://campusly-carlablvsh.aws-ap-south-1.turso.io`
   - `TURSO_AUTH_TOKEN` = `<your-turso-token>`
   - `NODE_ENV` = `production`
3. Click **Deploy**. Vercel will automatically build the client and deploy the serverless API routes according to `vercel.json`.

## Local Development

### Starting Backend & Frontend
```bash
# Start server
npm run dev

# Or start client dev server
cd client && npm run dev
```

