import { User } from "../models/User.js";

export const toggleFavorite = async (req, res) => {
  const user = await User.findById(req.user._id);
  const existing = user.favorites.find((item) => item.library.toString() === req.params.libraryId);

  if (existing) {
    user.favorites = user.favorites.filter((item) => item.library.toString() !== req.params.libraryId);
  } else {
    user.favorites.push({ library: req.params.libraryId });
  }

  await user.save();
  res.json({ favorites: user.favorites });
};
