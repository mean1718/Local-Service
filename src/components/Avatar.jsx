const COLORS = ["bg-slate-700", "bg-amber-600", "bg-teal-700", "bg-indigo-700", "bg-stone-600", "bg-cyan-700"];

// Round profile picture. Shows the photo, or a coloured circle with the first letter.
export default function Avatar({ name = "?", src, size = "h-10 w-10", text = "text-sm", className = "" }) {
  const index = [...name].reduce((sum, ch) => sum + ch.charCodeAt(0), 0) % COLORS.length;
  if (src) {
    return <img src={src} alt={name} className={`${size} shrink-0 rounded-full object-cover ${className}`} />;
  }
  return (
    <div className={`${size} ${text} ${COLORS[index]} flex shrink-0 items-center justify-center rounded-full font-bold text-white ${className}`}>
      {name.trim().charAt(0).toUpperCase() || "?"}
    </div>
  );
}