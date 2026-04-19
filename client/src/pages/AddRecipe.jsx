import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../utils/api';
import RecipeForm from '../components/RecipeForm';
import toast from 'react-hot-toast';

export default function AddRecipe() {
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (data) => {
    setLoading(true);
    try {
      const res = await api.post('/recipes', data);
      toast.success('Recipe added! 🎉');
      navigate(`/recipe/${res.data._id}`);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to add recipe');
    } finally { setLoading(false); }
  };

  return (
    <div style={styles.page}>
      <div style={styles.container}>
        <div style={styles.header}>
          <h1 style={styles.title}>✨ Add New Recipe</h1>
          <p style={styles.sub}>Share your culinary creation with the world</p>
        </div>
        <div style={styles.card}>
          <RecipeForm onSubmit={handleSubmit} loading={loading} />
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
