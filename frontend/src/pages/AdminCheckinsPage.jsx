import { useEffect, useState } from "react";
import { AlertTriangle, BadgeCheck, Clock3 } from "lucide-react";
import api from "../api/client.js";
import SectionHeader from "../components/SectionHeader.jsx";
import AdminTabs from "../components/AdminTabs.jsx";

export default function AdminCheckinsPage() {
  const [rows, setRows] = useState([]);
  const [error, setError] = useState("");

  useEffect(() => {
    api
      .get("/admin/checkins")
      .then((response) => setRows(response.data.students || []))
      .catch((requestError) =>
        setError(requestError.response?.data?.message || "Unable to load check-in table.")
      );
  }, []);

  return (
    <div className="space-y-6">
      <SectionHeader
        eyebrow="Admin"
        title="Student monitoring"
        description="Track who is inside, who checked in today, overstays, and no-show students in real time."
      />
      <AdminTabs />

      {error ? (
        <div className="rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-700">{error}</div>
      ) : null}

      <div className="overflow-hidden rounded-[28px] border border-slate-200 bg-white shadow-[0_16px_36px_rgba(15,23,42,0.06)]">
        <div className="hide-scrollbar overflow-x-auto">
          <table className="min-w-full text-left">
            <thead className="bg-slate-50">
              <tr className="text-xs uppercase tracking-[0.18em] text-slate-400">
                <th className="px-5 py-4">Student</th>
                <th className="px-5 py-4">Seat</th>
                <th className="px-5 py-4">Library</th>
                <th className="px-5 py-4">Check-in</th>
                <th className="px-5 py-4">Expected Exit</th>
                <th className="px-5 py-4">Status</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row.id} className="border-t border-slate-200">
                  <td className="px-5 py-4">
                    <p className="font-semibold text-slate-900">{row.studentName}</p>
                    <p className="text-sm text-slate-500">{row.studentEmail}</p>
                  </td>
                  <td className="px-5 py-4 text-sm font-semibold text-slate-900">{row.seat}</td>
                  <td className="px-5 py-4 text-sm text-slate-600">{row.libraryName}</td>
                  <td className="px-5 py-4 text-sm text-slate-600">
                    {row.checkInTime ? new Date(row.checkInTime).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }) : "Not checked in"}
                  </td>
                  <td className="px-5 py-4 text-sm text-slate-600">
                    {row.expectedExit ? new Date(row.expectedExit).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }) : "--"}
                  </td>
                  <td className="px-5 py-4">
                    <div className="flex flex-wrap gap-2">
                      <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-700">{row.status}</span>
                      {row.noShow ? (
                        <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-700">
                          <AlertTriangle className="h-3.5 w-3.5" />
                          No-show
                        </span>
                      ) : null}
                      {row.overstayed ? (
                        <span className="inline-flex items-center gap-1 rounded-full bg-rose-50 px-3 py-1 text-xs font-semibold text-rose-700">
                          <Clock3 className="h-3.5 w-3.5" />
                          Overstayed
                        </span>
                      ) : null}
                      {row.checkInTime && !row.overstayed && !row.noShow ? (
                        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">
                          <BadgeCheck className="h-3.5 w-3.5" />
                          Inside
                        </span>
                      ) : null}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
