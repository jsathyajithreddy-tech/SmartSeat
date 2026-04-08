import { useCallback, useEffect, useMemo, useState } from "react";
import { CalendarDays, CheckCircle2, Download, QrCode, Ticket, XCircle } from "lucide-react";
import api from "../api/client.js";
import SectionHeader from "../components/SectionHeader.jsx";

const STATUS_STYLES = {
  upcoming: "bg-sky-50 text-sky-700 ring-1 ring-sky-100",
  active: "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-100",
  completed: "bg-violet-50 text-violet-700 ring-1 ring-violet-100",
  missed: "bg-amber-50 text-amber-700 ring-1 ring-amber-100",
  cancelled: "bg-rose-50 text-rose-700 ring-1 ring-rose-100",
  pending: "bg-slate-100 text-slate-700 ring-1 ring-slate-200",
};

const formatDate = (dateString) =>
  new Intl.DateTimeFormat("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(new Date(`${dateString}T00:00:00`));

const downloadQrCode = (booking) => {
  const link = document.createElement("a");
  link.href = booking.qrCode;
  link.download = `${booking.bookingId}.png`;
  link.click();
};

function BookingCard({ booking, onCancel, onViewQr, cancellingId }) {
  const isCancelling = cancellingId === booking.bookingMongoId;
  const statusTone = STATUS_STYLES[booking.status] || STATUS_STYLES.pending;

  return (
    <article className="rounded-[28px] border border-slate-200 bg-white p-6 shadow-[0_16px_36px_rgba(15,23,42,0.06)]">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="space-y-2">
          <span className="inline-flex items-center gap-2 rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold uppercase tracking-[0.2em] text-slate-600">
            <Ticket className="h-3.5 w-3.5" />
            {booking.bookingId}
          </span>
          <h3 className="font-display text-2xl font-semibold text-slate-950">{booking.library?.name}</h3>
          <p className="text-sm text-slate-500">{booking.library?.address}</p>
        </div>
        <span className={`inline-flex rounded-full px-3 py-1.5 text-xs font-semibold ${statusTone}`}>
          {booking.statusLabel}
        </span>
      </div>

      <div className="mt-6 grid gap-4 md:grid-cols-[1fr_180px]">
        <div className="grid gap-3 sm:grid-cols-2">
          <div className="rounded-2xl bg-slate-50 p-4">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-400">Seat Number</p>
            <p className="mt-2 text-lg font-semibold text-slate-900">{booking.seatNumber}</p>
          </div>
          <div className="rounded-2xl bg-slate-50 p-4">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-400">Date</p>
            <p className="mt-2 text-lg font-semibold text-slate-900">{formatDate(booking.slotDate)}</p>
          </div>
          <div className="rounded-2xl bg-slate-50 p-4">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-400">Slot Time</p>
            <p className="mt-2 text-lg font-semibold text-slate-900">{booking.timeSlotLabel}</p>
          </div>
          <div className="rounded-2xl bg-slate-50 p-4">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-400">Check-in Info</p>
            <p className="mt-2 text-sm font-medium text-slate-700">
              {booking.checkedInAt
                ? `Checked in at ${new Intl.DateTimeFormat("en-IN", {
                    hour: "2-digit",
                    minute: "2-digit",
                    day: "numeric",
                    month: "short",
                  }).format(new Date(booking.checkedInAt))}`
                : booking.canCheckIn
                  ? "Check-in available at library gate"
                  : "QR not used yet"}
            </p>
          </div>
        </div>

        <div className="rounded-[24px] border border-slate-200 bg-slate-50 p-4">
          <img
            src={booking.qrCode}
            alt={`QR code for ${booking.bookingId}`}
            className="mx-auto h-36 w-36 rounded-2xl border border-slate-200 bg-white p-3"
          />
          <div className="mt-4 grid gap-2">
            <button
              type="button"
              onClick={() => downloadQrCode(booking)}
              className="inline-flex items-center justify-center gap-2 rounded-full border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 transition hover:border-rose-200 hover:text-rose-600"
            >
              <Download className="h-4 w-4" />
              Download QR
            </button>
            <button
              type="button"
              onClick={() => onViewQr(booking)}
              className="inline-flex items-center justify-center gap-2 rounded-full bg-rose-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-rose-500"
            >
              <QrCode className="h-4 w-4" />
              View Full QR
            </button>
          </div>
        </div>
      </div>

      <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 pt-5">
        <div className="flex flex-wrap items-center gap-2 text-sm text-slate-500">
          <CalendarDays className="h-4 w-4 text-rose-500" />
          {booking.library?.city}
        </div>

        {booking.canCancel ? (
          <button
            type="button"
            onClick={() => onCancel(booking)}
            disabled={isCancelling}
            className="inline-flex items-center gap-2 rounded-full border border-rose-200 bg-rose-50 px-4 py-2 text-sm font-semibold text-rose-600 transition hover:bg-rose-100 disabled:cursor-not-allowed disabled:opacity-70"
          >
            <XCircle className="h-4 w-4" />
            {isCancelling ? "Cancelling..." : "Cancel Booking"}
          </button>
        ) : (
          <span className="inline-flex items-center gap-2 rounded-full bg-slate-100 px-4 py-2 text-sm font-medium text-slate-500">
            <CheckCircle2 className="h-4 w-4" />
            {booking.checkedInAt ? "Entry verified" : "Booking locked in history"}
          </span>
        )}
      </div>
    </article>
  );
}

export default function BookingsPage() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [feedback, setFeedback] = useState("");
  const [selectedQrBooking, setSelectedQrBooking] = useState(null);
  const [cancellingId, setCancellingId] = useState("");

  const loadBookings = useCallback(async () => {
    setLoading(true);
    setFeedback("");

    try {
      const response = await api.get("/bookings/me");
      setBookings(response.data.bookings || []);
    } catch (error) {
      setFeedback(error.response?.data?.message || "Unable to load your bookings right now.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadBookings();
  }, [loadBookings]);

  const currentBookings = useMemo(
    () => bookings.filter((booking) => booking.bucket === "current"),
    [bookings]
  );
  const historyBookings = useMemo(
    () => bookings.filter((booking) => booking.bucket === "history"),
    [bookings]
  );

  const handleCancelBooking = async (booking) => {
    setCancellingId(booking.bookingMongoId);
    setFeedback("");

    try {
      await api.patch(`/bookings/${booking.bookingMongoId}/cancel`);
      await loadBookings();
    } catch (error) {
      setFeedback(error.response?.data?.message || "Unable to cancel this booking.");
    } finally {
      setCancellingId("");
    }
  };

  return (
    <div className="space-y-8">
      <SectionHeader
        eyebrow="Bookings"
        title="Your bookings and QR check-ins"
        description="Track upcoming reservations, active check-ins, and booking history with individual QR codes for every seat."
      />

      {feedback ? (
        <div className="rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-700">
          {feedback}
        </div>
      ) : null}

      <section className="space-y-5">
        <div className="flex items-end justify-between gap-4">
          <div>
            <h2 className="font-display text-2xl font-semibold text-slate-950">Current Bookings</h2>
            <p className="mt-1 text-sm text-slate-500">Upcoming and active bookings stay here until they are checked in or completed.</p>
          </div>
          <span className="inline-flex rounded-full bg-rose-50 px-4 py-2 text-sm font-semibold text-rose-600">
            {currentBookings.length} active cards
          </span>
        </div>

        {loading ? (
          <div className="grid gap-5 lg:grid-cols-2">
            {Array.from({ length: 2 }).map((_, index) => (
              <div key={index} className="h-[320px] rounded-[28px] bg-slate-100" />
            ))}
          </div>
        ) : currentBookings.length ? (
          <div className="grid gap-5 lg:grid-cols-2">
            {currentBookings.map((booking) => (
              <BookingCard
                key={booking._id}
                booking={booking}
                onCancel={handleCancelBooking}
                onViewQr={setSelectedQrBooking}
                cancellingId={cancellingId}
              />
            ))}
          </div>
        ) : (
          <div className="rounded-[28px] border border-slate-200 bg-white px-6 py-12 text-center text-sm text-slate-500 shadow-[0_16px_36px_rgba(15,23,42,0.06)]">
            No current bookings yet. Once you confirm a seat, its QR and live status will show up here.
          </div>
        )}
      </section>

      <section className="space-y-5">
        <div className="flex items-end justify-between gap-4">
          <div>
            <h2 className="font-display text-2xl font-semibold text-slate-950">Booking History</h2>
            <p className="mt-1 text-sm text-slate-500">Completed, missed, and cancelled bookings are automatically moved to history.</p>
          </div>
          <span className="inline-flex rounded-full bg-slate-100 px-4 py-2 text-sm font-semibold text-slate-600">
            {historyBookings.length} saved records
          </span>
        </div>

        {loading ? null : historyBookings.length ? (
          <div className="grid gap-5 lg:grid-cols-2">
            {historyBookings.map((booking) => (
              <BookingCard
                key={booking._id}
                booking={booking}
                onCancel={handleCancelBooking}
                onViewQr={setSelectedQrBooking}
                cancellingId={cancellingId}
              />
            ))}
          </div>
        ) : (
          <div className="rounded-[28px] border border-slate-200 bg-white px-6 py-12 text-center text-sm text-slate-500 shadow-[0_16px_36px_rgba(15,23,42,0.06)]">
            Your completed and past bookings will appear here once a study session finishes.
          </div>
        )}
      </section>

      {selectedQrBooking ? (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/50 px-4 py-8 backdrop-blur-sm">
          <div className="w-full max-w-lg rounded-[32px] bg-white p-6 shadow-[0_24px_70px_rgba(15,23,42,0.22)]">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-400">Full QR</p>
                <h3 className="mt-2 font-display text-2xl font-semibold text-slate-950">{selectedQrBooking.bookingId}</h3>
                <p className="mt-1 text-sm text-slate-500">
                  {selectedQrBooking.library?.name} • Seat {selectedQrBooking.seatNumber}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedQrBooking(null)}
                className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-slate-200 text-slate-500 transition hover:border-rose-200 hover:text-rose-600"
              >
                <XCircle className="h-5 w-5" />
              </button>
            </div>

            <img
              src={selectedQrBooking.qrCode}
              alt={`Full QR for ${selectedQrBooking.bookingId}`}
              className="mx-auto mt-6 h-72 w-72 rounded-[28px] border border-slate-200 bg-white p-5"
            />

            <div className="mt-6 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => downloadQrCode(selectedQrBooking)}
                className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 transition hover:border-rose-200 hover:text-rose-600"
              >
                <Download className="h-4 w-4" />
                Download QR
              </button>
              <button
                type="button"
                onClick={() => setSelectedQrBooking(null)}
                className="inline-flex items-center gap-2 rounded-full bg-rose-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-rose-500"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
