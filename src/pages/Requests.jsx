import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import Avatar from "../components/Avatar.jsx";
import { markSeen, updateRequest, useRequests } from "../utils/requests.js";

const BADGE = {
  pending: "bg-amber-100 text-amber-700",
  accepted: "bg-emerald-100 text-emerald-700",
  rejected: "bg-red-100 text-red-600",
  cancelled: "bg-zinc-200 text-zinc-600"
};

// Requests page: "Sent" (as customer) and "Received" (as provider).
export default function Requests() {
  const { user } = useAuth();
  const all = useRequests();
  const sent = all.filter((r) => r.customerId === user.id);
  const received = all.filter((r) => r.ownerId === user.id);
  const [tab, setTab] = useState(received.length > 0 && sent.length === 0 ? "received" : "sent");

  // Opening the page marks the answers as seen (clears the Alerts badge).
  useEffect(() => {
    markSeen(user.id);
  }, [user.id, all.length]);

  const list = tab === "sent" ? sent : received;
  const date = (iso) => new Date(iso).toLocaleString([], { dateStyle: "medium", timeStyle: "short" });

  return (
    <main className="mx-auto max-w-md sm:max-w-lg lg:max-w-3xl pb-6">
      <h2 className="mt-5 text-2xl font-bold">Requests</h2>
      <div className="mt-4 grid grid-cols-2 gap-2 rounded-2xl bg-zinc-200 p-1">
        {[["sent", `Sent (${sent.length})`], ["received", `Received (${received.length})`]].map(([key, label]) => (
          <button key={key} type="button" onClick={() => setTab(key)} className={`rounded-xl px-3 py-2 text-sm font-semibold ${tab === key ? "bg-zinc-900 text-white shadow" : "text-zinc-600"}`}>
            {label}
          </button>
        ))}
      </div>

      <div className="mt-4 grid gap-4">
        {list.length === 0 && (
          <div className="rounded-3xl bg-white p-6 text-center text-sm text-zinc-500 shadow-md">
            {tab === "sent" ? (
              <>You have not sent a request yet. <Link to="/services" className="font-semibold text-accent">Find a service</Link></>
            ) : (
              "No requests received yet. Requests for the services you post appear here."
            )}
          </div>
        )}
        {list.map((r) => {
          const other = tab === "sent" ? r.providerName || "Provider" : r.customerName;
          return (
            <article key={r.id} className="rounded-3xl bg-white p-5 shadow-md ring-1 ring-zinc-100">
              <div className="flex items-start justify-between gap-3">
                <div className="flex min-w-0 items-center gap-3">
                  <Avatar name={other} />
                  <div className="min-w-0">
                    <Link to={`/services/${r.serviceId}`} className="block truncate text-sm font-semibold text-zinc-900">{r.serviceName}</Link>
                    <p className="text-xs text-zinc-500">{tab === "sent" ? `To ${other}` : `From ${other}`} · {date(r.createdAt)}</p>
                  </div>
                </div>
                <span className={`shrink-0 rounded-full px-3 py-1 text-xs font-semibold capitalize ${BADGE[r.status]}`}>{r.status}</span>
              </div>
              <p className="mt-3 text-sm text-zinc-700">{r.message}</p>
              <p className="mt-2 text-xs text-zinc-500">Location: {r.location}{r.when ? ` · Time: ${r.when}` : ""}</p>

              {tab === "received" && r.status === "pending" && (
                <div className="mt-4 flex gap-2">
                  <button type="button" onClick={() => updateRequest(r.id, { status: "accepted" }, true)} className="flex-1 rounded-2xl bg-emerald-500 py-2 text-sm font-semibold text-white hover:brightness-105">Accept</button>
                  <button type="button" onClick={() => updateRequest(r.id, { status: "rejected" }, true)} className="flex-1 rounded-2xl border border-red-200 py-2 text-sm font-semibold text-red-500 hover:bg-red-50">Reject</button>
                </div>
              )}
              {tab === "received" && r.status === "accepted" && r.customerPhone && (
                <p className="mt-3 rounded-2xl bg-zinc-50 px-3 py-2 text-sm">Customer phone: <b>{r.customerPhone}</b></p>
              )}
              {tab === "sent" && r.status === "accepted" && r.providerContact && (
                <p className="mt-3 rounded-2xl bg-emerald-50 px-3 py-2 text-sm text-emerald-800">Accepted! Provider contact: <b>{r.providerContact}</b></p>
              )}
              {tab === "sent" && r.status === "pending" && (
                <button type="button" onClick={() => updateRequest(r.id, { status: "cancelled" })} className="mt-4 w-full rounded-2xl border border-zinc-200 py-2 text-sm font-semibold text-zinc-600 hover:bg-zinc-50">Cancel request</button>
              )}
            </article>
          );
        })}
      </div>
    </main>
  );
}