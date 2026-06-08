import { useEffect, useState } from 'react';
import { api } from '../api/client';
import { useTrip } from '../context/TripContext';
import PageShell from '../components/PageShell';
import ListingCard, { priceLine } from '../components/ListingCard';
import SourceBadge from '../components/SourceBadge';
import '../components/ListingCard.css';
import '../components/SourceBadge.css';

export default function Transport() {
  const { trip } = useTrip();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!trip?.destination) {
      setLoading(false);
      return;
    }
    api
      .searchTransport({ 
        to: trip.destination, 
        budget: trip.totalBudget || 10000, 
        from: trip.from || 'New Delhi',
        startDate: trip.startDate,
        endDate: trip.endDate
      })
      .then(setData)
      .catch(() => setData(null))
      .finally(() => setLoading(false));
  }, [trip]);

  return (
    <PageShell title="Transport" subtitle="Gemini finds cheapest flights, trains & buses in India." needsTrip>
      {data && (
        <p style={{ marginBottom: '1rem' }}>
          <SourceBadge source={data.source} />
        </p>
      )}
      {loading && <p className="loading">Gemini searching fares…</p>}
      {!loading &&
        data?.options?.map((o) => (
          <ListingCard
            key={`${o.mode}-${o.name}`}
            badge={o.mode}
            title={o.name}
            lines={[
              `${o.from} → ${o.to}`, 
              `${o.duration} · ${o.provider}`,
              o.departureTime && `Departure: ${o.departureTime}`,
              o.arrivalTime && `Arrival: ${o.arrivalTime}`,
              priceLine(o.price), 
              o.tip
            ].filter(Boolean)}
          />
        ))}
    </PageShell>
  );
}
