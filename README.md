# Unite Soft LIMS — Material Testing Laboratory

MERN stack Laboratory Information Management System.

## Phase 1 (Complete)

- Express + MongoDB + Socket.IO backend
- JWT access token + refresh token (httpOnly cookie)
- User & Role models with page-level CRUD permissions
- React 18 + Vite + Ant Design + Redux Toolkit frontend
- Login, protected routes, role-based sidebar

## Quick Start

### 1. Backend

```bash
cd lims-app/backend
cp .env.example .env
# Edit .env — set MONGO_URI with your Atlas password
npm install
npm run seed    # creates admin / Admin@123
npm run dev
```

### 2. Frontend

```bash
cd lims-app/frontend
cp .env.example .env
npm install
npm run dev
```

Open http://localhost:5173 — login with **admin** / **Admin@123**

## MongoDB URI

```
mongodb+srv://user1_aditya:<db_password>@limselemech.4ztim7c.mongodb.net/limsdb?retryWrites=true&w=majority
```

Replace `<db_password>` with your Atlas password in `.env`.
