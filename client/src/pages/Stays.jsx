import { useEffect, useState } from 'react';
import { api } from '../api/client';
import { useTrip } from '../context/TripContext';
import PageShell from '../components/PageShell';
import ListingCard, { priceLine } from '../components/ListingCard';
import SourceBadge from '../components/SourceBadge';
import '../components/ListingCard.css';
import '../components/SourceBadge.css';

export default function Stays() {
  const { trip } = useTrip();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [budgetInput, setBudgetInput] = useState(trip?.totalBudget || '');

  const handleSearch = (budget = budgetInput) => {
    if (!trip?.destination || !budget) return;
    setLoading(true);
    api
      .searchStays({ destination: trip.destination, budget: Number(budget) })
      .then(setData)
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    const nextBudget = trip?.totalBudget || budgetInput;
    if (trip?.totalBudget) setBudgetInput(trip.totalBudget);
    handleSearch(nextBudget);
  }, [trip]);

  return (
    <PageShell title="Stays" subtitle="Budget hostels, hotels & homestays via Gemini." needsTrip>
      <div className="card" style={{ marginBottom: '1rem', padding: '1rem' }}>
        <div className="form-group">
          <label>Your budget (₹)</label>
          <input
            type="number"
            min="1000"
            step="500"
            value={budgetInput}
            onChange={(e) => setBudgetInput(e.target.value)}
            placeholder="Enter your budget"
          />
        </div>
        <button className="btn btn-primary" onClick={handleSearch} disabled={loading}>
          {loading ? 'Searching…' : 'Search Stays'}
        </button>
      </div>
      {data && (
        <p style={{ marginBottom: '1rem' }}>
          <SourceBadge source={data.source} />
        </p>
      )}
      {loading && <p className="loading">Finding stays…</p>}
      {data?.stays?.map((s) => (
        <ListingCard
          key={s.name}
          badge={s.type}
          title={s.name}
          lines={[priceLine(s.pricePerNight, '/night'), `Rating ${s.rating} ★`, s.area, s.amenities?.join(', ')].filter(Boolean)}
        />
      ))}
    </PageShell>
  );
}
