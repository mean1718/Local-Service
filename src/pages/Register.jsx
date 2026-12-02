import { useState } from "react";
import { Link, Navigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";

const input =
  "mt-2 w-full rounded-2xl border border-zinc-200 bg-white px-4 py-3 text-sm focus:border-accent focus:outline-none";

// Register page: customers look for services, providers also post services.
export default function Register() {
  const { user, register } = useAuth();
  const location = useLocation();
  const from = location.state?.from || "/";
  const [form, setForm] = useState({ name: "", email: "", phone: "", role: "customer", password: "", confirm: "" });
  const [errors, setErrors] = useState({});
  const [busy, setBusy] = useState(false);

  if (user) return <Navigate to={from} replace />;

  const change = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    const next = {};
    if (!form.name.trim()) next.name = "Name is required";
    if (!/^\S+@\S+\.\S+$/.test(form.email.trim())) next.email = "Enter a valid email";
    if (form.password.length < 6) next.password = "Use at least 6 characters";
    if (form.confirm !== form.password) next.confirm = "Passwords do not match";
    setErrors(next);
    if (Object.keys(next).length) return;
    setBusy(true);
    const res = await register(form);
    if (!res.ok) setErrors({ email: res.error });
    setBusy(false);
  };

  const err = (key) => errors[key] && <span className="mt-1 block text-xs text-red-500">{errors[key]}</span>;

  return (
    <main className="mx-auto max-w-md pb-6">
      <div className="mt-6 rounded-3xl bg-white p-6 shadow-lg ring-1 ring-zinc-100">
        <h2 className="text-2xl font-bold text-zinc-900">Create your account</h2>
        <p className="mt-1 text-sm text-zinc-500">Join Local Service Finder as a customer or a service provider.</p>
        <form onSubmit={handleSubmit} className="mt-5 grid gap-4">
          <div className="grid grid-cols-2 gap-2 rounded-2xl bg-zinc-100 p-1">
            {[["customer", "I need a service"], ["provider", "I offer services"]].map(([value, label]) => (
              <button key={value} type="button" onClick={() => setForm({ ...form, role: value })}
                className={`rounded-xl px-3 py-2 text-xs font-semibold ${form.role === value ? "bg-zinc-900 text-white shadow" : "text-zinc-600"}`}>
                {label}
              </button>
            ))}
          </div>
          <label className="text-xs font-semibold text-zinc-600">
            Full name
            <input name="name" value={form.name} onChange={change} className={input} placeholder="Your name" />
            {err("name")}
          </label>
          <label className="text-xs font-semibold text-zinc-600">
            Email
            <input name="email" type="email" value={form.email} onChange={change} className={input} placeholder="you@example.com" autoComplete="email" />
            {err("email")}
          </label>
          <label className="text-xs font-semibold text-zinc-600">
            Phone (optional)
            <input name="phone" value={form.phone} onChange={change} className={input} placeholder="+855 12 345 678" />
          </label>
          <label className="text-xs font-semibold text-zinc-600">
            Password
            <input name="password" type="password" value={form.password} onChange={change} className={input} placeholder="At least 6 characters" autoComplete="new-password" />
            {err("password")}
          </label>
          <label className="text-xs font-semibold text-zinc-600">
            Confirm password
            <input name="confirm" type="password" value={form.confirm} onChange={change} className={input} placeholder="Repeat password" autoComplete="new-password" />
            {err("confirm")}
          </label>
          <button type="submit" disabled={busy} className="rounded-2xl bg-accent px-4 py-3 text-sm font-semibold text-white shadow-lg hover:brightness-105 active:scale-[0.98] disabled:opacity-60">
            {busy ? "Creating account..." : "Create account"}
          </button>
        </form>
        <p className="mt-5 text-center text-sm text-zinc-500">
          Already have an account? <Link to="/login" state={{ from }} className="font-semibold text-accent">Log in</Link>
        </p>
      </div>
    </main>
  );
}