import { env } from "../config/env.js";
import { Booking } from "../models/Booking.js";
import { Library } from "../models/Library.js";
import {
  buildBookingCards,
  cancelUserBooking,
  checkInBooking,
  confirmLockedBooking,
  getBookedSeatIds,
  lockSeats,
  syncBookingStatuses,
} from "../services/bookingService.js";

const emitSeats = async (io, libraryId, slotDate, timeSlotLabel) => {
  const seatMap = await getBookedSeatIds({ libraryId, slotDate, timeSlotLabel });
  const library = await Library.findById(libraryId).select("totalSeats seatLayout");
  const totalSeats = library?.totalSeats || library?.seatLayout?.seats?.length || 0;
  const availableSeats = Math.max(totalSeats - seatMap.length, 0);
  io.to(`library:${libraryId}`).emit("seats:update", {
    libraryId,
    slotDate,
    timeSlotLabel,
    seatMap,
  });
  io.emit("discovery:update", {
    libraryId: libraryId.toString(),
    availableSeats: seatMap.length,
  });
};

export const getSeatAvailability = async (req, res) => {
  const seatMap = await getBookedSeatIds({
    libraryId: req.params.libraryId,
    slotDate: req.query.slotDate,
    timeSlotLabel: req.query.timeSlotLabel,
  });

  res.json({ seats: seatMap });
};

export const lockBooking = async (req, res) => {
  const lockExpiresAt = new Date(Date.now() + env.seatLockTtlMinutes * 60 * 1000);
  const booking = await lockSeats({
    userId: req.user._id,
    libraryId: req.body.libraryId,
    seatIds: req.body.seatIds,
    slotDate: req.body.slotDate,
    timeSlotLabel: req.body.timeSlotLabel,
    lockExpiresAt,
    slotEndsAt: new Date(req.body.slotEndsAt),
  });

  await emitSeats(req.io, req.body.libraryId, req.body.slotDate, req.body.timeSlotLabel);
  res.status(201).json({ booking });
};

export const confirmBooking = async (req, res) => {
  const booking = await confirmLockedBooking({
    bookingId: req.body.bookingId,
    userId: req.user._id,
  });

  await emitSeats(req.io, booking.library, booking.slotDate, booking.timeSlotLabel);
  res.json({ booking });
};

export const myBookings = async (req, res) => {
  await syncBookingStatuses();
  const bookings = await Booking.find({ user: req.user._id })
    .populate("library", "name address city")
    .sort({ createdAt: -1 });

  const cards = await buildBookingCards(bookings);
  res.json({
    bookings: cards,
    currentBookings: cards.filter((booking) => booking.bucket === "current"),
    historyBookings: cards.filter((booking) => booking.bucket === "history"),
  });
};

export const cancelBooking = async (req, res) => {
  const booking = await cancelUserBooking({
    bookingId: req.params.bookingId,
    userId: req.user._id,
  });

  await emitSeats(req.io, booking.library, booking.slotDate, booking.timeSlotLabel);
  res.json({ booking });
};

export const checkInBookingController = async (req, res) => {
  const booking = await checkInBooking({
    bookingId: req.body.bookingId,
    seatId: req.body.seatId,
  });

  await emitSeats(req.io, booking.library._id || booking.library, booking.slotDate, booking.timeSlotLabel);
  res.json({ booking });
};
