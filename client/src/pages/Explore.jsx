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
    <PageShell title="Explore India" subtitle={`${regions?.states || 28} states / ${regions?.unionTerritories || 8} union territories`}>
      <input placeholder="Search state or UT" value={q} onChange={(e) => setQ(e.target.value)} style={{ marginBottom: '1rem', maxWidth: 320 }} />
      <div className="grid grid-2">
        {filtered?.map((r) => (
          <div key={r.code} className="card">
            <span className="badge">{r.type === 'union_territory' ? 'UT' : 'State'}</span>
            <h3>{r.name}</h3>
            <p>Capital: {r.capital}</p>
          </div>
        ))}
      </div>
    </PageShell>
  );
}
