# SeatSync API

Base URL: `http://localhost:5000/api`

## Auth

`POST /auth/signup`

Request body:

```json
{
  "name": "Asha",
  "email": "asha@example.com",
  "password": "password123",
  "role": "user"
}
```

`POST /auth/login`

`GET /auth/me`

Requires `Authorization: Bearer <jwt>`.

## Libraries

`GET /libraries?lat=17.3850&lng=78.4867`

Query params:

- `lat`, `lng`: optional geolocation for distance sorting and 100 km nearby search
- `radiusKm`: optional, defaults to `100`
- `query`: optional text search
- `slotDate`, `timeSlotLabel`: optional seat availability lookup for a specific slot

`GET /libraries/nearby?lat=17.3850&lng=78.4867&radiusKm=25`

Returns nearby libraries sorted by distance and then live seat availability.

`GET /libraries/:id`

`POST /libraries`

Owner/admin only.

```json
{
  "name": "Central Reading Hub",
  "description": "Open desks and cabins",
  "address": "MG Road",
  "city": "Bengaluru",
  "latitude": 12.9716,
  "longitude": 77.5946,
  "rows": 5,
  "columns": 8,
  "openHour": 8,
  "closeHour": 22,
  "durationMinutes": 60,
  "amenities": ["WiFi", "Charging", "AC"]
}
```

`PUT /libraries/:id`

Owner/admin only.

`POST /libraries/:id/reviews`

Authenticated users only.

## Bookings

`GET /bookings/library/:libraryId?slotDate=2026-03-29&timeSlotLabel=08:00%20-%2009:00`

Returns live booked/locked seat states.

`POST /bookings/lock`

```json
{
  "libraryId": "6618...",
  "seatIds": ["A1", "A2"],
  "slotDate": "2026-03-29",
  "timeSlotLabel": "08:00 - 09:00",
  "slotEndsAt": "2026-03-29T09:00:00"
}
```

`POST /bookings/confirm`

```json
{
  "bookingId": "6618..."
}
```

`GET /bookings/me`

Returns booking history and QR codes.

## Users

`POST /users/favorites/:libraryId`

Authenticated users only.
