import { useTrip } from '../context/TripContext';

export default function PageShell({ title, subtitle, children, needsTrip }) {
  const { trip } = useTrip();

  if (needsTrip && !trip?.destination) {
    return (
      <div>
        <h1 className="page-title">{title}</h1>
        <div className="alert">
          Set up your trip first on the <a href="/plan">Plan Trip</a> page (name, destination, budget).
        </div>
      </div>
    );
  }

  return (
    <div>
      <h1 className="page-title">{title}</h1>
      {subtitle && <p className="page-subtitle">{subtitle}</p>}
      {children}
    </div>
  );
}
