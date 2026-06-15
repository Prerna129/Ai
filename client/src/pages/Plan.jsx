import { useState } from 'react';
import { useTrip } from '../context/TripContext';
import { api } from '../api/client';
import PageShell from '../components/PageShell';
import ItineraryView from '../components/ItineraryView';
import DestinationPicker from '../components/DestinationPicker';
import TripDashboard from '../components/TripDashboard';

export default function Plan() {
  const { trip, setTrip } = useTrip();
  const [form, setForm] = useState({
    name: trip?.name || '',
    destination: trip?.destination || '',
    totalBudget: trip?.totalBudget || '',
    from: trip?.from || '',
    startDate: trip?.startDate || '',
    endDate: trip?.endDate || '',
  });
  const [plan, setPlan] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('bharatYatraPlan') || 'null');
    } catch {
      return null;
    }
  });
  const [loading, setLoading] = useState(false);
  const [notice, setNotice] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setNotice(null);
    setLoading(true);
    const tripData = {
      name: form.name,
      destination: form.destination,
      totalBudget: Number(form.totalBudget),
      from: form.from,
      startDate: form.startDate,
      endDate: form.endDate,
    };

    try {
      let userId = null;
      try {
        const user = await api.createUser({
          name: form.name,
          destination: form.destination,
          totalBudget: Number(form.totalBudget),
        });
        userId = user._id;
      } catch {
        /* memory store or retry — continue with existing id */
      }

      const fullTrip = { ...tripData, userId };
      setTrip(fullTrip);

      const result = await api.createPlan({
        ...tripData,
        userId,
      });
      setPlan(result);
      localStorage.setItem('bharatYatraPlan', JSON.stringify(result));
      setNotice({ type: 'success', text: 'Itinerary ready! Trip reminders added to Alerts.' });
    } catch (err) {
      setTrip(tripData);
      setNotice({ type: 'error', text: err.message || 'Could not reach server. Start the API on port 5000.' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <PageShell title="Plan Your Trip" subtitle="Multi-agent AI builds your India itinerary from name, destination & budget.">
      <TripDashboard trip={trip} />

      <form className="card plan-form" onSubmit={handleSubmit}>
        <div className="form-group">
          <label>Your name</label>
          <input
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            required
            placeholder="Your name"
          />
        </div>
        <div className="form-group">
          <label>Destination (city or state)</label>
          <DestinationPicker
            value={form.destination}
            onChange={(destination) => setForm({ ...form, destination })}
            required
          />
        </div>
        <div className="form-group">
          <label>Total budget (₹)</label>
          <input
            type="number"
            min="1000"
            step="500"
            value={form.totalBudget}
            onChange={(e) => setForm({ ...form, totalBudget: e.target.value })}
            required
            placeholder="Total trip budget"
          />
        </div>
        <div className="form-group">
          <label>Traveling from</label>
          <input
            value={form.from}
            onChange={(e) => setForm({ ...form, from: e.target.value })}
            required
            placeholder="Your city"
          />
        </div>
        <div className="form-group">
          <label>Trip start date</label>
          <input
            type="date"
            value={form.startDate}
            onChange={(e) => setForm({ ...form, startDate: e.target.value })}
            required
          />
        </div>
        <div className="form-group">
          <label>Trip end date</label>
          <input
            type="date"
            value={form.endDate}
            onChange={(e) => setForm({ ...form, endDate: e.target.value })}
            required
          />
        </div>
        {notice && <div className={notice.type === 'success' ? 'success' : 'alert'}>{notice.text}</div>}
        <button type="submit" className="btn btn-primary" disabled={loading}>
          {loading ? 'Agents working…' : 'Generate Itinerary'}
        </button>
      </form>

      {plan && <ItineraryView plan={plan} />}
    </PageShell>
  );
}
