import { useEffect, useState } from 'react';
import { api } from '../api/client';
import { useTrip } from '../context/TripContext';
import PageShell from '../components/PageShell';
import SourceBadge from '../components/SourceBadge';
import '../components/SourceBadge.css';

export default function Journal() {
  const { trip } = useTrip();
  const [entries, setEntries] = useState([]);
  const [form, setForm] = useState({ title: '', content: '', destination: trip?.destination || '' });
  const [enhanced, setEnhanced] = useState(null);
  const [enhancing, setEnhancing] = useState(false);

  useEffect(() => {
    if (trip?.userId) api.getJournal(trip.userId).then(setEntries).catch(() => setEntries([]));
  }, [trip]);

  useEffect(() => {
    setForm((f) => ({ ...f, destination: trip?.destination || f.destination }));
  }, [trip?.destination]);

  const enhance = async () => {
    if (!form.content) return;
    setEnhancing(true);
    try {
      const result = await api.enhanceJournal({
        title: form.title,
        content: form.content,
        destination: form.destination || trip?.destination,
      });
      setEnhanced(result);
      if (result.title) setForm((f) => ({ ...f, title: result.title }));
      if (result.enhancedContent) setForm((f) => ({ ...f, content: result.enhancedContent }));
    } finally {
      setEnhancing(false);
    }
  };

  const submit = async (e) => {
    e.preventDefault();
    if (!trip?.userId) return;
    const fd = new FormData();
    fd.append('userId', trip.userId);
    fd.append('title', form.title);
    fd.append('content', form.content);
    fd.append('destination', form.destination);
    const entry = await api.createJournal(fd);
    setEntries((prev) => [entry, ...prev]);
    setForm({ title: '', content: '', destination: trip.destination });
    setEnhanced(null);
  };

  return (
    <PageShell title="Travel Journal" subtitle="Log memories — Gemini can polish your writing.">
      {trip?.userId ? (
        <form className="card" onSubmit={submit} style={{ marginBottom: '1.5rem' }}>
          <div className="form-group">
            <label>Title</label>
            <input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} required />
          </div>
          <div className="form-group">
            <label>Memory</label>
            <textarea value={form.content} onChange={(e) => setForm({ ...form, content: e.target.value })} rows={5} required />
          </div>
          <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
            <button type="button" className="btn btn-secondary" onClick={enhance} disabled={enhancing || !form.content}>
              {enhancing ? 'Enhancing…' : '✨ Enhance with Gemini'}
            </button>
            <button type="submit" className="btn btn-primary">Save entry</button>
          </div>
          {enhanced && (
            <div className="success" style={{ marginTop: '1rem' }}>
              <SourceBadge source={enhanced.source} />
              {enhanced.highlights?.length > 0 && <p>Highlights: {enhanced.highlights.join(' · ')}</p>}
              {enhanced.mood && <p>Mood: {enhanced.mood}</p>}
            </div>
          )}
        </form>
      ) : (
        <div className="alert">Plan your trip first to enable journaling.</div>
      )}
      {entries.map((e) => (
        <div key={e._id} className="card" style={{ marginBottom: '0.75rem' }}>
          <h3>{e.title}</h3>
          <p>{e.content}</p>
          <small>{e.destination}</small>
        </div>
      ))}
    </PageShell>
  );
}
