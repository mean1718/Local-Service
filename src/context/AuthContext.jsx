import { createContext, useContext, useState } from "react";

// Simple front-end authentication (demo): accounts live in localStorage.
// Passwords are hashed with SHA-256 before saving. A real backend would replace this later.
const AuthContext = createContext(null);
const USERS_KEY = "lsf_users";
const SESSION_KEY = "lsf_session";

function read(key, fallback) {
  try {
    const v = JSON.parse(localStorage.getItem(key));
    return v ?? fallback;
  } catch {
    return fallback;
  }
}

function write(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage errors.
  }
}

async function hashPassword(text) {
  if (window.crypto?.subtle) {
    const buf = await window.crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
    return Array.from(new Uint8Array(buf))
      .map((b) => b.toString(16).padStart(2, "0"))
      .join("");
  }
  return btoa(unescape(encodeURIComponent(text)));
}

// Remove the password hash before exposing a user to the UI.
function publicUser(u) {
  return { id: u.id, name: u.name, email: u.email, role: u.role, phone: u.phone || "", bio: u.bio || "", avatar: u.avatar || "", joined: u.id };
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    const id = read(SESSION_KEY, null);
    const found = read(USERS_KEY, []).find((u) => u.id === id);
    return found ? publicUser(found) : null;
  });

  const register = async ({ name, email, phone, password, role }) => {
    const users = read(USERS_KEY, []);
    const cleanEmail = email.trim().toLowerCase();
    if (users.some((u) => u.email === cleanEmail)) {
      return { ok: false, error: "An account with this email already exists." };
    }
    const newUser = {
      id: Date.now(),
      name: name.trim(),
      email: cleanEmail,
      phone: (phone || "").trim(),
      role: role === "provider" ? "provider" : "customer",
      hash: await hashPassword(password)
    };
    write(USERS_KEY, [...users, newUser]);
    write(SESSION_KEY, newUser.id);
    setUser(publicUser(newUser));
    return { ok: true };
  };

  const login = async (email, password) => {
    const users = read(USERS_KEY, []);
    const found = users.find((u) => u.email === email.trim().toLowerCase());
    if (!found || found.hash !== (await hashPassword(password))) {
      return { ok: false, error: "Wrong email or password." };
    }
    write(SESSION_KEY, found.id);
    setUser(publicUser(found));
    return { ok: true };
  };

  // Save profile changes (name, phone, bio, photo).
  const updateProfile = (changes) => {
    const users = read(USERS_KEY, []);
    const next = users.map((u) => (u.id === user.id ? { ...u, ...changes } : u));
    write(USERS_KEY, next);
    setUser(publicUser(next.find((u) => u.id === user.id)));
  };

  // Public info of any user (used for provider pages and avatars).
  const getUserById = (id) => {
    const found = read(USERS_KEY, []).find((u) => u.id === id);
    return found ? publicUser(found) : null;
  };

  const logout = () => {
    try {
      localStorage.removeItem(SESSION_KEY);
    } catch {
      // Ignore storage errors.
    }
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, register, login, logout, updateProfile, getUserById }}>
      {children}
    </AuthContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth() {
  return useContext(AuthContext);
}