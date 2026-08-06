# Find My Restaurant

Full stack restaurant directory app - React frontend, Express/MongoDB backend. Built this as a portfolio/learning project to practice JWT auth, file uploads, search/filtering, and deploying a MERN app properly instead of just localhost forever.

## Running it

```bash
npm run install:all
npm run dev
```

Backend on :5000, frontend on :5173.

You don't need to set up a database first. If `MONGO_URI` is empty in `backend/.env` it just spins up an in-memory mongo instance automatically so you can poke around without touching Atlas. Heads up though - first time it runs it needs to download the mongo binary (~80mb), so you need internet for that one time. If your network blocks it for whatever reason, see the Atlas section below.

Once it's up, seed some fake data so there's actually something to look at:
```bash
npm run seed
```
Gives you a demo login (`owner@example.com` / `password123`) plus a few restaurants/categories/products.

## Structure

```
backend/     express api
frontend/    vite + react
.github/     ci workflow
```

Each folder has its own README with more detail if you need it.

## Using a real database

The in-memory thing above is just for messing around locally - it wipes on restart. For anything real:

1. Make a free cluster on Atlas
2. Grab the connection string
3. Drop it into `backend/.env`:
```
MONGO_URI=mongodb+srv://user:pass@cluster.mongodb.net/find-my-restaurant
```
4. restart the backend

## Running things separately

```bash
cd backend && npm install && npm run dev
```
```bash
cd frontend && npm install && npm run dev
```

## Tests

```bash
npm run test:backend
```
Jest + supertest, runs against the in-memory db so nothing to configure.

## Uploads

Works without any setup - if you don't have Cloudinary keys it just saves images to `backend/uploads` and serves them from there. Fine for dev. For an actual deploy you'll want Cloudinary since Render doesn't keep local files between deploys - free account, drop the 3 keys into `.env`.

## Deploying

Wrote up the full thing in [DEPLOYMENT.md](./DEPLOYMENT.md) - GitHub Actions, Render, Vercel, env vars, all of it. Short version: push to GitHub, Render reads `render.yaml` for the backend, Vercel reads `frontend/vercel.json` for the frontend, then update CORS_ORIGINS on Render once you have your Vercel url.

## What's actually in here

- JWT auth, bcrypt, protected routes with owner checks
- image upload (multer + cloudinary, falls back to local disk)
- text search, filters, pagination on the restaurants/products endpoints
- geospatial "near me" query
- basic test coverage on the auth routes
- CI that lints/tests/builds on push
