import { Link, useParams } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import Avatar from "../components/Avatar.jsx";
import ServiceCard from "../components/ServiceCard.jsx";
import { providerKeyOf } from "../utils/providers.js";

// Public provider page: photo, bio, contact and all services of this provider.
export default function ProviderProfile({ services = [] }) {
  const { key } = useParams();
  const { getUserById } = useAuth();
  const list = services.filter((s) => providerKeyOf(s) === key);
  const userId = key.startsWith("u-") ? Number(key.slice(2)) : null;
  const owner = userId ? getUserById(userId) : null;

  if (list.length === 0 && !owner) {
    return (
      <main className="mx-auto max-w-md pb-6">
        <p className="mt-6 text-sm text-zinc-600">Provider not found.</p>
        <Link to="/services" className="mt-2 inline-flex text-sm font-semibold text-accent">Back to Services</Link>
      </main>
    );
  }

  const first = list[0] || {};
  const name = owner?.name || first.ownerName || first.providerName || "Provider";
  const phone = owner?.phone || first.phone || first.contact || "";
  const rated = list.filter((s) => Number(s.rating) > 0);
  const average = rated.length ? (rated.reduce((sum, s) => sum + Number(s.rating), 0) / rated.length).toFixed(1) : null;
  const bio = owner?.bio || (first.description ? `Offers: ${list.map((s) => s.category).filter((c, i, a) => a.indexOf(c) === i).join(", ")}.` : "");

  return (
    <main className="mx-auto max-w-md sm:max-w-lg lg:max-w-3xl pb-6">
      <Link to="/services" className="mt-4 inline-flex text-sm font-semibold text-zinc-600">‹ Back to Services</Link>
      <section className="mt-4 rounded-3xl bg-white p-6 text-center shadow-lg ring-1 ring-zinc-100">
        <Avatar name={name} src={owner?.avatar || first.avatar} size="h-24 w-24" text="text-4xl" className="mx-auto ring-4 ring-slate-100" />
        <h2 className="mt-3 text-xl font-bold">{name}</h2>
        <span className="mt-1 inline-block rounded-full bg-amber-100 px-3 py-1 text-xs font-semibold text-amber-700">Service provider</span>
        {bio && <p className="mt-3 text-sm text-zinc-600">{bio}</p>}
        <div className="mt-4 grid grid-cols-2 gap-3 text-center">
          <div className="rounded-2xl bg-zinc-50 py-3"><p className="text-lg font-bold">{list.length}</p><p className="text-xs text-zinc-500">Services</p></div>
          <div className="rounded-2xl bg-zinc-50 py-3"><p className="text-lg font-bold">{average ? `★ ${average}` : "New"}</p><p className="text-xs text-zinc-500">Rating</p></div>
        </div>
        {phone && /^[+\d\s-]{6,}$/.test(phone) && (
          <a href={`tel:${phone.replace(/\s|-/g, "")}`} className="mt-4 inline-flex rounded-2xl bg-accent px-6 py-2.5 text-sm font-semibold text-white shadow-lg hover:brightness-105">Call {phone}</a>
        )}
      </section>
      <h3 className="mt-6 text-base font-semibold">Services by {name}</h3>
      <div className="mt-3 grid gap-4 sm:grid-cols-2">
        {list.map((s) => <ServiceCard key={s.id} {...s} />)}
      </div>
    </main>
  );
}