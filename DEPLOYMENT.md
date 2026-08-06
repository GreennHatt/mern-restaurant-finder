# Deployment notes

How I set up CI/CD for this project. Covers GitHub Actions, Render (backend), Vercel (frontend), and env vars.

## GitHub Actions

`.github/workflows/ci.yml` runs on push to main/develop and on PRs into main. Two jobs, backend and frontend, running in parallel.

Each one checks out the repo, installs node 20, runs `npm ci` (not `npm install` - ci uses the lockfile exactly and fails if it's out of sync, which is what you want here), then lints and tests/builds.

Nothing to configure - just push and it runs:
```bash
git init
git add .
git commit -m "initial commit"
git branch -M main
git remote add origin https://github.com/<you>/find-my-restaurant.git
git push -u origin main
```
Check the Actions tab after pushing.

## Lint + test

- backend lint: eslint, config already in `backend/.eslintrc.json`
- backend test: `backend/tests/auth.test.js`, runs against the in-memory mongo fallback, same as local dev. CI passes a dummy JWT_SECRET since it needs one but obviously shouldn't use my real one
- frontend lint: same idea, react + hooks rules
- frontend build: this basically doubles as the frontend's test - if something's broken it won't build, and CI fails before it ever gets near Vercel

If you want to block merging on failed checks: Settings → Branches → add a rule for main → require the backend/frontend status checks to pass.

## Backend on Render

There's a `render.yaml` at the root so Render just reads the config instead of me clicking through the dashboard every time.

1. push to GitHub
2. Render → New → Blueprint → connect the repo, it'll find render.yaml
3. Apply - it builds with rootDir backend, npm install, starts with npm start
4. fill in the env vars it asks for (MONGO_URI mainly - JWT_SECRET gets auto generated)
5. grab the deployed url once it's up

Important: use a real Atlas URI here, not the in-memory dev fallback. Render's free tier spins the container down when idle and restarts it on the next request, which would wipe an in-memory db every time. Learned that the hard way testing this.

Health check is pointed at `/api/health` since that route already existed.

Deploys automatically on push by default. If you want it to only deploy after tests pass instead, make a deploy hook in Render's settings, save it as a repo secret called RENDER_DEPLOY_HOOK, and add this to the backend job after the test step:
```yaml
- name: trigger render deploy
  if: github.ref == 'refs/heads/main'
  run: curl -X POST "${{ secrets.RENDER_DEPLOY_HOOK }}"
```

## Frontend on Vercel

`frontend/vercel.json` handles the build settings, plus a rewrite rule that matters more than it looks - without it, refreshing on something like `/restaurants/64f.../` gives a 404 because there's no actual file at that path, it's a client side route. The rewrite tells Vercel to just serve index.html for everything and let React Router sort it out.

1. Vercel → Add New → Project → import the repo
2. set root directory to `frontend`
3. framework should auto-detect as Vite
4. add env var: `VITE_API_BASE_URL` = your render url + `/api`
5. deploy

Also auto-deploys on push, plus preview deploys on PRs which is nice for checking changes before merging.

After it's live, go back to Render and set `CORS_ORIGINS` to the vercel url. Forgetting this is probably the #1 way to have something work fine locally and then break the second you deploy both halves - the frontend calls work but get blocked by CORS.

## Env vars

- `.env` is gitignored on both sides, don't commit it
- `.env.example` has the variable names but no real values, keep it updated when you add new ones
- render.yaml marks the secrets as `sync: false` so the actual values only ever live in Render's dashboard, never in the repo
- JWT_SECRET in prod is auto-generated separately from my local one, so if my local .env ever leaked it wouldn't matter for the deployed app
- Actions secrets go in repo settings, referenced as `${{ secrets.NAME }}`
- if something does leak - rotate it immediately. reverting the commit doesn't undo the exposure if the repo was ever public
- keep dev and prod databases separate, don't want local testing touching real data
