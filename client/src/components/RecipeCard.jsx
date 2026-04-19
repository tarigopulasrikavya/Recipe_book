import { Link } from 'react-router-dom';
import { getHealthClass, REGION_FLAGS } from '../utils/helpers';
import api from '../utils/api';
import toast from 'react-hot-toast';
import { useState } from 'react';

export default function RecipeCard({ recipe, onUpdate }) {
  const [fav, setFav] = useState(recipe.is_favorite);
  const [loading, setLoading] = useState(false);

  const toggleFav = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await api.patch(`/recipes/${recipe._id}/favorite`);
      setFav(res.data.is_favorite);
      onUpdate?.(res.data);
      toast.success(res.data.is_favorite ? '❤️ Added to favorites!' : '💔 Removed from favorites');
    } catch { toast.error('Failed to update favorite'); }
    finally { setLoading(false); }
  };

  const healthClass = getHealthClass(recipe.health_score);
  const flag = REGION_FLAGS[recipe.region] || '🌍';

  return (
    <Link to={`/recipe/${recipe._id}`} className="card" style={styles.card}>
      <div style={styles.imgWrap}>
        <img src={recipe.imageUrl || 'https://images.unsplash.com/photo-1495521821757-a1efb6729352?w=400'}
          alt={recipe.name} style={styles.img} loading="lazy"
          onError={e => { e.target.src = 'https://images.unsplash.com/photo-1495521821757-a1efb6729352?w=400'; }} />
        <button onClick={toggleFav} disabled={loading} style={styles.favBtn} title="Toggle favorite">
          {fav ? '❤️' : '🤍'}
        </button>
        <span className={`badge ${healthClass}`} style={styles.healthBadge}>
          ⭐ {recipe.health_score}/10
        </span>
      </div>
      <div style={styles.body}>
        <div style={styles.tags}>
          <span className="badge" style={styles.catBadge}>{recipe.category}</span>
          {recipe.season !== 'All Year' && <span className="badge" style={styles.seasonBadge}>🌿 {recipe.season}</span>}
        </div>
        <h3 style={styles.name}>{recipe.name}</h3>
        <p style={styles.desc}>{recipe.description?.slice(0, 80)}...</p>
        <div style={styles.meta}>
          <span>⏱ {recipe.cook_time} min</span>
          <span style={getDiffStyle(recipe.difficulty)}>{recipe.difficulty}</span>
          <span>{flag} {recipe.region}</span>
        </div>
      </div>
    </Link>
  );
}

const getDiffStyle = (d) => ({
  padding: '2px 8px', borderRadius: 12, fontSize: 12, fontWeight: 600,
  background: d === 'Easy' ? '#d1fae5' : d === 'Medium' ? '#fef3c7' : '#fee2e2',
  color: d === 'Easy' ? '#059669' : d === 'Medium' ? '#d97706' : '#dc2626',
});

const styles = {
  card: { display: 'block', textDecoration: 'none', color: 'inherit' },
  imgWrap: { position: 'relative', height: 200, overflow: 'hidden' },
  img: { width: '100%', height: '100%', objectFit: 'cover', transition: 'transform 0.3s ease' },
  favBtn: {
    position: 'absolute', top: 10, right: 10,
    background: 'rgba(255,255,255,0.9)', border: 'none',
    borderRadius: '50%', width: 36, height: 36,
    fontSize: 18, cursor: 'pointer', display: 'flex',
    alignItems: 'center', justifyContent: 'center',
    boxShadow: '0 2px 8px rgba(0,0,0,0.15)',
    transition: 'transform 0.2s',
  },
  healthBadge: { position: 'absolute', bottom: 10, left: 10, fontSize: 12 },
  body: { padding: '14px 16px' },
  tags: { display: 'flex', gap: 6, marginBottom: 8, flexWrap: 'wrap' },
  catBadge: { background: '#e8f5e9', color: '#2d6a4f', fontSize: 11 },
  seasonBadge: { background: '#fff8e1', color: '#f57f17', fontSize: 11 },
  name: { fontSize: 17, fontWeight: 700, marginBottom: 6, lineHeight: 1.3 },
  desc: { fontSize: 13, color: '#6b7280', marginBottom: 10, lineHeight: 1.5 },
  meta: { display: 'flex', gap: 10, fontSize: 12, color: '#6b7280', flexWrap: 'wrap', alignItems: 'center' },
};
