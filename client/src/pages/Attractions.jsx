import { useEffect, useState } from 'react';
import { api } from '../api/client';
import { useTrip } from '../context/TripContext';
import PageShell from '../components/PageShell';
import ListingCard, { priceLine } from '../components/ListingCard';
import SourceBadge from '../components/SourceBadge';
import '../components/ListingCard.css';
import '../components/SourceBadge.css';

export default function Attractions() {
  const { trip } = useTrip();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!trip?.destination) {
      setLoading(false);
      return;
    }
    api
      .getAttractions(trip.destination)
      .then(setData)
      .finally(() => setLoading(false));
  }, [trip]);

  return (
    <PageShell title="Attractions" subtitle="Top sights — researched by Gemini for India." needsTrip>
      {data && (
        <p style={{ marginBottom: '1rem' }}>
          <SourceBadge source={data.source} />
        </p>
      )}
      {loading && <p className="loading">Discovering attractions…</p>}
      {data?.attractions?.map((a) => (
        <ListingCard
          key={a.name}
          badge={a.category}
          title={a.name}
          lines={[
            `⭐ ${a.rating}`,
            a.entryFee != null ? `Entry ${priceLine(a.entryFee)}` : null,
            a.bestTime && `Best time: ${a.bestTime}`,
            a.duration && `Duration: ${a.duration}`,
            a.area && `Area: ${a.area}`,
            a.famousFor && `Famous for: ${a.famousFor}`,
            a.description && a.description,
          ].filter(Boolean)}
        />
      ))}
    </PageShell>
  );
}
