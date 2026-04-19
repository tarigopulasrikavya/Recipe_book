import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../utils/api';
import RecipeForm from '../components/RecipeForm';
import toast from 'react-hot-toast';

export default function EditRecipe() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [recipe, setRecipe] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    api.get(`/recipes/${id}`).then(res => setRecipe(res.data)).catch(() => navigate('/'));
  }, [id]);

  const handleSubmit = async (data) => {
    setLoading(true);
    try {
      await api.put(`/recipes/${id}`, data);
      toast.success('Recipe updated! ✅');
      navigate(`/recipe/${id}`);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update');
    } finally { setLoading(false); }
  };

  if (!recipe) return <div style={{ padding: 40 }}><div className="spinner" /></div>;

  const initial = {
    ...recipe,
    nutrients: recipe.nutrients?.join(', ') || '',
    dietary_tags: recipe.dietary_tags?.join(', ') || '',
  };

  return (
    <div style={styles.page}>
      <div style={styles.container}>
        <div style={styles.header}>
          <h1 style={styles.title}>✏️ Edit Recipe</h1>
          <p style={styles.sub}>Update "{recipe.name}"</p>
        </div>
        <div style={styles.card}>
          <RecipeForm initial={initial} onSubmit={handleSubmit} loading={loading} />
        </div>
      </div>
    </div>
  );
}

const styles = {
  page: { minHeight: '100vh', background: '#fdf8f0', paddingBottom: 60 },
  container: { maxWidth: 800, margin: '0 auto', padding: '40px 24px' },
  header: { textAlign: 'center', marginBottom: 32 },
  title: { fontSize: 36, fontWeight: 900, fontFamily: "'Playfair Display', serif", color: '#1a4731' },
  sub: { color: '#6b7280', marginTop: 8, fontSize: 16 },
  card: { background: 'white', borderRadius: 20, padding: '36px', boxShadow: '0 4px 24px rgba(0,0,0,0.08)' },
};
