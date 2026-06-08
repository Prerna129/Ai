import { useEffect, useState } from 'react';
import { api } from '../api/client';
import { useTrip } from '../context/TripContext';
import PageShell from '../components/PageShell';
import ListingCard from '../components/ListingCard';
import SourceBadge from '../components/SourceBadge';
import '../components/ListingCard.css';
import '../components/SourceBadge.css';

export default function Dining() {
  const { trip } = useTrip();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!trip?.destination) {
      setLoading(false);
      return;
    }
    api
      .getDining(trip.destination)
      .then(setData)
      .finally(() => setLoading(false));
  }, [trip]);

  return (
    <PageShell title="Food & Shopping" subtitle="Cafes, restaurants & bazaars — curated by Gemini." needsTrip>
      {data && (
        <p style={{ marginBottom: '1rem' }}>
          <SourceBadge source={data.source} />
        </p>
      )}
      {loading && <p className="loading">Finding local favorites…</p>}
      {data?.places?.map((p) => (
        <ListingCard
          key={p.name}
          title={p.name}
          lines={[
            p.cuisine || 'Food & Shopping',
            `⭐ ${p.rating}`,
            p.mustTry && `Must try: ${p.mustTry}`,
            p.priceRange && p.priceRange,
            p.location && `📍 ${p.location}`,
            p.reviews && p.reviews.length > 0 && `Reviews: ${p.reviews.slice(0, 2).join('; ')}`,
          ].filter(Boolean)}
        />
      ))}
    </PageShell>
  );
}
