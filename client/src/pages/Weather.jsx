import { useEffect, useState } from 'react';
import { api } from '../api/client';
import { useTrip } from '../context/TripContext';
import PageShell from '../components/PageShell';
import SourceBadge from '../components/SourceBadge';
import '../components/SourceBadge.css';

export default function Weather() {
  const { trip } = useTrip();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!trip?.destination) {
      setLoading(false);
      return;
    }
    api
      .getWeather(trip.destination)
      .then(setData)
      .finally(() => setLoading(false));
  }, [trip]);

  return (
    <PageShell title="Weather" subtitle="Best times to visit — powered by Gemini." needsTrip>
      {loading && <p className="loading">Loading weather advice…</p>}
      {data && (
        <div className="card">
          <h3>
            {data.destination} <SourceBadge source={data.source} />
          </h3>
          <p>
            <strong>Best months:</strong> {(data.bestMonths || []).join(', ')}
          </p>
          <p>
            <strong>Avoid:</strong> {(data.avoidMonths || []).join(', ')}
          </p>
          {data.avgTempC && (
            <p>
              Temp: {data.avgTempC.min}°C – {data.avgTempC.max}°C
            </p>
          )}
          <p>{data.summary}</p>
          {data.packingTips?.length > 0 && (
            <>
              <strong>Packing tips</strong>
              <ul className="attraction-list">{data.packingTips.map((t) => <li key={t}>{t}</li>)}</ul>
            </>
          )}
        </div>
      )}
    </PageShell>
  );
}
