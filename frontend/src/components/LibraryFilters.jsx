import { BatteryCharging, MapPinned, SlidersHorizontal, VolumeX, Wifi } from "lucide-react";

const amenityOptions = [
  { label: "WiFi", icon: Wifi },
  { label: "Charging", icon: BatteryCharging },
  { label: "Silent Zone", icon: VolumeX },
];

export default function LibraryFilters({ filters, onChange }) {
  return (
    <div className="sticky top-[156px] z-30 overflow-x-auto rounded-full border border-slate-200 bg-white/80 px-3 py-3 shadow-[0_18px_40px_rgba(15,23,42,0.08)] backdrop-blur-xl md:px-4">
      <div className="mb-2 hidden items-center gap-2 px-1 text-xs font-semibold uppercase tracking-[0.18em] text-slate-500 lg:flex">
        <SlidersHorizontal className="h-3.5 w-3.5 text-rose-500" />
        Refine your discovery
      </div>

      <div className="flex min-w-max items-center gap-2 md:gap-3">
        <label className="flex items-center gap-2 text-sm font-medium text-slate-700">
          <span className="inline-flex shrink-0 items-center gap-2 rounded-full bg-slate-50 px-3 py-2">
            <MapPinned className="h-4 w-4 text-rose-500" />
            Distance
          </span>
          <select
            className="filter-pill"
            value={filters.maxDistanceKm}
            onChange={(event) => onChange({ maxDistanceKm: Number(event.target.value) })}
          >
            {[5, 10, 25, 50, 100].map((value) => (
              <option key={value} value={value}>
                Within {value} km
              </option>
            ))}
          </select>
        </label>

        <label className="flex items-center gap-2 text-sm font-medium text-slate-700">
          <span className="inline-flex shrink-0 items-center gap-2 rounded-full bg-slate-50 px-3 py-2">
            <BatteryCharging className="h-4 w-4 text-rose-500" />
            Seats
          </span>
          <input
            type="number"
            min="0"
            className="filter-pill"
            value={filters.minAvailableSeats}
            onChange={(event) => onChange({ minAvailableSeats: Number(event.target.value) || 0 })}
          />
        </label>

        <div className="flex items-center gap-2 text-sm font-medium text-slate-700">
          <span className="inline-flex shrink-0 items-center gap-2 rounded-full bg-slate-50 px-3 py-2">
            <Wifi className="h-4 w-4 text-rose-500" />
            Amenities
          </span>
          <div className="flex snap-x gap-2 overflow-x-auto">
            <button
              type="button"
              onClick={() => onChange({ amenity: "" })}
              className={`filter-chip ${!filters.amenity ? "filter-chip-active" : ""}`}
            >
              All
            </button>
            {amenityOptions.map(({ label, icon: Icon }) => (
              <button
                key={label}
                type="button"
                onClick={() => onChange({ amenity: label })}
                className={`filter-chip ${filters.amenity === label ? "filter-chip-active" : ""}`}
              >
                <Icon className="h-4 w-4" />
                {label}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
