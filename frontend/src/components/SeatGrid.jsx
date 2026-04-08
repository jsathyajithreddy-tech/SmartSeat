const seatStyles = {
  available: "bg-emerald-500 hover:bg-emerald-600 text-white",
  booked: "bg-rose-500 text-white cursor-not-allowed",
  selected: "bg-amber-400 hover:bg-amber-500 text-slate-950",
  locked: "bg-slate-400 text-white cursor-not-allowed",
};

export default function SeatGrid({ seats, occupiedSeats, selectedSeats, onToggleSeat }) {
  return (
    <div className="rounded-[28px] border border-white/60 bg-slate-950 p-6 text-white shadow-card">
      <div className="mx-auto mb-6 w-2/3 rounded-full bg-gradient-to-r from-orange-400 via-amber-200 to-orange-400 px-6 py-2 text-center text-sm font-semibold uppercase tracking-[0.3em] text-slate-950">
        Reading Zone
      </div>

      <div className="space-y-3">
        {Object.entries(
          seats.reduce((rows, seat) => {
            rows[seat.row] = rows[seat.row] || [];
            rows[seat.row].push(seat);
            return rows;
          }, {})
        ).map(([rowLabel, rowSeats]) => (
          <div key={rowLabel} className="flex items-center gap-3">
            <div className="w-6 text-xs font-semibold text-slate-300">{rowLabel}</div>
            <div className="grid flex-1 grid-cols-4 gap-2 sm:grid-cols-6 md:grid-cols-8">
              {rowSeats.map((seat) => {
                const occupied = occupiedSeats[seat.seatId];
                const selected = selectedSeats.includes(seat.seatId);
                const status = selected ? "selected" : occupied?.status || "available";

                return (
                  <button
                    key={seat.seatId}
                    type="button"
                    disabled={Boolean(occupied)}
                    onClick={() => onToggleSeat(seat.seatId)}
                    className={`rounded-xl px-3 py-3 text-xs font-semibold transition ${seatStyles[status]}`}
                  >
                    {seat.seatId}
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </div>

      <div className="mt-6 flex flex-wrap gap-3 text-xs">
        {[
          ["Available", seatStyles.available],
          ["Booked", seatStyles.booked],
          ["Selected", seatStyles.selected],
          ["Locked", seatStyles.locked],
        ].map(([label, style]) => (
          <div key={label} className="flex items-center gap-2">
            <span className={`h-4 w-4 rounded ${style}`} />
            {label}
          </div>
        ))}
      </div>
    </div>
  );
}
