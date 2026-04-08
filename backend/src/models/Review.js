import mongoose from "mongoose";

const reviewSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    library: { type: mongoose.Schema.Types.ObjectId, ref: "Library", required: true },
    rating: { type: Number, min: 1, max: 5, required: true },
    comment: { type: String, default: "" },
  },
  { timestamps: true }
);

reviewSchema.index({ user: 1, library: 1 }, { unique: true });

export const Review = mongoose.model("Review", reviewSchema);
