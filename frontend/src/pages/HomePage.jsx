import { useEffect, useMemo, useRef, useState } from "react";
import { motion } from "framer-motion";
import { Compass, MapPinned, Radar, RadioTower } from "lucide-react";
import api from "../api/client.js";
import SectionHeader from "../components/SectionHeader.jsx";
import MapPanel from "../components/MapPanel.jsx";
import LocationSearchBar from "../components/LocationSearchBar.jsx";
import LibraryFilters from "../components/LibraryFilters.jsx";
import LibraryCardSkeleton from "../components/LibraryCardSkeleton.jsx";
import HomeBannerCarousel from "../components/HomeBannerCarousel.jsx";
import LibraryCarouselRow from "../components/LibraryCarouselRow.jsx";
import { useGeolocation } from "../hooks/useGeolocation.js";
import { useAuth } from "../context/AuthContext.jsx";
import { useHeaderSearch } from "../context/HeaderSearchContext.jsx";
import { useSocket } from "../hooks/useSocket.js";

const HYDERABAD_CENTER = { lat: 17.385, lng: 78.4867 };

const reverseGeocode = async ({ lat, lng }) => {
  const response = await fetch(
    `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}`,
    {
      headers: {
        Accept: "application/json",
      },
    }
  );
  const result = await response.json();
  return result.display_name || "Your current location";
};

const categoryTabs = [
  "Colleges",
  "Public Libraries",
  "24/7 Study Hubs",
  "Silent Zones",
  "Cafes",
  "Group Study",
  "Premium Spaces",
  "Near Me",
];

const categorySectionMap = {
  Colleges: "recommended",
  "Public Libraries": "trending",
  "24/7 Study Hubs": "premium",
  "Silent Zones": "silent",
  Cafes: "wifi",
  "Group Study": "group",
  "Premium Spaces": "featured",
  "Near Me": "trending",
};

const defaultFilters = {
  maxDistanceKm: 100,
  minAvailableSeats: 0,
  amenity: "",
};

export default function HomePage() {
  const { user } = useAuth();
  const { setConfig: setHeaderSearchConfig } = useHeaderSearch();
  const socket = useSocket();
  const { location, error: locationError, loading: geolocationLoading, requestLocation } = useGeolocation();
  const [libraries, setLibraries] = useState([]);
  const [view, setView] = useState("list");
  const [locationQuery, setLocationQuery] = useState("Hyderabad");
  const [detectedLocationLabel, setDetectedLocationLabel] = useState("Hyderabad");
  const [searchCenter, setSearchCenter] = useState(HYDERABAD_CENTER);
  const [activeLibrary, setActiveLibrary] = useState(null);
  const [loading, setLoading] = useState(false);
  const [feedback, setFeedback] = useState("");
  const [activeCategory, setActiveCategory] = useState("Colleges");
  const [filters, setFilters] = useState(defaultFilters);
  const sectionRefs = useRef({});

  useEffect(() => {
    const fetchNearbyLibraries = async () => {
      setLoading(true);
      setFeedback("");

      try {
        const response = await api.get("/libraries", {
          params: {
            lat: searchCenter.lat,
            lng: searchCenter.lng,
            radiusKm: 100,
          },
        });
        const fetchedLibraries = response.data.libraries || [];
        setLibraries(fetchedLibraries);
        setActiveLibrary((current) => current || fetchedLibraries[0] || null);

        if (!fetchedLibraries.length) {
          setFeedback("No libraries found within 100 km. Showing suggestions around Hyderabad.");
          if (searchCenter.lat !== HYDERABAD_CENTER.lat || searchCenter.lng !== HYDERABAD_CENTER.lng) {
            setSearchCenter(HYDERABAD_CENTER);
            setDetectedLocationLabel("Hyderabad");
          }
        }
      } catch (error) {
        setLibraries([]);
        setActiveLibrary(null);
        setFeedback(error.response?.data?.message || "Unable to fetch nearby libraries.");
      } finally {
        setLoading(false);
      }
    };

    fetchNearbyLibraries();
  }, [searchCenter]);

  useEffect(() => {
    if (!socket) return;

    const handleDiscoveryUpdate = (payload) => {
      setLibraries((current) =>
        current.map((library) =>
          library._id === payload.libraryId
            ? {
                ...library,
                availableSeats: payload.availableSeats,
                availableSeatsCount: payload.availableSeats,
              }
            : library
        )
      );
      setActiveLibrary((current) =>
        current && current._id === payload.libraryId
          ? { ...current, availableSeats: payload.availableSeats, availableSeatsCount: payload.availableSeats }
          : current
      );
    };

    socket.on("discovery:update", handleDiscoveryUpdate);
    return () => socket.off("discovery:update", handleDiscoveryUpdate);
  }, [socket]);

  useEffect(() => {
    if (!location) return;

    reverseGeocode(location)
      .then((label) => setDetectedLocationLabel(label))
      .catch(() => setDetectedLocationLabel("Your current location"));
  }, [location]);

  const favorites = useMemo(() => new Set(user?.favorites?.map((item) => item.library) || []), [user]);

  const filteredLibraries = useMemo(
    () =>
      libraries.filter((library) => {
        const distanceOk =
          typeof library.distanceKm !== "number" || library.distanceKm <= filters.maxDistanceKm;
        const seatsOk = library.availableSeatsCount >= filters.minAvailableSeats;
        const amenityOk = !filters.amenity || library.amenities?.includes(filters.amenity);
        return distanceOk && seatsOk && amenityOk;
      }),
    [libraries, filters]
  );

  useEffect(() => {
    setActiveLibrary(filteredLibraries[0] || null);
  }, [filteredLibraries]);

  const recommendedLibraries = useMemo(() => filteredLibraries.slice(0, 10), [filteredLibraries]);
  const hasActiveFilters =
    filters.maxDistanceKm !== defaultFilters.maxDistanceKm ||
    filters.minAvailableSeats !== defaultFilters.minAvailableSeats ||
    filters.amenity !== defaultFilters.amenity;
  const noLibrariesAvailable = !libraries.length;
  const showFilteredEmptyState = !loading && !filteredLibraries.length && hasActiveFilters && !noLibrariesAvailable;

  const trendingLibraries = useMemo(
    () =>
      [...filteredLibraries]
        .sort((first, second) => {
          const ratingGap = (second.ratingAverage || 0) - (first.ratingAverage || 0);
          if (ratingGap !== 0) return ratingGap;
          return (first.distanceKm || 0) - (second.distanceKm || 0);
        })
        .slice(0, 10),
    [filteredLibraries]
  );

  const wifiLibraries = useMemo(
    () => filteredLibraries.filter((library) => library.amenities?.includes("WiFi")).slice(0, 10),
    [filteredLibraries]
  );

  const silentLibraries = useMemo(
    () => filteredLibraries.filter((library) => library.amenities?.includes("Silent Zone")).slice(0, 10),
    [filteredLibraries]
  );

  const groupLibraries = useMemo(
    () => filteredLibraries.filter((library) => library.amenities?.includes("Group Tables")).slice(0, 10),
    [filteredLibraries]
  );

  const premiumLibraries = useMemo(
    () =>
      filteredLibraries
        .filter(
          (library) =>
            library.type === "college" ||
            library.tags?.includes("premium") ||
            Number(library.workingHours?.closeHour || 0) >= 23
        )
        .slice(0, 10),
    [filteredLibraries]
  );

  const handleFavorite = async (libraryId) => {
    if (!user) return;
    await api.post(`/users/favorites/${libraryId}`);
  };

  const geocodeQuery = async () => {
    if (!locationQuery.trim()) {
      setFeedback("Enter a city, area, or landmark to search.");
      return;
    }

    setLoading(true);

    try {
      const response = await fetch(
        `https://nominatim.openstreetmap.org/search?format=json&limit=1&q=${encodeURIComponent(locationQuery)}`,
        {
          headers: {
            Accept: "application/json",
          },
        }
      );
      const results = await response.json();

      if (!Array.isArray(results) || !results.length) {
        setFeedback("No matching location found. Try Hyderabad, Jubilee Hills, or Gachibowli.");
        return;
      }

      const nextCenter = {
        lat: Number(results[0].lat),
        lng: Number(results[0].lon),
      };
      setSearchCenter(nextCenter);
      setLocationQuery(results[0].display_name);
      setDetectedLocationLabel(results[0].display_name);
      setFeedback("");
      setView("map");
    } catch (_error) {
      setFeedback("Location search is unavailable right now. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleUseMyLocation = async () => {
    const nextLocation = await requestLocation();
    if (!nextLocation) {
      return;
    }

    setSearchCenter(nextLocation);
    setLocationQuery("My current location");
    setFeedback("");
    setView("map");
  };

  const scrollToCategorySection = (category) => {
    const sectionKey = categorySectionMap[category];

    setActiveCategory(category);

    if (view !== "list") {
      setView("list");
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          sectionRefs.current[sectionKey]?.scrollIntoView({ behavior: "smooth", block: "start" });
        });
      });
      return;
    }

    sectionRefs.current[sectionKey]?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  useEffect(() => {
    setHeaderSearchConfig({
      value: locationQuery,
      onChange: setLocationQuery,
      onSubmit: geocodeQuery,
    });

    return () => setHeaderSearchConfig(null);
  }, [geocodeQuery, locationQuery, setHeaderSearchConfig]);

  return (
    <div className="space-y-10 pb-24 lg:space-y-12 lg:pb-12">
      <section className="sticky top-[81px] z-40 -mx-4 bg-slate-50/95 px-4 py-3 backdrop-blur md:-mx-6 md:px-6 lg:-mx-8 lg:px-8">
        <div className="relative z-40 rounded-full bg-slate-100/90 px-2 py-2 shadow-[0_10px_24px_rgba(15,23,42,0.05)] ring-1 ring-slate-200">
          <div className="hide-scrollbar flex h-10 snap-x snap-mandatory flex-nowrap items-center gap-3 overflow-x-auto">
          {categoryTabs.map((category) => (
            <button
              key={category}
              type="button"
              onClick={() => scrollToCategorySection(category)}
              className={`shrink-0 snap-start rounded-full px-5 py-2 whitespace-nowrap text-sm font-medium transition-all duration-300 ${
                activeCategory === category
                  ? "bg-rose-600 text-white shadow-[0_12px_24px_rgba(225,29,72,0.20)]"
                  : "border border-slate-200 bg-white text-slate-600 hover:-translate-y-0.5 hover:border-rose-200 hover:bg-rose-50 hover:text-rose-600 hover:shadow-[0_10px_20px_rgba(225,29,72,0.10)]"
              }`}
            >
              {category}
            </button>
          ))}
          </div>
        </div>
      </section>

      <div
        ref={(node) => {
          sectionRefs.current.featured = node;
        }}
        className="scroll-mt-40"
      >
        <HomeBannerCarousel libraries={filteredLibraries.length ? filteredLibraries : libraries} />
      </div>

      <section className="space-y-6 rounded-[28px] border border-slate-200 bg-white p-5 shadow-[0_18px_44px_rgba(15,23,42,0.06)] md:p-6">
        <div className="space-y-4">
          <LocationSearchBar
            value={locationQuery}
            onChange={setLocationQuery}
            onSubmit={geocodeQuery}
            onUseMyLocation={handleUseMyLocation}
            loading={loading || geolocationLoading}
            detectedLocationLabel={detectedLocationLabel}
          />

          <div className="flex flex-col gap-3 xl:flex-row xl:items-center xl:justify-between">
            <div className="segmented-control w-fit">
              {["list", "map"].map((mode) => (
                <button
                  key={mode}
                  type="button"
                  onClick={() => setView(mode)}
                  className={`segmented-option ${view === mode ? "segmented-option-active" : ""}`}
                >
                  {mode}
                </button>
              ))}
            </div>
            <div className="flex flex-wrap gap-2">
              <span className="pill">Live seat counts</span>
              <span className="pill">100 km radius</span>
              <span className="pill">Nearby first</span>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          {[
            ["Libraries in range", String(filteredLibraries.length).padStart(2, "0"), Compass],
            ["Search radius", "100 km", Radar],
            ["Detected place", detectedLocationLabel || "Hyderabad", MapPinned],
            ["Realtime seats", "Socket.io", RadioTower],
          ].map(([label, value, Icon]) => (
            <motion.div
              key={label}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, ease: "easeOut" }}
              className="rounded-[24px] border border-slate-200 bg-slate-50 p-4 shadow-[0_10px_26px_rgba(15,23,42,0.04)]"
            >
              <div className="flex items-center justify-between">
                <p className="text-xs uppercase tracking-[0.25em] text-slate-500">{label}</p>
                <Icon className="h-4 w-4 text-rose-500" />
              </div>
              <p className="mt-3 font-display text-2xl font-semibold leading-tight text-slate-900">{value}</p>
            </motion.div>
          ))}
        </div>

        {locationError ? <p className="text-sm text-slate-500">{locationError}</p> : null}
        {feedback ? <p className="text-sm text-slate-500">{feedback}</p> : null}
      </section>

      <LibraryFilters filters={filters} onChange={(partial) => setFilters((current) => ({ ...current, ...partial }))} />

      {view === "map" ? (
        <section className="space-y-6">
          <SectionHeader
            eyebrow="Near You"
            title="Explore libraries on the map"
            description="Use the live map to inspect nearby libraries while keeping the same booking and seat discovery flow."
          />
          <MapPanel
            libraries={filteredLibraries}
            center={searchCenter}
            activeLibrary={activeLibrary}
            onSelectLibrary={setActiveLibrary}
          />
        </section>
      ) : loading ? (
        <section className="space-y-8">
          <SectionHeader
            eyebrow="Recommended"
            title="Loading premium study spaces"
            description="Fetching nearby public and college libraries with live availability."
          />
          <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-4">
            {Array.from({ length: 8 }).map((_, index) => (
              <LibraryCardSkeleton key={index} />
            ))}
          </div>
        </section>
      ) : filteredLibraries.length ? (
        <div className="space-y-12">
          <div
            ref={(node) => {
              sectionRefs.current.recommended = node;
            }}
            className="scroll-mt-40"
          >
            <LibraryCarouselRow
              rowKey="recommended"
              title="Recommended Libraries"
              subtitle="Handpicked study spaces with the best balance of distance, availability, and comfort."
              libraries={recommendedLibraries}
              onFavorite={handleFavorite}
              favorites={favorites}
            />
          </div>
          <div
            ref={(node) => {
              sectionRefs.current.trending = node;
            }}
            className="scroll-mt-40"
          >
            <LibraryCarouselRow
              rowKey="trending"
              title="Trending Near You"
              subtitle="Top-rated libraries, college spaces, and live seat hotspots around your current search area."
              libraries={trendingLibraries}
              onFavorite={handleFavorite}
              favorites={favorites}
            />
          </div>
          <div
            ref={(node) => {
              sectionRefs.current.wifi = node;
            }}
            className="scroll-mt-40"
          >
            <LibraryCarouselRow
              rowKey="wifi"
              title="Best WiFi Libraries"
              subtitle="Stable WiFi, charging points, and premium work-friendly study setups."
              libraries={wifiLibraries}
              onFavorite={handleFavorite}
              favorites={favorites}
            />
          </div>
          <div
            ref={(node) => {
              sectionRefs.current.silent = node;
            }}
            className="scroll-mt-40"
          >
            <LibraryCarouselRow
              rowKey="silent"
              title="Silent Zone Picks"
              subtitle="Calm reading rooms and distraction-free environments for deep work."
              libraries={silentLibraries}
              onFavorite={handleFavorite}
              favorites={favorites}
            />
          </div>
          <div
            ref={(node) => {
              sectionRefs.current.group = node;
            }}
            className="scroll-mt-40"
          >
            <LibraryCarouselRow
              rowKey="group"
              title="Group Study Friendly"
              subtitle="Libraries and study lounges that work well for collaborative prep and project sessions."
              libraries={groupLibraries}
              onFavorite={handleFavorite}
              favorites={favorites}
            />
          </div>
          <div
            ref={(node) => {
              sectionRefs.current.premium = node;
            }}
            className="scroll-mt-40"
          >
            <LibraryCarouselRow
              rowKey="premium"
              title="Premium 24/7 Libraries"
              subtitle="Late-hour campuses, premium lounges, and top-tier spaces for long study sessions."
              libraries={premiumLibraries}
              onFavorite={handleFavorite}
              favorites={favorites}
            />
          </div>
        </div>
      ) : (
        <section className="rounded-[30px] border border-slate-200 bg-white px-8 py-16 text-center text-sm text-slate-500 shadow-[0_18px_42px_rgba(15,23,42,0.08)]">
          <div className="mx-auto max-w-md">
            <p className="font-display text-2xl font-semibold text-slate-900">
              {showFilteredEmptyState ? "No libraries match your filters" : "No libraries available right now"}
            </p>
            <p className="mt-3 leading-6">
              {showFilteredEmptyState
                ? "Try widening the distance, lowering the minimum seats, or switching amenities to All."
                : feedback || "Try another location or come back after nearby libraries are added."}
            </p>
            {showFilteredEmptyState ? (
              <button
                type="button"
                onClick={() => setFilters(defaultFilters)}
                className="mt-6 inline-flex items-center justify-center rounded-full bg-slate-900 px-5 py-3 text-sm font-semibold text-white transition hover:bg-slate-700"
              >
                Clear filters
              </button>
            ) : null}
          </div>
        </section>
      )}
    </div>
  );
}
