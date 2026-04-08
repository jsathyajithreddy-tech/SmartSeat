import { useEffect, useState } from "react";
import { Rows3, Users } from "lucide-react";
import api from "../api/client.js";
import SectionHeader from "../components/SectionHeader.jsx";
import AdminTabs from "../components/AdminTabs.jsx";

export default function AdminLiveSeatsPage() {
  const [libraries, setLibraries] = useState([]);
  const [error, setError] = useState("");

  useEffect(() => {
    api
      .get("/admin/live-seats")
      .then((response) => setLibraries(response.data.libraries || []))
      .catch((requestError) =>
        setError(requestError.response?.data?.message || "Unable to load live seat monitoring.")
      );
  }, []);

  return (
    <div className="space-y-6">
      <SectionHeader
        eyebrow="Admin"
        title="Live seats"
        description="See which seats are occupied right now, how many remain available, and the active occupancy for each assigned library."
      />
      <AdminTabs />

      {error ? (
        <div className="rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-700">{error}</div>
      ) : null}

      <div className="grid gap-6 lg:grid-cols-2">
        {libraries.map((library) => (
          <div key={library.libraryId} className="rounded-[28px] border border-slate-200 bg-white p-6 shadow-[0_16px_36px_rgba(15,23,42,0.06)]">
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2 className="font-display text-2xl font-semibold text-slate-950">{library.libraryName}</h2>
                <p className="mt-1 text-sm text-slate-500">{library.city}</p>
              </div>
              <span className="rounded-full bg-rose-50 px-3 py-1 text-xs font-semibold text-rose-600">
                {library.type === "college" ? "College" : "Public"}
              </span>
            </div>

            <div className="mt-5 grid grid-cols-2 gap-4">
              <div className="rounded-2xl bg-slate-50 p-4">
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-400">Occupied</p>
                <p className="mt-2 flex items-center gap-2 text-2xl font-semibold text-slate-950">
                  <Users className="h-5 w-5 text-rose-500" />
                  {library.currentOccupancy}
                </p>
              </div>
              <div className="rounded-2xl bg-slate-50 p-4">
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-400">Available</p>
                <p className="mt-2 flex items-center gap-2 text-2xl font-semibold text-slate-950">
                  <Rows3 className="h-5 w-5 text-emerald-500" />
                  {library.availableSeats}
                </p>
              </div>
            </div>

            <div className="mt-5 flex flex-wrap gap-2">
              {library.occupiedSeats.length ? (
                library.occupiedSeats.map((seat) => (
                  <span key={seat.seatId} className="rounded-full bg-rose-50 px-3 py-1 text-xs font-semibold text-rose-700">
                    {seat.seatId}
                  </span>
                ))
              ) : (
                <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">
                  No seats currently occupied
                </span>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
