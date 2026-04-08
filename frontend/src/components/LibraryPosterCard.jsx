import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { Clock3, Heart, MapPin, Star } from "lucide-react";
import LibraryImage from "./LibraryImage.jsx";

export default function LibraryPosterCard({ library, imageSeed = 0, isFavorite, onFavorite }) {
  const availableSeats = library.availableSeatsCount || 0;
  const seatTone =
    availableSeats >= 25
      ? "bg-green-50 text-green-700 ring-1 ring-green-100"
      : availableSeats >= 10
        ? "bg-amber-50 text-amber-700 ring-1 ring-amber-100"
        : "bg-red-50 text-red-700 ring-1 ring-red-100";

  return (
    <motion.article
      whileHover={{ y: -6 }}
      transition={{ duration: 0.24, ease: "easeOut" }}
      className="group w-[240px] shrink-0"
    >
      <div className="overflow-hidden rounded-[24px] border border-slate-200 bg-white shadow-[0_18px_36px_rgba(15,23,42,0.08)]">
        <LibraryImage
          library={library}
          imageSeed={imageSeed}
          alt={`${library.name} poster`}
          className="h-[320px]"
          imageClassName="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
          overlayClassName="bg-[linear-gradient(to_top,rgba(0,0,0,0.72)_0%,rgba(0,0,0,0.52)_24%,rgba(0,0,0,0.08)_55%,transparent_68%)]"
        >
          <div className="flex h-full flex-col justify-between p-4">
            <div className="flex items-start justify-between gap-2">
              <span
                className={`inline-flex rounded-full px-3 py-1.5 text-xs font-semibold backdrop-blur-md ${
                  library.type === "college"
                    ? "bg-white/90 text-rose-700 ring-1 ring-white/80"
                    : "bg-white/90 text-slate-700 ring-1 ring-white/80"
                }`}
              >
                {library.type === "college" ? "College" : "Public"}
              </span>
              <button
                type="button"
                onClick={() => onFavorite?.(library._id)}
                className={`rounded-full border p-2 transition duration-300 hover:scale-105 ${
                  isFavorite ? "border-rose-200 bg-rose-50 text-rose-500" : "border-white/50 bg-white/90 text-slate-600"
                }`}
              >
                <Heart className="h-4 w-4" fill={isFavorite ? "currentColor" : "none"} />
              </button>
            </div>

            <div className="mt-auto space-y-3">
              <div className="flex flex-wrap gap-2">
                <span className={`inline-flex rounded-full px-3 py-1.5 text-xs font-semibold ${seatTone}`}>
                  {availableSeats} seats
                </span>
                <span className="inline-flex rounded-full bg-white/90 px-3 py-1.5 text-xs font-semibold text-slate-700">
                  {typeof library.distanceKm === "number" ? `${library.distanceKm.toFixed(1)} km` : "Nearby"}
                </span>
              </div>
              <div className="text-white">
                <h3
                  className="font-display text-[1.4rem] font-bold leading-tight text-white"
                  style={{ textShadow: "0 2px 8px rgba(0,0,0,0.5)" }}
                >
                  {library.name}
                </h3>
                <p
                  className="mt-2 flex items-center gap-2 text-sm font-medium text-white"
                  style={{ textShadow: "0 2px 8px rgba(0,0,0,0.5)" }}
                >
                  <MapPin className="h-4 w-4" />
                  {library.city}
                </p>
              </div>
            </div>
          </div>
        </LibraryImage>

        <div className="space-y-4 p-4">
          <div className="flex items-center justify-between text-sm">
            <p className="inline-flex items-center gap-2 font-medium text-slate-900">
              <Clock3 className="h-4 w-4 text-emerald-500" />
              {library.openStatus ? "Open now" : "Closed"}
            </p>
            <p className="inline-flex items-center gap-1 text-slate-500">
              <Star className="h-4 w-4 text-amber-500" />
              {library.ratingAverage ? library.ratingAverage.toFixed(1) : "New"}
            </p>
          </div>

          <p className="line-clamp-2 text-sm text-slate-500">{library.address}</p>

          <Link
            to={`/libraries/${library._id}`}
            className="inline-flex w-full items-center justify-center rounded-full bg-rose-600 px-4 py-2.5 text-sm font-semibold text-white shadow-[0_12px_24px_rgba(225,29,72,0.20)] transition duration-300 hover:-translate-y-0.5 hover:bg-rose-500"
          >
            Book Seat
          </Link>
        </div>
      </div>
    </motion.article>
  );
}
