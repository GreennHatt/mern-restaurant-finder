# Backend

Express + Mongoose API. JWT auth, image uploads, search/filter/pagination on restaurants and products.

## Setup

```bash
npm install
npm run dev
```
Runs on :5000. Check the root README for how the db connection works without any setup.

## Env vars

Full list in `.env.example`, but the ones that actually matter:
- `MONGO_URI` - leave empty for the in-memory dev db, or point it at Atlas/local mongo
- `JWT_SECRET` - required, use something long and random in prod
- `CLOUDINARY_*` - optional, leave blank and uploads just go to `/uploads` locally
- `CORS_ORIGINS` - comma separated list of allowed origins

## Scripts

- `npm run dev` - nodemon, restarts on save
- `npm start` - no nodemon, for prod
- `npm run seed` - throws some demo data in
- `npm test` - jest/supertest
- `npm run lint` - eslint

## API

### Auth
| Method | Route | Auth | |
|---|---|---|---|
| POST | `/api/auth/register` | - | register |
| POST | `/api/auth/login` | - | login, returns a token |
| GET | `/api/auth/me` | yes | current user |

### Categories
| Method | Route | Auth | |
|---|---|---|---|
| GET | `/api/categories` | - | list all |
| POST | `/api/categories` | yes | create |

### Restaurants
| Method | Route | Auth | |
|---|---|---|---|
| GET | `/api/restaurants` | - | search/filter/paginate - params: q, category, categories, minRating, minPrice, maxPrice, page, limit |
| GET | `/api/restaurants/nearby` | - | geospatial, params: lat, lng, maxDistance |
| GET | `/api/restaurants/:id` | - | single restaurant |
| POST | `/api/restaurants` | yes | create (you become the owner) |
| PUT | `/api/restaurants/:id` | owner/admin | update |
| DELETE | `/api/restaurants/:id` | owner/admin | delete |
| POST | `/api/restaurants/:id/image` | owner/admin | upload photo, multipart, field name "image" |

### Products
| Method | Route | Auth | |
|---|---|---|---|
| GET | `/api/products` | - | search/list - params: q, restaurant, category, page, limit |
| POST | `/api/products` | yes (owner/admin) | create |
| POST | `/api/products/:id/image` | yes (owner/admin) | upload photo |

### Health
`GET /api/health` → `{ status: "ok" }`, mostly for uptime pings.

## Deploying

See `render.yaml` at the project root, or the full writeup in `DEPLOYMENT.md`. Short version: Render blueprint, root dir `backend`, set MONGO_URI to a real Atlas cluster (not the dev fallback), done.
