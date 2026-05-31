# Vitto Loan Application Portal

A full-stack Loan Application Portal for Vitto — enabling field agents to submit borrower KYC/loan applications and track their status in real time.

## Live URLs

| Service | URL |
|---------|-----|
| **Frontend** | _Add your Vercel/Netlify URL here after deploy_ |
| **Backend API** | _Add your Render/Railway URL here after deploy_ |

---

## Features

- **Apply Page** — borrower form with client-side + server-side validation; shows reference number on success
- **Dashboard** — stats bar (total apps, total amount, per-status counts), filterable table with search
- **Status Update** — modal to approve/reject any application; badge updates without page reload
- Language colour-coded badges (Hindi, Tamil, Telugu, Marathi, English)
- Mobile-responsive layout

---

## Tech Stack

| Layer      | Tech                                      |
|------------|-------------------------------------------|
| Backend    | Node.js 18+, Express 4                    |
| Frontend   | React 18, Vite 5, React Router 6          |
| Database   | PostgreSQL (Supabase / Neon / Render)     |
| Hosting    | Render (API) + Vercel (Frontend)          |

---

## Local Setup (< 5 minutes)

### Prerequisites

- Node.js ≥ 18
- A PostgreSQL database (Supabase free tier recommended)

### 1 — Clone the repo

```bash
git clone https://github.com/<your-username>/vitto-loan-portal.git
cd vitto-loan-portal
```

### 2 — Run the database migration

In your Supabase / Neon / psql console, run:

```sql
-- paste contents of migrations/001_init.sql
```

### 3 — Backend

```bash
cd backend
cp .env.example .env
# Edit .env and set DATABASE_URL to your PostgreSQL connection string
npm install
npm run dev        # starts on http://localhost:4000
```

### 4 — Frontend

```bash
cd frontend
cp .env.example .env.local
# For local dev you do NOT need to set VITE_API_URL
# The Vite dev server proxies /api → http://localhost:4000
npm install
npm run dev        # starts on http://localhost:5173
```

Open **http://localhost:5173** in your browser.

---

## API Reference

### POST `/api/applications`
Submit a new loan application.

**Body (JSON)**
```json
{
  "name":     "Ravi Kumar",
  "mobile":   "9876543210",
  "amount":   50000,
  "purpose":  "Agricultural equipment",
  "language": "Hindi"
}
```
Returns `201` with the created application object (includes `id` UUID).

---

### GET `/api/applications`
List all applications, newest first.

| Query param | Values                         |
|-------------|-------------------------------|
| `status`    | `pending` / `approved` / `rejected` |
| `search`    | partial match on name or mobile |

---

### PATCH `/api/applications/:id/status`
Update an application's status.

**Body:** `{ "status": "approved" }` or `{ "status": "rejected" }`

---

### GET `/api/summary`
Returns dashboard stats.

```json
{
  "totalApplications": 42,
  "totalAmount": 2100000,
  "byStatus": { "pending": 10, "approved": 28, "rejected": 4 }
}
```

---

## Deployment

### Backend → Render

1. Create a new **Web Service** on [Render](https://render.com).
2. Connect your GitHub repo, set root directory to `backend/`.
3. Build command: `npm install` | Start command: `npm start`
4. Add environment variable `DATABASE_URL` (your PostgreSQL connection string).
5. Set `NODE_ENV=production`.

### Frontend → Vercel

1. Import the repo on [Vercel](https://vercel.com).
2. Set **Root Directory** to `frontend/`.
3. Add environment variable `VITE_API_URL` = your Render backend URL + `/api`  
   e.g. `https://vitto-loan-backend.onrender.com/api`
4. Deploy — Vercel auto-detects Vite.

### Database → Supabase (recommended)

1. Create a free project at [Supabase](https://supabase.com).
2. Go to **SQL Editor** and paste `migrations/001_init.sql`.
3. Copy the **Connection String** (URI) from Project Settings → Database → Connection string (URI mode).
4. Use that string as `DATABASE_URL` in your backend env vars.

---

## Environment Variables

### Backend (`backend/.env`)

| Variable       | Description                          |
|----------------|--------------------------------------|
| `DATABASE_URL` | PostgreSQL connection URI            |
| `PORT`         | Server port (default `4000`)         |
| `NODE_ENV`     | `development` or `production`        |

### Frontend (`frontend/.env.local`)

| Variable        | Description                             |
|-----------------|-----------------------------------------|
| `VITE_API_URL`  | Backend base URL in production only     |

---

## Known Issues / Future Improvements

- Pagination not implemented (full list returned; fine for assessment scale)
- No authentication — production would require agent login / JWT
- Status transitions are open (pending→pending is a no-op handled gracefully)
- Could add WebSocket push for real-time status updates across agent tabs
