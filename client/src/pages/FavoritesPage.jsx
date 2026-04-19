import { useState, useEffect } from 'react';
import api from '../utils/api';
import RecipeCard from '../components/RecipeCard';

export default function FavoritesPage() {
  const [recipes, setRecipes] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/recipes/favorites').then(res => setRecipes(res.data)).finally(() => setLoading(false));
  }, []);

  const handleUpdate = (updated) => {
    setRecipes(prev => updated.is_favorite ? prev.map(r => r._id === updated._id ? updated : r) : prev.filter(r => r._id !== updated._id));
  };

  return (
    <div style={styles.page}>
      <div style={styles.hero}>
        <h1 style={styles.title}>❤️ Favorite Recipes</h1>
        <p style={styles.sub}>Community favorites shared by all users</p>
      </div>
      <div style={styles.container}>
        {loading ? <div className="spinner" /> : recipes.length === 0 ? (
          <div style={styles.empty}>
            <div style={{ fontSize: 64 }}>🤍</div>
            <h3>No favorites yet</h3>
            <p style={{ color: '#6b7280' }}>Heart a recipe to add it here!</p>
          </div>
        ) : (
          <div className="recipe-grid">
            {recipes.map(r => <RecipeCard key={r._id} recipe={r} onUpdate={handleUpdate} />)}
          </div>
        )}
      </div>
    </div>
  );
}

const styles = {
  page: { minHeight: '100vh', background: '#fdf8f0' },
  hero: { background: 'linear-gradient(135deg, #7f1d1d, #dc2626)', padding: '48px 24px', textAlign: 'center', color: 'white' },
  title: { fontSize: 40, fontWeight: 900, fontFamily: "'Playfair Display', serif" },
  sub: { fontSize: 16, opacity: 0.85, marginTop: 8 },
  container: { maxWidth: 1200, margin: '0 auto', padding: '32px 24px' },
  empty: { textAlign: 'center', padding: '60px 20px' },
};
