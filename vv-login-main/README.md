# VV Login

VV Login is split into two independently runnable applications:

- `frontend/` is the React + TypeScript user interface, served by Vite.
- `backend/` is the Express + TypeScript JSON API, backed by MongoDB and run with Bun.
- `shared/` contains the API data types used by both applications.

The frontend keeps the logged-in user in `localStorage`, matching the original
learning-project behavior. Passwords are hashed by the backend before storage.

## Requirements

- Node.js and npm
- Bun
- A MongoDB Atlas URI (or another MongoDB connection URI)

## Configuration

Create a `.env` file in the project root (`vv-login-main/`):

```env
MONGODB_URI=mongodb+srv://<user>:<password>@<cluster>/<database>
API_PORT=3001
CORS_ORIGIN=http://localhost:5173
```

Keep `.env` private; it is ignored by Git. `CORS_ORIGIN` is needed when the
frontend and API are hosted on different origins. For local development, Vite
proxies `/api` requests to the backend.

## Install and run

From the project root:

```sh
npm install
```

Start the backend and frontend in separate terminals:

```sh
npm run dev:backend
```

```sh
npm run dev:frontend
```

Open `http://localhost:5173`. The API listens on `http://localhost:3001`.
Use `npm run typecheck` to check both projects and `npm run build:frontend` to
create the production frontend in `frontend/dist/`.

## Production deployment

Deploy `frontend/dist/` as a static site and deploy `backend/` as a Bun API
service. Set `VITE_API_URL` to the public API origin at frontend build time,
and set `MONGODB_URI`, `API_PORT`, and `CORS_ORIGIN` in the backend environment.
`CORS_ORIGIN` should contain the exact deployed frontend origin.

## API endpoints

- `POST /api/signup` creates an account.
- `POST /api/login` verifies credentials.
- `PUT /api/profile` updates profile details and optionally the password.
- `GET /api/health` reports API availability.
