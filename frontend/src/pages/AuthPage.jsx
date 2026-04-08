import { useState } from "react";
import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";

export default function AuthPage() {
  const location = useLocation();
  const { user, authenticate } = useAuth();
  const [mode, setMode] = useState("login");
  const [error, setError] = useState("");
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    role: "user",
  });

  const requestedRedirectPath = new URLSearchParams(location.search).get("redirect");
  const redirectPath =
    requestedRedirectPath ||
    (["college_admin", "public_admin", "admin"].includes(user?.role)
      ? "/admin/dashboard"
      : "/");

  if (user) {
    return <Navigate to={redirectPath} replace />;
  }

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    try {
      await authenticate(mode === "login" ? "login" : "signup", form);
    } catch (requestError) {
      setError(requestError.response?.data?.message || "Unable to authenticate.");
    }
  };

  return (
    <div className="mx-auto max-w-5xl rounded-[36px] bg-white/85 shadow-card lg:grid lg:grid-cols-[0.95fr_1.05fr]">
      <div className="rounded-[36px] bg-ink px-8 py-10 text-white">
        <p className="text-sm font-semibold uppercase tracking-[0.25em] text-orange-300">SeatSync Access</p>
        <h1 className="mt-4 font-display text-4xl font-semibold">One account for readers, library partners, and admins.</h1>
        <p className="mt-4 text-sm text-slate-300">
          JWT sessions persist across reloads, passwords are hashed, and role-aware routes keep each workspace secure.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-5 px-8 py-10">
        <div className="flex rounded-full bg-slate-100 p-1">
          {["login", "signup"].map((value) => (
            <button
              key={value}
              type="button"
              onClick={() => setMode(value)}
              className={`flex-1 rounded-full px-4 py-2 text-sm font-semibold capitalize ${mode === value ? "bg-ink text-white" : "text-slate-600"}`}
            >
              {value}
            </button>
          ))}
        </div>

        {mode === "signup" ? (
          <input
            placeholder="Full name"
            className="input"
            value={form.name}
            onChange={(event) => setForm({ ...form, name: event.target.value })}
          />
        ) : null}

        <input
          placeholder="Email"
          className="input"
          value={form.email}
          onChange={(event) => setForm({ ...form, email: event.target.value })}
        />
        <input
          type="password"
          placeholder="Password"
          className="input"
          value={form.password}
          onChange={(event) => setForm({ ...form, password: event.target.value })}
        />

        {mode === "signup" ? (
          <select className="input" value={form.role} onChange={(event) => setForm({ ...form, role: event.target.value })}>
            <option value="user">User</option>
            <option value="owner">Library Owner</option>
          </select>
        ) : null}

        {error ? <p className="text-sm text-rose-500">{error}</p> : null}

        <button type="submit" className="w-full rounded-full bg-orange-500 px-5 py-3 font-semibold text-white">
          {mode === "login" ? "Sign in" : "Create account"}
        </button>
      </form>
    </div>
  );
}
