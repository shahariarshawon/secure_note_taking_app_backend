# Secure Note-Taking App — Backend

A RESTful API backend for a secure note-taking application. Built with **Node.js**, **Express.js**, **TypeScript**, and **MongoDB**.

---

## Features

- JWT-based authentication stored in HTTP-only cookies
- Role-based access control (`user` / `admin`)
- Personal note management (CRUD, ownership enforced)
- Public post management with aggregation-based user post retrieval
- Admin panel: user management, all-notes view, interest-based user grouping
- MongoDB aggregation pipelines with pagination
- Custom Mongoose indexes for query optimization
- Security: Helmet, CORS, rate limiting, bcrypt password hashing, Zod validation
- Centralized error handling and async error wrapper

---

## Tech Stack

| Layer | Technology |
|---|---|
| Runtime | Node.js |
| Framework | Express.js v5 |
| Language | TypeScript |
| Database | MongoDB (Atlas) |
| ODM | Mongoose |
| Authentication | JWT + HTTP-only cookies |
| Validation | Zod |
| Password hashing | bcrypt |
| Package manager | pnpm |

---

## Project Structure

```
src/
├── config/          # Database connection and env validation
├── middlewares/     # Auth guard and global error handler
├── models/          # Mongoose schemas (User, Note, Post)
├── modules/
│   ├── auth/        # Register, login, logout
│   ├── note/        # Note CRUD
│   ├── post/        # Post CRUD + aggregation
│   ├── profile/     # User profile view/update
│   └── admin/       # Admin-only user and note management
├── scripts/         # Admin seed script
├── utils/           # AppError, asyncHandler, JWT, cookie, password helpers
├── types/           # Express type augmentations
├── app.ts           # Express app setup
└── server.ts        # HTTP server entry point
```

---

## Getting Started

### Prerequisites

- Node.js >= 18
- pnpm >= 9
- MongoDB instance (local or Atlas)

### Installation

```bash
pnpm install
```

### Environment Variables

Copy `.env.example` to `.env` and fill in your values:

```bash
cp .env.example .env
```

| Variable | Description |
|---|---|
| `NODE_ENV` | `development` or `production` |
| `PORT` | Server port (default `5000`) |
| `CLIENT_URL` | Frontend origin for CORS |
| `MONGODB_URI` | MongoDB connection string |
| `JWT_SECRET` | Secret key for signing JWTs |
| `JWT_EXPIRES_IN` | JWT expiry duration (e.g. `1d`) |

### Seed the Admin Account

```bash
pnpm seed:admin
```

> Set `ADMIN_EMAIL`, `ADMIN_PASSWORD`, and `ADMIN_NAME` in `.env` before running.

### Run in Development

```bash
pnpm dev
```

### Build and Run in Production

```bash
pnpm build
pnpm start
```

---

## API Overview

All routes are prefixed with `/api/v1`.

| Module | Base Path | Access |
|---|---|---|
| Auth | `/auth` | Public |
| Notes | `/notes` | Authenticated user |
| Posts | `/posts` | Public (read) / Authenticated (write) |
| Profile | `/profile` | Authenticated user |
| Admin | `/admin` | Admin only |

### Key Endpoints

| Method | Endpoint | Description |
|---|---|---|
| `POST` | `/auth/register` | Register a new user |
| `POST` | `/auth/login` | Login and receive cookie |
| `POST` | `/auth/logout` | Clear auth cookie |
| `GET` | `/notes` | List own notes (paginated) |
| `POST` | `/notes` | Create a note |
| `GET` | `/posts` | List all public posts (paginated) |
| `GET` | `/posts/user/:userId` | Posts by user (aggregation pipeline) |
| `GET` | `/profile` | View own profile |
| `PATCH` | `/profile` | Update profile / interests |
| `GET` | `/admin/users` | List all users (admin) |
| `GET` | `/admin/notes` | View all notes (admin) |
| `GET` | `/admin/users/by-interest` | Users grouped by interest (admin) |

---

## Security Measures

- HTTP-only, `Secure`, `SameSite=None` cookies in production
- Rate limiting on `/auth/login` and `/auth/register` (20 req / 15 min)
- Helmet for HTTP security headers
- CORS restricted to `CLIENT_URL`
- Request body size capped at `10kb`
- Password hashes and sensitive fields excluded from all responses
- Last active admin deletion/demotion is prevented

---

## Deployment

| Service | Platform |
|---|---|
| Backend API | Render |
| Database | MongoDB Atlas |
| Frontend | Vercel |

Set all environment variables in the Render dashboard. The app sets `trust proxy` for correct IP detection behind Render's reverse proxy.
