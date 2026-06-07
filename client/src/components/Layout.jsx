import { Outlet, NavLink } from 'react-router-dom';
import { useTrip } from '../context/TripContext';
import './Layout.css';

const navItems = [
  { to: '/plan', label: 'Plan Trip', icon: '✈' },
  { to: '/transport', label: 'Transport', icon: '🚂' },
  { to: '/stays', label: 'Stays', icon: '🏨' },
  { to: '/attractions', label: 'Attractions', icon: '🏛' },
  { to: '/recommendations', label: 'AI Tips', icon: '✨' },
  { to: '/match', label: 'Solo Match', icon: '👥' },
  { to: '/weather', label: 'Weather', icon: '☀' },
  { to: '/dining', label: 'Food & Shop', icon: '🍽' },
  { to: '/schedules', label: 'Schedules', icon: '🚌' },
  { to: '/notifications', label: 'Alerts', icon: '🔔' },
  { to: '/journal', label: 'Journal', icon: '📔' },
  { to: '/budget', label: 'Budget', icon: '💰' },
  { to: '/guides', label: 'Guides', icon: '🧭' },
  { to: '/explore', label: 'India Map', icon: '🗺' },
];

export default function Layout() {
  const { trip } = useTrip();

  return (
    <div className="layout">
      <header className="header">
        <NavLink to="/" className="logo">
          <span className="logo-icon">🇮🇳</span>
          <div>
            <strong>Bharat Yatra</strong>
            <small>Gemini AI · India Only</small>
          </div>
        </NavLink>
        {trip?.destination && (
          <div className="trip-pill">
            {trip.destination} · ₹{Number(trip.totalBudget || 0).toLocaleString('en-IN')}
          </div>
        )}
      </header>

      <div className="layout-body">
        <nav className="sidebar">
          {navItems.map((item) => (
            <NavLink key={item.to} to={item.to} className={({ isActive }) => (isActive ? 'nav-link active' : 'nav-link')}>
              <span>{item.icon}</span>
              {item.label}
            </NavLink>
          ))}
        </nav>
        <main className="main">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
