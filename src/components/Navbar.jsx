import { useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import { LOCATIONS } from "../utils/locations.js";
import { alertCount, useRequests } from "../utils/requests.js";
import Avatar from "./Avatar.jsx";

// Header: location picker, alerts bell (new requests), Nearby and the account button.
export default function Navbar({ currentLocation, onChangeLocation }) {
  const [showPicker, setShowPicker] = useState(false);
  const { user } = useAuth();
  const requests = useRequests();
  const alerts = alertCount(requests, user?.id);

  return (
    <header className="relative overflow-hidden rounded-b-3xl bg-slate-900 text-white shadow-lg">
      
      <div className="relative mx-auto max-w-md sm:max-w-lg px-4 sm:px-6 pt-5 pb-6">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-xs text-zinc-300">Current Location</p>
            <button type="button" className="mt-1 flex items-center gap-2 text-left" onClick={() => setShowPicker((prev) => !prev)}>
              <span className="h-2 w-2 rounded-full bg-accent" />
              <h1 className="text-lg font-semibold">
                {LOCATIONS.find((loc) => loc.value === currentLocation)?.label ?? currentLocation}
              </h1>
            </button>
          </div>
          <div className="flex items-center gap-2">
            <Link
              to={user ? "/requests" : "/login"}
              state={user ? undefined : { from: "/requests", message: "Log in to see your alerts." }}
              className="relative rounded-full bg-white/10 px-3 py-2 text-xs hover:bg-white/20 active:bg-white/30"
              title="Requests and alerts"
            >
              Alerts
              {alerts > 0 && (
                <span className="absolute -right-1 -top-1 flex h-5 min-w-[20px] items-center justify-center rounded-full bg-red-500 px-1 text-[10px] font-bold text-white">
                  {alerts}
                </span>
              )}
            </Link>
            <Link to="/services" className="rounded-full bg-white/10 px-3 py-2 text-xs hover:bg-white/20 active:bg-white/30">
              Nearby
            </Link>
          </div>
        </div>
        {showPicker && (
          <div className="mt-4 grid max-h-64 gap-2 overflow-y-auto rounded-2xl bg-white/10 p-3">
            {LOCATIONS.map((loc) => (
              <button
                key={loc.value}
                type="button"
                onClick={() => {
                  onChangeLocation?.(loc.value);
                  setShowPicker(false);
                }}
                className={`rounded-2xl px-3 py-2 text-left text-sm ${
                  loc.value === currentLocation ? "bg-accent text-white" : "bg-white/10 text-white hover:bg-white/20"
                }`}
              >
                {loc.label}
              </button>
            ))}
          </div>
        )}
        <div className="mt-4 flex items-center justify-between">
          <div>
            <p className="text-xs text-zinc-300">Find services</p>
            <p className="text-xl font-semibold">Local Service Finder</p>
          </div>
          {user ? (
            <Link to="/profile" title={user.name}>
              <Avatar name={user.name} src={user.avatar} size="h-11 w-11" text="text-base" className="ring-2 ring-accent" />
            </Link>
          ) : (
            <Link to="/login" className="rounded-2xl bg-accent px-4 py-2 text-sm font-semibold text-white shadow-lg hover:brightness-105">
              Log in
            </Link>
          )}
        </div>
      </div>
    </header>
  );
}