import { useState, useEffect, useCallback } from 'react';
import api from '../utils/api';
import RecipeCard from '../components/RecipeCard';
import FilterPanel from '../components/FilterPanel';
import { getCurrentSeason } from '../utils/helpers';

export default function HomePage() {
  const [recipes, setRecipes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({});
  const season = getCurrentSeason();

  const fetchRecipes = useCallback(async () => {
    setLoading(true);
    try {
      const params = Object.fromEntries(Object.entries(filters).filter(([, v]) => v));
      const res = await api.get('/recipes', { params });
      setRecipes(res.data);
    } catch (e) { console.error(e); }
    finally { setLoading(false); }
  }, [filters]);

  useEffect(() => { fetchRecipes(); }, [fetchRecipes]);

  const handleUpdate = (updated) => {
    setRecipes(prev => prev.map(r => r._id === updated._id ? updated : r));
  };

  return (
    <div style={styles.page}>
      <div style={styles.hero}>
        <div style={styles.heroContent}>
          <p style={styles.season}>🌿 {season} Season</p>
          <h1 style={styles.title}>Discover Amazing Recipes</h1>
          <p style={styles.sub}>Explore {recipes.length} recipes from around the world</p>
        </div>
      </div>

      <div style={styles.container}>
        <FilterPanel filters={filters} onChange={setFilters} />

        {loading ? (
          <div className="spinner" />
        ) : recipes.length === 0 ? (
          <div style={styles.empty}>
            <div style={{ fontSize: 64 }}>🍽️</div>
            <h3>No recipes found</h3>
            <p style={{ color: '#6b7280' }}>Try adjusting your filters or add a new recipe!</p>
          </div>
        ) : (
          <>
            <p style={styles.count}>{recipes.length} recipe{recipes.length !== 1 ? 's' : ''} found</p>
            <div className="recipe-grid">
              {recipes.map(r => <RecipeCard key={r._id} recipe={r} onUpdate={handleUpdate} />)}
            </div>
          </>
        )}
      </div>
    </div>
  );
}

const styles = {
  page: { minHeight: '100vh', background: '#fdf8f0' },
  hero: {
    background: 'linear-gradient(135deg, #1a4731, #2d6a4f)',
    padding: '48px 24px',
    textAlign: 'center',
    color: 'white',
  },
  heroContent: { maxWidth: 600, margin: '0 auto' },
  season: { fontSize: 14, opacity: 0.8, marginBottom: 8, textTransform: 'uppercase', letterSpacing: 1 },
  title: { fontSize: 42, fontWeight: 900, marginBottom: 12, fontFamily: "'Playfair Display', serif" },
  sub: { fontSize: 18, opacity: 0.85 },
  container: { maxWidth: 1200, margin: '0 auto', padding: '32px 24px' },
  count: { color: '#6b7280', fontSize: 14, marginBottom: 16 },
  empty: { textAlign: 'center', padding: '60px 20px' },
};
