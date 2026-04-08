import QRCode from "qrcode";
import { StatusCodes } from "http-status-codes";
import { Booking } from "../models/Booking.js";
import { Library } from "../models/Library.js";
import { ApiError } from "../utils/ApiError.js";

const ACTIVE_BOOKING_STATUSES = ["locked", "confirmed"];
const DEFAULT_STATUS_LABELS = {
  upcoming: "Upcoming",
  active: "Active / Check-in Available",
  completed: "Completed",
  missed: "Missed",
  cancelled: "Cancelled",
  pending: "Pending Confirmation",
};

const seatConflictQuery = ({ libraryId, slotDate, timeSlotLabel, seatIds }) => ({
  library: libraryId,
  slotDate,
  timeSlotLabel,
  status: { $in: ACTIVE_BOOKING_STATUSES },
  seatIds: { $in: seatIds },
  $or: [{ lockExpiresAt: null }, { lockExpiresAt: { $gt: new Date() } }],
});

const getSlotStartAt = ({ slotDate, timeSlotLabel }) => {
  const startTime = String(timeSlotLabel || "").split(" - ")[0];
  return new Date(`${slotDate}T${startTime}:00`);
};

const createBookingReference = ({ slotDate, seed }) => {
  const datePart = String(slotDate || "").replaceAll("-", "");
  const tail = String(seed || Date.now()).replace(/[^a-z0-9]/gi, "").slice(-6).toUpperCase();
  return `BK${datePart}${tail}`;
};

const createSeatBookingId = ({ booking, seatId }) => {
  if (booking.bookingId && booking.seatIds?.length === 1) {
    return booking.bookingId;
  }

  return `${booking.bookingId || createBookingReference({ slotDate: booking.slotDate, seed: booking._id })}${seatId}`;
};

export const deriveBookingState = (booking, now = new Date()) => {
  if (booking.status === "cancelled") {
    return { key: "cancelled", label: DEFAULT_STATUS_LABELS.cancelled, bucket: "history" };
  }

  if (booking.checkedOutAt || booking.status === "completed") {
    return { key: "completed", label: DEFAULT_STATUS_LABELS.completed, bucket: "history" };
  }

  if (booking.status === "missed") {
    return { key: "missed", label: DEFAULT_STATUS_LABELS.missed, bucket: "history" };
  }

  if (booking.status === "locked") {
    return { key: "pending", label: DEFAULT_STATUS_LABELS.pending, bucket: "current" };
  }

  const slotStartAt = getSlotStartAt(booking);
  if (now < slotStartAt) {
    return { key: "upcoming", label: DEFAULT_STATUS_LABELS.upcoming, bucket: "current" };
  }

  if (now <= new Date(booking.slotEndsAt)) {
    return {
      key: "active",
      label: booking.checkedInAt ? "Active / Checked-in" : DEFAULT_STATUS_LABELS.active,
      bucket: "current",
    };
  }

  return { key: "missed", label: DEFAULT_STATUS_LABELS.missed, bucket: "history" };
};

const buildQrPayload = ({ booking, seatId, library, userId }) => ({
  bookingId: booking._id.toString(),
  bookingCode: createSeatBookingId({ booking, seatId }),
  userId: String(userId || booking.user),
  libraryId: String(library?._id || booking.library),
  libraryName: library?.name || "",
  seatNumber: seatId,
  slotDate: booking.slotDate,
  slotTime: booking.timeSlotLabel,
});

const buildSeatBookingCard = async (booking, seatId, library, userId) => {
  const qrPayload = buildQrPayload({ booking, seatId, library, userId });
  const qrCode = await QRCode.toDataURL(JSON.stringify(qrPayload));
  const state = deriveBookingState(booking);

  return {
    _id: `${booking._id}-${seatId}`,
    bookingMongoId: booking._id,
    bookingId: qrPayload.bookingCode,
    library: library
      ? {
          _id: library._id,
          name: library.name,
          address: library.address,
          city: library.city,
        }
      : null,
    seatId,
    seatNumber: seatId,
    slotDate: booking.slotDate,
    timeSlotLabel: booking.timeSlotLabel,
    qrCode,
    qrPayload,
    status: state.key,
    statusLabel: state.label,
    bucket: state.bucket,
    checkedInAt: booking.checkedInAt,
    checkedOutAt: booking.checkedOutAt,
    qrUsed: Boolean(booking.qrUsed),
    canCancel: ["upcoming", "active", "pending"].includes(state.key),
    canCheckIn: state.key === "active" && !booking.qrUsed,
    createdAt: booking.createdAt,
  };
};

export const buildBookingCards = async (bookings) => {
  const cards = await Promise.all(
    bookings.flatMap((booking) =>
      booking.seatIds.map((seatId) =>
        buildSeatBookingCard(booking, seatId, booking.library, booking.user)
      )
    )
  );

  return cards.sort((first, second) => new Date(second.createdAt) - new Date(first.createdAt));
};

export const syncBookingStatuses = async () => {
  const now = new Date();

  await Booking.updateMany(
    {
      status: "locked",
      lockExpiresAt: { $lte: now },
    },
    { $set: { status: "cancelled", lockExpiresAt: null } }
  );

  await Booking.updateMany(
    {
      status: "confirmed",
      checkedOutAt: { $ne: null },
    },
    { $set: { status: "completed", qrUsed: true } }
  );

  await Booking.updateMany(
    {
      status: { $in: ["confirmed", "locked"] },
      checkedInAt: null,
      slotEndsAt: { $lt: now },
    },
    { $set: { status: "missed", lockExpiresAt: null } }
  );
};

export const lockSeats = async ({
  userId,
  libraryId,
  seatIds,
  slotDate,
  timeSlotLabel,
  lockExpiresAt,
  slotEndsAt,
}) => {
  await syncBookingStatuses();
  const library = await Library.findById(libraryId);

  if (!library) {
    throw new ApiError(StatusCodes.NOT_FOUND, "Library not found.");
  }

  const conflictingBooking = await Booking.findOne(
    seatConflictQuery({ libraryId, slotDate, timeSlotLabel, seatIds })
  );

  if (conflictingBooking) {
    throw new ApiError(StatusCodes.CONFLICT, "One or more seats are no longer available.");
  }

  const booking = await Booking.create({
    user: userId,
    library: libraryId,
    seatIds,
    slotDate,
    timeSlotLabel,
    status: "locked",
    lockExpiresAt,
    slotEndsAt,
  });

  return booking;
};

export const confirmLockedBooking = async ({ bookingId, userId }) => {
  await syncBookingStatuses();

  const booking = await Booking.findOne({
    _id: bookingId,
    user: userId,
    status: "locked",
    lockExpiresAt: { $gt: new Date() },
  });

  if (!booking) {
    throw new ApiError(StatusCodes.NOT_FOUND, "Seat lock expired. Please select seats again.");
  }

  booking.status = "confirmed";
  booking.lockExpiresAt = null;
  booking.bookingId = booking.bookingId || createBookingReference({ slotDate: booking.slotDate, seed: booking._id });
  booking.qrUsed = false;
  booking.checkedInAt = null;
  booking.checkedOutAt = null;
  booking.scannedByAdminId = null;
  booking.checkedOutByAdminId = null;
  booking.qrCode = await QRCode.toDataURL(
    JSON.stringify(
      buildQrPayload({
        booking,
        seatId: booking.seatIds[0],
        userId,
      })
    )
  );
  await booking.save();
  return booking;
};

export const cancelUserBooking = async ({ bookingId, userId }) => {
  await syncBookingStatuses();

  const booking = await Booking.findOne({
    _id: bookingId,
    user: userId,
  });

  if (!booking) {
    throw new ApiError(StatusCodes.NOT_FOUND, "Booking not found.");
  }

  const state = deriveBookingState(booking);
  if (!["upcoming", "active", "pending"].includes(state.key)) {
    throw new ApiError(StatusCodes.BAD_REQUEST, "This booking can no longer be cancelled.");
  }

  booking.status = "cancelled";
  booking.lockExpiresAt = null;
  await booking.save();
  return booking;
};

export const checkInBooking = async ({ bookingId, seatId }) => {
  await syncBookingStatuses();

  const booking = await Booking.findById(bookingId).populate("library", "name address city");
  if (!booking) {
    throw new ApiError(StatusCodes.NOT_FOUND, "Booking not found.");
  }

  if (!booking.seatIds.includes(seatId)) {
    throw new ApiError(StatusCodes.BAD_REQUEST, "Seat is not assigned to this booking.");
  }

  const state = deriveBookingState(booking);
  if (state.key !== "active") {
    throw new ApiError(StatusCodes.BAD_REQUEST, "Check-in is only available during the booked slot.");
  }

  if (booking.qrUsed) {
    throw new ApiError(StatusCodes.CONFLICT, "This QR code has already been used.");
  }

  booking.checkedInAt = new Date();
  booking.qrUsed = true;
  booking.status = "confirmed";
  await booking.save();
  return booking;
};

export const getBookedSeatIds = async ({ libraryId, slotDate, timeSlotLabel }) => {
  await syncBookingStatuses();
  const bookings = await Booking.find({
    library: libraryId,
    slotDate,
    timeSlotLabel,
    status: { $in: ACTIVE_BOOKING_STATUSES },
    $or: [{ lockExpiresAt: null }, { lockExpiresAt: { $gt: new Date() } }],
  }).select("seatIds status");

  return bookings.flatMap((booking) =>
    booking.seatIds.map((seatId) => ({ seatId, status: booking.status === "locked" ? "locked" : "confirmed" }))
  );
};

export const getRemainingActiveTimeMinutes = (booking, now = new Date()) => {
  const slotEndsAt = new Date(booking.slotEndsAt);
  return Math.max(Math.ceil((slotEndsAt.getTime() - now.getTime()) / 60000), 0);
};

export const parseBookingQrPayload = (qrText) => {
  try {
    return JSON.parse(qrText);
  } catch (_error) {
    throw new ApiError(StatusCodes.BAD_REQUEST, "Invalid QR payload.");
  }
};
