# CampusHub

CampusHub is a campus community web app that brings student activities and services into one place. Students can discover events, connect through skill exchange, post marketplace listings, and report lost or found items. Club leads manage their clubs, memberships, and events, while administrators manage the campus directory and review submitted events.

**Live application:** [campus-hub-rust-ten.vercel.app](https://campus-hub-ochre-zeta.vercel.app/)

## Features

### Students

- View campus updates and upcoming events, and register for events.
- Create skill-exchange posts and send connection requests to other users.
- Browse marketplace listings and contact sellers.
- Submit and browse lost-and-found reports.
- Manage their profile and account settings.

### Club leads

- View memberships for clubs they lead and manage member statuses.
- Create events that remain pending until an administrator reviews them.
- Track event approval status and manage club details.

### Administrators

- Manage clubs and their registered leads.
- Approve or disapprove club events.
- Review student and lost-and-found information.

## Technology

- **Frontend:** React, Vite, React Router, and Lucide icons.
- **Backend:** Node.js and Express.
- **Database:** MySQL, with the connection configured for Aiven TLS.
- **Other:** `mysql2` for database access, ESLint for code checks, and Vite for development and production builds.

## Project structure

```text
Campus_Hub/
├── database/          # MySQL schema, triggers, and seed data
├── public/            # Static assets
├── server/
│   ├── config/        # Database connection
│   ├── routes/        # Express API
│   └── scripts/       # Database setup and seeding
└── src/
    ├── components/    # Shared UI components
    ├── hooks/         # Shared React hooks
    ├── pages/         # Student, club, and admin pages
    └── services/      # API and authentication helpers
```

The database contains related tables for users, clubs, club memberships, events, event registrations, marketplace items and inquiries, lost-and-found reports, skill-exchange posts, and skill-exchange requests.

## Run locally

### Requirements

- Node.js and npm
- MySQL database credentials

### 1. Install dependencies

Open a terminal in the `Campus_Hub` directory and run:

```bash
npm install
```

### 2. Configure the database

Create a `.env` file in `Campus_Hub` with your database connection details:

```dotenv
DB_HOST=your-mysql-host
DB_PORT=25060
DB_USER=your-mysql-user
DB_PASSWORD=your-mysql-password
DB_NAME=your-database-name
DB_SSL_REJECT_UNAUTHORIZED=true
PORT=5000
```

If your database provider requires a CA certificate, configure either `DB_SSL_CA` or `DB_SSL_CA_PATH` as supported in `server/config/db.js`. Keep real credentials in `.env`; do not commit them.

### 3. Initialize the database

For a fresh development database:

```bash
npm run db:setup
```

This command runs the schema, triggers, and seed data. **The schema drops and recreates its tables**, so only run it against a database whose existing data can be discarded.

If the schema is already installed and you only need the seed data, run:

```bash
npm run db:seed
```

### 4. Start the application

Run both the API and frontend in development mode:

```bash
npm run dev:all
```

The frontend is served by Vite at `http://localhost:5173`, and the API runs at `http://localhost:5000`. Vite proxies `/api` requests to the API server.

To run them separately, use two terminals:

```bash
npm run server
```

```bash
npm run dev
```

## Useful commands

| Command | Purpose |
|---|---|
| `npm run dev:all` | Start the API and frontend for development |
| `npm run dev` | Start only the Vite frontend |
| `npm run server` | Start only the Express API |
| `npm run db:setup` | Recreate the database schema, triggers, and seed data |
| `npm run db:seed` | Seed an already-initialized database |
| `npm run lint` | Run ESLint |
| `npm run build` | Create the production frontend build |
| `npm run preview` | Preview the production build locally |

The API health endpoint is available at `http://localhost:5000/api/health`.

## Vercel deployment

The project root in Vercel should be set to `Campus_Hub`. The Vercel configuration routes `/api/*` requests to the Express function and sends frontend routes to the Vite app.

Add these environment variables in the Vercel project settings for the deployment environment:

- `DB_HOST`
- `DB_PORT`
- `DB_USER`
- `DB_PASSWORD`
- `DB_NAME`
- `DB_SSL_REJECT_UNAUTHORIZED`
- `API_TOKEN_SECRET` — use a long, random value and keep it private

Redeploy after setting the variables. The API health endpoint is then available at `https://campus-hub-rust-ten.vercel.app/api/health`.
