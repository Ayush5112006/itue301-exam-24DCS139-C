# SwiftParcel Courier Booking & Tracking System

A full-stack courier booking and tracking application. Customers can register, book parcels, view delivery progress, and cancel eligible bookings. Agents can manage hub availability and advance parcel statuses.

## Features

- Customer registration and login with JWT authentication and bcrypt password hashing.
- Role-protected agent operations and customer-owned parcel access.
- Operational-hub validation, server-calculated charges, unique tracking IDs, cancellation rules, and sequential status transitions.
- Responsive React dashboard, protected navigation, parcel cards, input validation, and lazy-loaded agent panel.
- Hub listing cached for 60 seconds with `X-Cache: MISS` / `HIT` headers; hub updates invalidate the cache.
- Event-driven, simulated SMS notification dispatched without delaying the booking response.

## Technologies

React, Vite, React Router DOM, Context API, CSS, Node.js, Express, MongoDB, Mongoose, JWT, bcrypt, node-cache, and Node.js EventEmitter.

## Requirements

- Node.js 18 or newer and npm.
- MongoDB running locally or a reachable MongoDB connection string.

## Installation and startup

Open two terminals from the project root.

### Backend

```powershell
cd backend
npm install
Copy-Item .env.example .env
# Edit .env and set MONGO_URI and a long, private JWT_SECRET.
npm run seed
npm run dev
```

The API listens on `http://localhost:5000` by default. The seed command creates three hubs, including one non-operational hub. It is safe to rerun.

To add the demo customer, set `DEMO_USER_PASSWORD` to a private password of at least 12 characters in `backend/.env`, then run:

```powershell
npm run seed:demo-user
```

The default login email is `demo@swiftparcel.test` (override with `DEMO_USER_EMAIL`). The command hashes the password, creates a customer account only if that email does not already exist, and never prints the password.

To create an agent, register a customer account, then promote that account's `role` to `agent` in the trusted MongoDB administration environment. Public registration always sets `customer`, regardless of client input. Do not expose an agent-creation mechanism to unauthenticated users.

### Frontend

```powershell
cd frontend
npm install
Copy-Item .env.example .env
npm run dev
```

Vite runs at `http://localhost:5173`. Set `VITE_API_URL` in `frontend/.env` if the backend uses another origin. The frontend environment variable must be available when Vite starts.

## MongoDB configuration

The backend reads `MONGO_URI` or Atlas's `MONGODB_URI` from `backend/.env`; `MONGO_URI` takes precedence when both are set. The example default is `mongodb://127.0.0.1:27017/swiftparcel`. The Mongoose models create exactly the `Customer`, `Hub`, and `Parcel` collections. All schemas use timestamps. Customer passwords are excluded from normal query results; only login explicitly selects the password hash for comparison. Never commit `.env` files.

## API endpoints

All application endpoints are prefixed with `/api/v1`. Protected endpoints require `Authorization: Bearer <JWT>`.

| Method | Path | Access | Purpose |
|---|---|---|---|
| POST | `/auth/register` | Public | Create a customer account |
| POST | `/auth/login` | Public | Authenticate and return a JWT |
| GET | `/hubs` | Public | List hubs (`X-Cache: MISS` or `HIT`) |
| PATCH | `/hubs/:id` | Agent | Update hub operational status and invalidate cache |
| POST | `/parcels` | Customer | Book a parcel; ignores submitted charges |
| GET | `/parcels/my` | Authenticated | List the signed-in user's parcels |
| PATCH | `/parcels/:id/cancel` | Customer | Cancel own parcel only while booked |
| PATCH | `/parcels/:id/status` | Agent | Advance a parcel by exactly one status |

Parcel status order is `booked → in-transit → out-for-delivery → delivered`. Cancellation is available only from `booked`. Parcels include populated origin hub details in booking and listing responses. `GET /health` is a liveness endpoint.

## Richardson Maturity Model

This API uses HTTP resources and nouns (`/parcels`, `/hubs`), standard HTTP methods for resource operations, and HTTP status codes to communicate outcomes, corresponding to Richardson levels 1 and 2. It does not currently return hypermedia links or advertise state transitions in responses, so it does not implement level 3/HATEOAS.

## Performance measurements

The bundle comparison below was collected with `npm run build` using Vite 6.4.6 in the same local environment on 2026-12-08. The eager-loading measurement used a temporary static import for `AgentPanel`; the committed application uses `React.lazy`. Cache timings were measured against a local Express + MongoDB instance (`PORT=5050`) by invalidating `hubs:all` before each `MISS` and immediately repeating `GET /api/v1/hubs` for each `HIT`.

### Lazy-loading bundle comparison

| Measurement | Before lazy-loading AgentPanel | After lazy-loading AgentPanel |
|---|---:|---:|
| Initial JavaScript bundle (minified, kB) | 198.87 | 197.97 |
| Initial JavaScript bundle (gzip, kB) | 64.70 | 64.85 |
| AgentPanel chunk (minified / gzip, kB) | Included in initial bundle | 3.19 / 1.26 |
| Measurement command/tool | `npm run build` / Vite 6.4.6 | `npm run build` / Vite 6.4.6 |

The lazy-loaded route adds a deferred chunk; its code is downloaded only when the agent route is visited. Gzip values are Vite's reported per-file sizes, not an estimate of combined transfer size.

### Hub cache timing

| Trial | `MISS` response time (ms) | `HIT` response time (ms) |
|---|---:|---:|
| 1 | 2.28 | 0.91 |
| 2 | 1.68 | 0.87 |
| 3 | 1.70 | 0.63 |
| **Average** | **1.89** | **0.80** |

Serving `GET /api/v1/hubs` from `node-cache` (`X-Cache: HIT`) cuts average response time by more than half compared to querying MongoDB (`X-Cache: MISS`), and avoids database round-trips under repeated reads.

Measure with a warmed MongoDB connection and record the client, location, number of samples, and summary statistic.

## Scaling analysis: three backend instances

The API is stateless between requests when JWTs are used, so three backend processes can sit behind a load balancer. MongoDB remains the shared durable store. The current hub cache is in-process `node-cache`: each instance has its own 60-second entry, and invalidation on one instance does not invalidate the other instances. At three instances, a hub update can therefore leave stale results on the other instances until TTL expiry. Use a shared cache (such as Redis) with pub/sub invalidation or key versioning before relying on strict cross-instance cache consistency. Ensure the load balancer forwards the configured API origin and monitor MongoDB connection-pool capacity, process health, and request latency.

## Event-driven processing

Once a parcel has been saved and its origin hub populated, the API emits `parcel-booked` with the tracking ID, destination city, and customer email. The notification listener logs a simulated SMS start, waits two seconds, and logs completion. Emission only schedules the listener work; the controller does not await the delay, so the booking response returns with HTTP 201 independently of notification completion. The listener catches and logs notification errors. For production delivery guarantees, replace the in-memory event with a durable queue/outbox and a real notification provider.
# itue301-exam-24DCS139-C
