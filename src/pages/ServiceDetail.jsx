import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import { getSaved, toggleSaved } from "../utils/saved.js";
import { addRequest } from "../utils/requests.js";
import { providerKeyOf, realPhoto } from "../utils/providers.js";
import Icon from "../components/Icon.jsx";
import Avatar from "../components/Avatar.jsx";

// Sample reviews shown for the original providers.
const SEED_REVIEWS = [
  { id: "s1", rating: 5, text: "Great service, very professional!", author: "Customer" },
  { id: "s2", rating: 4, text: "Very helpful and polite.", author: "Customer" },
  { id: "s3", rating: 4, text: "Good price and on time.", author: "Customer" }
];

const stars = (n) => "★".repeat(Math.round(n)) + "☆".repeat(5 - Math.round(n));
const looksLikePhone = (v) => /^[+\d\s-]{6,}$/.test(v || "");

// Service detail page: full info, contact, reviews and rating form.
export default function ServiceDetail({ services = [] }) {
  const { id } = useParams();
  const numericId = Number(id);
  const service = services.find((s) => s.id === numericId);
  const { user, getUserById } = useAuth();
  const [showRequest, setShowRequest] = useState(false);
  const [sent, setSent] = useState(false);
  const [reqForm, setReqForm] = useState({ message: "", location: "", when: "" });
  const [reqError, setReqError] = useState("");
  const [ratingInput, setRatingInput] = useState("5");
  const [commentInput, setCommentInput] = useState("");
  const [shareMessage, setShareMessage] = useState("");
  const [saved, setSaved] = useState(() => getSaved().includes(numericId));
  // Reviews written by users are saved per service in localStorage.
  const reviewKey = `lsf_reviews_${numericId}`;
  const [myReviews, setMyReviews] = useState(() => {
    try {
      const v = JSON.parse(localStorage.getItem(reviewKey));
      return Array.isArray(v) ? v : [];
    } catch {
      return [];
    }
  });

  const reviews = [...myReviews, ...(service && Number(service.rating) > 0 ? SEED_REVIEWS : [])];
  const averageRating =
    reviews.length === 0 ? null : (reviews.reduce((acc, r) => acc + r.rating, 0) / reviews.length).toFixed(1);

  useEffect(() => {
    // Save recent views to localStorage for Home page.
    if (!service) return;
    try {
      const stored = localStorage.getItem("lsf_recent");
      const parsed = stored ? JSON.parse(stored) : [];
      const next = Array.isArray(parsed) ? parsed.filter((x) => x !== service.id) : [];
      next.unshift(service.id);
      localStorage.setItem("lsf_recent", JSON.stringify(next.slice(0, 10)));
    } catch {
      // Ignore storage errors.
    }
  }, [service]);

  useEffect(() => {
    const sync = () => setSaved(getSaved().includes(numericId));
    window.addEventListener("lsf-saved", sync);
    return () => window.removeEventListener("lsf-saved", sync);
  }, [numericId]);

  if (!service) {
    return (
      <main className="mx-auto max-w-md pb-6">
        <p className="mt-6 text-sm text-zinc-600">Service not found.</p>
        <Link to="/services" className="mt-2 inline-flex text-sm font-semibold text-accent">Back to Services</Link>
      </main>
    );
  }

  const owner = service.ownerId != null ? getUserById(service.ownerId) : null;
  const providerName = owner?.name || service.ownerName || service.providerName || "Provider";
  const isOwner = user && service.ownerId === user.id;
  const contact = service.phone || service.contact || owner?.phone || "";
  const callable = looksLikePhone(contact);

  const submitReview = (e) => {
    e.preventDefault();
    if (!commentInput.trim()) return;
    const next = [
      { id: Date.now(), rating: Number(ratingInput), text: commentInput.trim(), author: user.name },
      ...myReviews
    ];
    setMyReviews(next);
    try {
      localStorage.setItem(reviewKey, JSON.stringify(next));
    } catch {
      // Ignore storage errors.
    }
    setCommentInput("");
    setRatingInput("5");
  };

  const sendRequest = (e) => {
    e.preventDefault();
    if (!reqForm.message.trim() || !reqForm.location.trim()) {
      setReqError("Please describe the problem and your location.");
      return;
    }
    addRequest({
      serviceId: service.id,
      serviceName: service.name,
      ownerId: service.ownerId ?? null,
      providerName,
      providerContact: contact,
      customerId: user.id,
      customerName: user.name,
      customerPhone: user.phone || "",
      message: reqForm.message.trim(),
      location: reqForm.location.trim(),
      when: reqForm.when.trim()
    });
    setSent(true);
    setShowRequest(false);
    setReqForm({ message: "", location: "", when: "" });
    setReqError("");
  };

  const fieldClass =
    "mt-2 w-full rounded-2xl border border-zinc-200 bg-white px-3 py-2 text-sm focus:border-accent focus:outline-none";

  return (
    <main className="mx-auto max-w-md sm:max-w-lg lg:max-w-3xl pb-6">
      <Link to="/services" className="mt-4 inline-flex text-sm font-semibold text-zinc-600">
        ‹ Back to Services
      </Link>

      <div className="mt-4 overflow-hidden rounded-3xl bg-white shadow-lg ring-1 ring-zinc-100">
        <div className="relative">
          {realPhoto(service.imageUrl) ? (
            <img src={realPhoto(service.imageUrl)} alt={service.name} className="h-56 w-full object-cover" />
          ) : (
            <div className="flex h-36 w-full items-center justify-center bg-gradient-to-br from-slate-100 to-slate-200 text-slate-400">
              <Icon name={service.category} className="h-14 w-14" />
            </div>
          )}
          <button
            type="button"
            onClick={() => toggleSaved(numericId)}
            className={`absolute right-3 top-3 flex h-9 w-9 items-center justify-center rounded-full text-lg shadow ${
              saved ? "bg-accent text-white" : "bg-white/95 text-zinc-500"
            }`}
            aria-label={saved ? "Remove from saved" : "Save service"}
          >
            {saved ? "♥" : "♡"}
          </button>
        </div>
        <div className="p-5">
          <div className="flex items-start justify-between gap-3">
            <h2 className="text-xl font-bold">{service.name}</h2>
            <span className="shrink-0 rounded-full bg-amber-100 px-3 py-1 text-xs font-semibold text-amber-700">
              {averageRating ? `★ ${averageRating}` : "New"}
            </span>
          </div>
          <p className="mt-1 text-sm text-zinc-500">
            {service.category} · {service.location}
          </p>
          <p className="mt-3 text-sm text-zinc-600">{service.description}</p>
          <Link
            to={`/provider/${providerKeyOf(service)}`}
            className="mt-4 flex items-center gap-3 rounded-2xl bg-zinc-50 p-3 hover:bg-zinc-100"
          >
            <Avatar name={providerName} src={owner?.avatar || service.avatar} size="h-12 w-12" text="text-lg" />
            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold text-zinc-900">{providerName}</p>
              <p className="text-xs text-zinc-500">View provider profile</p>
            </div>
            <span className="text-zinc-400">›</span>
          </Link>
          <p className="mt-4 text-2xl font-bold text-zinc-900">
            ${service.price} <span className="text-sm font-normal text-zinc-500">per service</span>
          </p>

          {/* Contact */}
          <div className="mt-4 rounded-2xl bg-zinc-50 p-4">
            <p className="text-xs font-semibold uppercase tracking-wider text-zinc-500">Contact</p>
            <p className="mt-1 text-sm font-semibold text-zinc-900">{contact || "No contact provided"}</p>
            <div className="mt-3 flex gap-2">
              {callable ? (
                <a
                  href={`tel:${contact.replace(/\s|-/g, "")}`}
                  className="flex-1 rounded-2xl bg-accent px-4 py-2.5 text-center text-sm font-semibold text-white shadow-lg hover:brightness-105 active:scale-[0.98]"
                >
                  Call Now
                </a>
              ) : (
                <span className="flex-1 rounded-2xl bg-zinc-200 px-4 py-2.5 text-center text-sm font-semibold text-zinc-500">
                  Contact via Telegram
                </span>
              )}
              <button
                className="rounded-2xl border border-zinc-200 bg-white px-5 py-2.5 text-sm font-semibold text-zinc-700 shadow hover:border-zinc-300 active:scale-[0.98]"
                type="button"
                onClick={async () => {
                  try {
                    await navigator.clipboard.writeText(window.location.href);
                    setShareMessage("Link copied!");
                  } catch {
                    setShareMessage("Copy failed");
                  }
                  setTimeout(() => setShareMessage(""), 2000);
                }}
              >
                Share
              </button>
            </div>
            {shareMessage && <p className="mt-2 text-xs text-zinc-500">{shareMessage}</p>}
          </div>
        </div>
      </div>

      {/* Request this service */}
      <section className="mt-5 rounded-3xl bg-white p-5 shadow-lg ring-1 ring-zinc-100">
        <h3 className="text-base font-semibold">Request this service</h3>
        {sent && (
          <p className="mt-3 rounded-2xl bg-emerald-50 px-4 py-3 text-sm text-emerald-700">
            Request sent! Follow the answer on the <Link to="/requests" className="font-semibold underline">Requests</Link> page.
          </p>
        )}
        {isOwner ? (
          <p className="mt-3 text-sm text-zinc-500">This is your own service.</p>
        ) : !user ? (
          <div className="mt-3 text-sm text-zinc-600">
            <p>Log in to send a request to this provider.</p>
            <Link to="/login" state={{ from: `/services/${id}`, message: "Log in to send a request." }} className="mt-3 inline-flex rounded-2xl bg-zinc-900 px-5 py-2.5 text-sm font-semibold text-white">
              Log in
            </Link>
          </div>
        ) : !showRequest ? (
          <button type="button" onClick={() => { setShowRequest(true); setSent(false); }} className="mt-3 w-full rounded-2xl bg-accent px-4 py-3 text-sm font-semibold text-white shadow-lg hover:brightness-105 active:scale-[0.98]">
            Send a request
          </button>
        ) : (
          <form className="mt-3 grid gap-3" onSubmit={sendRequest}>
            <label className="text-xs font-semibold text-zinc-600">
              What do you need?
              <textarea rows={3} value={reqForm.message} onChange={(e) => setReqForm({ ...reqForm, message: e.target.value })} placeholder="Describe your problem..." className={fieldClass} />
            </label>
            <label className="text-xs font-semibold text-zinc-600">
              Your location (only this provider sees it)
              <input value={reqForm.location} onChange={(e) => setReqForm({ ...reqForm, location: e.target.value })} placeholder="Street, area or landmark" className={fieldClass} />
            </label>
            <label className="text-xs font-semibold text-zinc-600">
              Preferred time (optional)
              <input value={reqForm.when} onChange={(e) => setReqForm({ ...reqForm, when: e.target.value })} placeholder="e.g. Today after 5 PM" className={fieldClass} />
            </label>
            {reqError && <p className="text-sm text-red-500">{reqError}</p>}
            <div className="flex gap-2">
              <button type="submit" className="flex-1 rounded-2xl bg-accent px-4 py-2.5 text-sm font-semibold text-white shadow-lg hover:brightness-105">Send request</button>
              <button type="button" onClick={() => setShowRequest(false)} className="rounded-2xl border border-zinc-200 px-4 py-2.5 text-sm font-semibold text-zinc-600">Cancel</button>
            </div>
          </form>
        )}
      </section>

      {/* Reviews */}
      <section className="mt-5 rounded-3xl bg-white p-5 shadow-lg ring-1 ring-zinc-100">
        <h3 className="text-base font-semibold">Reviews ({reviews.length})</h3>
        <ul className="mt-3 grid gap-3">
          {reviews.length === 0 && <li className="text-sm text-zinc-500">No reviews yet. Be the first!</li>}
          {reviews.map((review) => (
            <li key={review.id} className="rounded-2xl bg-zinc-50 p-3 text-sm">
              <div className="flex items-center justify-between">
                <span className="font-semibold text-zinc-800">{review.author || "Customer"}</span>
                <span className="text-amber-500">{stars(review.rating)}</span>
              </div>
              <p className="mt-1 text-zinc-600">{review.text}</p>
            </li>
          ))}
        </ul>
      </section>

      {/* Rating form (login required) */}
      <section className="mt-4 rounded-3xl bg-white p-5 shadow-lg ring-1 ring-zinc-100">
        <h3 className="text-base font-semibold">Leave a rating</h3>
        {!user ? (
          <div className="mt-3 text-sm text-zinc-600">
            <p>Please log in to leave a review.</p>
            <Link
              to="/login"
              state={{ from: `/services/${id}`, message: "Log in to leave a review." }}
              className="mt-3 inline-flex rounded-2xl bg-zinc-900 px-5 py-2.5 text-sm font-semibold text-white"
            >
              Log in
            </Link>
          </div>
        ) : (
          <form className="mt-3 grid gap-3" onSubmit={submitReview}>
            <label className="text-xs font-semibold text-zinc-600">
              Rating
              <select value={ratingInput} onChange={(e) => setRatingInput(e.target.value)} className={fieldClass}>
                <option value="5">5 - Excellent</option>
                <option value="4">4 - Good</option>
                <option value="3">3 - Okay</option>
                <option value="2">2 - Poor</option>
                <option value="1">1 - Bad</option>
              </select>
            </label>
            <label className="text-xs font-semibold text-zinc-600">
              Feedback
              <textarea
                rows={3}
                value={commentInput}
                onChange={(e) => setCommentInput(e.target.value)}
                placeholder="Share your experience..."
                className={fieldClass}
              />
            </label>
            <button
              type="submit"
              className="rounded-2xl bg-zinc-900 px-4 py-2.5 text-sm font-semibold text-white shadow-lg hover:bg-zinc-800 active:scale-[0.98]"
            >
              Submit Review
            </button>
          </form>
        )}
      </section>
    </main>
  );
}