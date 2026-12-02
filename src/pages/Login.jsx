import { useState } from "react";
import { Link, Navigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";

const input =
  "mt-2 w-full rounded-2xl border border-zinc-200 bg-white px-4 py-3 text-sm focus:border-accent focus:outline-none";

// Login page: email + password.
export default function Login() {
  const { user, login } = useAuth();
  const location = useLocation();
  const from = location.state?.from || "/";
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [show, setShow] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  if (user) return <Navigate to={from} replace />;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email.trim() || !password) {
      setError("Please enter your email and password.");
      return;
    }
    setBusy(true);
    const res = await login(email, password);
    if (!res.ok) setError(res.error);
    setBusy(false);
  };

  return (
    <main className="mx-auto max-w-md pb-6">
      <div className="mt-6 rounded-3xl bg-white p-6 shadow-lg ring-1 ring-zinc-100">
        <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-accent text-sm font-bold text-white">LSF</div>
        <h2 className="mt-4 text-2xl font-bold text-zinc-900">Welcome back</h2>
        <p className="mt-1 text-sm text-zinc-500">Log in to post services, save favorites and leave reviews.</p>
        {location.state?.message && (
          <p className="mt-3 rounded-2xl bg-amber-50 px-4 py-2 text-sm text-amber-700">{location.state.message}</p>
        )}
        <form onSubmit={handleSubmit} className="mt-5 grid gap-4">
          <label className="text-xs font-semibold text-zinc-600">
            Email
            <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} className={input} placeholder="you@example.com" autoComplete="email" />
          </label>
          <label className="text-xs font-semibold text-zinc-600">
            Password
            <div className="relative">
              <input type={show ? "text" : "password"} value={password} onChange={(e) => setPassword(e.target.value)} className={input} placeholder="Your password" autoComplete="current-password" />
              <button type="button" onClick={() => setShow((s) => !s)} className="absolute right-4 top-1/2 mt-1 -translate-y-1/2 text-xs font-semibold text-accent">
                {show ? "Hide" : "Show"}
              </button>
            </div>
          </label>
          {error && <p className="text-sm text-red-500">{error}</p>}
          <button type="submit" disabled={busy} className="rounded-2xl bg-accent px-4 py-3 text-sm font-semibold text-white shadow-lg hover:brightness-105 active:scale-[0.98] disabled:opacity-60">
            {busy ? "Logging in..." : "Log in"}
          </button>
        </form>
        <p className="mt-5 text-center text-sm text-zinc-500">
          New here? <Link to="/register" state={{ from }} className="font-semibold text-accent">Create an account</Link>
        </p>
      </div>
    </main>
  );
}