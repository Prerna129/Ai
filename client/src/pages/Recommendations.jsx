import { useEffect, useState } from 'react';
import { api } from '../api/client';
import { useTrip } from '../context/TripContext';
import PageShell from '../components/PageShell';
import SourceBadge from '../components/SourceBadge';
import { formatInr } from '../utils/format';
import '../components/SourceBadge.css';

export default function Recommendations() {
  const { trip } = useTrip();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  const load = () => {
    setLoading(true);
    api
      .getRecommendations({
        userId: trip?.userId,
        preferences: trip?.destination ? { currentDestination: trip.destination } : {},
      })
      .then(setData)
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
  }, [trip?.userId]);

  return (
    <PageShell title="AI Recommendations" subtitle="Gemini suggests India trips based on your profile.">
      <button type="button" className="btn btn-secondary" onClick={load} disabled={loading} style={{ marginBottom: '1rem' }}>
        {loading ? 'Gemini thinking…' : 'Refresh'}
      </button>
      {data && (
        <p style={{ marginBottom: '1rem' }}>
          <SourceBadge source={data.source} />
        </p>
      )}
      {loading && <p className="loading">Personalizing destinations for you…</p>}
      {data?.recommendations?.map((r) => (
        <div key={r.city + r.state} className="card" style={{ marginBottom: '0.75rem' }}>
          <h3>
            {r.city}, {r.state}
          </h3>
          <p>{r.reason || r.tags?.join(', ')}</p>
          {r.estimatedBudget && <p className="listing-line">Est. budget {formatInr(r.estimatedBudget)}</p>}
        </div>
      ))}
    </PageShell>
  );
}
