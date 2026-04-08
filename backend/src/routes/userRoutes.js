import { Router } from "express";
import { toggleFavorite } from "../controllers/userController.js";
import { authenticate } from "../middlewares/authMiddleware.js";
import { asyncHandler } from "../utils/asyncHandler.js";

const router = Router();

router.post("/favorites/:libraryId", authenticate, asyncHandler(toggleFavorite));

export default router;
