import { useEffect, useState } from "react";
import api from "../api/client.js";
import SectionHeader from "../components/SectionHeader.jsx";

const initialForm = {
  name: "",
  description: "",
  type: "public",
  collegeName: "",
  collegeId: "",
  allowedDomains: "",
  address: "",
  city: "",
  latitude: "12.9716",
  longitude: "77.5946",
  rows: 5,
  columns: 8,
  openHour: 8,
  closeHour: 22,
  durationMinutes: 60,
  amenities: "WiFi, AC, Charging",
};

export default function OwnerDashboardPage() {
  const [analytics, setAnalytics] = useState([]);
  const [form, setForm] = useState(initialForm);
  const [message, setMessage] = useState("");

  useEffect(() => {
    api.get("/libraries/owner/analytics").then((response) => {
      setAnalytics(response.data.analytics);
    });
  }, []);

  const handleSubmit = async (event) => {
    event.preventDefault();
    const payload = {
      ...form,
      latitude: Number(form.latitude),
      longitude: Number(form.longitude),
      rows: Number(form.rows),
      columns: Number(form.columns),
      openHour: Number(form.openHour),
      closeHour: Number(form.closeHour),
      durationMinutes: Number(form.durationMinutes),
      amenities: form.amenities.split(",").map((item) => item.trim()),
      allowedDomains:
        form.type === "college"
          ? form.allowedDomains.split(",").map((item) => item.trim().toLowerCase()).filter(Boolean)
          : [],
    };
    await api.post("/libraries", payload);
    setMessage("Library created successfully.");
    setForm(initialForm);
  };

  return (
    <div className="space-y-8">
      <SectionHeader
        eyebrow="Partner Dashboard"
        title="Manage your library business"
        description="Create libraries, define seat layouts, review demand, and monitor confirmed bookings per slot."
      />

      <div className="grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
        <form onSubmit={handleSubmit} className="grid gap-4 rounded-[32px] bg-white/90 p-6 shadow-card md:grid-cols-2">
          <input className="input md:col-span-2" placeholder="Library name" value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} />
          <textarea className="input md:col-span-2 min-h-28 rounded-3xl" placeholder="Description" value={form.description} onChange={(event) => setForm({ ...form, description: event.target.value })} />
          <select className="input" value={form.type} onChange={(event) => setForm({ ...form, type: event.target.value })}>
            <option value="public">Public library</option>
            <option value="college">College library</option>
          </select>
          <input className="input" placeholder="College name" value={form.collegeName} onChange={(event) => setForm({ ...form, collegeName: event.target.value })} />
          {form.type === "college" ? (
            <>
              <input className="input" placeholder="College ID" value={form.collegeId} onChange={(event) => setForm({ ...form, collegeId: event.target.value })} />
              <input
                className="input md:col-span-2"
                placeholder="Allowed domains (comma separated)"
                value={form.allowedDomains}
                onChange={(event) => setForm({ ...form, allowedDomains: event.target.value })}
              />
            </>
          ) : null}
          <input className="input md:col-span-2" placeholder="Address" value={form.address} onChange={(event) => setForm({ ...form, address: event.target.value })} />
          <input className="input" placeholder="City" value={form.city} onChange={(event) => setForm({ ...form, city: event.target.value })} />
          <input className="input" placeholder="Amenities" value={form.amenities} onChange={(event) => setForm({ ...form, amenities: event.target.value })} />
          <input className="input" placeholder="Latitude" value={form.latitude} onChange={(event) => setForm({ ...form, latitude: event.target.value })} />
          <input className="input" placeholder="Longitude" value={form.longitude} onChange={(event) => setForm({ ...form, longitude: event.target.value })} />
          <input className="input" placeholder="Rows" value={form.rows} onChange={(event) => setForm({ ...form, rows: event.target.value })} />
          <input className="input" placeholder="Columns" value={form.columns} onChange={(event) => setForm({ ...form, columns: event.target.value })} />
          <input className="input" placeholder="Open hour" value={form.openHour} onChange={(event) => setForm({ ...form, openHour: event.target.value })} />
          <input className="input" placeholder="Close hour" value={form.closeHour} onChange={(event) => setForm({ ...form, closeHour: event.target.value })} />
          <input className="input md:col-span-2" placeholder="Slot duration (minutes)" value={form.durationMinutes} onChange={(event) => setForm({ ...form, durationMinutes: event.target.value })} />
          <button type="submit" className="rounded-full bg-ink px-5 py-3 font-semibold text-white md:col-span-2">
            Save library
          </button>
          {message ? <p className="text-sm text-emerald-600 md:col-span-2">{message}</p> : null}
        </form>

        <div className="rounded-[32px] bg-white/90 p-6 shadow-card">
          <h3 className="font-display text-2xl font-semibold text-slate-950">Realtime analytics</h3>
          <div className="mt-5 space-y-3">
            {analytics.length ? (
              analytics.map((item) => (
                <div key={`${item._id.library}-${item._id.slotDate}`} className="rounded-2xl bg-slate-50 p-4">
                  <p className="text-sm font-semibold text-slate-800">{item._id.slotDate}</p>
                  <p className="mt-1 text-sm text-slate-600">
                    {item.bookings} bookings confirmed • {item.seats} seats reserved
                  </p>
                </div>
              ))
            ) : (
              <p className="text-sm text-slate-500">No booking analytics yet. Create a library and start taking reservations.</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
