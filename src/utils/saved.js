// Saved (favorite) services are stored in localStorage so they survive refresh.
const KEY = "lsf_saved";

export function getSaved() {
  try {
    const v = JSON.parse(localStorage.getItem(KEY));
    return Array.isArray(v) ? v : [];
  } catch {
    return [];
  }
}

export function toggleSaved(id) {
  const current = getSaved();
  const next = current.includes(id) ? current.filter((x) => x !== id) : [...current, id];
  try {
    localStorage.setItem(KEY, JSON.stringify(next));
  } catch {
    // Ignore storage errors.
  }
  window.dispatchEvent(new Event("lsf-saved"));
  return next;
}