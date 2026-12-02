import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import SearchBar from "../components/SearchBar";
import ServiceCard from "../components/ServiceCard";
import Avatar from "../components/Avatar.jsx";
import Icon from "../components/Icon.jsx";
import { useAuth } from "../context/AuthContext.jsx";
import { CATEGORIES } from "../utils/categories.js";
import { providerKeyOf } from "../utils/providers.js";

// Reads the ids of recently opened services and returns the matching services.
function readRecentViews(services) {
  try {
    const stored = localStorage.getItem("lsf_recent");
    if (!stored) return [];
    const ids = JSON.parse(stored);
    if (!Array.isArray(ids)) return [];
    return ids.map((id) => services.find((s) => s.id === id)).filter(Boolean);
  } catch {
    return [];
  }
}

// Sample feedback for the prototype (replace with real reviews after the pilot).
const TESTIMONIALS = [
  { name: "Sreymean", role: "Motorbike owner", text: "My bike broke down near home. I found a mechanic in two minutes and he came the same hour." },
  { name: "Davy", role: "Working parent", text: "I compared prices and reviews before calling a cleaner. No more asking around in Facebook groups." },
  { name: "Sokha", role: "University student", text: "Found an English tutor close to my house at a price I can afford. Very easy to use." }
];

const STEPS = [
  { title: "Search", text: "Choose a service and your location." },
  { title: "Compare", text: "Check prices, ratings and reviews." },
  { title: "Contact", text: "Send a request and get help quickly." }
];

// Home page: hero + search, categories, top providers, featured services, process, feedback, footer.
function Home({ services = [], currentLocation }) {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);

  const filteredServices = currentLocation ? services.filter((s) => s.location === currentLocation) : services;
  const recentViews = readRecentViews(services);
  const topRated = [...services].filter((s) => Number(s.rating) > 0).sort((a, b) => b.rating - a.rating).slice(0, 8);

  useEffect(() => {
    const timer = setTimeout(() => setLoading(false), 450);
    return () => clearTimeout(timer);
  }, []);

  const heading = (title, action, to) => (
    <div className="flex items-end justify-between">
      <h2 className="text-lg font-bold text-slate-900">{title}</h2>
      {action && (
        <button className="text-sm font-semibold text-amber-700 hover:text-amber-800" type="button" onClick={() => navigate(to)}>
          {action}
        </button>
      )}
    </div>
  );

  return (
    <main className="mx-auto max-w-md pb-6 sm:max-w-lg lg:max-w-3xl">
      {/* Hero */}
      <section className="mt-5 rounded-3xl bg-slate-900 p-6 text-white shadow-xl">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-amber-400">Local Service Finder</p>
        <h1 className="mt-3 text-3xl font-bold leading-tight sm:text-4xl">Find trusted local services, fast.</h1>
        <p className="mt-2 max-w-sm text-sm text-slate-300">
          Mechanics, cleaners, tutors, delivery and more. Compare providers near you and contact them directly.
        </p>
        <div className="mt-5 rounded-2xl bg-white p-3 text-slate-900">
          <SearchBar
            initialLocation={currentLocation}
            onSearch={({ service, location }) => {
              navigate("/services", { state: { service, location } });
            }}
          />
        </div>
        <ul className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-xs font-medium text-slate-300">
          {["Free to use", "Compare prices and ratings", "Contact providers directly"].map((t) => (
            <li key={t} className="flex items-center gap-1.5">
              <Icon name="check" className="h-4 w-4 text-amber-400" />
              {t}
            </li>
          ))}
        </ul>
      </section>

      {/* Stats */}
      <section className="mt-4 grid grid-cols-3 gap-3 text-center">
        {[[services.length, "Providers"], [CATEGORIES.length, "Categories"], ["24", "Provinces"]].map(([value, label]) => (
          <div key={label} className="rounded-2xl border border-slate-200 bg-white py-3">
            <p className="text-xl font-bold text-slate-900">{value}</p>
            <p className="text-xs text-slate-500">{label}</p>
          </div>
        ))}
      </section>

      {/* Categories */}
      <section className="mt-8">
        {heading("Browse by category", "See all", "/services")}
        <div className="mt-3 grid grid-cols-3 gap-3">
          {CATEGORIES.map((item) => (
            <button
              key={item.label}
              type="button"
              onClick={() => navigate("/services", { state: { category: item.label } })}
              className="rounded-2xl border border-slate-200 bg-white px-3 py-4 text-center transition hover:border-amber-300 hover:shadow-md active:scale-95"
            >
              <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-xl bg-amber-50 text-amber-700">
                <Icon name={item.label} className="h-6 w-6" />
              </div>
              <p className="mt-2 text-sm font-semibold text-slate-800">{item.label}</p>
            </button>
          ))}
        </div>
      </section>

      {/* Top rated providers */}
      <section className="mt-8">
        {heading("Top rated providers")}
        <div className="no-scrollbar -mx-4 mt-3 flex gap-3 overflow-x-auto px-4 pb-1">
          {topRated.map((s) => {
            const name = s.ownerName || s.providerName || s.name;
            return (
              <Link key={s.id} to={`/provider/${providerKeyOf(s)}`} className="w-36 shrink-0 rounded-2xl border border-slate-200 bg-white p-4 text-center transition hover:border-slate-300 hover:shadow-md">
                <Avatar name={name} src={s.avatar} size="h-14 w-14" text="text-xl" className="mx-auto" />
                <p className="mt-2 truncate text-sm font-semibold text-slate-900">{name}</p>
                <p className="truncate text-xs text-slate-500">{s.category}</p>
                <p className="mt-1 flex items-center justify-center gap-1 text-xs font-semibold text-slate-800">
                  <Icon name="star" filled className="h-3.5 w-3.5 text-amber-500" />
                  {Number(s.rating).toFixed(1)}
                </p>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Featured services */}
      <section className="mt-8">
        {heading("Featured services", "View all", "/services")}
        <div className="mt-3 grid gap-3 sm:grid-cols-2">
          {loading ? (
            Array.from({ length: 4 }).map((_, i) => <div key={`sk-${i}`} className="h-40 animate-pulse rounded-2xl bg-white" />)
          ) : filteredServices.length > 0 ? (
            filteredServices.slice(0, 4).map((service, index) => (
              <ServiceCard key={service.id} {...service} style={{ animationDelay: `${index * 60}ms` }} />
            ))
          ) : (
            <div className="rounded-2xl border border-slate-200 bg-white p-6 text-center text-sm text-slate-500">
              No services available in this location yet.
            </div>
          )}
        </div>
      </section>

      {/* How it works */}
      <section className="mt-8">
        {heading("How it works")}
        <div className="mt-3 grid gap-3 sm:grid-cols-3">
          {STEPS.map((step, i) => (
            <div key={step.title} className="flex items-start gap-3 rounded-2xl border border-slate-200 bg-white p-4">
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-slate-900 text-sm font-bold text-white">{i + 1}</span>
              <div>
                <p className="text-sm font-semibold text-slate-900">{step.title}</p>
                <p className="text-xs text-slate-500">{step.text}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Provider call to action */}
      {!user && (
        <section className="mt-8 rounded-3xl border border-amber-200 bg-amber-50 p-6">
          <h2 className="text-lg font-bold text-slate-900">Offer a service?</h2>
          <p className="mt-1 text-sm text-slate-600">Create a free provider account, add your photo and reach more customers.</p>
          <Link to="/register" className="mt-4 inline-flex rounded-xl bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white hover:bg-slate-700">
            Join as a provider
          </Link>
        </section>
      )}

      {/* Sample feedback */}
      <section className="mt-8">
        {heading("What people say")}
        <div className="no-scrollbar -mx-4 mt-3 flex gap-3 overflow-x-auto px-4 pb-1">
          {TESTIMONIALS.map((t) => (
            <figure key={t.name} className="w-72 shrink-0 rounded-2xl border border-slate-200 bg-white p-5">
              <div className="flex gap-0.5 text-amber-500">
                {[0, 1, 2, 3, 4].map((n) => <Icon key={n} name="star" filled className="h-4 w-4" />)}
              </div>
              <blockquote className="mt-2 text-sm leading-relaxed text-slate-700">“{t.text}”</blockquote>
              <figcaption className="mt-4 flex items-center gap-3">
                <Avatar name={t.name} />
                <span className="text-xs text-slate-500">
                  <b className="block text-sm text-slate-900">{t.name}</b>
                  {t.role}
                </span>
              </figcaption>
            </figure>
          ))}
        </div>
        <p className="mt-1 text-[11px] text-slate-400">Sample feedback for the prototype.</p>
      </section>

      {/* Recent views */}
      {recentViews.length > 0 && (
        <section className="mt-8">
          {heading("Recently viewed")}
          <div className="mt-3 grid gap-3 sm:grid-cols-2">
            {recentViews.slice(0, 4).map((service) => <ServiceCard key={service.id} {...service} />)}
          </div>
        </section>
      )}

      {/* Footer */}
      <footer className="mt-10 rounded-3xl bg-slate-900 p-6 text-slate-300">
        <p className="text-base font-bold text-white">Local Service Finder</p>
        <p className="mt-1 text-sm">Connecting customers with trusted local providers across Cambodia.</p>
        <div className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-sm font-semibold text-white">
          <Link to="/services">Services</Link>
          {user?.role === "provider" && <Link to="/post-service">Post a service</Link>}
          <Link to="/report">Report a problem</Link>
          <Link to="/register">Join us</Link>
        </div>
        <p className="mt-5 text-xs text-slate-500">© 2026 Group 9 · Project Management · CADT</p>
      </footer>
    </main>
  );
}

export default Home;