# Frontend

React + Vite. React Router for routing, axios for api calls, context for auth state.

## Setup

```bash
npm install
npm run dev
```
Runs on :5173, expects the backend at whatever's in `.env` (`VITE_API_BASE_URL`, defaults to localhost:5000/api).

## Scripts

- `npm run dev` - dev server
- `npm run build` - production build → dist/
- `npm run preview` - preview the build locally
- `npm run lint` - eslint

## Pages

- `/` - landing
- `/login`, `/register`
- `/restaurants` - search/filter/pagination
- `/restaurants/:id` - detail page, menu, photo upload + add product if you own it
- `/restaurants/new` - create one (needs login)
- `/dashboard` - logged in home

## Deploying

`vercel.json` handles the build config. Root directory needs to be `frontend` when you import the repo on Vercel. Set `VITE_API_BASE_URL` to your deployed backend url + `/api`. Full walkthrough in the root `DEPLOYMENT.md`.

Don't forget to update CORS_ORIGINS on the backend once you have a vercel url, or nothing will actually work despite both sides being "deployed fine."
