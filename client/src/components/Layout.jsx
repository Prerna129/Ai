import { Outlet, NavLink } from 'react-router-dom';
import { useTrip } from '../context/TripContext';
import './Layout.css';

const navItems = [
  { to: '/explore', label: 'Explore' },
  { to: '/stays', label: 'Stays' },
  { to: '/transport', label: 'Transport' },
  { to: '/budget', label: 'Budget' },
  { to: '/weather', label: 'Weather' },
];

export default function Layout() {
  const { trip } = useTrip();

  return (
    <div className="layout">
      <header className="header">
        <NavLink to="/" className="logo">
          <span className="logo-icon" aria-hidden="true">◇</span>
          <div>
            <strong>Bharat Yatra</strong>
            <small>India trip planner</small>
          </div>
        </NavLink>
        <nav className="top-nav" aria-label="Main navigation">
          {navItems.map((item) => (
            <NavLink key={item.to} to={item.to} className={({ isActive }) => (isActive ? 'top-link active' : 'top-link')}>
              {item.label}
            </NavLink>
          ))}
        </nav>
        {trip?.destination && (
          <div className="trip-pill">
            {trip.destination} · Rs {Number(trip.totalBudget || 0).toLocaleString('en-IN')}
          </div>
        )}
        <div className="header-actions">
          <NavLink to="/plan" className="plan-link">Plan my trip</NavLink>
          <button className="login-btn" type="button">Login</button>
        </div>
      </header>

      <main className="main">
        <Outlet />
      </main>
    </div>
  );
}
