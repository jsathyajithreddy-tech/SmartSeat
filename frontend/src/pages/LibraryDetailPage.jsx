import { useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { BadgeCheck, Clock3, MapPin, Sparkles, Star } from "lucide-react";
import api from "../api/client.js";
import SectionHeader from "../components/SectionHeader.jsx";
import SeatGrid from "../components/SeatGrid.jsx";
import ReviewList from "../components/ReviewList.jsx";
import LibraryImage from "../components/LibraryImage.jsx";
import { useSocket } from "../hooks/useSocket.js";
import { useAuth } from "../context/AuthContext.jsx";

const today = new Date().toISOString().split("T")[0];
const getEmailDomain = (email = "") => String(email).split("@")[1]?.toLowerCase() || "";

export default function LibraryDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const socket = useSocket();
  const { user } = useAuth();
  const [library, setLibrary] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [selectedSeats, setSelectedSeats] = useState([]);
  const [occupiedSeats, setOccupiedSeats] = useState({});
  const [slotDate, setSlotDate] = useState(today);
  const [timeSlotLabel, setTimeSlotLabel] = useState("");
  const [bookingState, setBookingState] = useState({ loading: false, message: "", qrCode: "" });

  useEffect(() => {
    api.get(`/libraries/${id}`, { params: { slotDate, timeSlotLabel } }).then((response) => {
      setLibrary(response.data.library);
      setReviews(response.data.reviews);
      setTimeSlotLabel((current) => current || response.data.library.timeSlots?.[0]?.label || "");
    });
  }, [id, slotDate, timeSlotLabel]);

  useEffect(() => {
    if (!timeSlotLabel) return;
    api
      .get(`/bookings/library/${id}`, { params: { slotDate, timeSlotLabel } })
      .then((response) => {
        setOccupiedSeats(
          response.data.seats.reduce((map, seat) => {
            map[seat.seatId] = { status: seat.status === "confirmed" ? "booked" : "locked" };
            return map;
          }, {})
        );
      });
  }, [id, slotDate, timeSlotLabel]);

  useEffect(() => {
    setSelectedSeats([]);
  }, [slotDate, timeSlotLabel]);

  useEffect(() => {
    if (!socket || !id) return;
    socket.emit("library:join", id);

    const handleUpdate = (payload) => {
      if (payload.libraryId !== id || payload.slotDate !== slotDate || payload.timeSlotLabel !== timeSlotLabel) return;
      setOccupiedSeats(
        payload.seatMap.reduce((map, seat) => {
          map[seat.seatId] = { status: seat.status === "confirmed" ? "booked" : "locked" };
          return map;
        }, {})
      );
      setSelectedSeats((current) =>
        current.filter((seatId) => !payload.seatMap.some((seat) => seat.seatId === seatId))
      );
    };

    socket.on("seats:update", handleUpdate);
    return () => socket.off("seats:update", handleUpdate);
  }, [socket, id, slotDate, timeSlotLabel]);

  const slotEndsAt = useMemo(() => {
    if (!timeSlotLabel) return "";
    const endTime = timeSlotLabel.split(" - ")[1];
    return `${slotDate}T${endTime}:00`;
  }, [slotDate, timeSlotLabel]);

  const toggleSeat = (seatId) => {
    if (occupiedSeats[seatId]) {
      return;
    }

    setSelectedSeats((current) =>
      current.includes(seatId) ? current.filter((item) => item !== seatId) : [...current, seatId]
    );
  };

  const handleBooking = async () => {
    if (!library?._id) {
      setBookingState({
        loading: false,
        message: "Library details are still loading. Please try again.",
        qrCode: "",
      });
      return;
    }

    if (!slotDate) {
      setBookingState({
        loading: false,
        message: "Please select a booking date.",
        qrCode: "",
      });
      return;
    }

    if (!timeSlotLabel) {
      setBookingState({
        loading: false,
        message: "Please select a time slot.",
        qrCode: "",
      });
      return;
    }

    if (!selectedSeats.length) {
      setBookingState({
        loading: false,
        message: "Please select at least one seat.",
        qrCode: "",
      });
      return;
    }

    if (!user) {
      navigate(`/auth?redirect=/libraries/${id}`);
      return;
    }

    if (library.type === "college") {
      const emailDomain = getEmailDomain(user.email);
      if (!emailDomain || !library.allowedDomains?.includes(emailDomain)) {
        setBookingState({
          loading: false,
          message: "Please sign in with your valid college email ID.",
          qrCode: "",
        });
        return;
      }
    }

    setBookingState({ loading: true, message: "", qrCode: "" });

    try {
      const lockResponse = await api.post("/bookings/lock", {
        libraryId: id,
        seatIds: selectedSeats,
        slotDate,
        timeSlotLabel,
        slotEndsAt,
      });
      const confirmResponse = await api.post("/bookings/confirm", {
        bookingId: lockResponse.data.booking._id,
      });

      setBookingState({
        loading: false,
        message: `Seats ${selectedSeats.join(", ")} confirmed for ${timeSlotLabel}.`,
        qrCode: confirmResponse.data.booking.qrCode,
      });
      setSelectedSeats([]);
      setTimeout(() => {
        navigate("/bookings");
      }, 1200);
    } catch (error) {
      setBookingState({
        loading: false,
        message: error.response?.data?.message || "Unable to confirm booking.",
        qrCode: "",
      });
    }
  };

  if (!library) {
    return <div className="bg-white border border-gray-200 shadow-sm rounded-xl p-8">Loading library...</div>;
  }

  return (
    <div className="space-y-8">
      <section className="grid gap-6 bg-white border border-gray-200 shadow-sm rounded-xl p-4 lg:grid-cols-[1.15fr_0.85fr] lg:p-8">
        <LibraryImage
          library={library}
          alt={`${library.name} banner`}
          className="rounded-xl aspect-[16/9] lg:aspect-auto lg:min-h-[360px]"
          priority
          imageClassName="w-full h-full object-cover"
          overlayClassName="bg-black/30"
        >
          <div className="flex h-full flex-col justify-end p-6 text-white lg:p-8">
            <p className="text-sm font-semibold uppercase tracking-[0.25em] text-white/80">{library.city}</p>
            <h1 className="mt-3 font-display text-4xl font-semibold tracking-tight lg:text-5xl">{library.name}</h1>
            <p className="mt-4 max-w-2xl text-sm leading-6 text-white/90">{library.description}</p>
            <div className="mt-5 flex flex-wrap gap-3 text-sm text-white">
              <span className="rounded-lg border border-white/30 bg-black/20 px-4 py-2">
                <BadgeCheck className="mr-2 inline h-4 w-4" />
                {library.type === "college" ? "College Library" : "Public Library"}
              </span>
              <span className="rounded-lg border border-white/30 bg-black/20 px-4 py-2">
                <MapPin className="mr-2 inline h-4 w-4" />
                {library.address}
              </span>
              <span className="rounded-lg border border-white/30 bg-black/20 px-4 py-2">
                <Star className="mr-2 inline h-4 w-4" />
                {library.ratingAverage?.toFixed(1)} ({library.ratingsCount} reviews)
              </span>
              <span className="rounded-lg border border-white/30 bg-black/20 px-4 py-2">
                <Clock3 className="mr-2 inline h-4 w-4" />
                {library.openStatus ? "Open" : "Closed"}
              </span>
            </div>
          </div>
        </LibraryImage>

        <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
          <p className="text-sm font-semibold uppercase tracking-[0.2em] text-gray-500">Smart Recommendation</p>
          <h3 className="mt-3 font-display text-2xl font-semibold text-gray-900">Best fit right now</h3>
          <p className="mt-3 text-sm text-gray-500">
            {library.availableSeatsCount} seats are currently available for the selected slot, making this a strong choice for a quiet study session.
          </p>
          {library.type === "college" ? (
            <div className="mt-4 rounded-xl border border-blue-100 bg-blue-50 px-4 py-3 text-sm text-blue-700">
              College Verified Access
              {library.collegeName ? ` • ${library.collegeName}` : ""}
            </div>
          ) : null}
          <div className="mt-4 flex flex-wrap gap-2">
            {(library.amenities || []).map((amenity) => (
              <span key={amenity} className="rounded-lg bg-gray-100 px-3 py-2 text-xs font-medium text-gray-700">
                <Sparkles className="mr-1 inline h-3 w-3 text-gray-500" />
                {amenity}
              </span>
            ))}
          </div>
        </div>
      </section>

      <section className="grid gap-8 lg:grid-cols-[1.2fr_0.8fr]">
        <div className="space-y-6">
          <SectionHeader
            eyebrow="BookMyShow-style seat selection"
            title="Pick your slot and reserve seats"
            description="Seats turn red when booked, gray while locked, and yellow while selected."
          />

          <div className="grid gap-4 bg-white border border-gray-200 shadow-sm rounded-xl p-5 md:grid-cols-2">
            <label className="space-y-2 text-sm font-medium text-gray-900">
              Date
              <input type="date" className="input" value={slotDate} onChange={(event) => setSlotDate(event.target.value)} />
            </label>
            <label className="space-y-2 text-sm font-medium text-gray-900">
              Time Slot
              <select className="input" value={timeSlotLabel} onChange={(event) => setTimeSlotLabel(event.target.value)}>
                {library.timeSlots.map((slot) => (
                  <option key={slot.label} value={slot.label}>
                    {slot.label}
                  </option>
                ))}
              </select>
            </label>
          </div>

          <SeatGrid
            seats={library.seatLayout.seats}
            occupiedSeats={occupiedSeats}
            selectedSeats={selectedSeats}
            onToggleSeat={toggleSeat}
          />
        </div>

        <aside className="space-y-6">
          <div className="bg-white border border-gray-200 shadow-sm rounded-xl p-6">
            <h3 className="font-display text-2xl font-semibold text-gray-900">Booking summary</h3>
            <p className="mt-4 text-sm text-gray-500">Selected seats: {selectedSeats.length ? selectedSeats.join(", ") : "None selected"}</p>
            <p className="mt-2 text-sm text-gray-500">Slot: {timeSlotLabel || "Choose a slot"}</p>
            {library.type === "college" ? (
              <p className="mt-2 text-sm text-blue-700">
                College Verified Access
                {library.allowedDomains?.length ? ` • Use an approved college email domain to book` : ""}
              </p>
            ) : null}
            <button
              type="button"
              onClick={handleBooking}
              disabled={!selectedSeats.length || bookingState.loading}
              className="relative z-20 mt-6 w-full rounded-lg bg-rose-600 px-4 py-3 text-white shadow-[0_14px_28px_rgba(225,29,72,0.18)] transition hover:bg-rose-500 disabled:cursor-not-allowed disabled:bg-gray-300 disabled:shadow-none"
            >
              {bookingState.loading ? "Booking seats..." : user ? "Confirm booking" : "Sign in to book"}
            </button>
            {bookingState.message ? <p className="mt-4 text-sm text-gray-500">{bookingState.message}</p> : null}
            {bookingState.qrCode ? (
              <img src={bookingState.qrCode} alt="Booking QR code" className="mt-4 w-full rounded-xl border border-gray-200 bg-white p-4" />
            ) : null}
          </div>

          <div>
            <SectionHeader eyebrow="Community" title="Ratings and reviews" />
            <ReviewList reviews={reviews} />
          </div>
        </aside>
      </section>
    </div>
  );
}
