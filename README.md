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

Set the backend's `MONGO_URI` to `mongodb://127.0.0.1:27017/medislot`. If the `mongo` container already exists but is stopped, start it with `docker start mongo` instead of creating another. This practical uses Docker only for MongoDB; it does not add Dockerfiles or Compose.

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

- Doctor: `doctor@medislot.test` / `Doctor123!`
- Patient: `patient@medislot.test` / `Patient123!`

The API listens on `http://localhost:5000` by default (or the configured `PORT`).

### Frontend (terminal 2)

```bash
cd frontend
npm install
cp .env.example .env
npm run dev
```

`frontend/.env` should set `VITE_API_URL=http://localhost:5000/api/v1`. Open the local URL printed by Vite.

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
| After lazy loading | 180.69 kB (58.89 kB gzip) | 0.42 kB (0.26 kB gzip) |

The build confirms a separate `DoctorPanel` chunk. Because this placeholder page is tiny, the lazy-loading runtime overhead is slightly larger than the code removed from the main bundle; the measured main bundle therefore grows by about 0.98 kB.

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

## Viva notes

- `requestLogger` registers a `finish` listener so it logs the final HTTP status and total response time. `authGuard` verifies the Bearer JWT and attaches only the user's ID and role; `authorize` checks that role before a restricted controller runs.
- `validateAppointment` checks the request before database access. `notFound` handles unknown paths, and the final `errorHandler` converts Mongoose errors to safe JSON without exposing a stack trace.
- `node-cache` stores the doctor list under one key for 60 seconds. `X-Cache` distinguishes reads from MongoDB (`MISS`) and cache (`HIT`); toggling a doctor's availability deletes that key.
- After saving and sending a booking response, the controller emits `appointment-booked`. The shared EventEmitter invokes the reminder listener without awaiting it; the listener waits two seconds and logs timestamps, so the API response is not delayed.

## Final report screenshots

The exam handout asks for these in the submitted PDF report: appointment cards with both filters; Postman booking `201` and duplicate-slot `409`; build output with the separate chunk; DevTools Network under Slow 3G showing the chunk loaded only on `/doctor`; `X-Cache: MISS` then `HIT`; request log before `[REMINDER] done`; and the saved Appointment in MongoDB Compass/Atlas.

## Known limitations

- The exam specifies `react-router-dom` v6. The current v6 release triggers one high and one moderate `npm audit` advisory, and npm only reports a fix in v7; upgrading would violate the required stack.
- The database clash check is intentionally a simple `findOne` followed by a save for this practical. It can race across multiple backend instances; see the scaling analysis for the database-level fix.
