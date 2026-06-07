import { useEffect, useState } from 'react';
import { api } from '../api/client';
import { useTrip } from '../context/TripContext';
import PageShell from '../components/PageShell';
import ListingCard, { priceLine } from '../components/ListingCard';
import SourceBadge from '../components/SourceBadge';
import '../components/ListingCard.css';
import '../components/SourceBadge.css';

export default function Stays() {
  const { trip } = useTrip();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!trip?.destination) {
      setLoading(false);
      return;
    }
    api
      .searchStays({ destination: trip.destination, budget: trip.totalBudget || 10000 })
      .then(setData)
      .finally(() => setLoading(false));
  }, [trip]);

  return (
    <PageShell title="Stays" subtitle="Budget hostels, hotels & homestays via Gemini." needsTrip>
      {data && (
        <p style={{ marginBottom: '1rem' }}>
          <SourceBadge source={data.source} />
        </p>
      )}
      {loading && <p className="loading">Finding stays…</p>}
      {data?.stays?.map((s) => (
        <ListingCard
          key={s.name}
          badge={s.type}
          title={s.name}
          lines={[priceLine(s.pricePerNight, '/night'), `Rating ${s.rating} ★`, s.area].filter(Boolean)}
        />
      ))}
    </PageShell>
  );
}
