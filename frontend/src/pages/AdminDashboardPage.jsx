import { useEffect, useState } from "react";
import { BarChart3, Building2, ScanLine, Users } from "lucide-react";
import { Link } from "react-router-dom";
import api from "../api/client.js";
import SectionHeader from "../components/SectionHeader.jsx";
import AdminTabs from "../components/AdminTabs.jsx";

const metricCards = [
  { key: "currentStudents", label: "Current Students", icon: Users },
  { key: "checkedInToday", label: "Checked In Today", icon: ScanLine },
  { key: "seatsOccupied", label: "Seats Occupied", icon: Building2 },
  { key: "availableSeats", label: "Available Seats", icon: BarChart3 },
];

export default function AdminDashboardPage() {
  const [data, setData] = useState({ metrics: {}, libraries: [], peakHours: [] });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    api
      .get("/admin/dashboard")
      .then((response) => setData(response.data))
      .catch((requestError) =>
        setError(requestError.response?.data?.message || "Unable to load admin dashboard.")
      )
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="space-y-6">
      <SectionHeader
        eyebrow="Admin"
        title="Check-in command center"
        description="Monitor occupancy, student entry flow, and live library activity for your assigned SeatSync libraries."
      />
      <AdminTabs />

      {error ? (
        <div className="rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-700">{error}</div>
      ) : null}

      <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
        {metricCards.map(({ key, label, icon: Icon }) => (
          <div key={key} className="rounded-[28px] border border-slate-200 bg-white p-5 shadow-[0_16px_36px_rgba(15,23,42,0.06)]">
            <div className="flex items-center justify-between">
              <p className="text-xs font-semibold uppercase tracking-[0.22em] text-slate-400">{label}</p>
              <Icon className="h-5 w-5 text-rose-500" />
            </div>
            <p className="mt-4 font-display text-3xl font-semibold text-slate-950">
              {loading ? "--" : data.metrics[key] ?? 0}
            </p>
          </div>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
        <div className="rounded-[28px] border border-slate-200 bg-white p-6 shadow-[0_16px_36px_rgba(15,23,42,0.06)]">
          <div className="flex items-center justify-between gap-4">
            <div>
              <h2 className="font-display text-2xl font-semibold text-slate-950">Peak hours chart</h2>
              <p className="mt-1 text-sm text-slate-500">Live view of today’s busiest check-in windows.</p>
            </div>
            <Link to="/admin/scan" className="rounded-full bg-rose-600 px-4 py-2 text-sm font-semibold text-white">
              Open Scanner
            </Link>
          </div>

          <div className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-4">
            {(data.peakHours.length ? data.peakHours : [{ hour: "No data", count: 0 }]).map((item) => (
              <div key={item.hour} className="rounded-2xl bg-slate-50 p-4">
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-400">{item.hour}</p>
                <div className="mt-4 h-28 rounded-2xl bg-white p-3 shadow-[inset_0_0_0_1px_rgba(226,232,240,0.8)]">
                  <div
                    className="flex h-full items-end rounded-xl bg-gradient-to-t from-rose-600 to-pink-400"
                    style={{ width: "100%", height: `${Math.max((item.count || 0) * 18, 12)}px` }}
                  />
                </div>
                <p className="mt-3 text-sm font-semibold text-slate-900">{item.count} entries</p>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-[28px] border border-slate-200 bg-white p-6 shadow-[0_16px_36px_rgba(15,23,42,0.06)]">
          <h2 className="font-display text-2xl font-semibold text-slate-950">Assigned libraries</h2>
          <div className="mt-5 space-y-4">
            {data.libraries.map((library) => (
              <div key={library._id} className="rounded-2xl bg-slate-50 p-4">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="font-semibold text-slate-900">{library.name}</p>
                    <p className="mt-1 text-sm text-slate-500">{library.city}</p>
                  </div>
                  <span className="rounded-full bg-rose-50 px-3 py-1 text-xs font-semibold text-rose-600">
                    {library.adminType === "college" ? "College Admin" : "Public Admin"}
                  </span>
                </div>
                <div className="mt-4 flex flex-wrap gap-2">
                  <span className="pill">Occupancy {library.currentOccupancy}/{library.totalSeats}</span>
                  <span className="pill">{library.allowedScannerAccess ? "Scanner Enabled" : "Scanner Disabled"}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
