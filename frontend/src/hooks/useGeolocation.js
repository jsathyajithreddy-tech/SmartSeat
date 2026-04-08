import { useState } from "react";

export const useGeolocation = () => {
  const [location, setLocation] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const requestLocation = () => {
    if (!navigator.geolocation) {
      setError("Geolocation is not supported in this browser.");
      return Promise.resolve(null);
    }

    setLoading(true);
    setError("");

    return new Promise((resolve) => {
      navigator.geolocation.getCurrentPosition(
        ({ coords }) => {
          const nextLocation = { lat: coords.latitude, lng: coords.longitude };
          setLocation(nextLocation);
          setLoading(false);
          resolve(nextLocation);
        },
        () => {
          setError("Location access denied. Search manually for your city instead.");
          setLoading(false);
          resolve(null);
        },
        { enableHighAccuracy: true, timeout: 10000 }
      );
    });
  };

  return { location, error, loading, requestLocation };
};
