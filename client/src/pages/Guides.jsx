import { useEffect, useState } from 'react';
import { api } from '../api/client';
import { useTrip } from '../context/TripContext';
import PageShell from '../components/PageShell';
import SourceBadge from '../components/SourceBadge';
import { formatInr } from '../utils/format';
import '../components/SourceBadge.css';

export default function Guides() {
  const { trip } = useTrip();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!trip?.destination) {
      setLoading(false);
      return;
    }
    api
      .getGuides(trip.destination)
      .then(setData)
      .finally(() => setLoading(false));
  }, [trip]);

  return (
    <PageShell title="Local Guides" subtitle="Gemini-suggested guides (verify before booking)." needsTrip>
      {data && (
        <p style={{ marginBottom: '1rem' }}>
          <SourceBadge source={data.source} />
        </p>
      )}
      {loading && <p className="loading">Finding guides…</p>}
      <div className="alert" style={{ marginBottom: '1rem' }}>
        Guide contacts are AI-generated samples. Always verify credentials on-site before hiring.
      </div>
      {data?.guides?.map((g) => (
        <div key={g.phone + g.name} className="card" style={{ marginBottom: '0.75rem' }}>
          <h3>{g.name}</h3>
          <p>📞 {g.phone}</p>
          <p>Languages: {g.languages?.join(', ')} · ⭐ {g.rating}</p>
          <p>{formatInr(g.pricePerDay)}/day · {g.specialty}</p>
        </div>
      ))}
    </PageShell>
  );
}
