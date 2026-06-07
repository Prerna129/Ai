import { Link } from 'react-router-dom';
import { formatInr } from '../utils/format';
import SourceBadge from './SourceBadge';
import './ItineraryView.css';
import './SourceBadge.css';

export default function ItineraryView({ plan }) {
  if (!plan) return null;
  const it = plan.itinerary || {};
  const transport = it.transport || it.transportOptions?.[0];
  const stay = it.stay || it.stays || it.stayOptions?.[0];
  const attractions = it.attractions || [];
  const weather = it.weather;
  const split = it.budget_split || it.budgetSplit;
  const tips = it.trip_tips || [];

  return (
    <div className="itinerary">
      <div className="itinerary-header">
        <div>
          <h2>
            {plan.destination}
            <SourceBadge source={plan.source} />
          </h2>
          <p>{plan.summary || `Trip for ${plan.traveler}`}</p>
        </div>
        <span className="itinerary-badge">
          {plan.source === 'gemini' ? '✨ Gemini Multi-Agent' : '🇮🇳 India Plan'}
        </span>
      </div>

      <div className="itinerary-grid">
        {transport && (
          <section className="itinerary-card">
            <h3>🚂 Transport</h3>
            <p className="itinerary-main">{transport.name || transport.mode}</p>
            <p className="itinerary-meta">{formatInr(transport.price)} · {transport.duration || transport.mode}</p>
            {transport.tip && <p className="itinerary-small">{transport.tip}</p>}
            <Link to="/transport">View all options →</Link>
          </section>
        )}

        {stay && (
          <section className="itinerary-card">
            <h3>🏨 Stay</h3>
            <p className="itinerary-main">{stay.name}</p>
            <p className="itinerary-meta">
              {formatInr(stay.pricePerNight || stay.price_per_night)}/night · {stay.type}
              {stay.area ? ` · ${stay.area}` : ''}
            </p>
            <Link to="/stays">Browse stays →</Link>
          </section>
        )}

        {weather && (
          <section className="itinerary-card">
            <h3>☀ Weather</h3>
            <p className="itinerary-meta">Best: {(weather.bestMonths || weather.best_months || []).join(', ')}</p>
            <p className="itinerary-small">{weather.summary || weather.tip}</p>
            <Link to="/weather">Full forecast →</Link>
          </section>
        )}

        {split && (
          <section className="itinerary-card itinerary-wide">
            <h3>💰 Budget split</h3>
            <div className="budget-bars">
              {Object.entries(split).map(([key, val]) => (
                <div key={key} className="budget-row">
                  <span>{key}</span>
                  <span>{formatInr(val)}</span>
                </div>
              ))}
            </div>
            {it.daily_budget && <p className="itinerary-small">~{formatInr(it.daily_budget)}/day for 7 days</p>}
            <Link to="/budget">Track expenses →</Link>
          </section>
        )}
      </div>

      {attractions.length > 0 && (
        <section className="itinerary-card" style={{ marginTop: '1rem' }}>
          <h3>🏛 Top attractions</h3>
          <ul className="attraction-list">
            {attractions.slice(0, 6).map((a) => (
              <li key={a.name}>
                {a.name}
                {a.rating ? ` · ⭐ ${a.rating}` : ''}
                {a.entryFee != null ? ` · ${formatInr(a.entryFee)}` : ''}
              </li>
            ))}
          </ul>
          <Link to="/attractions">See all →</Link>
        </section>
      )}

      {tips.length > 0 && (
        <section className="itinerary-card" style={{ marginTop: '1rem' }}>
          <h3>💡 Gemini trip tips</h3>
          <ul className="attraction-list">
            {tips.map((t) => (
              <li key={t}>{t}</li>
            ))}
          </ul>
        </section>
      )}

      <div className="itinerary-actions">
        <Link to="/transport" className="btn btn-secondary">Transport</Link>
        <Link to="/dining" className="btn btn-secondary">Food & shop</Link>
        <Link to="/guides" className="btn btn-secondary">Guides</Link>
        <Link to="/journal" className="btn btn-primary">Start journal</Link>
      </div>
    </div>
  );
}
