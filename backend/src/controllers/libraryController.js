import { StatusCodes } from "http-status-codes";
import { Library } from "../models/Library.js";
import { Review } from "../models/Review.js";
import { Booking } from "../models/Booking.js";
import {
  discoverLibrariesWithinRadius,
  hydrateLibraryList,
  refreshLibraryRatings,
} from "../services/libraryService.js";
import { buildTimeSlots } from "../utils/timeSlots.js";
import { ApiError } from "../utils/ApiError.js";

export const listLibraries = async (req, res) => {
  const { lat, lng, slotDate, timeSlotLabel, query, radiusKm = 100 } = req.query;

  if (lat && lng) {
    const libraries = await discoverLibrariesWithinRadius({
      lat: Number(lat),
      lng: Number(lng),
      radiusKm: Number(radiusKm),
      slotDate,
      timeSlotLabel,
      query,
    });

    return res.json({
      center: { lat: Number(lat), lng: Number(lng) },
      radiusKm: Number(radiusKm),
      libraries,
    });
  }

  const filters = query
    ? {
        $or: [
          { name: { $regex: query, $options: "i" } },
          { city: { $regex: query, $options: "i" } },
          { address: { $regex: query, $options: "i" } },
        ],
      }
    : {};

  const libraries = await Library.find(filters).populate("owner", "name email");
  let hydrated = await hydrateLibraryList({
    libraries,
    userLocation: lat && lng ? { lat: Number(lat), lng: Number(lng) } : null,
    slotDate,
    timeSlotLabel,
  });

  hydrated = hydrated.sort((first, second) => {
    if (first.distanceKm === null || second.distanceKm === null) {
      return second.availableSeatsCount - first.availableSeatsCount;
    }

    return first.distanceKm - second.distanceKm;
  });

  res.json({ libraries: hydrated });
};

export const findNearbyLibraries = async (req, res) => {
  const { lat, lng, radiusKm = 100, slotDate, timeSlotLabel, query } = req.query;

  if (!lat || !lng) {
    throw new ApiError(StatusCodes.BAD_REQUEST, "Latitude and longitude are required.");
  }

  const sorted = await discoverLibrariesWithinRadius({
    lat: Number(lat),
    lng: Number(lng),
    radiusKm: Number(radiusKm),
    slotDate,
    timeSlotLabel,
    query,
  });

  res.json({
    center: { lat: Number(lat), lng: Number(lng) },
    radiusKm: Number(radiusKm),
    libraries: sorted,
  });
};

export const getLibraryById = async (req, res) => {
  const { slotDate, timeSlotLabel } = req.query;
  const library = await Library.findById(req.params.id).populate("owner", "name email");

  if (!library) {
    return res.status(StatusCodes.NOT_FOUND).json({ message: "Library not found." });
  }

  const reviews = await Review.find({ library: library._id }).populate("user", "name");
  const enriched = await hydrateLibraryList({
    libraries: [library],
    userLocation: null,
    slotDate,
    timeSlotLabel,
  });

  res.json({
    library: enriched[0],
    reviews,
  });
};

export const createLibrary = async (req, res) => {
  const { latitude, longitude, openHour, closeHour, durationMinutes, rows, columns } = req.body;
  const seatLayout = { rows, columns, seats: [] };

  for (let rowIndex = 0; rowIndex < rows; rowIndex += 1) {
    const rowLabel = String.fromCharCode(65 + rowIndex);
    for (let column = 1; column <= columns; column += 1) {
      seatLayout.seats.push({
        seatId: `${rowLabel}${column}`,
        row: rowLabel,
        column,
      });
    }
  }

  const library = await Library.create({
    ...req.body,
    type: req.body.type || "public",
    allowedDomains: Array.isArray(req.body.allowedDomains) ? req.body.allowedDomains : [],
    adminId: req.body.adminId || null,
    allowedScannerAccess: req.body.allowedScannerAccess ?? true,
    owner: req.user._id,
    location: { type: "Point", coordinates: [longitude, latitude] },
    lat: latitude,
    lng: longitude,
    workingHours: { openHour, closeHour, durationMinutes },
    timeSlots: buildTimeSlots(openHour, closeHour, durationMinutes),
    seatLayout,
    totalSeats: seatLayout.seats.length,
    availableSeats: seatLayout.seats.length,
  });

  res.status(StatusCodes.CREATED).json({ library });
};

export const updateLibrary = async (req, res) => {
  const library = await Library.findOne({
    _id: req.params.id,
    owner: req.user._id,
  });

  if (!library) {
    return res.status(StatusCodes.NOT_FOUND).json({ message: "Library not found." });
  }

  Object.assign(library, req.body);
  if (req.body.latitude && req.body.longitude) {
    library.location = {
      type: "Point",
      coordinates: [Number(req.body.longitude), Number(req.body.latitude)],
    };
  }
  await library.save();
  res.json({ library });
};

export const addReview = async (req, res) => {
  const review = await Review.findOneAndUpdate(
    { user: req.user._id, library: req.params.id },
    { rating: req.body.rating, comment: req.body.comment },
    { upsert: true, new: true, setDefaultsOnInsert: true }
  );

  await refreshLibraryRatings(req.params.id);
  res.status(StatusCodes.CREATED).json({ review });
};

export const ownerAnalytics = async (req, res) => {
  const ownerLibraries = await Library.find({ owner: req.user._id }).select("_id name");
  const libraryIds = ownerLibraries.map((library) => library._id);
  const bookings = await Booking.aggregate([
    { $match: { library: { $in: libraryIds }, status: "confirmed" } },
    {
      $group: {
        _id: { slotDate: "$slotDate", library: "$library" },
        bookings: { $sum: 1 },
        seats: { $sum: { $size: "$seatIds" } },
      },
    },
    { $sort: { "_id.slotDate": -1 } },
  ]);

  res.json({
    libraries: ownerLibraries,
    analytics: bookings,
  });
};
