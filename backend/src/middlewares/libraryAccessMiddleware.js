import { StatusCodes } from "http-status-codes";
import { Booking } from "../models/Booking.js";
import { Library } from "../models/Library.js";
import { ApiError } from "../utils/ApiError.js";

const getEmailDomain = (email = "") => String(email).split("@")[1]?.toLowerCase() || "";

const assertCollegeAccess = ({ user, library }) => {
  if (!library || library.type !== "college") {
    return;
  }

  const emailDomain = getEmailDomain(user?.email);
  if (!emailDomain || !library.allowedDomains.includes(emailDomain)) {
    throw new ApiError(
      StatusCodes.FORBIDDEN,
      "Please sign in with your valid college email ID."
    );
  }
};

export const verifyLibraryBookingAccess = async (req, _res, next) => {
  const libraryId = req.body.libraryId;
  const library = await Library.findById(libraryId).select("type allowedDomains collegeName collegeId");

  if (!library) {
    return next(new ApiError(StatusCodes.NOT_FOUND, "Library not found."));
  }

  try {
    assertCollegeAccess({ user: req.user, library });
    req.libraryAccess = library;
    next();
  } catch (error) {
    next(error);
  }
};

export const verifyBookingConfirmationAccess = async (req, _res, next) => {
  const booking = await Booking.findById(req.body.bookingId).select("library");

  if (!booking) {
    return next(new ApiError(StatusCodes.NOT_FOUND, "Booking not found."));
  }

  const library = await Library.findById(booking.library).select("type allowedDomains collegeName collegeId");

  if (!library) {
    return next(new ApiError(StatusCodes.NOT_FOUND, "Library not found."));
  }

  try {
    assertCollegeAccess({ user: req.user, library });
    req.libraryAccess = library;
    next();
  } catch (error) {
    next(error);
  }
};
