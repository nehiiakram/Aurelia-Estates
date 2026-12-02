# Aurelia Estates — Property Rental Management Portal

Full-stack MERN Property Rental Management Portal with role-based access control (**Admin**, **Owner**, **Agent**, **Tenant**), JWT & bcrypt authentication, MongoDB Mongoose relationships, and real **ImageKit** photo uploads.

## Folder Structure

- `Beckend/` — Node.js + Express 5 + Mongoose 9 REST API, ImageKit integration, Vercel serverless entrypoint (`api/index.js`)
- `frontend/` — React + Vite + Tailwind CSS frontend with role-based dashboards and Vercel SPA routing

## Setup Instructions

### 1. Backend (`Beckend`)

1. Navigate to `Beckend/`:
   ```bash
   cd Beckend
   npm install
   ```
2. Ensure `.env` has valid values (see `Beckend/.env.example`):
   - `MONGO_URI`
   - `IMAGEKIT_PRIVATE_KEY`
   - `IMAGEKIT_PUBLIC_KEY` (optional; backend upload fallback works with private key alone)
   - `IMAGEKIT_URL_ENDPOINT`
   - `JWT_SECRET`
   - `FRONTEND_URL`
3. (Optional) Seed sample users (Admin, Owner, Agent, Tenant):
   ```bash
   node seed.js
   ```
4. Run backend locally:
   ```bash
   npm run dev
   ```

### 2. Frontend (`frontend`)

1. Navigate to `frontend/`:
   ```bash
   cd frontend
   npm install
   ```
2. Configure `frontend/.env` (see `frontend/.env.example`):
   ```env
   VITE_API_URL=http://localhost:3000/api
   ```
3. Run locally:
   ```bash
   npm run dev
   ```
4. Production build:
   ```bash
   npm run build
   ```

## Seeded Test Credentials (via `Beckend/seed.js`)

| Role   | Email                   | Password     |
|--------|-------------------------|--------------|
| Admin  | `admin@aurelia.com`     | `Admin@123`  |
| Owner  | `owner@aurelia.com`     | `Owner@123`  |
| Agent  | `agent@aurelia.com`     | `Agent@123`  |
| Tenant | `tenant@aurelia.com`    | `Tenant@123` |

## Vercel Deployment

1. **Backend Project (`Beckend`)**:
   - Set Root Directory to `Beckend`.
   - `Beckend/vercel.json` routes all requests to `Beckend/api/index.js`.
   - Add environment variables: `MONGO_URI`, `JWT_SECRET`, `IMAGEKIT_PRIVATE_KEY`, `IMAGEKIT_PUBLIC_KEY`, `IMAGEKIT_URL_ENDPOINT`, `FRONTEND_URL`, `NODE_ENV=production`.
2. **Frontend Project (`frontend`)**:
   - Set Root Directory to `frontend`.
   - Build Command: `npm run build`, Output Directory: `dist`.
   - `frontend/vercel.json` configures SPA rewrites to `index.html`.
   - Add environment variable: `VITE_API_URL=https://<your-backend-vercel-domain>/api`.
