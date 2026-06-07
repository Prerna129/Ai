import { createContext, useContext, useState, useEffect } from 'react';

const TripContext = createContext(null);

export function TripProvider({ children }) {
  const [trip, setTrip] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('bharatYatraTrip') || 'null');
    } catch {
      return null;
    }
  });

  useEffect(() => {
    if (trip) localStorage.setItem('bharatYatraTrip', JSON.stringify(trip));
    else localStorage.removeItem('bharatYatraTrip');
  }, [trip]);

  const updateTrip = (partial) => setTrip((t) => ({ ...t, ...partial }));

  return (
    <TripContext.Provider value={{ trip, setTrip, updateTrip }}>
      {children}
    </TripContext.Provider>
  );
}

export function useTrip() {
  const ctx = useContext(TripContext);
  if (!ctx) throw new Error('useTrip must be used within TripProvider');
  return ctx;
}
