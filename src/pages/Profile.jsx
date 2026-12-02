import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import Avatar from "../components/Avatar.jsx";
import ServiceCard from "../components/ServiceCard.jsx";
import { getSaved } from "../utils/saved.js";
import { fileToDataUrl } from "../utils/image.js";
import { useRequests } from "../utils/requests.js";

const field = "mt-1 w-full rounded-2xl border border-zinc-200 bg-white px-4 py-2.5 text-sm focus:border-accent focus:outline-none";

// Account page: photo, editable details, my services, saved services, requests, logout.
export default function Profile({ services = [], onDeleteService }) {
  const { user, logout, updateProfile } = useAuth();
  const navigate = useNavigate();
  const requests = useRequests();
  const [savedIds, setSavedIds] = useState(getSaved());
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState({ name: user.name, phone: user.phone, bio: user.bio });
  const [note, setNote] = useState("");

  useEffect(() => {
    const sync = () => setSavedIds(getSaved());
    window.addEventListener("lsf-saved", sync);
    return () => window.removeEventListener("lsf-saved", sync);
  }, []);

  const mine = services.filter((s) => s.ownerId === user.id);
  const saved = services.filter((s) => savedIds.includes(s.id));
  const sent = requests.filter((r) => r.customerId === user.id).length;
  const received = requests.filter((r) => r.ownerId === user.id).length;

  const pickAvatar = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      updateProfile({ avatar: await fileToDataUrl(file, 300, 0.85) });
      setNote("");
    } catch (err) {
      setNote(err.message);
    }
  };

  const saveDetails = (e) => {
    e.preventDefault();
    if (!form.name.trim()) {
      setNote("Name cannot be empty.");
      return;
    }
    updateProfile({ name: form.name.trim(), phone: form.phone.trim(), bio: form.bio.trim() });
    setEditing(false);
    setNote("");
  };

  return (
    <main className="mx-auto max-w-md sm:max-w-lg lg:max-w-3xl pb-6">
      <section className="mt-5 rounded-3xl bg-gradient-to-br from-slate-900 to-slate-800 p-5 text-white shadow-xl">
        <div className="flex items-center gap-4">
          <div className="relative">
            <Avatar name={user.name} src={user.avatar} size="h-20 w-20" text="text-3xl" className="ring-4 ring-white/20" />
            <label className="absolute -bottom-1 -right-1 flex h-8 w-8 cursor-pointer items-center justify-center rounded-full bg-white text-sm text-zinc-900 shadow" title="Change photo">
              ✎
              <input type="file" accept="image/*" onChange={pickAvatar} className="hidden" />
            </label>
          </div>
          <div className="min-w-0 flex-1">
            <h2 className="truncate text-xl font-bold">{user.name}</h2>
            <p className="truncate text-sm text-zinc-300">{user.email}</p>
            <span className="mt-2 inline-block rounded-full bg-white/15 px-3 py-1 text-xs font-semibold capitalize">{user.role}</span>
          </div>
        </div>
        {user.bio && !editing && <p className="mt-4 text-sm text-zinc-200">{user.bio}</p>}
        {note && <p className="mt-3 text-sm text-red-300">{note}</p>}
        {!editing ? (
          <button type="button" onClick={() => { setForm({ name: user.name, phone: user.phone, bio: user.bio }); setEditing(true); }} className="mt-4 rounded-2xl bg-white/15 px-4 py-2 text-sm font-semibold hover:bg-white/25">
            Edit profile
          </button>
        ) : (
          <form onSubmit={saveDetails} className="mt-4 grid gap-3 text-zinc-900">
            <label className="text-xs font-semibold text-zinc-200">Name<input className={field} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></label>
            <label className="text-xs font-semibold text-zinc-200">Phone<input className={field} value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} placeholder="+855 12 345 678" /></label>
            <label className="text-xs font-semibold text-zinc-200">About me<textarea rows={3} className={field} value={form.bio} onChange={(e) => setForm({ ...form, bio: e.target.value })} placeholder="Tell customers about yourself..." /></label>
            <div className="flex gap-2">
              <button type="submit" className="flex-1 rounded-2xl bg-accent py-2.5 text-sm font-semibold text-white">Save</button>
              <button type="button" onClick={() => setEditing(false)} className="rounded-2xl bg-white/15 px-4 py-2.5 text-sm font-semibold text-white">Cancel</button>
            </div>
          </form>
        )}
      </section>

      <section className="mt-4 grid grid-cols-3 gap-3 text-center">
        <Link to="/requests" className="rounded-2xl bg-white py-3 shadow-md ring-1 ring-zinc-100"><p className="text-xl font-bold">{sent}</p><p className="text-xs text-zinc-500">Requests sent</p></Link>
        <Link to="/requests" className="rounded-2xl bg-white py-3 shadow-md ring-1 ring-zinc-100"><p className="text-xl font-bold">{received}</p><p className="text-xs text-zinc-500">Received</p></Link>
        <div className="rounded-2xl bg-white py-3 shadow-md ring-1 ring-zinc-100"><p className="text-xl font-bold">{saved.length}</p><p className="text-xs text-zinc-500">Saved</p></div>
      </section>

      {user.role === "provider" && (
        <section className="mt-6">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-semibold">My services ({mine.length})</h3>
            <Link to="/post-service" className="text-xs font-semibold text-accent">+ Post new</Link>
          </div>
          <div className="mt-3 grid gap-4 sm:grid-cols-2">
            {mine.length === 0 ? (
              <div className="rounded-2xl bg-white p-5 text-sm text-zinc-500 shadow-md">You have not posted a service yet.</div>
            ) : (
              mine.map((s) => (
                <div key={s.id}>
                  <ServiceCard {...s} />
                  <button type="button" onClick={() => { if (window.confirm("Delete this service?")) onDeleteService?.(s.id); }} className="mt-2 w-full rounded-2xl border border-red-200 bg-white py-2 text-xs font-semibold text-red-500 hover:bg-red-50">
                    Delete service
                  </button>
                </div>
              ))
            )}
          </div>
        </section>
      )}

      <section className="mt-6">
        <h3 className="text-base font-semibold">Saved services ({saved.length})</h3>
        <div className="mt-3 grid gap-4 sm:grid-cols-2">
          {saved.length === 0 ? (
            <div className="rounded-2xl bg-white p-5 text-sm text-zinc-500 shadow-md">Tap the heart on a service to save it here.</div>
          ) : (
            saved.map((s) => <ServiceCard key={s.id} {...s} />)
          )}
        </div>
      </section>

      <Link to="/report" className="mt-6 block rounded-2xl bg-white py-3 text-center text-sm font-semibold text-zinc-700 shadow-md ring-1 ring-zinc-100">Report a problem</Link>
      <button type="button" onClick={() => { logout(); navigate("/"); }} className="mt-3 w-full rounded-2xl border border-zinc-200 bg-white py-3 text-sm font-semibold text-zinc-700 shadow-sm hover:border-zinc-300">
        Log out
      </button>
    </main>
  );
}