import { Router } from "express";
import {
  addReview,
  createLibrary,
  findNearbyLibraries,
  getLibraryById,
  listLibraries,
  ownerAnalytics,
  updateLibrary,
} from "../controllers/libraryController.js";
import { authenticate, authorize } from "../middlewares/authMiddleware.js";
import { validate } from "../middlewares/validate.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { libraryValidation, reviewValidation } from "../validations/libraryValidation.js";

const router = Router();

router.get("/", asyncHandler(listLibraries));
router.get("/nearby", asyncHandler(findNearbyLibraries));
router.get("/owner/analytics", authenticate, authorize("owner", "admin"), asyncHandler(ownerAnalytics));
router.get("/:id", asyncHandler(getLibraryById));
router.post("/", authenticate, authorize("owner", "admin"), libraryValidation, validate, asyncHandler(createLibrary));
router.put("/:id", authenticate, authorize("owner", "admin"), asyncHandler(updateLibrary));
router.post("/:id/reviews", authenticate, authorize("user", "owner", "admin"), reviewValidation, validate, asyncHandler(addReview));

export default router;
