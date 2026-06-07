import { Link } from 'react-router-dom';
import { formatInr } from '../utils/format';
import './TripDashboard.css';

const quickLinks = [
  { to: '/transport', label: 'Transport', icon: '🚂' },
  { to: '/stays', label: 'Stays', icon: '🏨' },
  { to: '/weather', label: 'Weather', icon: '☀' },
  { to: '/budget', label: 'Budget', icon: '💰' },
  { to: '/notifications', label: 'Alerts', icon: '🔔' },
];

export default function TripDashboard({ trip }) {
  if (!trip?.destination) return null;

  return (
    <section className="trip-dashboard card">
      <div className="trip-dashboard-head">
        <div>
          <p className="trip-dashboard-label">Active trip</p>
          <h2>{trip.destination}</h2>
          <p>{trip.name} · {formatInr(trip.totalBudget)} total</p>
        </div>
        <Link to="/plan" className="btn btn-secondary">Edit</Link>
      </div>
      <div className="trip-quick-links">
        {quickLinks.map((l) => (
          <Link key={l.to} to={l.to} className="trip-quick-link">
            <span>{l.icon}</span>
            {l.label}
          </Link>
        ))}
      </div>
    </section>
  );
}
