import { body } from "express-validator";

export const lockSeatsValidation = [
  body("libraryId").isMongoId().withMessage("Library ID is invalid."),
  body("seatIds").isArray({ min: 1 }).withMessage("Select at least one seat."),
  body("slotDate").notEmpty().withMessage("Slot date is required."),
  body("timeSlotLabel").notEmpty().withMessage("Time slot is required."),
  body("slotEndsAt").isISO8601().withMessage("Slot end time is required."),
];

export const confirmBookingValidation = [
  body("bookingId").isMongoId().withMessage("Booking ID is invalid."),
];

export const checkInBookingValidation = [
  body("bookingId").isMongoId().withMessage("Booking ID is invalid."),
  body("seatId").notEmpty().withMessage("Seat ID is required."),
];
