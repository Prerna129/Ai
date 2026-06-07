import { Link } from 'react-router-dom';
import { useTrip } from '../context/TripContext';
import TripDashboard from '../components/TripDashboard';
import './Home.css';

const features = [
  { to: '/plan', title: 'Plan Your Trip', desc: 'Name, destination & budget', icon: '✈' },
  { to: '/transport', title: 'Transport', desc: 'Flights, trains & buses', icon: '🚂' },
  { to: '/stays', title: 'Stays', desc: 'Hostels, hotels & homestays', icon: '🏨' },
  { to: '/attractions', title: 'Attractions', desc: 'Top sights in India', icon: '🏛' },
  { to: '/recommendations', title: 'AI Recommendations', desc: 'Personalized suggestions', icon: '✨' },
  { to: '/match', title: 'Solo Matching', desc: 'Find travel buddies', icon: '👥' },
  { to: '/weather', title: 'Weather', desc: 'Best time to visit', icon: '☀' },
  { to: '/dining', title: 'Food & Shopping', desc: 'Cafes, restaurants & bazaars', icon: '🍽' },
  { to: '/schedules', title: 'Local Transit', desc: 'Bus & metro timings', icon: '🚌' },
  { to: '/notifications', title: 'Reminders', desc: 'Trip alerts', icon: '🔔' },
  { to: '/journal', title: 'Travel Journal', desc: 'Photos & memories', icon: '📔' },
  { to: '/budget', title: 'Budget Tracker', desc: 'Daily spend & alerts', icon: '💰' },
  { to: '/guides', title: 'Local Guides', desc: 'Verified contacts', icon: '🧭' },
];

export default function Home() {
  const { trip } = useTrip();

  return (
    <div className="home">
      <TripDashboard trip={trip} />
      <section className="hero">
        <p className="hero-tag">🇮🇳 India Only · 28 States · 8 Union Territories</p>
        <h1>Discover Incredible India</h1>
        <p className="hero-desc">
          India-only travel planner powered by Google Gemini — transport, stays, food, weather, budget & more across every state and UT.
        </p>
        <div className="hero-actions">
          <Link to="/plan" className="btn btn-primary">Start Planning</Link>
          <Link to="/explore" className="btn btn-secondary">Explore Regions</Link>
        </div>
      </section>

      <section className="feature-grid">
        {features.map((f) => (
          <Link key={f.to} to={f.to} className="feature-card card">
            <span className="feature-icon">{f.icon}</span>
            <h3>{f.title}</h3>
            <p>{f.desc}</p>
          </Link>
        ))}
      </section>
    </div>
  );
}
