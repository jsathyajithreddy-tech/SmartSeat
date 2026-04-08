import { Crosshair, LoaderCircle, MapPin, Search } from "lucide-react";

export default function LocationSearchBar({
  value,
  onChange,
  onSubmit,
  onUseMyLocation,
  loading,
  detectedLocationLabel,
}) {
  return (
    <div className="grid gap-3 lg:grid-cols-[minmax(0,1.55fr)_auto_auto]">
      <div className="relative flex-1">
        <MapPin className="pointer-events-none absolute left-5 top-1/2 h-4 w-4 -translate-y-1/2 text-rose-500" />
        <input
          value={value}
          onChange={(event) => onChange(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === "Enter") {
              event.preventDefault();
              onSubmit();
            }
          }}
          placeholder="Search Hyderabad, Jubilee Hills, Gachibowli..."
          className="w-full rounded-full border border-slate-200 bg-white px-12 py-4 text-sm text-slate-900 shadow-[0_18px_40px_rgba(15,23,42,0.08)] outline-none transition duration-300 placeholder:text-slate-400 focus:border-rose-300 focus:ring-4 focus:ring-rose-100"
        />
        <Search className="pointer-events-none absolute right-5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
      </div>

      <button
        type="button"
        onClick={onSubmit}
        disabled={loading}
        className="inline-flex items-center justify-center rounded-full bg-rose-600 px-6 py-3 text-sm font-semibold text-white shadow-[0_14px_28px_rgba(225,29,72,0.24)] transition duration-300 hover:-translate-y-0.5 hover:bg-rose-500 hover:shadow-[0_18px_34px_rgba(225,29,72,0.28)] active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-70"
      >
        {loading ? <LoaderCircle className="h-4 w-4 animate-spin" /> : "Search Nearby"}
      </button>

      <button
        type="button"
        onClick={onUseMyLocation}
        className="inline-flex items-center justify-center gap-2 rounded-full border border-slate-200 bg-slate-50 px-5 py-3 text-sm font-semibold text-slate-700 shadow-[0_10px_24px_rgba(15,23,42,0.05)] transition duration-300 hover:-translate-y-0.5 hover:border-rose-200 hover:bg-white active:scale-[0.98]"
      >
        <Crosshair className="h-4 w-4" />
        Use My Location
      </button>

      {detectedLocationLabel ? (
        <div className="rounded-2xl border border-slate-200 bg-slate-50/90 px-4 py-3 text-sm text-slate-500 shadow-[0_10px_24px_rgba(15,23,42,0.05)] lg:col-span-3">
          Near {detectedLocationLabel}
        </div>
      ) : null}
    </div>
  );
}
