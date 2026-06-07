import { useEffect, useState } from 'react';
import { api } from '../api/client';

export default function DestinationPicker({ value, onChange, required }) {
  const [options, setOptions] = useState([]);

  useEffect(() => {
    api.getRegions().then((data) => {
      const cities = (data.popularDestinations || []).map((d) => d.city);
      const capitals = (data.regions || []).map((r) => r.capital?.split(' / ')[0]).filter(Boolean);
      setOptions([...new Set([...cities, ...capitals])].sort());
    });
  }, []);

  return (
    <>
      <input
        list="india-destinations"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        required={required}
        placeholder="Jaipur, Goa, Kerala..."
        autoComplete="off"
      />
      <datalist id="india-destinations">
        {options.map((o) => (
          <option key={o} value={o} />
        ))}
      </datalist>
    </>
  );
}
