# Knowledge Sharing Platform — Frontend

React SPA for the Knowledge Sharing Platform. Uses Vite, React Router, Axios, and React Quill. Protected routes redirect to login and support return-after-login.

---

## Approach

### Architecture

- **Vite + React 18** with React Router. Single entry `main.jsx` → `App.jsx` with routes and `AuthProvider`.
- **Auth**: `AuthContext` holds `user` and `login`/`logout`; token and user are stored in `localStorage`. Axios interceptor adds `Authorization: Bearer <token>` and clears storage on 401.
- **API**: `services/api.js` (base URL from `VITE_API_URL` or proxy), `services/aiApi.js` for AI endpoints.
- **Protected routes**: Wrapped in `ProtectedRoute`; redirect to `/login` with `state.from` so the user returns to the intended page after login.

### Folder structure

```
frontend/
  src/
    components/   Navbar, ArticleCard
    context/     AuthContext
    pages/       Home, ArticleDetail, ArticleEdit, Dashboard, Login, Signup
    services/    api.js, aiApi.js
    App.jsx, main.jsx, index.css
  index.html, vite.config.js
  .env.example   (VITE_API_URL; never commit .env)
```

### Design decisions

- **Create/Edit**: One `ArticleEdit` page for both `/new` and `/edit/:id`; load article when `id` is present.
- **AI assist**: “Improve with AI” dropdown (Rewrite, Fix Grammar, Make Concise, Suggest Title) and “Suggest tags”; result shown in a modal with Accept/Discard.
- **Author-only actions**: Edit/Delete only shown on Dashboard for the current user’s articles; backend enforces author checks.

---

## AI usage

- **Where AI was used**: Component structure, routing, form handling, and README wording.
- **What was manually reviewed**: Auth flow, protected routes, API error handling, and security (no tokens in logs, 401 handling).

---

## Setup instructions

### Prerequisites

- Node.js 18+
- Backend running (see `backend/README.md`)

### Environment variables

Copy `.env.example` to `.env`:

```env
VITE_API_URL=http://localhost:5000
```

If you use Vite’s proxy (default: `/api` → `http://localhost:5000`), you can leave `VITE_API_URL` unset and rely on relative `/api` requests.

### Install and run

```bash
npm install
npm run dev
```

App runs at `http://localhost:3000`.

### Build

```bash
npm run build
npm run preview
```

---

## Pages

| Route | Description |
|-------|-------------|
| `/` | Home — article cards, search, category filter |
| `/article/:id` | Article detail — full content, author, tags |
| `/new` | Create article (auth) — Quill + AI improve + suggest tags |
| `/edit/:id` | Edit article (auth, author only on backend) |
| `/dashboard` | My articles (auth) — list with Edit/Delete |
| `/login`, `/signup` | Auth forms |

AI usage in the app: “Improve with AI” and “Suggest tags” call the backend `/api/ai/*` endpoints, which use Gemini when `GEMINI_API_KEY` is set in the backend `.env`.
