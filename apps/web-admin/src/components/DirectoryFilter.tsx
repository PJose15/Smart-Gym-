'use client';
import { useState } from 'react';
export function useDirectory<T>(
  rows: T[],
  text: (item: T) => string,
  group: (item: T) => string,
  placeholder: string,
) {
  const [search, query] = useState('');
  const [category, filter] = useState('');
  const categories = Array.from(new Set(rows.map(group)))
    .filter(Boolean)
    .sort();
  const visible = rows.filter(
    (item) =>
      (!category || group(item) === category) &&
      text(item).toLowerCase().includes(search.toLowerCase().trim()),
  );
  const controls = rows.length > 0 && (
    <div role="search" className="signature-filter">
      <input
        type="search"
        aria-label={placeholder}
        placeholder={placeholder}
        value={search}
        onChange={(e) => query(e.target.value)}
      />
      <select aria-label="Filter results" value={category} onChange={(e) => filter(e.target.value)}>
        <option value="">All</option>
        {categories.map((c) => (
          <option key={c} value={c}>
            {c.replaceAll('_', ' ')}
          </option>
        ))}
      </select>
      <span role="status">
        {visible.length} of {rows.length}
      </span>
      {(search || category) && (
        <button
          className="signature-control"
          onClick={() => {
            query('');
            filter('');
          }}
        >
          Clear
        </button>
      )}
    </div>
  );
  return { visible, controls };
}
