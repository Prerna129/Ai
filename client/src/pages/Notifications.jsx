import { useEffect, useState } from 'react';
import { api } from '../api/client';
import { useTrip } from '../context/TripContext';
import PageShell from '../components/PageShell';

export default function Notifications() {
  const { trip } = useTrip();
  const [items, setItems] = useState([]);

  useEffect(() => {
    if (!trip?.userId) return;
    api.getNotifications(trip.userId).then(setItems).catch(() => setItems([]));
  }, [trip]);

  const addReminder = async () => {
    if (!trip?.userId) return;
    const n = await api.createNotification({
      userId: trip.userId,
      title: 'Trip reminder',
      message: `Pack for ${trip.destination}!`,
      type: 'reminder',
      scheduledAt: new Date(Date.now() + 86400000),
    });
    setItems((prev) => [n, ...prev]);
  };

  return (
    <PageShell title="Notifications" subtitle="Trip tasks and timing alerts.">
      {trip?.userId && (
        <button type="button" className="btn btn-secondary" onClick={addReminder} style={{ marginBottom: '1rem' }}>
          Add sample reminder
        </button>
      )}
      {!trip?.userId && <div className="alert">Complete Plan Trip to save your user profile.</div>}
      {items.map((n) => (
        <div key={n._id} className="card" style={{ marginBottom: '0.5rem', opacity: n.read ? 0.7 : 1 }}>
          <strong>{n.title}</strong>
          <p>{n.message}</p>
        </div>
      ))}
    </PageShell>
  );
}
