import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getSaved, toggleSaved } from "../utils/saved.js";
import { providerKeyOf, realPhoto } from "../utils/providers.js";
import { useAuth } from "../context/AuthContext.jsx";
import Avatar from "./Avatar.jsx";
import Icon from "./Icon.jsx";

// Clean service card: small photo (or category icon), key facts, provider and a View button.
export default function ServiceCard({
  id,
  name = "Unknown Service",
  category = "Uncategorized",
  location = "Unknown Location",
  price = 0,
  rating = 0,
  distance = "",
  description = "No description available",
  imageUrl = "",
  avatar,
  ownerId,
  ownerName,
  providerName,
  style
}) {
  const { getUserById } = useAuth();
  const owner = ownerId != null ? getUserById(ownerId) : null;
  const who = owner?.name || ownerName || providerName || "Provider";
  const photo = realPhoto(imageUrl);
  const [saved, setSaved] = useState(() => getSaved().includes(id));

  useEffect(() => {
    const sync = () => setSaved(getSaved().includes(id));
    window.addEventListener("lsf-saved", sync);
    return () => window.removeEventListener("lsf-saved", sync);
  }, [id]);

  const shortDescription = description.length > 80 ? `${description.substring(0, 80)}...` : description;
  const ratingNumber = Number(rating);

  return (
    <article className="animate-fade-up rounded-2xl border border-slate-200 bg-white p-3 shadow-sm transition hover:border-slate-300 hover:shadow-md" style={style}>
      <div className="flex gap-3">
        <Link to={`/services/${id}`} className="h-24 w-24 shrink-0 overflow-hidden rounded-xl bg-slate-100">
          {photo ? (
            <img src={photo} alt={name} className="h-full w-full object-cover" />
          ) : (
            <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-slate-100 to-slate-200 text-slate-500">
              <Icon name={category} className="h-9 w-9" />
            </div>
          )}
        </Link>
        <div className="min-w-0 flex-1">
          <div className="flex items-start justify-between gap-2">
            <Link to={`/services/${id}`} className="truncate text-[15px] font-semibold text-slate-900 hover:text-amber-700">
              {name}
            </Link>
            <button
              type="button"
              aria-label={saved ? "Remove from saved" : "Save service"}
              onClick={() => toggleSaved(id)}
              className={`-mr-1 -mt-1 flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-lg transition active:scale-90 ${saved ? "text-rose-600" : "text-slate-400 hover:text-rose-500"}`}
            >
              {saved ? "♥" : "♡"}
            </button>
          </div>
          <p className="text-xs font-medium text-amber-700">{category}</p>
          <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-500">
            <span className="flex items-center gap-1 font-semibold text-slate-800">
              <Icon name="star" filled className="h-3.5 w-3.5 text-amber-500" />
              {ratingNumber > 0 ? ratingNumber.toFixed(1) : "New"}
            </span>
            <span className="flex items-center gap-1">
              <Icon name="pin" className="h-3.5 w-3.5" />
              {location}{distance && distance !== "New" ? ` · ${distance}` : ""}
            </span>
          </div>
          <p className="mt-1.5 text-xs leading-relaxed text-slate-500">{shortDescription}</p>
        </div>
      </div>
      <div className="mt-3 flex items-center justify-between border-t border-slate-100 pt-3">
        <Link to={`/provider/${providerKeyOf({ ownerId, providerName, name })}`} className="flex min-w-0 items-center gap-2 text-xs text-slate-500 hover:text-slate-800">
          <Avatar name={who} src={owner?.avatar || avatar} size="h-7 w-7" text="text-[11px]" />
          <span className="truncate">{who}</span>
        </Link>
        <div className="flex items-center gap-3">
          <span className="text-sm text-slate-500">
            from <b className="text-base text-slate-900">${price}</b>
          </span>
          <Link to={`/services/${id}`} className="rounded-lg bg-slate-900 px-4 py-2 text-xs font-semibold text-white transition hover:bg-slate-700 active:scale-95">
            View
          </Link>
        </div>
      </div>
    </article>
  );
}