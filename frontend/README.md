# Campus Desk frontend

A Next.js dashboard for viewing and managing student records through the FastAPI
backend.

## Run locally

Start the backend from `backend` first:

```powershell
uvicorn main:app --reload
```

Then start the frontend from `frontend`:

```powershell
npm install
npm run dev
```

Open <http://localhost:3000>. The Next.js rewrite proxies `/api/*` requests to
`http://127.0.0.1:8000` by default, so browser requests do not require backend
CORS configuration. To use a different backend URL, set `BACKEND_API_URL` in
`frontend/.env.local` (see `.env.example`) and restart the frontend.

The dashboard supports searching, adding, editing, and deleting students.
