import { Router } from "express";
import { login, getProfile, signup } from "../controllers/authController.js";
import { authenticate } from "../middlewares/authMiddleware.js";
import { validate } from "../middlewares/validate.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { loginValidation, signupValidation } from "../validations/authValidation.js";

const router = Router();

router.post("/signup", signupValidation, validate, asyncHandler(signup));
router.post("/login", loginValidation, validate, asyncHandler(login));
router.get("/me", authenticate, asyncHandler(getProfile));

export default router;
