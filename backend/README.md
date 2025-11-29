# Black & White Music — Backend

This scaffold provides a Node.js + Express backend with JWT authentication skeleton and Postgres integration.

Quick start (macOS / zsh):

```bash
cd "./Users/saurabh/Documents/ web projects/online music/black-and-white-music/backend"
cp .env.example .env
# (optional) edit .env
docker-compose up --build

# or run locally (requires Postgres running and DATABASE_URL set)
npm install
npm run dev
```

DB initialization: `docker-compose` mounts `sql/init.sql` into Postgres init folder; it creates `users` and `refresh_tokens` tables.

Notes:
- Access and refresh JWT signing/verification are in `src/utils/jwt.js`.
- Refresh tokens are persisted in DB in `refresh_tokens` table; token rotation is implemented at `/api/auth/token`.
- This scaffold is minimal—add migrations, production-grade secrets, logging, and monitoring before production.
