import { useEffect, useState } from 'react';
import { api } from '../api/client';
import PageShell from '../components/PageShell';

export default function Explore() {
  const [regions, setRegions] = useState(null);
  const [q, setQ] = useState('');

  useEffect(() => {
    api.getRegions().then(setRegions);
  }, []);

  const filtered = regions?.regions?.filter(
    (r) => !q || r.name.toLowerCase().includes(q.toLowerCase()) || r.capital?.toLowerCase().includes(q.toLowerCase())
  );

  return (
    <PageShell title="Explore India" subtitle={`${regions?.states || 28} states · ${regions?.unionTerritories || 8} union territories`}>
      <input placeholder="Search state or UT…" value={q} onChange={(e) => setQ(e.target.value)} style={{ marginBottom: '1rem', maxWidth: 320 }} />
      <div className="grid grid-2">
        {filtered?.map((r) => (
          <div key={r.code} className="card">
            <span className="badge">{r.type === 'union_territory' ? 'UT' : 'State'}</span>
            <h3>{r.name}</h3>
            <p>Capital: {r.capital}</p>
          </div>
        ))}
      </div>
      {regions?.popularDestinations && (
        <>
          <h2 style={{ marginTop: '2rem', marginBottom: '0.75rem' }}>Popular destinations</h2>
          <div className="grid grid-2">
            {regions.popularDestinations.map((d) => (
              <div key={d.city} className="card">
                <h3>{d.city}</h3>
                <p>{d.state} · {d.tags.join(', ')}</p>
              </div>
            ))}
          </div>
        </>
      )}
    </PageShell>
  );
}
