import jwt from "jsonwebtoken";
import { StatusCodes } from "http-status-codes";
import { env } from "../config/env.js";
import { User } from "../models/User.js";
import { ApiError } from "../utils/ApiError.js";

export const authenticate = async (req, _res, next) => {
  try {
    const authHeader = req.headers.authorization;
    const token = authHeader?.startsWith("Bearer ") ? authHeader.split(" ")[1] : null;

    if (!token) {
      return next(new ApiError(StatusCodes.UNAUTHORIZED, "Authentication required."));
    }

    const payload = jwt.verify(token, env.jwtSecret);
    const user = await User.findById(payload.id).select("-password");

    if (!user) {
      return next(new ApiError(StatusCodes.UNAUTHORIZED, "Session is invalid."));
    }

    req.user = user;
    next();
  } catch (_error) {
    next(new ApiError(StatusCodes.UNAUTHORIZED, "Session is invalid."));
  }
};

export const authorize =
  (...roles) =>
  (req, _res, next) => {
    if (!roles.includes(req.user.role)) {
      return next(new ApiError(StatusCodes.FORBIDDEN, "You do not have access to this resource."));
    }

    next();
  };
