import { Router } from "express";
import { body } from "express-validator";
import {
  getAdminCheckins,
  getAdminDashboard,
  getAdminLiveSeats,
  scanBookingQr,
} from "../controllers/adminController.js";
import { authenticate, authorize } from "../middlewares/authMiddleware.js";
import { validate } from "../middlewares/validate.js";
import { asyncHandler } from "../utils/asyncHandler.js";

const router = Router();

const scanValidation = [
  body("qrText").isString().notEmpty().withMessage("QR payload is required."),
  body("action").optional().isIn(["checkin", "exit"]).withMessage("Action must be checkin or exit."),
];

router.use(authenticate, authorize("college_admin", "public_admin", "admin"));

router.get("/dashboard", asyncHandler(getAdminDashboard));
router.get("/checkins", asyncHandler(getAdminCheckins));
router.get("/live-seats", asyncHandler(getAdminLiveSeats));
router.post("/scan", scanValidation, validate, asyncHandler(scanBookingQr));

export default router;
