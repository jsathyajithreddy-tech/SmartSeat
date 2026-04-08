# SeatSync

SeatSync is a production-oriented smart library seat booking MVP with a React frontend and Express/MongoDB backend. It combines geolocation-based discovery, OpenStreetMap listings, realtime seat locking with Socket.io, role-based dashboards, QR booking verification, reviews, favorites, and multi-tenant library management.

## Stack

- Frontend: React, Vite, Tailwind CSS, Axios, Leaflet, Socket.io client
- Backend: Node.js, Express, MongoDB, Mongoose, JWT, bcrypt, Socket.io
- Architecture: Frontend/backend split, modular REST API, role-based access, multi-tenant libraries

## Project Structure

```text
SeatSync/
  backend/
    src/
      config/ controllers/ middlewares/ models/ routes/ services/ sockets/ utils/
  frontend/
    src/
      api/ components/ context/ hooks/ layouts/ pages/ styles/
  docs/
    api.md
```

## Features

- JWT auth with persistent sessions
- Multi-role access: user, library owner, admin
- Nearby library discovery using browser geolocation
- Reverse geocoded location labels for "Use My Location"
- Zomato-inspired list view and OpenStreetMap + Nominatim-powered map view
- 100 km geo-radius search with MongoDB `2dsphere` indexing
- BookMyShow-style seat map with live seat colors
- Temporary seat locking to reduce race conditions
- Booking confirmation with QR code
- Booking history per user
- Owner dashboard for library creation and analytics
- Reviews, ratings, favorites, and smart recommendation hints
- Overpass API backfill when the local library database is empty nearby

## Local Setup

1. Install dependencies:

```bash
npm install
```

2. Copy env files:

```bash
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env
```

3. Start MongoDB locally and update `backend/.env` if needed.

4. Optional: seed demo data:

```bash
node backend/src/data/seed.js
```

Demo accounts created by the seed script:

- `admin@seatsync.app` / `password123`
- `owner@seatsync.app` / `password123`
- `user@seatsync.app` / `password123`

5. Run the apps in separate terminals:

```bash
npm run dev:backend
npm run dev:frontend
```

Frontend: `http://localhost:5173`

Backend: `http://localhost:5000`

Discovery behavior:

- Clicking `Use My Location` requests browser geolocation.
- Nearby libraries are fetched within a 100 km radius.
- If no nearby libraries exist in MongoDB, SeatSync imports nearby OpenStreetMap libraries through Overpass and stores them.
- If geolocation is denied, users can search manually by city or locality.

## Environment Variables

Backend:

- `PORT`
- `MONGODB_URI`
- `JWT_SECRET`
- `CLIENT_URL`
- `SEAT_LOCK_TTL_MINUTES`

Frontend:

- `VITE_API_URL`

## Deployment Notes

- Deploy backend on a Node host with MongoDB Atlas or managed MongoDB.
- Configure CORS `CLIENT_URL` to your frontend domain.
- Use a strong `JWT_SECRET`.
- OpenStreetMap tiles and Nominatim are used for free mapping and geocoding.
- For horizontal scaling, pair Socket.io with a shared adapter such as Redis.
- For stronger booking guarantees at scale, move seat locks to Redis and/or model seats as one document per seat-slot with transactional updates.

## API Docs

Detailed REST endpoints: [docs/api.md](/Users/sathyajith/SmartSeat/docs/api.md)

Example nearby-library seed shape: [docs/example-libraries.json](/Users/sathyajith/SmartSeat/docs/example-libraries.json)
