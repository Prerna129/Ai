import { useEffect, useState } from 'react';
import { api } from '../api/client';
import { useTrip } from '../context/TripContext';
import PageShell from '../components/PageShell';
import { formatInr } from '../utils/format';
import SourceBadge from '../components/SourceBadge';
import './Budget.css';
import '../components/SourceBadge.css';

export default function Budget() {
  const { trip } = useTrip();
  const [budgets, setBudgets] = useState([]);
  const [expense, setExpense] = useState({ amount: '', category: 'food', note: '' });
  const [advice, setAdvice] = useState(null);
  const [loadingAdvice, setLoadingAdvice] = useState(false);

  useEffect(() => {
    if (trip?.userId) api.getBudgets(trip.userId).then(setBudgets).catch(() => setBudgets([]));
  }, [trip]);

  const createBudget = async () => {
    if (!trip?.userId) return;
    const b = await api.createBudget({
      userId: trip.userId,
      tripName: trip.destination,
      totalBudget: trip.totalBudget || 10000,
      dailyBudget: Math.floor((trip.totalBudget || 10000) / 7),
      alertThreshold: 0.9,
    });
    setBudgets((prev) => [...prev, { ...b, spent: 0, remaining: b.totalBudget, alert: false }]);
  };

  const addExpense = async (budgetId) => {
    if (!expense.amount) return;
    const result = await api.addExpense(budgetId, {
      amount: Number(expense.amount),
      category: expense.category,
      note: expense.note,
    });
    setBudgets((prev) =>
      prev.map((b) =>
        b._id === budgetId
          ? { ...result.budget, spent: result.spent, remaining: result.budget.totalBudget - result.spent, alert: result.alert }
          : b
      )
    );
    setExpense({ amount: '', category: 'food', note: '' });
  };

  const askGemini = async (b) => {
    setLoadingAdvice(true);
    try {
      const result = await api.getBudgetAdvice({
        destination: trip?.destination || b.tripName,
        totalBudget: b.totalBudget,
        expenses: b.expenses,
      });
      setAdvice(result);
    } finally {
      setLoadingAdvice(false);
    }
  };

  return (
    <PageShell title="Budget Tracker" subtitle="Track spends + Gemini money-saving tips.">
      {!trip?.userId && <div className="alert">Complete Plan Trip first to track your budget.</div>}
      {trip?.userId && (
        <button type="button" className="btn btn-primary" onClick={createBudget} style={{ marginBottom: '1rem' }}>
          Create trip budget
        </button>
      )}
      {budgets.map((b) => {
        const pct = Math.min(100, ((b.spent || 0) / b.totalBudget) * 100);
        return (
          <div key={b._id} className="card budget-card">
            <h3>{b.tripName || 'Trip'}</h3>
            <div className="budget-progress">
              <div className="budget-progress-fill" style={{ width: `${pct}%`, background: b.alert ? 'var(--coral)' : 'var(--teal)' }} />
            </div>
            <p>
              {formatInr(b.spent)} spent · {formatInr(b.remaining ?? b.totalBudget - (b.spent || 0))} left of {formatInr(b.totalBudget)}
            </p>
            {b.alert && <div className="alert">Approaching budget limit (90%)</div>}
            <button type="button" className="btn btn-secondary" style={{ marginTop: '0.5rem' }} onClick={() => askGemini(b)} disabled={loadingAdvice}>
              {loadingAdvice ? 'Asking Gemini…' : '✨ Get budget advice'}
            </button>
            {advice && (
              <div className="success" style={{ marginTop: '0.75rem' }}>
                <SourceBadge source={advice.source} />
                <p>{advice.advice}</p>
                {advice.savingsTips?.map((t) => (
                  <p key={t} className="listing-line">• {t}</p>
                ))}
              </div>
            )}
            <div className="budget-expense-form">
              <input type="number" placeholder="Amount ₹" value={expense.amount} onChange={(e) => setExpense({ ...expense, amount: e.target.value })} />
              <select value={expense.category} onChange={(e) => setExpense({ ...expense, category: e.target.value })}>
                <option value="transport">Transport</option>
                <option value="stay">Stay</option>
                <option value="food">Food</option>
                <option value="activities">Activities</option>
                <option value="shopping">Shopping</option>
              </select>
              <button type="button" className="btn btn-secondary" onClick={() => addExpense(b._id)}>Add</button>
            </div>
            {b.expenses?.length > 0 && (
              <ul className="expense-list">
                {b.expenses.slice(-5).reverse().map((e, i) => (
                  <li key={i}>{e.category}: {formatInr(e.amount)} {e.note && `— ${e.note}`}</li>
                ))}
              </ul>
            )}
          </div>
        );
      })}
    </PageShell>
  );
}
