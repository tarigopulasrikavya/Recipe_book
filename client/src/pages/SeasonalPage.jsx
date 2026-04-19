import { useState, useEffect } from 'react';
import api from '../utils/api';
import RecipeCard from '../components/RecipeCard';
import { getCurrentSeason } from '../utils/helpers';

const SEASONS = ['Spring', 'Summer','Rainy', 'Winter'];
const SEASON_META = {
  Spring: { color: '#ec4899', bg: 'linear-gradient(135deg, #fce7f3, #fbcfe8)', months: 'Feb – Mar' },
  Summer: { color: '#d97706', bg: 'linear-gradient(135deg, #fef3c7, #fde68a)', months: 'Apr – Jun' },
  Rainy: {  color: '#b45309', bg: 'linear-gradient(135deg, #fef3c7, #fed7aa)', months: 'Jul – Sep' },
  Winter: { color: '#2563eb', bg: 'linear-gradient(135deg, #dbeafe, #bfdbfe)', months: 'Dec – Jan' },
};

export default function SeasonalPage() {
  const current = getCurrentSeason();
  const [season, setSeason] = useState(current);
  const [recipes, setRecipes] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    api.get('/recipes/seasonal', { params: { season } })
      .then(res => setRecipes(res.data))
      .finally(() => setLoading(false));
  }, [season]);

  const meta = SEASON_META[season];

  return (
    <div style={styles.page}>
      <div style={{ background: meta.bg, padding: '48px 24px', textAlign: 'center' }}>
        <div style={{ fontSize: 64, marginBottom: 8 }}>{meta.emoji}</div>
        <h1 style={{ ...styles.title, color: meta.color }}>{season} Recipes</h1>
        <p style={{ color: meta.color, opacity: 0.8, marginBottom: 24 }}>Indian Season · {meta.months}</p>
        <div style={styles.tabs}>
          {SEASONS.map(s => (
            <button key={s} onClick={() => setSeason(s)}
              style={{ ...styles.tab, ...(season === s ? { background: meta.color, color: 'white', borderColor: meta.color } : {}) }}>
              {SEASON_META[s].emoji} {s}
              {s === current && <span style={styles.currentBadge}>Now</span>}
            </button>
          ))}
        </div>
      </div>
      <div style={styles.container}>
        {loading ? <div className="spinner" /> : recipes.length === 0 ? (
          <div style={styles.empty}><div style={{ fontSize: 48 }}>{meta.emoji}</div><p>No {season} recipes yet</p></div>
        ) : (
          <>
            <p style={styles.count}>{recipes.length} recipes for {season}</p>
            <div className="recipe-grid">
              {recipes.map(r => <RecipeCard key={r._id} recipe={r} />)}
            </div>
          </>
        )}
      </div>
    </div>
  );
}

const styles = {
  page: { minHeight: '100vh', background: '#fdf8f0' },
  title: { fontSize: 40, fontWeight: 900, fontFamily: "'Playfair Display', serif", marginBottom: 8 },
  tabs: { display: 'flex', gap: 10, justifyContent: 'center', flexWrap: 'wrap' },
  tab: { padding: '10px 20px', borderRadius: 24, border: '2px solid #e5e7eb', background: 'white', cursor: 'pointer', fontWeight: 600, fontSize: 14, transition: 'all 0.2s', position: 'relative' },
  currentBadge: { position: 'absolute', top: -8, right: -8, background: '#059669', color: 'white', fontSize: 9, padding: '2px 6px', borderRadius: 10, fontWeight: 700 },
  container: { maxWidth: 1200, margin: '0 auto', padding: '32px 24px' },
  count: { color: '#6b7280', fontSize: 14, marginBottom: 16 },
  empty: { textAlign: 'center', padding: '60px 20px', color: '#6b7280' },
};
