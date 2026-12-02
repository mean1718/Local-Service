
import { useEffect, useMemo, useState } from "react";
import { useLocation } from "react-router-dom";
import SearchBar from "../components/SearchBar";
import ServiceCard from "../components/ServiceCard";

// Services page: filters + search + list of service cards.
export default function Services({
  services = [],
  currentLocation = "",
}) {
  const location = useLocation();

  // Read incoming search/category state from Home page navigation.
  const navigationState = location.state || {};

  // Search/filter state
  const [serviceQuery, setServiceQuery] = useState(
    navigationState.service || ""
  );

  const [locationQuery, setLocationQuery] = useState(
    navigationState.location || ""
  );

  const [categoryFilter, setCategoryFilter] = useState(
    navigationState.category || ""
  );

  const [priceFilter, setPriceFilter] = useState("");
  const [ratingFilter, setRatingFilter] = useState("");

  // UI controls
  const [showFilters, setShowFilters] = useState(true);
  const [sortMode, setSortMode] = useState("rating");
  const [showAllLocations, setShowAllLocations] = useState(false);
  const [loading, setLoading] = useState(true);

  // Reset loading when the services list changes.
  useEffect(() => {
    const timer = setTimeout(() => {
      setLoading(false);
    }, 450);

    return () => clearTimeout(timer);
  }, [services]);

  // Decide which location filter to use.
  const effectiveLocationQuery = useMemo(() => {
    if (showAllLocations) return "";

    if (locationQuery.trim()) {
      return locationQuery.trim();
    }

    if (serviceQuery.trim()) {
      return "";
    }

    return currentLocation || "";
  }, [
    locationQuery,
    serviceQuery,
    currentLocation,
    showAllLocations,
  ]);

  // Build category dropdown dynamically from services.
  const categoryOptions = useMemo(() => {
    const categories = services
      .map((service) => service.category)
      .filter(
        (value) =>
          typeof value === "string" &&
          value.trim() !== ""
      )
      .map((value) => value.trim());

    const uniqueCategories = [...new Set(categories)];

    if (
      categoryFilter &&
      !uniqueCategories.includes(categoryFilter)
    ) {
      uniqueCategories.unshift(categoryFilter);
    }

    return uniqueCategories;
  }, [services, categoryFilter]);

  // Apply all filters and sorting.
  const filteredServices = useMemo(() => {
    const query = serviceQuery.trim().toLowerCase();
    const locationQueryLower =
      effectiveLocationQuery.trim().toLowerCase();

    return services
      .filter((service) => {
        const serviceName = (
          service.name || ""
        ).toLowerCase();

        const serviceLocation = (
          service.location || ""
        ).toLowerCase();

        const serviceCategory = (
          service.category || ""
        ).toLowerCase();

        const matchesService =
          query === "" || serviceName.includes(query);

        const matchesLocation =
          locationQueryLower === "" ||
          serviceLocation.includes(locationQueryLower);

        const matchesCategory =
          categoryFilter === "" ||
          serviceCategory === categoryFilter.toLowerCase();

        const servicePrice = Number(service.price);
        const serviceRating = Number(service.rating);

        const maxPrice = Number(priceFilter);
        const minRating = Number(ratingFilter);

        const matchesPrice =
          priceFilter === "" ||
          (
            Number.isFinite(servicePrice) &&
            servicePrice <= maxPrice
          );

        const matchesRating =
          ratingFilter === "" ||
          (
            Number.isFinite(serviceRating) &&
            serviceRating >= minRating
          );

        return (
          matchesService &&
          matchesLocation &&
          matchesCategory &&
          matchesPrice &&
          matchesRating
        );
      })
      .sort((a, b) => {
        if (sortMode === "price") {
          return Number(a.price || 0) -
            Number(b.price || 0);
        }

        if (sortMode === "rating") {
          return Number(b.rating || 0) -
            Number(a.rating || 0);
        }

        return 0;
      });
  }, [
    services,
    serviceQuery,
    effectiveLocationQuery,
    categoryFilter,
    priceFilter,
    ratingFilter,
    sortMode,
  ]);

  // Clear all filters.
  const handleClear = () => {
    setServiceQuery("");
    setLocationQuery("");
    setCategoryFilter("");
    setPriceFilter("");
    setRatingFilter("");
    setShowAllLocations(true);
  };

  return (
    <main className="mx-auto max-w-md pb-6 sm:max-w-lg lg:max-w-3xl">
      {/* Page heading and actions */}
      <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-xl font-semibold">
            All Services
          </h2>

          <p className="text-sm text-zinc-500">
            {filteredServices.length} results
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          {/* Sort button */}
          <button
            type="button"
            className="rounded-2xl border border-zinc-200 bg-white px-3 py-2 text-xs font-semibold text-zinc-600 shadow-sm hover:border-zinc-300"
            onClick={() =>
              setSortMode((previous) =>
                previous === "rating" ? "price" : "rating"
              )
            }
          >
            Sort: {sortMode === "rating" ? "Rating" : "Price"}
          </button>

          {/* Filter toggle */}
          <button
            type="button"
            className="rounded-2xl bg-zinc-900 px-3 py-2 text-xs font-semibold text-white shadow-sm hover:bg-zinc-800"
            onClick={() =>
              setShowFilters((previous) => !previous)
            }
          >
            {showFilters ? "Hide Filters" : "Show Filters"}
          </button>
        </div>
      </div>

      {/* Filters */}
      {showFilters && (
        <div className="mt-4 grid gap-3 rounded-2xl bg-white p-4 shadow-lg sm:grid-cols-2">
          {/* Category filter */}
          <label className="text-xs font-semibold text-zinc-600">
            Category

            <select
              value={categoryFilter}
              onChange={(event) =>
                setCategoryFilter(event.target.value)
              }
              className="mt-2 w-full rounded-2xl border border-zinc-200 bg-white px-3 py-2 text-sm focus:border-accent focus:outline-none"
            >
              <option value="">All Categories</option>

              {categoryOptions.map((category) => (
                <option key={category} value={category}>
                  {category}
                </option>
              ))}
            </select>
          </label>

          {/* Price and rating filters */}
          <div className="grid grid-cols-2 gap-3">
            <label className="text-xs font-semibold text-zinc-600">
              Max Price

              <input
                type="number"
                min="0"
                value={priceFilter}
                onChange={(event) =>
                  setPriceFilter(event.target.value)
                }
                placeholder="e.g. 20"
                className="mt-2 w-full rounded-2xl border border-zinc-200 bg-white px-3 py-2 text-sm focus:border-accent focus:outline-none"
              />
            </label>

            <label className="text-xs font-semibold text-zinc-600">
              Min Rating

              <input
                type="number"
                min="0"
                max="5"
                step="0.1"
                value={ratingFilter}
                onChange={(event) =>
                  setRatingFilter(event.target.value)
                }
                placeholder="e.g. 4.0"
                className="mt-2 w-full rounded-2xl border border-zinc-200 bg-white px-3 py-2 text-sm focus:border-accent focus:outline-none"
              />
            </label>
          </div>
        </div>
      )}

      {/* Search and location filter */}
      <SearchBar
        service={serviceQuery}
        setService={setServiceQuery}
        location={effectiveLocationQuery}
        setLocation={(value) => {
          setLocationQuery(value);
          setShowAllLocations(false);
        }}
        initialLocation={currentLocation}
        onSearch={() => {
          setShowAllLocations(false);
          setShowFilters(false);
        }}
        onClear={handleClear}
      />

      {/* Services list */}
      <div className="mt-4 grid gap-4 sm:grid-cols-2">
        {loading ? (
          // Loading skeletons
          Array.from({ length: 6 }).map((_, index) => (
            <div
              key={`service-skeleton-${index}`}
              className="h-52 animate-pulse rounded-2xl bg-white shadow-lg"
            />
          ))
        ) : filteredServices.length > 0 ? (
          // Service cards
          filteredServices.map((service, index) => (
            <ServiceCard
              key={service.id || index}
              {...service}
              style={{
                animationDelay: `${index * 60}ms`,
              }}
            />
          ))
        ) : (
          // Empty state
          <div className="rounded-2xl bg-white p-6 text-center shadow-lg sm:col-span-2">
            <img
              src="/empty.svg"
              alt="No services found"
              className="mx-auto h-32 w-32"
            />

            <p className="mt-3 text-sm text-zinc-500">
              No services found. Try a different search
              or clear your filters.
            </p>

            <button
              type="button"
              onClick={handleClear}
              className="mt-4 rounded-xl bg-orange-500 px-4 py-2 text-sm font-semibold text-white hover:bg-orange-600"
            >
              Clear Filters
            </button>
          </div>
        )}
      </div>
    </main>
  );
}
