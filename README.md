# Portfolio

A DevOps portfolio styled as a production system. It includes a Docker-build loader, an interactive terminal, a server-room mini-game, and status pages for maintenance and 404.

- **Frontend:** React + Vite, served by nginx
- **Backend:** Python + FastAPI, which sends contact emails, runs the maintenance switch and answers health checks
- **Runs with:** Docker Compose, using one command on any machine or server

---

## Run it

```bash
cp .env.example .env        # first time only, then fill in .env (see "Email setup")
docker compose up -d --build
```

Then open **http://localhost:8080**. You can change the port with `PORT` in `.env`.

| Command | What it does |
|---|---|
| `docker compose ps` | container status and health |
| `docker compose logs -f backend` | backend log (emails, errors) |
| `docker compose restart backend` | apply `.env` changes (e.g. maintenance on/off) |
| `docker compose down` | stop everything |

### Run without Docker (development)

```bash
# backend
cd backend
python -m venv .venv && .venv\Scripts\activate      # Windows  (Linux/macOS: source .venv/bin/activate)
pip install -r requirements-dev.txt
uvicorn app.main:app --reload --port 8000           # reads ../.env automatically

# frontend (second terminal)
cd frontend
npm install
npm run dev                                         # http://localhost:5173, /api is forwarded to :8000
```

Run the backend tests with `cd backend && pytest`.

---

## Structure

```
Portfolio/
├── frontend/                       React app
│   ├── index.html                  page shell (+ tiny scripts that run before first paint)
│   ├── src/
│   │   ├── main.jsx                starts React
│   │   ├── App.jsx                 picks the screen: maintenance / main / 404
│   │   ├── site.js                 attaches each section's behaviour after the page mounts
│   │   ├── screens/
│   │   │   ├── Main/               the portfolio page (puts all sections together)
│   │   │   ├── Loader/             Docker-build loader, first visit only
│   │   │   ├── Maintenance/        M2 status page
│   │   │   ├── NotFound/           N5 traceroute 404
│   │   │   └── StatusScreen/       styles + scroll lock shared by Maintenance and 404
│   │   ├── sections/               parts of the main page, top to bottom
│   │   │   ├── Nav/  Hero/  Services/  Work/  Process/
│   │   │   └── Stack/  Experience/  Terminal/  Contact/  Footer/
│   │   ├── components/             Modal, CertViewer, Toast
│   │   ├── game/serverRoom.js      the pixel server-room game
│   │   ├── config/site-data.js     ← your details, skills, projects, certificates
│   │   ├── api/client.js           the only file that calls the backend
│   │   ├── lib/                    shared helpers, page reveal, game↔modal bridge
│   │   └── styles/                 global base / layout / effects + index.js (CSS order)
│   ├── public/                     favicon, and later resume PDF + certificate images
│   ├── nginx.conf                  serves the site, sends /api/* to the backend
│   └── Dockerfile
│
├── backend/                        FastAPI, one API shared by every screen
│   ├── app/
│   │   ├── main.py                 creates the app, mounts routes under /api
│   │   ├── config.py               reads every setting from environment variables
│   │   ├── routes/                 health.py · status.py · contact.py
│   │   ├── services/               email.py (SMTP) · rate_limit.py
│   │   ├── models/ticket.py        validation of the contact form
│   │   └── templates/              the two email layouts
│   ├── tests/                      pytest
│   └── Dockerfile
│
├── docker-compose.yml              runs frontend + backend together
├── .env.example                    every setting, empty (committed)
└── .env                            your real settings (never committed)
```

### One folder per part, styles split per device

Every screen, section and component has its own folder:

```
sections/Hero/
├── Hero.jsx          markup
├── Hero.css          desktop / laptop (base)
├── Hero.tablet.css   tablet: 601–1000px
├── Hero.mobile.css   phone: up to 600px
└── roleTyper.js      behaviour (typed $ROLE line)
```

`src/styles/index.js` imports every stylesheet in cascade order. When you add a new CSS file, add it there.

---

## API

nginx serves everything under `/api/`, on the same address as the site.

| Method | Path | Purpose |
|---|---|---|
| GET | `/api/healthz` | `{"status":"ok"}`, used by the Docker health checks |
| GET | `/api/status` | `{"maintenance": bool, "back_by": "HH:MM" \| null}` |
| POST | `/api/contact` | contact ticket → emails you + confirmation to the visitor |
| GET | `/api/docs` | interactive API docs (only when `APP_ENV=development`) |

The contact endpoint:
- validates every field
- drops bots that fill the hidden honeypot field
- allows `RATE_LIMIT_COUNT` tickets per visitor every `RATE_LIMIT_WINDOW_SECONDS`

---

## Email setup (free: Gmail SMTP)

1. In your Google Account, open **Security** and turn on **2-Step Verification**.
2. In the same place, search for **App passwords** and create one (name it `portfolio`). Copy the 16-character code.
3. In `.env`:
   ```
   SMTP_USER=<your gmail address>
   SMTP_PASSWORD=<the 16-character app password>
   MAIL_TO=<where tickets should arrive>
   ```
4. Apply the change with `docker compose up -d` (or `docker compose restart backend`).

To test without sending real mail, set `MAIL_DRY_RUN=true`. The emails are then written to `docker compose logs backend` instead. Gmail allows about 500 emails a day.

---

## Screens

| Screen | When | How to see it |
|---|---|---|
| Loader | first visit only | open the site in a private window |
| Maintenance | `MAINTENANCE=true` in `.env`, then restart the backend | or add `#maintenance` to the address to preview it |
| 404 | any unknown path or `#address` | e.g. `/nothing-here` |

---

## Security

- Secrets live only in `.env`. `.gitignore` keeps it out of Git, and `.dockerignore` keeps it out of the images.
- Both containers run as non-root users. Only the frontend port is published, and the backend is reachable only through nginx.
- nginx adds security headers and limits request size. The backend validates all input, rate-limits tickets and escapes everything placed in emails.

---

## Edit your content

Change `frontend/src/config/site-data.js`, which holds your links, skills, projects, pipeline steps, career and certificates. Then rebuild with `docker compose up -d --build`.
