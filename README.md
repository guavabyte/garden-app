# My Garden

A full-stack web app for keeping track of the plants in my garden. I built it to replace scattered notes about what's planted where, and as a way to practice building and testing a REST API end to end.

![Screenshot of the My Garden app](docs/screenshot.png)

## Features

- Add, view, edit, and delete plants (genus, species, quantity)
- Quick +1 / −1 quantity buttons that use partial updates (`PATCH`)
- Input validation on the backend: empty names, missing fields, non-positive quantities, and explicit `null`s are rejected with `422`
- Clear error messages in the UI when the API is unreachable or returns an error
- Automated API test suite with pytest, running against an isolated in-memory database

## Tech stack

| Layer    | Tools |
|----------|-------|
| Backend  | Python, FastAPI, SQLAlchemy, Pydantic, SQLite |
| Frontend | React, Vite |
| Testing  | pytest, FastAPI `TestClient` |
| Linting  | ESLint |

## Project structure

```
backend/
  app.py            # FastAPI app and route handlers
  database.py       # Database engine, session setup, get_db dependency
  models.py         # SQLAlchemy models
  schemas.py        # Pydantic request/response schemas and validation
  tests/            # pytest suite
frontend/
  src/App.jsx       # Main React component
  src/index.css     # Styles
requirements.txt    # Python dependencies
```

## Getting started

### Prerequisites

- Python 3.10+
- Node.js (current LTS) and npm

### 1. Clone the repo

```bash
git clone https://github.com/guavabyte/garden-app.git
cd garden-app
```

### 2. Backend

Create and activate a virtual environment in the project root, then install dependencies:

```bash
python -m venv venv

# Windows (PowerShell)
venv\Scripts\activate
# Windows (Git Bash) / macOS / Linux
source venv/Scripts/activate   # Windows Git Bash
source venv/bin/activate       # macOS / Linux

python -m pip install -r requirements.txt
```

Start the API server from the `backend` folder:

```bash
cd backend
uvicorn app:app --reload
```

The API runs at `http://localhost:8000`. FastAPI's interactive docs are at `http://localhost:8000/docs`, where you can try every endpoint from the browser. The SQLite database file (`garden.db`) is created automatically on first run.

### 3. Frontend

In a second terminal:

```bash
cd frontend
npm install
cp .env.example .env.local   # optional: edit to point at a different API URL
npm run dev
```

Open `http://localhost:5173`.

## Configuration

All settings have defaults for local development, so nothing needs to be set to run the app locally.

| Variable       | Where    | Default                 | Purpose |
|----------------|----------|-------------------------|---------|
| `DATABASE_URL` | backend  | `sqlite:///garden.db`   | SQLAlchemy database URL |
| `CORS_ORIGINS` | backend  | `http://localhost:5173` | Comma-separated list of origins allowed to call the API |
| `VITE_API_URL` | frontend | `http://localhost:8000` | Base URL of the API (set in `frontend/.env.local`) |

Note: `VITE_` variables are bundled into the frontend code that's sent to the browser, so they must never contain secrets.

## API

| Method   | Endpoint             | Description                         | Success |
|----------|----------------------|-------------------------------------|---------|
| `GET`    | `/plants`            | List all plants                     | `200` |
| `GET`    | `/plants/{id}`       | Get one plant                       | `200` |
| `POST`   | `/plants`            | Create a plant                      | `201` |
| `PUT`    | `/plants/{id}`       | Replace all of a plant's fields     | `200` |
| `PATCH`  | `/plants/{id}`       | Update only the fields sent         | `200` |
| `DELETE` | `/plants/{id}`       | Delete a plant                      | `204` |

Requests for a plant that doesn't exist return `404`; invalid input returns `422`.

Example request body for `POST` / `PUT`:

```json
{ "genus": "Acer", "species": "palmatum", "quantity": 2 }
```

## Running tests and linting

```bash
# Backend tests (from backend/, with the venv active)
python -m pytest -v

# Frontend lint (from frontend/)
npm run lint
```

The tests swap the real database for an in-memory SQLite database using FastAPI's dependency overrides, so they never touch `garden.db`.

## Roadmap

- [ ] Richer plant details (common name, location/bed, date planted, notes)
- [ ] Care log (watering, fertilizing, pruning) linked to each plant
- [ ] Deploy frontend and backend with a live demo link
- [ ] Weather integration (Open-Meteo): local forecast, frost warnings, and rain-aware watering hints
