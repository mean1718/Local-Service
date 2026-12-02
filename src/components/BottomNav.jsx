import { Link, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";

const icons = {
  home: <path d="M3 10.5 12 3l9 7.5V21a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z" />,
  services: <path d="M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z" />,
  post: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 8v8M8 12h8" />
    </>
  ),
  report: <path d="M5 21V4m0 0h11l-2 4 2 4H5" />,
  user: (
    <>
      <circle cx="12" cy="8" r="4" />
      <path d="M4 21c0-4 4-6 8-6s8 2 8 6" />
    </>
  )
};

// Clean bottom navigation: the active tab is tinted amber.
export default function BottomNav() {
  const location = useLocation();
  const { user } = useAuth();
  const items = [
    { label: "Home", to: "/", icon: "home" },
    { label: "Services", to: "/services", icon: "services" },
    ...(user?.role === "provider" ? [{ label: "Post", to: "/post-service", icon: "post" }] : []),
    { label: "Report", to: "/report", icon: "report" },
    { label: user ? "Account" : "Log in", to: user ? "/profile" : "/login", icon: "user" }
  ];

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 border-t border-slate-200 bg-white/95 backdrop-blur">
      <div className="mx-auto flex max-w-md items-center justify-between px-3 py-2 sm:max-w-lg">
        {items.map((item) => {
          const active =
            item.to === "/"
              ? location.pathname === "/"
              : location.pathname.startsWith(item.to) ||
                (item.icon === "user" && ["/login", "/register", "/profile", "/requests"].includes(location.pathname));
          return (
            <Link
              key={item.label}
              to={item.to}
              className={`flex w-[19%] flex-col items-center gap-0.5 rounded-xl py-1.5 text-[11px] font-semibold transition ${
                active ? "bg-amber-50 text-amber-700" : "text-slate-500 hover:text-slate-800"
              }`}
            >
              <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                {icons[item.icon]}
              </svg>
              {item.label}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}