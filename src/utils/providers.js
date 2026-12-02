// A provider is either a registered user (ownerId) or a sample provider (name based).
export function providerKeyOf(service) {
  if (service.ownerId != null) return `u-${service.ownerId}`;
  const base = (service.providerName || service.name || "provider").toLowerCase();
  return `seed-${base.replace(/[^a-z0-9]+/g, "-")}`;
}

// Only real photos count: uploaded (data:), web links, or files you put in public/images/providers/.
// Old cartoon placeholders are ignored so the card stays clean.
export function realPhoto(url) {
  return url && (url.startsWith("data:") || url.startsWith("http") || url.startsWith("/images/providers/")) ? url : "";
}