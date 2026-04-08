import { User } from "../models/User.js";
import { Library } from "../models/Library.js";

const DEFAULT_AMENITIES = ["WiFi", "Charging", "Silent Zone"];
const OVERPASS_API_URL = "https://overpass-api.de/api/interpreter";

const parseAddress = (tags = {}) => {
  const parts = [
    tags["addr:housenumber"],
    tags["addr:street"],
    tags["addr:suburb"],
    tags["addr:city"],
  ].filter(Boolean);

  return {
    address: parts.join(", ") || tags.name || "Public Library",
    city: tags["addr:city"] || tags["addr:suburb"] || tags["addr:state"] || "Hyderabad",
  };
};

const buildSeatLayout = (rows = 5, columns = 8) => {
  const seats = [];

  for (let rowIndex = 0; rowIndex < rows; rowIndex += 1) {
    const rowLabel = String.fromCharCode(65 + rowIndex);
    for (let column = 1; column <= columns; column += 1) {
      seats.push({
        seatId: `${rowLabel}${column}`,
        row: rowLabel,
        column,
      });
    }
  }

  return { rows, columns, seats };
};

export const getSystemOwner = async () => {
  let systemOwner = await User.findOne({ email: "system@seatsync.local" });

  if (!systemOwner) {
    systemOwner = await User.create({
      name: "SeatSync Discovery Bot",
      email: "system@seatsync.local",
      password: "system-owner-password",
      role: "admin",
    });
  }

  return systemOwner;
};

export const fetchLibrariesFromOverpass = async ({ lat, lng, radiusMeters = 100000 }) => {
  const query = `
    [out:json][timeout:25];
    (
      node["amenity"="library"](around:${radiusMeters},${lat},${lng});
      way["amenity"="library"](around:${radiusMeters},${lat},${lng});
      relation["amenity"="library"](around:${radiusMeters},${lat},${lng});
    );
    out center tags;
  `;

  const response = await fetch(OVERPASS_API_URL, {
    method: "POST",
    headers: {
      "Content-Type": "text/plain",
      Accept: "application/json",
    },
    body: query,
  });

  if (!response.ok) {
    throw new Error("Overpass lookup failed.");
  }

  const data = await response.json();
  return Array.isArray(data.elements) ? data.elements : [];
};

export const persistExternalLibraries = async ({ lat, lng, elements }) => {
  if (!elements.length) {
    return [];
  }

  const systemOwner = await getSystemOwner();
  const operations = elements
    .map((element) => {
      const elementLat = element.lat ?? element.center?.lat;
      const elementLng = element.lon ?? element.center?.lon;

      if (typeof elementLat !== "number" || typeof elementLng !== "number") {
        return null;
      }

      const { address, city } = parseAddress(element.tags);
      const name = element.tags?.name || `${city} Public Library`;
      const seatLayout = buildSeatLayout();

      return {
        updateOne: {
          filter: {
            name,
            "location.coordinates": [elementLng, elementLat],
          },
          update: {
            $setOnInsert: {
              name,
              address,
              city,
              owner: systemOwner._id,
              location: { type: "Point", coordinates: [elementLng, elementLat] },
              lat: elementLat,
              lng: elementLng,
              amenities: DEFAULT_AMENITIES,
              seatLayout,
              totalSeats: seatLayout.seats.length,
              availableSeats: Math.max(seatLayout.seats.length - 8, 0),
              ratingAverage: 4.1,
              ratingsCount: 12,
              rating: 4.1,
              tags: ["osm-import"],
              description: "Imported from OpenStreetMap and enriched for live seat discovery.",
            },
          },
          upsert: true,
        },
      };
    })
    .filter(Boolean);

  if (!operations.length) {
    return [];
  }

  await Library.bulkWrite(operations, { ordered: false });

  return Library.find({
    location: {
      $near: {
        $geometry: {
          type: "Point",
          coordinates: [lng, lat],
        },
        $maxDistance: 100000,
      },
    },
  });
};
