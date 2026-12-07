# 💼 Go Job Application Tracker

A lightweight, full-stack **Job Application Tracker** built with **Go (`net/http`)**, **PostgreSQL (Neon)**, **Docker**, and **GitHub Actions CI/CD**.

Designed with zero heavy backend or frontend frameworks—just Go's standard library, `pgxpool` for PostgreSQL connection pooling, and a clean dark-mode vanilla HTML/CSS/JS dashboard.

---

## ✨ Features

- **Full CRUD REST API:** Create, read, update, and delete job applications (`POST`, `GET`, `PUT`, `DELETE`).
- **Interactive Dashboard:**
  - Live counters and one-click filtering across **All**, **Applied**, **Interviewing**, **Offer**, **Rejected**, and **Withdrawn** stages.
  - Real-time search by company name, role, or job board (`Found On`).
  - Inline status dropdown updates directly in the table.
  - Add/Edit modal with direct job posting links and recruiter/interview notes.
- **Production-Ready Engineering:**
  - Multi-stage `Dockerfile` producing a minimal **~15 MB Alpine Linux** container.
  - Automated **GitHub Actions CI** running `go vet`, unit tests (`go test`), Linux binary compilation, and Docker image verification on every push.

---

## 🛠️ Tech Stack

- **Backend:** Go (Standard Library `net/http` with Go 1.22+ `ServeMux` routing)
- **Database:** PostgreSQL (Neon Serverless Postgres) + `pgx/v5/pgxpool`
- **Frontend:** HTML5, CSS3 (Dark Mode), Vanilla JavaScript (`fetch` API)
- **DevOps / CI:** Docker (Multi-stage build) & GitHub Actions

---

## 📂 Project Structure

```text
├── .github/workflows/
│   └── ci.yml          # Automated CI pipeline (go vet, go test, Docker build)
├── public/
│   ├── index.html      # Dashboard layout & Add/Edit modal
│   ├── style.css       # Dark slate UI theme
│   └── app.js          # Frontend state, filtering, and REST API calls
├── main.go             # Server setup, Neon pgxpool config, and HTTP routes
├── model.go            # Note/Application struct and JSON tags
├── store.go            # Parameterized PostgreSQL queries (CRUD)
├── main_test.go        # Unit tests for JSON serialization
└── Dockerfile          # Multi-stage production container build
```

---

## 🗄️ Database Schema (PostgreSQL)

Run this SQL in your PostgreSQL / Neon SQL Editor to create the table:

```sql
CREATE TABLE notes (
    id SERIAL PRIMARY KEY,
    company TEXT NOT NULL,
    role TEXT NOT NULL DEFAULT 'Developer',
    status TEXT NOT NULL DEFAULT 'Applied',
    found_in TEXT DEFAULT '',
    job_url TEXT DEFAULT '',
    content TEXT DEFAULT '',
    created_at TIMESTAMP DEFAULT NOW()
);
```

---

## 🚀 Running Locally

1. **Clone the repository:**
   ```bash
   git clone https://github.com
   cd go-job-tracker
   ```

2. **Create a `.env` file in the root directory:**
   ```env
   DATABASE_URL=postgres://user:password@your-neon-host/neondb?sslmode=require
   PORT=8080
   ```

3. **Run tests & start the server:**
   ```bash
   go test -v ./...
   go run .
   ```

4. Open **`http://localhost:8080`** in your browser.

---

## 🐳 Running with Docker

```bash
docker build -t go-job-tracker .
docker run -p 8080:8080 --env-file .env go-job-tracker
```
