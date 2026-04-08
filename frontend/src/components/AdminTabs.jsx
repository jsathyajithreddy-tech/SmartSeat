import { NavLink } from "react-router-dom";
import { LayoutDashboard, ScanLine, Rows3, Users } from "lucide-react";

const items = [
  { to: "/admin/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { to: "/admin/scan", label: "Scan", icon: ScanLine },
  { to: "/admin/checkins", label: "Check-ins", icon: Users },
  { to: "/admin/live-seats", label: "Live Seats", icon: Rows3 },
];

export default function AdminTabs() {
  return (
    <div className="hide-scrollbar flex gap-3 overflow-x-auto rounded-[28px] border border-slate-200 bg-white/90 p-3 shadow-[0_16px_34px_rgba(15,23,42,0.06)]">
      {items.map(({ to, label, icon: Icon }) => (
        <NavLink
          key={to}
          to={to}
          className={({ isActive }) =>
            `inline-flex shrink-0 items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold transition ${
              isActive
                ? "bg-rose-600 text-white shadow-[0_12px_24px_rgba(225,29,72,0.18)]"
                : "bg-white text-slate-600 hover:-translate-y-0.5 hover:text-rose-600"
            }`
          }
        >
          <Icon className="h-4 w-4" />
          {label}
        </NavLink>
      ))}
    </div>
  );
}
