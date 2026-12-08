# MediSlot Clinic Appointment Booking System

ITUE301 Advanced Web Development Frameworks · Set B · Roll No. 24CE012

MediSlot lets patients register, book and track clinic appointments, and lets doctors manage availability and move appointments through their visit. The React frontend talks to an Express API backed by MongoDB.

## Project structure

```text
backend/     Express API, Mongoose models, middleware, cache and events
frontend/    React 18 + Vite application
```

## Run locally

### MongoDB

Set one of these values for `MONGO_URI` in `backend/.env`:

**Local MongoDB**

```env
MONGO_URI=mongodb://127.0.0.1:27017/medislot
```

**Local MongoDB in Docker**

Run MongoDB as a standalone container; the React and Express apps still run locally, so the backend connects through the published host port:

```bash
docker run -d --name mongo -p 27017:27017 -v mongo_data:/data/db mongo:7
docker exec mongo mongosh --quiet --eval 'db.runCommand({ ping: 1 })'
```

Set the backend's `MONGO_URI` to `mongodb://127.0.0.1:27017/medislot`. If the `mongo` container already exists but is stopped, start it with `docker start mongo` instead of creating another. To stop and remove the container while keeping its database files, run `docker stop mongo` and `docker rm mongo`; rerunning the command above reuses the `mongo_data` volume. This standalone option runs the apps locally and MongoDB in Docker.

**MongoDB Atlas**

```env
MONGO_URI=mongodb+srv://<db_username>:<url_encoded_password>@<cluster-name>.<cluster-id>.mongodb.net/medislot?retryWrites=true&w=majority
```

Replace the Atlas placeholders with the URI from Atlas **Connect → Drivers**. URL-encode special characters in the database user's password, and add your current IP address to the cluster's Network Access allowlist.

### Backend (terminal 1)

```bash
cd backend
npm install
cp .env.example .env
```

Edit `backend/.env` and set `MONGO_URI`, a private `JWT_SECRET`, and `PORT`. The backend also loads the repository-root `.env` as a fallback; it accepts the existing `DB_STRING` and `BACK_PORT` names when `MONGO_URI` and `PORT` are not set. Do not commit either `.env` file.

Seed demo doctors and accounts, then start the server:

```bash
node seed.js
npm start
```

The seed script is safe to run again: it updates the named demo doctors and users instead of deleting existing data. It prints the demo logins:

- Dr. Asha Mehta: `asha@medislot.test` / `AshaDoctor123!`
- Dr. Ravi Shah: `ravi@medislot.test` / `RaviDoctor123!`
- Dr. Neel Patel: `neel@medislot.test` / `NeelDoctor123!`
- Legacy Asha profile login: `doctor@medislot.test` / `Doctor123!`
- Patient: `patient@medislot.test` / `Patient123!`

Public registration creates patient accounts only. Doctor accounts are provided by the seed script.
Each doctor login is linked to its corresponding profile; the legacy doctor login is linked to Dr. Asha Mehta. Run the seed script again after updating the app to create these links in an existing database.

The booking page loads doctor choices from `GET /doctors`; it does not use a hardcoded doctor list. Seed the database first so doctors appear. The selected database doctor ID is sent with the appointment request.

The API listens on `http://localhost:5000` by default (or the configured `PORT`).

### Frontend (terminal 2)

```bash
cd frontend
npm install
cp .env.example .env
npm run dev
```

`frontend/.env` should set `VITE_API_URL=http://localhost:5000/api/v1`. Open the local URL printed by Vite.

## Run the whole project with Docker

From the repository root, Docker Compose builds the backend and frontend using `backend/Dockerfile` and `frontend/Dockerfile`, and starts all three services: MongoDB, the Express API, and the React app served by Nginx.

Before the first run, create the backend environment file and set a private `JWT_SECRET`:

```bash
cp -n backend/.env.example backend/.env
```

If `backend/.env` already exists, keep it and make sure it has a private `JWT_SECRET`; `cp -n` will not overwrite it. Compose sets `MONGO_URI` inside the backend container to `mongodb://mongodb:27017/medislot`, so it connects to the Compose MongoDB service rather than `localhost`. The frontend build is configured to call the API at `http://localhost:5000/api/v1`.

```bash
docker compose up --build
```

When the services are ready, open `http://localhost:8080`. The API is available at `http://localhost:5000/api/v1`.

Seed demo doctors and accounts by running this from another terminal at the repository root:

```bash
docker compose exec backend npm run seed
```

To run in the background, use `docker compose up --build -d`. View backend logs with `docker compose logs -f backend`, and stop the services with `docker compose down`. The named `mongodb_data` volume is preserved when the services stop; avoid `docker compose down -v` unless you intend to delete the Compose database.

This Compose database is separate from the `mongo_data` volume used by the standalone MongoDB command in the local-development section. The Compose MongoDB service is not published to the host; use `docker compose exec mongodb mongosh` to access it from the CLI.

## API endpoints

Every endpoint is under `/api/v1` and returns JSON. Successful responses use `{ "success": true, "data": ... }`; errors use `{ "success": false, "message": "..." }`.

| Method | Path | Access | Purpose |
|---|---|---|---|
| POST | `/auth/register` | Public | Register a patient; a submitted role is ignored |
| POST | `/auth/login` | Public | Verify password and return a one-hour JWT |
| GET | `/doctors` | Public | List doctors; cached for 60 seconds |
| PATCH | `/doctors/:id` | Doctor | Toggle availability and invalidate the doctors cache |
| POST | `/appointments` | Patient | Book an appointment |
| GET | `/appointments/my` | Patient | List the signed-in patient's appointments |
| GET | `/appointments/doctor` | Doctor | List appointments assigned to the signed-in doctor's profile |
| PATCH | `/appointments/:id/cancel` | Owner | Cancel an appointment that is still booked |
| PATCH | `/appointments/:id/status` | Doctor | Move to the next appointment status |

Protected requests use `Authorization: Bearer <token>`. For status updates, send the next status in the JSON body, for example `{ "status": "checked-in" }`.

## Postman walkthrough

Create a Postman environment with:

| Variable | Example |
|---|---|
| `baseUrl` | `http://localhost:5000/api/v1` |
| `patientToken` | Set from the login response |
| `doctorToken` | Set from the seeded doctor's login response |
| `doctorId` | Copy an available doctor `_id` from `GET {{baseUrl}}/doctors` |
| `appointmentId` | Copy `_id` from a successful booking response |

Use the curl examples in the task handoff or create requests with the paths above. For `GET /doctors`, record the Postman response time and `X-Cache` header. The first request after startup, expiry, or a doctor availability update should be `MISS`; the next request should be `HIT`. Repeat after invalidating the cache to collect three samples of each kind.

## Richardson Maturity Model

**Level 2:** the API models resources and uses HTTP methods and status codes to describe operations and outcomes.
It does not include HATEOAS links, so it does not reach Level 3.

## Bundle-size evidence

Measured with `npm run build` in `frontend/`; sizes are the Vite-reported uncompressed and gzip sizes.

| Build | Main JavaScript bundle | DoctorPanel chunk |
|---|---:|---:|
| Before lazy loading (static import) | 179.71 kB (58.39 kB gzip) | Not emitted separately |
| After lazy loading | 181.04 kB (59.00 kB gzip) | 2.56 kB (1.10 kB gzip) |

The build confirms a separate `DoctorPanel` chunk. The earlier static-import measurement predates the appointment list and status controls now in that page, so the two main-bundle sizes are not a controlled comparison of lazy loading alone.

## Cache timing evidence

Fill in the duration cells with the values shown in Postman's response-time panel.

| Sample | Expected `X-Cache` | Response time (ms) |
|---|---|---:|
| MISS 1 | MISS | _____ |
| MISS 2 | MISS | _____ |
| MISS 3 | MISS | _____ |
| Average MISS | — | _____ |
| HIT 1 | HIT | _____ |
| HIT 2 | HIT | _____ |
| HIT 3 | HIT | _____ |
| Average HIT | — | _____ |

Interpretation: cache hits should usually be quicker because they avoid the MongoDB query, although network and machine load affect the measured times.

## Scaling analysis

- With three backend instances, each `node-cache` is process-local, so doctors can see inconsistent or stale availability; use a shared cache such as Redis.
- The in-process `EventEmitter` only reaches listeners on the same instance and loses work if that process crashes; use a durable queue such as RabbitMQ or Bull.
- The `findOne` slot-clash check is a read-then-write race across instances; enforce uniqueness in MongoDB with a unique partial index for non-cancelled slots, or use transactions.
- JWT authentication is already stateless; shared cache and background-job state should live in external services so instances can be replaced or scaled independently.
