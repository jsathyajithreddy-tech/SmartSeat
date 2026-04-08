import { Router } from "express";
import {
  cancelBooking,
  checkInBookingController,
  confirmBooking,
  getSeatAvailability,
  lockBooking,
  myBookings,
} from "../controllers/bookingController.js";
import { authenticate, authorize } from "../middlewares/authMiddleware.js";
import {
  verifyBookingConfirmationAccess,
  verifyLibraryBookingAccess,
} from "../middlewares/libraryAccessMiddleware.js";
import { validate } from "../middlewares/validate.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import {
  checkInBookingValidation,
  confirmBookingValidation,
  lockSeatsValidation,
} from "../validations/bookingValidation.js";

const router = Router();

router.get("/library/:libraryId", asyncHandler(getSeatAvailability));
router.get("/me", authenticate, asyncHandler(myBookings));
router.patch(
  "/:bookingId/cancel",
  authenticate,
  authorize("user", "owner", "admin"),
  asyncHandler(cancelBooking)
);
router.post(
  "/check-in",
  authenticate,
  authorize("owner", "admin"),
  checkInBookingValidation,
  validate,
  asyncHandler(checkInBookingController)
);
router.post(
  "/lock",
  authenticate,
  authorize("user", "owner", "admin"),
  lockSeatsValidation,
  validate,
  asyncHandler(verifyLibraryBookingAccess),
  asyncHandler(lockBooking)
);
router.post(
  "/confirm",
  authenticate,
  authorize("user", "owner", "admin"),
  confirmBookingValidation,
  validate,
  asyncHandler(verifyBookingConfirmationAccess),
  asyncHandler(confirmBooking)
);

export default router;
