import { useEffect, useState } from 'react';
import { api } from '../api/client';
import { useTrip } from '../context/TripContext';
import PageShell from '../components/PageShell';
import SourceBadge from '../components/SourceBadge';
import '../components/SourceBadge.css';

export default function Schedules() {
  const { trip } = useTrip();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const city = trip?.destination?.split(',')[0]?.trim() || 'Delhi';
    if (!trip?.destination) {
      setLoading(false);
      return;
    }
    api
      .getSchedules(city)
      .then(setData)
      .finally(() => setLoading(false));
  }, [trip]);

  return (
    <PageShell title="Local Transit" subtitle="Bus & metro timings from Gemini." needsTrip>
      {loading && <p className="loading">Loading schedules…</p>}
      {data && (
        <>
          <p style={{ marginBottom: '1rem' }}>
            <SourceBadge source={data.source} />
          </p>
          {data.metro?.length > 0 && (
            <div className="card" style={{ marginBottom: '1rem' }}>
              <h3>Metro — {data.city}</h3>
              {data.metro.map((m) => (
                <p key={m.line}>
                  {m.line}: {m.first} – {m.last} (every {m.frequency})
                </p>
              ))}
            </div>
          )}
          <div className="card">
            <h3>Bus</h3>
            {data.bus?.map((b) => (
              <p key={b.route}>
                {b.route}: {b.first} – {b.last}
              </p>
            ))}
          </div>
          {data.tips?.length > 0 && (
            <div className="card" style={{ marginTop: '1rem' }}>
              <h3>Transit tips</h3>
              <ul className="attraction-list">{data.tips.map((t) => <li key={t}>{t}</li>)}</ul>
            </div>
          )}
        </>
      )}
    </PageShell>
  );
}
