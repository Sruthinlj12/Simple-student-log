# Student Details API

A small FastAPI application that stores student details in PostgreSQL.

## Requirements

- Python 3.10 or newer
- PostgreSQL

## Setup

Run these commands from the `backend` directory:

```powershell
py -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
if (-not (Test-Path .env)) { Copy-Item .env.example .env }
```

Edit `.env` and set `DATABASE_URL` to your PostgreSQL username, password,
host, port, and database. For example:

```text
DATABASE_URL=postgresql+psycopg://postgres:your_password@localhost:5432/student_db
```

Create the `student_db` database in PostgreSQL before starting the API:

```sql
CREATE DATABASE student_db;
```

On startup, the application creates the `students` table if it does not exist.
The equivalent table definition is in [student.sql](student.sql).

## Run

```powershell
uvicorn main:app --reload
```

Open <http://127.0.0.1:8000/docs> for the interactive API documentation.

## Endpoints

| Method | Path | Description |
| --- | --- | --- |
| `POST` | `/students` | Create a student |
| `GET` | `/students` | List students |
| `GET` | `/students/{student_id}` | Get one student |
| `PATCH` | `/students/{student_id}` | Update provided student fields |
| `DELETE` | `/students/{student_id}` | Delete a student |

`email` must be a valid email address and unique when provided. A duplicate
email returns `409 Conflict`; a student ID that does not exist returns
`404 Not Found`.
