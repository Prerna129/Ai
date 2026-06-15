import { useEffect, useState } from 'react';
import { api } from '../api/client';
import { useTrip } from '../context/TripContext';
import PageShell from '../components/PageShell';
import SourceBadge from '../components/SourceBadge';
import '../components/SourceBadge.css';

export default function Match() {
  const { trip } = useTrip();
  const [matches, setMatches] = useState([]);
  const [advice, setAdvice] = useState(null);
  const [form, setForm] = useState({ name: trip?.name || '', destination: trip?.destination || '', bio: '' });

  useEffect(() => {
    if (trip?.destination) {
      api.searchMatches(trip.destination).then(setMatches).catch(() => setMatches([]));
      api
        .getMatchAdvice({ destination: trip.destination, bio: form.bio, name: trip.name })
        .then(setAdvice)
        .catch(() => setAdvice(null));
    }
  }, [trip?.destination, trip?.name]);

  const join = async (e) => {
    e.preventDefault();
    if (!trip?.userId) return;
    await api.createMatch({ ...form, userId: trip?.userId, status: 'open' });
    const list = await api.searchMatches(form.destination);
    setMatches(list);
    const a = await api.getMatchAdvice({ destination: form.destination, bio: form.bio, name: form.name });
    setAdvice(a);
  };

  return (
    <PageShell title="Solo Traveler Matching" subtitle="Find buddies + Gemini safety & icebreaker tips.">
      {!trip?.userId && <div className="alert">Complete Plan Trip first to list yourself for matching.</div>}
      {advice && (
        <div className="card" style={{ marginBottom: '1.5rem' }}>
          <h3>
            Gemini solo travel tips <SourceBadge source={advice.source} />
          </h3>
          {advice.safetyTips?.length > 0 && (
            <>
              <strong>Safety</strong>
              <ul className="attraction-list">{advice.safetyTips.map((t) => <li key={t}>{t}</li>)}</ul>
            </>
          )}
          {advice.icebreakers?.length > 0 && (
            <>
              <strong>Icebreakers</strong>
              <ul className="attraction-list">{advice.icebreakers.map((t) => <li key={t}>{t}</li>)}</ul>
            </>
          )}
        </div>
      )}

      <form className="card" onSubmit={join} style={{ marginBottom: '1.5rem', maxWidth: 400 }}>
        <div className="form-group">
          <label>Name</label>
          <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
        </div>
        <div className="form-group">
          <label>Destination</label>
          <input value={form.destination} onChange={(e) => setForm({ ...form, destination: e.target.value })} required />
        </div>
        <div className="form-group">
          <label>Bio</label>
          <textarea value={form.bio} onChange={(e) => setForm({ ...form, bio: e.target.value })} rows={2} />
        </div>
        <button type="submit" className="btn btn-primary" disabled={!trip?.userId}>List me for matching</button>
      </form>

      {matches.length === 0 ? (
        <p className="empty">No open matches yet. Be the first!</p>
      ) : (
        matches.map((m) => (
          <div key={m._id} className="card" style={{ marginBottom: '0.75rem' }}>
            <h3>{m.name}</h3>
            <p>
              {m.destination} · {m.bio}
            </p>
          </div>
        ))
      )}
    </PageShell>
  );
}
