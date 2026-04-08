import mongoose from "mongoose";
import bcrypt from "bcryptjs";

const favoriteSchema = new mongoose.Schema(
  {
    library: { type: mongoose.Schema.Types.ObjectId, ref: "Library", required: true },
  },
  { _id: false }
);

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    password: { type: String, required: true, minlength: 6 },
    role: {
      type: String,
      enum: ["user", "owner", "admin", "college_admin", "public_admin"],
      default: "user",
    },
    favorites: [favoriteSchema],
    notificationPreferences: {
      availabilityAlerts: { type: Boolean, default: true },
      emailAlerts: { type: Boolean, default: true },
    },
  },
  { timestamps: true }
);

userSchema.pre("save", async function encryptPassword(next) {
  if (!this.isModified("password")) {
    next();
    return;
  }

  this.password = await bcrypt.hash(this.password, 10);
  next();
});

userSchema.methods.comparePassword = function comparePassword(password) {
  return bcrypt.compare(password, this.password);
};

export const User = mongoose.model("User", userSchema);
