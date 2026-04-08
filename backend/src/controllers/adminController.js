import { StatusCodes } from "http-status-codes";
import { Booking } from "../models/Booking.js";
import { Library } from "../models/Library.js";
import {
  deriveBookingState,
  getRemainingActiveTimeMinutes,
  parseBookingQrPayload,
  syncBookingStatuses,
} from "../services/bookingService.js";
import { ApiError } from "../utils/ApiError.js";

const FIFTEEN_MINUTES = 15 * 60 * 1000;

const getDayBounds = () => {
  const start = new Date();
  start.setHours(0, 0, 0, 0);
  const end = new Date(start);
  end.setDate(end.getDate() + 1);
  return { start, end };
};

const getManagedLibraryFilter = (user) => {
  if (user.role === "admin") {
    return { allowedScannerAccess: true };
  }

  return {
    adminId: user._id,
    adminType: user.role === "college_admin" ? "college" : "public",
    allowedScannerAccess: true,
  };
};

const getManagedLibraries = async (user) => {
  const libraries = await Library.find(getManagedLibraryFilter(user))
    .select("name city address type adminId adminType libraryId totalSeats currentOccupancy allowedScannerAccess seatLayout")
    .sort({ name: 1 });

  if (!libraries.length) {
    throw new ApiError(StatusCodes.FORBIDDEN, "No library scanner access is assigned to this admin.");
  }

  return libraries;
};

const getSlotStartAt = (booking) => {
  const [startTime] = String(booking.timeSlotLabel || "").split(" - ");
  return new Date(`${booking.slotDate}T${startTime}:00`);
};

const serializeBookingScan = (booking, seatNumber, library, error = "") => {
  const state = deriveBookingState(booking);

  return {
    bookingId: booking.bookingId || booking._id.toString(),
    bookingMongoId: booking._id,
    studentName: booking.user?.name || "Unknown Student",
    studentEmail: booking.user?.email || "",
    studentId: booking.user?.email || "",
    libraryName: library.name,
    libraryId: library._id,
    seatNumber,
    date: booking.slotDate,
    slotTime: booking.timeSlotLabel,
    status: state.label,
    statusKey: state.key,
    qrValid: !error,
    invalidReason: error,
    qrUsed: Boolean(booking.qrUsed),
    checkedInAt: booking.checkedInAt,
    checkedOutAt: booking.checkedOutAt,
    remainingActiveTimeMinutes: getRemainingActiveTimeMinutes(booking),
  };
};

const validateAdminLibraryAccess = ({ user, library }) => {
  if (!library.allowedScannerAccess) {
    throw new ApiError(StatusCodes.FORBIDDEN, "Scanner access is disabled for this library.");
  }

  if (user.role === "admin") {
    return;
  }

  if (String(library.adminId) !== String(user._id)) {
    throw new ApiError(StatusCodes.FORBIDDEN, "You can only scan bookings for your assigned library.");
  }

  if (user.role === "college_admin" && library.adminType !== "college") {
    throw new ApiError(StatusCodes.FORBIDDEN, "College admins can only scan college library bookings.");
  }

  if (user.role === "public_admin" && library.adminType !== "public") {
    throw new ApiError(StatusCodes.FORBIDDEN, "Public library admins can only scan public library bookings.");
  }
};

export const getAdminDashboard = async (req, res) => {
  await syncBookingStatuses();
  const libraries = await getManagedLibraries(req.user);
  const libraryIds = libraries.map((library) => library._id);
  const { start, end } = getDayBounds();

  const [currentStudents, checkedInToday, noShows, exitsCompleted, activeBookings, peakHours] = await Promise.all([
    Booking.countDocuments({
      library: { $in: libraryIds },
      checkedInAt: { $ne: null },
      checkedOutAt: null,
    }),
    Booking.countDocuments({
      library: { $in: libraryIds },
      checkedInAt: { $gte: start, $lt: end },
    }),
    Booking.countDocuments({
      library: { $in: libraryIds },
      status: "missed",
      slotEndsAt: { $gte: start, $lt: end },
    }),
    Booking.countDocuments({
      library: { $in: libraryIds },
      checkedOutAt: { $gte: start, $lt: end },
    }),
    Booking.countDocuments({
      library: { $in: libraryIds },
      status: "confirmed",
    }),
    Booking.aggregate([
      {
        $match: {
          library: { $in: libraryIds },
          checkedInAt: { $gte: start, $lt: end },
        },
      },
      {
        $group: {
          _id: { $hour: "$checkedInAt" },
          count: { $sum: 1 },
        },
      },
      { $sort: { _id: 1 } },
    ]),
  ]);

  const seatsOccupied = libraries.reduce((sum, library) => sum + (library.currentOccupancy || 0), 0);
  const totalSeats = libraries.reduce((sum, library) => sum + (library.totalSeats || 0), 0);

  res.json({
    libraries,
    metrics: {
      currentStudents,
      checkedInToday,
      noShows,
      seatsOccupied,
      availableSeats: Math.max(totalSeats - seatsOccupied, 0),
      exitsCompleted,
      activeBookings,
    },
    peakHours: peakHours.map((item) => ({
      hour: `${String(item._id).padStart(2, "0")}:00`,
      count: item.count,
    })),
  });
};

export const getAdminCheckins = async (req, res) => {
  await syncBookingStatuses();
  const libraries = await getManagedLibraries(req.user);
  const libraryIds = libraries.map((library) => library._id);

  const bookings = await Booking.find({
    library: { $in: libraryIds },
    status: { $in: ["confirmed", "missed", "completed"] },
  })
    .populate("user", "name email")
    .populate("library", "name city")
    .sort({ slotDate: -1, createdAt: -1 });

  const students = bookings.flatMap((booking) =>
    booking.seatIds.map((seatId) => {
      const state = deriveBookingState(booking);
      return {
        id: `${booking._id}-${seatId}`,
        bookingId: booking.bookingId || booking._id.toString(),
        studentName: booking.user?.name || "Unknown Student",
        studentEmail: booking.user?.email || "",
        libraryName: booking.library?.name || "",
        seat: seatId,
        checkInTime: booking.checkedInAt,
        expectedExit: booking.slotEndsAt,
        status: state.label,
        statusKey: state.key,
        overstayed: Boolean(booking.checkedInAt && !booking.checkedOutAt && new Date() > new Date(booking.slotEndsAt)),
        noShow: booking.status === "missed",
      };
    })
  );

  res.json({
    students,
    currentStudents: students.filter((student) => student.checkInTime && !student.noShow && !student.overstayed),
  });
};

export const getAdminLiveSeats = async (req, res) => {
  await syncBookingStatuses();
  const libraries = await getManagedLibraries(req.user);
  const libraryIds = libraries.map((library) => library._id);
  const activeBookings = await Booking.find({
    library: { $in: libraryIds },
    checkedInAt: { $ne: null },
    checkedOutAt: null,
  }).select("library seatIds checkedInAt slotEndsAt");

  const byLibrary = libraries.map((library) => {
    const occupied = activeBookings
      .filter((booking) => String(booking.library) === String(library._id))
      .flatMap((booking) =>
        booking.seatIds.map((seatId) => ({
          seatId,
          checkedInAt: booking.checkedInAt,
          slotEndsAt: booking.slotEndsAt,
        }))
      );

    return {
      libraryId: library._id,
      libraryName: library.name,
      city: library.city,
      type: library.type,
      totalSeats: library.totalSeats,
      currentOccupancy: library.currentOccupancy,
      availableSeats: Math.max((library.totalSeats || 0) - (library.currentOccupancy || 0), 0),
      occupiedSeats: occupied,
    };
  });

  res.json({ libraries: byLibrary });
};

export const scanBookingQr = async (req, res) => {
  await syncBookingStatuses();
  const { qrText, action = "checkin" } = req.body;
  const payload = parseBookingQrPayload(qrText);

  const booking = await Booking.findById(payload.bookingId)
    .populate("user", "name email")
    .populate("library", "name city address adminId adminType allowedScannerAccess currentOccupancy totalSeats");

  if (!booking) {
    throw new ApiError(StatusCodes.NOT_FOUND, "Booking does not exist.");
  }

  const library = booking.library;
  validateAdminLibraryAccess({ user: req.user, library });

  if (String(library._id) !== String(payload.libraryId)) {
    return res.status(StatusCodes.BAD_REQUEST).json({
      scan: serializeBookingScan(booking, payload.seatNumber, library, "Wrong library"),
    });
  }

  if (!booking.seatIds.includes(payload.seatNumber)) {
    return res.status(StatusCodes.BAD_REQUEST).json({
      scan: serializeBookingScan(booking, payload.seatNumber, library, "Seat mismatch"),
    });
  }

  const state = deriveBookingState(booking);
  if (booking.status === "cancelled") {
    return res.status(StatusCodes.BAD_REQUEST).json({
      scan: serializeBookingScan(booking, payload.seatNumber, library, "Booking cancelled"),
    });
  }

  if (booking.status === "missed" || state.key === "missed") {
    return res.status(StatusCodes.BAD_REQUEST).json({
      scan: serializeBookingScan(booking, payload.seatNumber, library, "QR expired"),
    });
  }

  const now = new Date();
  const slotStartAt = getSlotStartAt(booking);
  const scanWindowStartsAt = new Date(slotStartAt.getTime() - FIFTEEN_MINUTES);

  if (action === "checkin") {
    if (now < scanWindowStartsAt || now > new Date(booking.slotEndsAt)) {
      return res.status(StatusCodes.BAD_REQUEST).json({
        scan: serializeBookingScan(booking, payload.seatNumber, library, "Time slot mismatch"),
      });
    }

    if (booking.qrUsed || booking.checkedInAt) {
      return res.status(StatusCodes.CONFLICT).json({
        scan: serializeBookingScan(booking, payload.seatNumber, library, "Already used"),
      });
    }

    booking.checkedInAt = now;
    booking.qrUsed = true;
    booking.scannedByAdminId = req.user._id;
    booking.status = "confirmed";
    await booking.save();

    library.currentOccupancy = Math.min((library.currentOccupancy || 0) + 1, library.totalSeats || 0);
    await library.save();
  } else {
    if (!booking.checkedInAt || booking.checkedOutAt) {
      return res.status(StatusCodes.BAD_REQUEST).json({
        scan: serializeBookingScan(booking, payload.seatNumber, library, "Already used"),
      });
    }

    booking.checkedOutAt = now;
    booking.checkedOutByAdminId = req.user._id;
    booking.status = "completed";
    await booking.save();

    library.currentOccupancy = Math.max((library.currentOccupancy || 0) - 1, 0);
    await library.save();
  }

  const refreshed = await Booking.findById(booking._id)
    .populate("user", "name email")
    .populate("library", "name city address adminId adminType allowedScannerAccess currentOccupancy totalSeats");

  res.json({
    scan: serializeBookingScan(refreshed, payload.seatNumber, refreshed.library),
  });
};
