import { useMemo, useState } from "react";
import { Link, NavLink } from "react-router-dom";
import { MapPin, Search, Menu, LayoutDashboard, Ticket, LogOut, ScanLine } from "lucide-react";
import { useAuth } from "../context/AuthContext.jsx";
import { HeaderSearchProvider } from "../context/HeaderSearchContext.jsx";
import seatSyncLogo from "../assets/seatsync-logo.svg";

export default function AppShell({ children }) {
  const { user, logout, loading } = useAuth();
  const [searchConfig, setSearchConfig] = useState(null);
  const [fallbackSearch, setFallbackSearch] = useState("");

  const contextValue = useMemo(
    () => ({
      config: searchConfig,
      setConfig: setSearchConfig,
    }),
    [searchConfig]
  );

  return (
    <HeaderSearchProvider value={contextValue}>
      <div className="min-h-screen bg-transparent font-body text-slate-900">
        <header className="sticky top-0 z-50 border-b border-slate-200 bg-white/95 backdrop-blur-xl">
          <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-3 px-4 py-4 sm:px-6 lg:flex-nowrap lg:gap-4 lg:px-8">
            <Link to="/" className="group flex min-w-fit items-center gap-3">
              <img
                src={seatSyncLogo}
                alt="SeatSync"
                className="h-14 w-auto object-contain sm:h-16"
              />
            </Link>

            <div className="order-3 basis-full lg:order-none lg:flex-1">
              <div className="relative z-50 w-full">
                <Search className="pointer-events-none absolute left-4 top-1/2 z-[70] h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  value={searchConfig?.value ?? fallbackSearch}
                  onChange={(event) => {
                    if (searchConfig?.onChange) {
                      searchConfig.onChange(event.target.value);
                      return;
                    }
                    setFallbackSearch(event.target.value);
                  }}
                  onKeyDown={(event) => {
                    if (event.key === "Enter" && searchConfig?.onSubmit) {
                      event.preventDefault();
                      searchConfig.onSubmit();
                    }
                  }}
                  placeholder="Search libraries, colleges, areas, amenities..."
                  className="relative z-[60] h-12 w-full rounded-full border border-slate-200 bg-slate-50 pl-11 pr-4 text-sm text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-rose-300 focus:bg-white focus:ring-4 focus:ring-rose-100"
                />
              </div>
            </div>

            <div className="flex min-w-fit items-center justify-end gap-2">
              <button type="button" className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 shadow-[0_8px_22px_rgba(15,23,42,0.05)]">
                <MapPin className="h-4 w-4 text-rose-500" />
                Hyderabad
              </button>
              {["college_admin", "public_admin", "admin"].includes(user?.role) ? (
                <NavLink
                  to="/admin/dashboard"
                  className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 shadow-[0_8px_22px_rgba(15,23,42,0.05)] transition hover:border-rose-200 hover:text-rose-600"
                >
                  <ScanLine className="h-4 w-4 text-rose-500" />
                  <span className="hidden sm:inline">Admin</span>
                </NavLink>
              ) : null}
              {user ? (
                <NavLink
                  to="/bookings"
                  className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 shadow-[0_8px_22px_rgba(15,23,42,0.05)] transition hover:border-rose-200 hover:text-rose-600"
                >
                  <Ticket className="h-4 w-4 text-rose-500" />
                  <span className="hidden sm:inline">My Bookings</span>
                </NavLink>
              ) : null}
              {!loading &&
                (user ? (
                  <button type="button" onClick={logout} className="inline-flex items-center gap-2 rounded-full bg-rose-600 px-4 py-2 text-sm font-semibold text-white shadow-[0_10px_24px_rgba(225,29,72,0.18)]">
                    <LogOut className="h-4 w-4" />
                    <span className="hidden sm:inline">{user.name}</span>
                  </button>
                ) : (
                  <NavLink to="/auth" className="inline-flex items-center gap-2 rounded-full bg-rose-600 px-4 py-2 text-sm font-semibold text-white shadow-[0_10px_24px_rgba(225,29,72,0.18)]">
                    Sign In
                  </NavLink>
                ))}
              <button type="button" className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-700 shadow-[0_8px_22px_rgba(15,23,42,0.05)]">
                <Menu className="h-4 w-4" />
              </button>
            </div>

            <div className="hidden w-full items-center gap-2 xl:flex">
              <NavLink to="/" className="nav-link">
                Discover
              </NavLink>
              {user && (
                <NavLink to="/bookings" className="nav-link">
                  <Ticket className="h-4 w-4" />
                  My Bookings
                </NavLink>
              )}
              {user?.role !== "user" && (
                <NavLink to="/dashboard" className="nav-link">
                  <LayoutDashboard className="h-4 w-4" />
                  Dashboard
                </NavLink>
              )}
              {["college_admin", "public_admin", "admin"].includes(user?.role) && (
                <NavLink to="/admin/dashboard" className="nav-link">
                  <ScanLine className="h-4 w-4" />
                  Admin Dashboard
                </NavLink>
              )}
            </div>
          </div>
        </header>

        <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">{children}</main>
      </div>
    </HeaderSearchProvider>
  );
}
