import mongoose from "mongoose";
import { buildTimeSlots } from "../utils/timeSlots.js";

const slotSchema = new mongoose.Schema(
  {
    label: String,
    startTime: String,
    endTime: String,
  },
  { _id: false }
);

const librarySchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    description: { type: String, default: "" },
    type: { type: String, enum: ["public", "college"], default: "public" },
    collegeName: { type: String, default: "", trim: true },
    collegeId: { type: String, default: "", trim: true },
    allowedDomains: [{ type: String, trim: true, lowercase: true }],
    adminId: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null },
    adminType: { type: String, enum: ["college", "public"], default: "public" },
    libraryId: { type: String, default: "", trim: true },
    allowedScannerAccess: { type: Boolean, default: true },
    address: { type: String, required: true },
    city: { type: String, required: true, default: "Hyderabad" },
    owner: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: false, default: null },
    location: {
      type: { type: String, enum: ["Point"], default: "Point" },
      coordinates: { type: [Number], required: true },
    },
    lat: { type: Number, required: true },
    lng: { type: Number, required: true },
    tags: [{ type: String }],
    amenities: [{ type: String }],
    openStatus: { type: Boolean, default: true },
    workingHours: {
      openHour: { type: Number, default: 8 },
      closeHour: { type: Number, default: 22 },
      durationMinutes: { type: Number, default: 60 },
    },
    timeSlots: {
      type: [slotSchema],
      default: () => buildTimeSlots(),
    },
    seatLayout: {
      rows: { type: Number, default: 5 },
      columns: { type: Number, default: 8 },
      seats: [
        {
          seatId: String,
          row: String,
          column: Number,
        },
      ],
    },
    ratingAverage: { type: Number, default: 0 },
    ratingsCount: { type: Number, default: 0 },
    rating: { type: Number, default: 0 },
    totalSeats: { type: Number, default: 0 },
    availableSeats: { type: Number, default: 0 },
    currentOccupancy: { type: Number, default: 0 },
    coverImage: { type: String, default: "" },
  },
  { timestamps: true }
);

librarySchema.pre("validate", function syncComputedFields(next) {
  this.type = this.type || "public";
  this.allowedDomains = Array.isArray(this.allowedDomains)
    ? [...new Set(this.allowedDomains.map((domain) => String(domain).trim().toLowerCase()).filter(Boolean))]
    : [];

  if (this.type !== "college") {
    this.allowedDomains = [];
    this.collegeName = "";
    this.collegeId = "";
  }

  this.adminType = this.type === "college" ? "college" : "public";
  this.libraryId = this.libraryId || this._id?.toString() || "";

  if (this.location?.coordinates?.length === 2) {
    this.lng = this.location.coordinates[0];
    this.lat = this.location.coordinates[1];
  }

  const seatCount = this.seatLayout?.seats?.length || 0;
  this.totalSeats = seatCount;
  if (!this.availableSeats || this.availableSeats > seatCount) {
    this.availableSeats = seatCount;
  }
  if (this.currentOccupancy < 0) {
    this.currentOccupancy = 0;
  }
  if (this.currentOccupancy > seatCount) {
    this.currentOccupancy = seatCount;
  }
  this.rating = this.ratingAverage || 0;
  next();
});

librarySchema.index({ location: "2dsphere" });

export const Library = mongoose.model("Library", librarySchema);
