import mongoose from "mongoose";

const bookingSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    library: { type: mongoose.Schema.Types.ObjectId, ref: "Library", required: true },
    seatIds: [{ type: String, required: true }],
    bookingId: { type: String, default: "", index: true },
    slotDate: { type: String, required: true },
    timeSlotLabel: { type: String, required: true },
    status: {
      type: String,
      enum: ["locked", "confirmed", "cancelled", "completed", "missed"],
      default: "confirmed",
    },
    lockExpiresAt: { type: Date, default: null },
    slotEndsAt: { type: Date, required: true },
    qrCode: { type: String, default: "" },
    checkedInAt: { type: Date, default: null },
    checkedOutAt: { type: Date, default: null },
    qrUsed: { type: Boolean, default: false },
    scannedByAdminId: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null },
    checkedOutByAdminId: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null },
  },
  { timestamps: true }
);

bookingSchema.index(
  { library: 1, slotDate: 1, timeSlotLabel: 1, seatIds: 1 },
  { unique: false }
);

export const Booking = mongoose.model("Booking", bookingSchema);
