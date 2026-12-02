import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import { CATEGORIES } from "../utils/categories.js";
import { LOCATIONS } from "../utils/locations.js";
import { fileToDataUrl } from "../utils/image.js";

const field =
  "mt-2 w-full rounded-2xl border border-zinc-200 bg-white px-4 py-3 text-sm focus:border-accent focus:outline-none";

// Post a service: details + a real photo upload (login required).
export default function PostService({ onAddService }) {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [form, setForm] = useState({ title: "", category: "", location: "", price: "", description: "", contact: user?.phone || "" });
  const [photo, setPhoto] = useState("");
  const [errors, setErrors] = useState({});

  const change = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const pickPhoto = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      setPhoto(await fileToDataUrl(file, 900, 0.8));
      setErrors((prev) => ({ ...prev, photo: "" }));
    } catch (err) {
      setErrors((prev) => ({ ...prev, photo: err.message }));
    }
  };

  const submit = (e) => {
    e.preventDefault();
    if (user?.role !== "provider") {
      navigate("/profile", { replace: true });
      return;
    }
    const next = {};
    if (!form.title.trim()) next.title = "Title is required";
    if (!form.category) next.category = "Choose a category";
    if (!form.location) next.location = "Choose a location";
    if (!form.price || Number(form.price) <= 0) next.price = "Enter a price above 0";
    if (!form.contact.trim()) next.contact = "Add a phone number or Telegram";
    setErrors(next);
    if (Object.keys(next).length) return;
    const newId = onAddService({
      name: form.title.trim(),
      category: form.category,
      location: form.location,
      price: Number(form.price),
      description: form.description.trim() || "No description provided.",
      contact: form.contact.trim(),
      phone: form.contact.trim(),
      imageUrl: photo,
      rating: 0,
      distance: "New",
      ownerId: user.id,
      ownerName: user.name,
      providerName: user.name
    });
    navigate(`/services/${newId}`);
  };

  const err = (k) => errors[k] && <span className="mt-1 block text-xs text-red-500">{errors[k]}</span>;

  return (
    <main className="mx-auto max-w-md sm:max-w-lg pb-6">
      <h2 className="mt-5 text-2xl font-bold">Post a New Service</h2>
      <p className="mt-1 text-sm text-zinc-500">Share your service and reach more customers.</p>
      <form onSubmit={submit} className="mt-5 grid gap-4 rounded-3xl bg-white p-5 shadow-lg ring-1 ring-zinc-100">
        <label className="text-xs font-semibold text-zinc-600">
          Title
          <input name="title" value={form.title} onChange={change} className={field} placeholder="e.g. Mobile Repair" />
          {err("title")}
        </label>
        <label className="text-xs font-semibold text-zinc-600">
          Category
          <select name="category" value={form.category} onChange={change} className={field}>
            <option value="">Select category</option>
            {CATEGORIES.map((c) => (
              <option key={c.label} value={c.label}>{c.label}</option>
            ))}
          </select>
          {err("category")}
        </label>
        <label className="text-xs font-semibold text-zinc-600">
          Location
          <select name="location" value={form.location} onChange={change} className={field}>
            <option value="">Select location</option>
            {LOCATIONS.map((l) => (
              <option key={l.value} value={l.value}>{l.label}</option>
            ))}
          </select>
          {err("location")}
        </label>
        <label className="text-xs font-semibold text-zinc-600">
          Price (USD)
          <input name="price" type="number" min="0" step="0.5" value={form.price} onChange={change} className={field} placeholder="10" />
          {err("price")}
        </label>
        <label className="text-xs font-semibold text-zinc-600">
          Description
          <textarea name="description" rows={3} value={form.description} onChange={change} className={field} placeholder="Describe what you offer..." />
        </label>
        <label className="text-xs font-semibold text-zinc-600">
          Contact (phone or Telegram)
          <input name="contact" value={form.contact} onChange={change} className={field} placeholder="+855 12 345 678" />
          {err("contact")}
        </label>
        <div className="text-xs font-semibold text-zinc-600">
          Service photo
          <input type="file" accept="image/*" onChange={pickPhoto} className="mt-2 block w-full text-sm file:mr-3 file:rounded-xl file:border-0 file:bg-zinc-900 file:px-4 file:py-2 file:text-sm file:font-semibold file:text-white" />
          {err("photo")}
          {photo ? (
            <img src={photo} alt="Preview" className="mt-3 h-40 w-full rounded-2xl object-cover" />
          ) : (
            <div className="mt-3 flex h-28 items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-slate-50 px-4 text-center text-xs font-normal text-slate-500">
              No photo yet. Services with a clear photo get more requests.
            </div>
          )}
        </div>
        <button type="submit" className="rounded-2xl bg-accent px-4 py-3 text-sm font-semibold text-white shadow-lg hover:brightness-105 active:scale-[0.98]">
          Submit Service
        </button>
      </form>
    </main>
  );
}