import { StatusCodes } from "http-status-codes";

export const errorMiddleware = (error, _req, res, _next) => {
  const statusCode = error.statusCode || StatusCodes.INTERNAL_SERVER_ERROR;

  res.status(statusCode).json({
    message: error.message || "Internal server error",
    details: error.details || null,
  });
};
