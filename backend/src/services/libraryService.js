import { Library } from "../models/Library.js";
import { Review } from "../models/Review.js";
import { getBookedSeatIds } from "./bookingService.js";
import { calculateDistanceKm } from "../utils/geo.js";
import { discoveryCache } from "./discoveryCache.js";
import { fetchLibrariesFromOverpass, persistExternalLibraries } from "./externalLibraryService.js";

export const attachSeatAvailability = async (library, slotDate, timeSlotLabel) => {
  const bookedSeats = timeSlotLabel
    ? await getBookedSeatIds({ libraryId: library._id, slotDate, timeSlotLabel })
    : [];
  const bookedSeatIdSet = new Set(bookedSeats.map((seat) => seat.seatId));
  const totalSeats = library.totalSeats || library.seatLayout?.seats?.length || 0;
  const [lng, lat] = library.location.coordinates;
  const availableSeats = Math.max(totalSeats - bookedSeatIdSet.size, 0);

  return {
    ...library.toObject(),
    lat,
    lng,
    totalSeats,
    availableSeats,
    availableSeatsCount: availableSeats,
    rating: library.ratingAverage,
  };
};

export const hydrateLibraryList = async ({ libraries, userLocation, slotDate, timeSlotLabel }) =>
  Promise.all(
    libraries.map(async (library) => {
      const enriched = await attachSeatAvailability(library, slotDate, timeSlotLabel);
      const [lng, lat] = library.location.coordinates;
      const distanceKm = userLocation
        ? calculateDistanceKm(userLocation, { lat, lng })
        : null;

      return {
        ...enriched,
        distanceKm,
      };
    })
  );

export const refreshLibraryRatings = async (libraryId) => {
  const reviews = await Review.find({ library: libraryId });
  const ratingAverage = reviews.length
    ? reviews.reduce((sum, review) => sum + review.rating, 0) / reviews.length
    : 0;

  await Library.findByIdAndUpdate(libraryId, {
    ratingAverage,
    ratingsCount: reviews.length,
    rating: ratingAverage,
  });
};

export const discoverLibrariesWithinRadius = async ({
  lat,
  lng,
  radiusKm = 100,
  slotDate,
  timeSlotLabel,
  query,
}) => {
  const cacheKey = JSON.stringify({ lat, lng, radiusKm, slotDate, timeSlotLabel, query });
  const cached = discoveryCache.get(cacheKey);
  if (cached) {
    return cached;
  }

  const filters = {
    location: {
      $near: {
        $geometry: {
          type: "Point",
          coordinates: [lng, lat],
        },
        $maxDistance: radiusKm * 1000,
      },
    },
  };

  if (query) {
    filters.$or = [
      { name: { $regex: query, $options: "i" } },
      { city: { $regex: query, $options: "i" } },
      { address: { $regex: query, $options: "i" } },
    ];
  }

  let libraries = await Library.find(filters).populate("owner", "name email");

  if (!libraries.length) {
    const elements = await fetchLibrariesFromOverpass({
      lat,
      lng,
      radiusMeters: radiusKm * 1000,
    }).catch(() => []);

    if (elements.length) {
      libraries = await persistExternalLibraries({ lat, lng, elements });
    }
  }

  const hydrated = await hydrateLibraryList({
    libraries,
    userLocation: { lat, lng },
    slotDate,
    timeSlotLabel,
  });

  const sorted = hydrated.sort((first, second) => {
    if (first.distanceKm === second.distanceKm) {
      return second.availableSeats - first.availableSeats;
    }

    if (first.distanceKm === null) return 1;
    if (second.distanceKm === null) return -1;
    return first.distanceKm - second.distanceKm;
  });

  discoveryCache.set(cacheKey, sorted);
  return sorted;
};
