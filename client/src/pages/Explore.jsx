import { useEffect, useState } from 'react';
import { api } from '../api/client';
import './Explore.css';

export default function Explore() {
  const [regions, setRegions] = useState(null);
  const [q, setQ] = useState('');

  useEffect(() => {
    api.getRegions().then(setRegions);
  }, []);

  const filtered = regions?.regions?.filter(
    (r) => !q || r.name.toLowerCase().includes(q.toLowerCase()) || r.capital?.toLowerCase().includes(q.toLowerCase())
  );
  const totalRegions = regions?.total || 36;
  const visibleRegions = filtered?.length ?? totalRegions;

  return (
    <section className="explore-page">
      <div className="explore-backdrop" aria-hidden="true">
        <span className="route route-one" />
        <span className="route route-two" />
        <span className="floating-dot dot-one" />
        <span className="floating-dot dot-two" />
        <span className="floating-dot dot-three" />
      </div>

      <div className="explore-hero">
        <div>
          <span className="explore-kicker">Regional explorer</span>
          <h1>Explore India</h1>
          <p>
            Browse every state and union territory with a faster visual search for capitals,
            routes and trip ideas.
          </p>
        </div>

        <div className="explore-stats" aria-label="India region counts">
          <article>
            <strong>{regions?.states || 28}</strong>
            <span>States</span>
          </article>
          <article>
            <strong>{regions?.unionTerritories || 8}</strong>
            <span>Union territories</span>
          </article>
          <article>
            <strong>{visibleRegions}</strong>
            <span>Showing</span>
          </article>
        </div>
      </div>

      <div className="explore-toolbar">
        <label htmlFor="region-search">Find a region</label>
        <div className="search-wrap">
          <span aria-hidden="true" />
          <input
            id="region-search"
            placeholder="Search state, UT or capital"
            value={q}
            onChange={(e) => setQ(e.target.value)}
          />
        </div>
      </div>

      <div className="region-grid">
        {filtered?.map((r) => (
          <article key={r.code} className="region-card">
            <div className="region-code" aria-hidden="true">{r.code}</div>
            <div>
              <span className={r.type === 'union_territory' ? 'region-badge region-badge-ut' : 'region-badge'}>
                {r.type === 'union_territory' ? 'Union territory' : 'State'}
              </span>
              <h3>{r.name}</h3>
              <p>Capital: {r.capital}</p>
            </div>
          </article>
        ))}
      </div>

      {filtered && filtered.length === 0 && (
        <div className="explore-empty">
          No regions found for "{q}".
        </div>
      )}
    </section>
  );
}
