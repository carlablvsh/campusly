# Campusly

Campusly is a student productivity and academic management web app.

## Structure

- `client/` — React + Vite frontend
- `server/` — Express + LibSQL backend

## Local development

### Server

```bash
cd server
npm install
npm start
```

### Client

```bash
cd client
npm install
npm run dev
```

Copy `server/.env.example` to `server/.env` when environment variables are needed. The client can use `client/.env.example` to point at a deployed API.
