import { Outlet, NavLink, useLocation } from 'react-router-dom';
import TravelAgentWidget from './TravelAgentWidget';
import './Layout.css';

export default function Layout() {
  const location = useLocation();
  const isPlanner = location.pathname.startsWith('/plan');

  return (
    <div className="layout">
      {!isPlanner && (
        <header className="header">
          <NavLink to="/" className="logo">
            <span className="logo-icon" aria-hidden="true">◇</span>
            <div>
              <strong>Bharat Yatra</strong>
              <small>India trip planner</small>
            </div>
          </NavLink>
          <div className="header-actions">
            <NavLink to="/plan" className="plan-link">Plan my trip</NavLink>
            <button className="login-btn" type="button">Login</button>
          </div>
        </header>
      )}

      <main className="main">
        <Outlet />
      </main>
      <TravelAgentWidget />
    </div>
  );
}
