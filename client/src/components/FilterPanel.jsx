import { useState } from 'react';

const CATEGORIES = ['Breakfast', 'Lunch', 'Dinner', 'Dessert', 'Snack', 'Drinks'];
const DIFFICULTIES = ['Easy', 'Medium', 'Hard'];
const SEASONS = ['Spring', 'Summer', 'Autumn', 'Winter', 'All Year'];
const COOK_TIMES = [
  { key: 'quick', label: '⚡ Quick (<20m)' },
  { key: 'medium', label: '🕐 Medium (20-40m)' },
  { key: 'standard', label: '🕑 Standard (40-60m)' },
  { key: 'slow', label: '🐢 Slow Cook (60m+)' },
];
const DIETARY = ['Vegan', 'Vegetarian', 'Gluten-Free', 'High-Protein', 'Keto', 'Low-Carb'];

export default function FilterPanel({ filters, onChange }) {
  const [open, setOpen] = useState(true);

  const set = (key, val) => onChange({ ...filters, [key]: val });
  const toggle = (key, val) => {
    const arr = filters[key] ? filters[key].split(',').filter(Boolean) : [];
    const next = arr.includes(val) ? arr.filter(v => v !== val) : [...arr, val];
    set(key, next.join(','));
  };
  const isActive = (key, val) => (filters[key] || '').split(',').includes(val);

  return (
    <div style={styles.panel}>
      <div style={styles.header} onClick={() => setOpen(!open)}>
        <span style={styles.title}>🔍 Search & Filter</span>
        <span>{open ? '▲' : '▼'}</span>
      </div>
      {open && (
        <div style={styles.body}>
          <input className="form-input" placeholder="Search by name or ingredient..."
            value={filters.search || ''} onChange={e => set('search', e.target.value)}
            style={{ marginBottom: 16, width: '100%' }} />

          <div style={styles.row}>
            <div style={styles.group}>
              <label style={styles.label}>Category</label>
              <div style={styles.pills}>
                {CATEGORIES.map(c => (
                  <button key={c} onClick={() => set('category', filters.category === c ? '' : c)}
                    style={pillStyle(filters.category === c)}>{c}</button>
                ))}
              </div>
            </div>
            <div style={styles.group}>
              <label style={styles.label}>Difficulty</label>
              <div style={styles.pills}>
                {DIFFICULTIES.map(d => (
                  <button key={d} onClick={() => set('difficulty', filters.difficulty === d ? '' : d)}
                    style={pillStyle(filters.difficulty === d)}>{d}</button>
                ))}
              </div>
            </div>
            <div style={styles.group}>
              <label style={styles.label}>Season</label>
              <div style={styles.pills}>
                {SEASONS.map(s => (
                  <button key={s} onClick={() => set('season', filters.season === s ? '' : s)}
                    style={pillStyle(filters.season === s)}>{s}</button>
                ))}
              </div>
            </div>
          </div>

          <div style={styles.row}>
            <div style={styles.group}>
              <label style={styles.label}>Cook Time</label>
              <div style={styles.pills}>
                {COOK_TIMES.map(t => (
                  <button key={t.key} onClick={() => set('cook_time', filters.cook_time === t.key ? '' : t.key)}
                    style={pillStyle(filters.cook_time === t.key)}>{t.label}</button>
                ))}
              </div>
            </div>
            <div style={styles.group}>
              <label style={styles.label}>Dietary Tags</label>
              <div style={styles.pills}>
                {DIETARY.map(d => (
                  <button key={d} onClick={() => toggle('dietary_tags', d)}
                    style={pillStyle(isActive('dietary_tags', d))}>{d}</button>
                ))}
              </div>
            </div>
          </div>

          <div style={styles.group}>
            <label style={styles.label}>Health Score: {filters.min_health || 1} – {filters.max_health || 10}</label>
            <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
              <input type="range" min={1} max={10} value={filters.min_health || 1}
                onChange={e => set('min_health', e.target.value)} style={{ flex: 1 }} />
              <input type="range" min={1} max={10} value={filters.max_health || 10}
                onChange={e => set('max_health', e.target.value)} style={{ flex: 1 }} />
            </div>
          </div>

          <div style={{ display: 'flex', gap: 8, marginTop: 8 }}>
            <input className="form-input" placeholder="Region (e.g. Indian, Italian...)"
              value={filters.region || ''} onChange={e => set('region', e.target.value)}
              style={{ flex: 1 }} />
            <button className="btn btn-ghost" onClick={() => onChange({})}>✕ Clear All</button>
          </div>
        </div>
      )}
    </div>
  );
}

const pillStyle = (active) => ({
  padding: '5px 12px', borderRadius: 20, fontSize: 12, fontWeight: 500,
  border: `2px solid ${active ? '#1a4731' : '#e5e7eb'}`,
  background: active ? '#1a4731' : 'white',
  color: active ? 'white' : '#374151',
  cursor: 'pointer', transition: 'all 0.15s',
});

const styles = {
  panel: { background: 'white', borderRadius: 16, boxShadow: '0 4px 24px rgba(0,0,0,0.08)', marginBottom: 24 },
  header: { padding: '16px 20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', cursor: 'pointer', borderBottom: '1px solid #f3f4f6' },
  title: { fontWeight: 700, fontSize: 16 },
  body: { padding: '20px' },
  row: { display: 'flex', gap: 24, flexWrap: 'wrap', marginBottom: 16 },
  group: { flex: 1, minWidth: 200 },
  label: { display: 'block', fontSize: 12, fontWeight: 700, color: '#6b7280', textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: 8 },
  pills: { display: 'flex', flexWrap: 'wrap', gap: 6 },
};
