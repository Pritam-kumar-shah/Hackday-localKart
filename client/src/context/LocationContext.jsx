import { createContext, useContext, useState, useEffect } from 'react';

const LocationContext = createContext();

export const useLocation = () => useContext(LocationContext);

export const LocationProvider = ({ children }) => {
  const [location, setLocation] = useState(() => {
    const saved = localStorage.getItem('userLocation');
    return saved ? JSON.parse(saved) : null;
  });
  const [locationError, setLocationError] = useState(null);
  const [loading, setLoading] = useState(false);

  const requestLocation = () => {
    setLoading(true);
    setLocationError(null);

    if (!navigator.geolocation) {
      setLocationError('Geolocation is not supported by your browser');
      setLoading(false);
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const loc = {
          lat: position.coords.latitude,
          lng: position.coords.longitude,
          accuracy: position.coords.accuracy,
          timestamp: Date.now()
        };
        setLocation(loc);
        localStorage.setItem('userLocation', JSON.stringify(loc));
        setLoading(false);
      },
      (error) => {
        setLocationError(error.message);
        setLoading(false);
        // Set default location (Noida) for demo
        const defaultLoc = { lat: 28.6139, lng: 77.3651, accuracy: 0, timestamp: Date.now(), isDefault: true };
        setLocation(defaultLoc);
        localStorage.setItem('userLocation', JSON.stringify(defaultLoc));
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 300000 }
    );
  };

  const setManualLocation = (lat, lng, label) => {
    const loc = { lat, lng, accuracy: 0, timestamp: Date.now(), label };
    setLocation(loc);
    localStorage.setItem('userLocation', JSON.stringify(loc));
  };

  return (
    <LocationContext.Provider value={{
      location, locationError, loading, requestLocation, setManualLocation
    }}>
      {children}
    </LocationContext.Provider>
  );
};
