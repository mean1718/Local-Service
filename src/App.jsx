import { useEffect, useState } from "react";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import Navbar from "./components/Navbar.jsx";
import BottomNav from "./components/BottomNav.jsx";
import ProtectedRoute from "./components/ProtectedRoute.jsx";
import Home from "./pages/Home.jsx";
import Services from "./pages/Services.jsx";
import ServiceDetail from "./pages/ServiceDetail.jsx";
import PostService from "./pages/PostService.jsx";
import ReportIssue from "./pages/ReportIssue.jsx";
import Login from "./pages/Login.jsx";
import Register from "./pages/Register.jsx";
import Profile from "./pages/Profile.jsx";
import Requests from "./pages/Requests.jsx";
import ProviderProfile from "./pages/ProviderProfile.jsx";
import servicesData from "./data/services.js";
import { AuthProvider } from "./context/AuthContext.jsx";
import "./index.css";

// New storage key so the larger sample list shows up (old saved lists are ignored).
const STORAGE_KEY = "lsf_services_v3";

// Root app component: holds global state and routes.
function App() {
  // Services list is persisted in localStorage to feel "real" between refreshes.
  const [services, setServices] = useState(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        const parsed = JSON.parse(stored);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {
      // Ignore storage errors and fall back to seed data.
    }
    return servicesData;
  });
  // Current location controls default filtering across the app.
  const [currentLocation, setCurrentLocation] = useState("Phnom Penh");

  // Add a new service (used by PostService). Returns the new id.
  const addService = (newService) => {
    const id = services.reduce((max, s) => Math.max(max, s.id), 0) + 1;
    setServices([...services, { ...newService, id }]);
    return id;
  };

  // Remove a service (used by the Profile page).
  const deleteService = (id) => setServices((prev) => prev.filter((s) => s.id !== id));

  // Persist services to localStorage whenever they change.
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(services));
    } catch {
      // Ignore storage errors.
    }
  }, [services]);

  return (
    <AuthProvider>
      <Router future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
        <div className="min-h-screen bg-slate-50 text-slate-900 pb-24">
          <Navbar currentLocation={currentLocation} onChangeLocation={setCurrentLocation} />
          <main className="px-4 sm:px-6 pb-6">
            <Routes>
              <Route path="/" element={<Home services={services} currentLocation={currentLocation} />} />
              <Route path="/services" element={<Services services={services} currentLocation={currentLocation} />} />
              <Route path="/services/:id" element={<ServiceDetail services={services} />} />
              <Route path="/post-service" element={<ProtectedRoute allowedRoles={["provider"]}><PostService onAddService={addService} /></ProtectedRoute>} />
              <Route path="/report" element={<ReportIssue />} />
              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Register />} />
              <Route path="/requests" element={<ProtectedRoute><Requests /></ProtectedRoute>} />
              <Route path="/provider/:key" element={<ProviderProfile services={services} />} />
              <Route path="/profile" element={<ProtectedRoute><Profile services={services} onDeleteService={deleteService} /></ProtectedRoute>} />
            </Routes>
          </main>
          <BottomNav />
        </div>
      </Router>
    </AuthProvider>
  );
}

export default App;