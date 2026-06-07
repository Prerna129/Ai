import { formatInr } from '../utils/format';
import './ListingCard.css';

export default function ListingCard({ badge, title, lines = [], footer }) {
  return (
    <article className="listing-card card">
      {badge && <span className="badge">{badge}</span>}
      <h3>{title}</h3>
      {lines.map((line, i) => (
        <p key={i} className="listing-line">{line}</p>
      ))}
      {footer}
    </article>
  );
}

export function priceLine(amount, suffix = '') {
  return `${formatInr(amount)}${suffix}`;
}
