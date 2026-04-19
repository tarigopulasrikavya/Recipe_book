import { useState, useEffect } from 'react';
import api from '../utils/api';
import RecipeCard from '../components/RecipeCard';
import { REGION_FLAGS } from '../utils/helpers';

const REGIONS = ['Indian', 'Italian', 'Thai', 'Mexican', 'American', 'Japanese', 'European', 'Middle Eastern', 'Chinese', 'French'];

export default function RegionalPage() {
  const [region, setRegion] = useState('');
  const [recipes, setRecipes] = useState([]);
  const [loading, setLoading] = useState(false);
  const [detecting, setDetecting] = useState(false);
  const [detectedRegion, setDetectedRegion] = useState('');

  const fetchByRegion = async (r) => {
    setRegion(r);
    setLoading(true);
    try {
      const res = await api.get('/recipes/region', { params: { region: r } });
      setRecipes(res.data);
    } finally { setLoading(false); }
  };

  const detectLocation = () => {
    setDetecting(true);
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        try {
          const { latitude, longitude } = pos.coords;
          const res = await fetch(`https://nominatim.openstreetmap.org/reverse?lat=${latitude}&lon=${longitude}&format=json`);
          const data = await res.json();
          const country = data.address?.country || '';
          const regionMap = { India: 'Indian', Italy: 'Italian', Thailand: 'Thai', Mexico: 'Mexican', 'United States': 'American', Japan: 'Japanese', France: 'French', China: 'Chinese' };
          const detected = regionMap[country] || 'Indian';
          setDetectedRegion(detected);
          fetchByRegion(detected);
        } catch { fetchByRegion('Indian'); }
        finally { setDetecting(false); }
      },
      () => { setDetecting(false); fetchByRegion('Indian'); }
    );
  };

  useEffect(() => { fetchByRegion(''); }, []);

  return (
    <div style={styles.page}>
      <div style={styles.hero}>
        <h1 style={styles.title}>📍 Regional Recipes</h1>
        <p style={styles.sub}>Explore cuisines from around the world</p>
        <button onClick={detectLocation} className="btn btn-amber" disabled={detecting} style={{ marginTop: 16 }}>
          {detecting ? '⏳ Detecting...' : '📍 Use My Location'}
        </button>
        {detectedRegion && <p style={{ color: 'rgba(255,255,255,0.8)', marginTop: 8, fontSize: 14 }}>Detected: {REGION_FLAGS[detectedRegion]} {detectedRegion}</p>}
      </div>

      <div style={styles.container}>
        <div style={styles.regionGrid}>
          <button onClick={() => fetchByRegion('')} style={{ ...styles.regionBtn, ...(region === '' ? styles.regionActive : {}) }}>
            🌍 All Regions
          </button>
          {REGIONS.map(r => (
            <button key={r} onClick={() => fetchByRegion(r)}
              style={{ ...styles.regionBtn, ...(region === r ? styles.regionActive : {}) }}>
              {REGION_FLAGS[r] || '🌍'} {r}
            </button>
          ))}
        </div>

        {loading ? <div className="spinner" /> : recipes.length === 0 ? (
          <div style={styles.empty}><div style={{ fontSize: 48 }}>🌍</div><p>No recipes for this region yet</p></div>
        ) : (
          <>
            <p style={styles.count}>{recipes.length} {region || 'global'} recipes</p>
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
  hero: { background: 'linear-gradient(135deg, #1e3a5f, #2563eb)', padding: '48px 24px', textAlign: 'center', color: 'white' },
  title: { fontSize: 40, fontWeight: 900, fontFamily: "'Playfair Display', serif" },
  sub: { fontSize: 16, opacity: 0.85, marginTop: 8 },
  container: { maxWidth: 1200, margin: '0 auto', padding: '32px 24px' },
  regionGrid: { display: 'flex', flexWrap: 'wrap', gap: 10, marginBottom: 28 },
  regionBtn: { padding: '10px 18px', borderRadius: 24, border: '2px solid #e5e7eb', background: 'white', cursor: 'pointer', fontWeight: 600, fontSize: 14, transition: 'all 0.2s' },
  regionActive: { background: '#1a4731', color: 'white', borderColor: '#1a4731' },
  count: { color: '#6b7280', fontSize: 14, marginBottom: 16 },
  empty: { textAlign: 'center', padding: '60px 20px', color: '#6b7280' },
};
