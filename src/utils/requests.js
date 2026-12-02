import { useEffect, useState } from "react";

// Service requests are stored in localStorage (demo). Status: pending, accepted, rejected, cancelled.
const KEY = "lsf_requests";

export function getRequests() {
  try {
    const v = JSON.parse(localStorage.getItem(KEY));
    return Array.isArray(v) ? v : [];
  } catch {
    return [];
  }
}

function save(list) {
  try {
    localStorage.setItem(KEY, JSON.stringify(list));
  } catch {
    // Ignore storage errors.
  }
  window.dispatchEvent(new Event("lsf-requests"));
}

export function addRequest(data) {
  const item = { ...data, id: Date.now(), status: "pending", customerSeen: true, createdAt: new Date().toISOString() };
  save([item, ...getRequests()]);
  return item;
}

// A provider answer also marks the request as "not yet seen" by the customer.
export function updateRequest(id, patch, byProvider = false) {
  save(getRequests().map((r) => (r.id === id ? { ...r, ...patch, ...(byProvider ? { customerSeen: false } : {}) } : r)));
}

export function markSeen(customerId) {
  const list = getRequests();
  if (!list.some((r) => r.customerId === customerId && r.customerSeen === false)) return;
  save(list.map((r) => (r.customerId === customerId ? { ...r, customerSeen: true } : r)));
}

export function useRequests() {
  const [list, setList] = useState(getRequests);
  useEffect(() => {
    const sync = () => setList(getRequests());
    window.addEventListener("lsf-requests", sync);
    window.addEventListener("storage", sync);
    return () => {
      window.removeEventListener("lsf-requests", sync);
      window.removeEventListener("storage", sync);
    };
  }, []);
  return list;
}

// Number shown on the Alerts bell: new requests for a provider + answers a customer has not seen.
export function alertCount(list, userId) {
  if (!userId) return 0;
  const incoming = list.filter((r) => r.ownerId === userId && r.status === "pending").length;
  const answers = list.filter((r) => r.customerId === userId && r.customerSeen === false).length;
  return incoming + answers;
}