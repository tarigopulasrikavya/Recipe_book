import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import api from '../utils/api';
import { translateRecipe, LANGUAGES, REGION_FLAGS, getHealthClass } from '../utils/helpers';
import toast from 'react-hot-toast';

const GROCERY_APPS = {
  IN: [
    { name: 'Blinkit', url: 'https://blinkit.com', icon: '🟡' },
    { name: 'Swiggy Instamart', url: 'https://www.swiggy.com/instamart', icon: '🟠' },
    { name: 'Zepto', url: 'https://www.zeptonow.com', icon: '🟣' },
  ],
  GLOBAL: [
    { name: 'Amazon Fresh', url: 'https://www.amazon.com/alm/storefront?almBrandId=QW1hem9uIEZyZXNo', icon: '📦' },
    { name: 'Instacart', url: 'https://www.instacart.com', icon: '🛒' },
  ],
};

export default function RecipeDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [recipe, setRecipe] = useState(null);
  const [displayed, setDisplayed] = useState(null);
  const [lang, setLang] = useState('en');
  const [translating, setTranslating] = useState(false);
  const [loading, setLoading] = useState(true);
  const [country, setCountry] = useState('GLOBAL');
  const [showGrocery, setShowGrocery] = useState(false);

  useEffect(() => {
    api.get(`/recipes/${id}`).then(res => {
      setRecipe(res.data);
      setDisplayed(res.data);
    }).catch(() => navigate('/')).finally(() => setLoading(false));

    fetch('https://ipapi.co/json/').then(r => r.json()).then(d => {
      if (d.country_code === 'IN') setCountry('IN');
    }).catch(() => {});
  }, [id]);

  const handleLang = async (code) => {
    setLang(code);
    if (code === 'en') { setDisplayed(recipe); return; }
    setTranslating(true);
    try {
      const translated = await translateRecipe(recipe, code);
      setDisplayed(translated);
    } catch { toast.error('Translation failed'); }
    finally { setTranslating(false); }
  };

  const toggleFav = async () => {
    try {
      const res = await api.patch(`/recipes/${id}/favorite`);
      setRecipe(res.data);
      setDisplayed(prev => ({ ...prev, is_favorite: res.data.is_favorite }));
      toast.success(res.data.is_favorite ? '❤️ Added to favorites!' : '💔 Removed from favorites');
    } catch { toast.error('Failed'); }
  };

  const handleDelete = async () => {
    if (!confirm('Delete this recipe?')) return;
    await api.delete(`/recipes/${id}`);
    toast.success('Recipe deleted');
    navigate('/');
  };

  if (loading) return <div style={{ padding: 40 }}><div className="spinner" /></div>;
  if (!displayed) return null;

  const flag = REGION_FLAGS[displayed.region] || '🌍';
  const healthClass = getHealthClass(displayed.health_score);
  const groceryApps = country === 'IN' ? GROCERY_APPS.IN : GROCERY_APPS.GLOBAL;

  return (
    <div style={styles.page}>
      <div style={styles.hero}>
        <img src={displayed.imageUrl || 'https://images.unsplash.com/photo-1495521821757-a1efb6729352?w=1200'}
          alt={displayed.name} style={styles.heroImg}
          onError={e => { e.target.src = 'https://images.unsplash.com/photo-1495521821757-a1efb6729352?w=1200'; }} />
        <div style={styles.heroOverlay} />
        <div style={styles.heroContent}>
          <Link to="/" style={styles.back}>← Back</Link>
          <div style={styles.badges}>
            <span className={`badge ${healthClass}`}>⭐ Health {displayed.health_score}/10</span>
            <span className="badge" style={{ background: 'rgba(255,255,255,0.2)', color: 'white' }}>{displayed.category}</span>
            {displayed.season !== 'All Year' && <span className="badge" style={{ background: 'rgba(255,255,255,0.2)', color: 'white' }}>🌿 {displayed.season}</span>}
          </div>
          <h1 style={styles.title}>{displayed.name}</h1>
          <div style={styles.meta}>
            <span>⏱ {displayed.cook_time} min</span>
            <span>👨‍🍳 {displayed.difficulty}</span>
            <span>{flag} {displayed.region}</span>
            {displayed.calories_per_serving && <span>🔥 {displayed.calories_per_serving} cal</span>}
          </div>
        </div>
      </div>

      <div style={styles.container}>
        <div style={styles.toolbar}>
          <div style={styles.langSelector}>
            {LANGUAGES.map(l => (
              <button key={l.code} onClick={() => handleLang(l.code)}
                style={{ ...styles.langBtn, ...(lang === l.code ? styles.langActive : {}) }}>
                {l.flag} {l.label}
              </button>
            ))}
            {translating && <span style={{ fontSize: 13, color: '#6b7280' }}>⏳ Translating...</span>}
          </div>
          <div style={styles.actions}>
            <button onClick={toggleFav} className="btn btn-outline" style={{ fontSize: 18 }}>
              {recipe?.is_favorite ? '❤️' : '🤍'} {recipe?.is_favorite ? 'Favorited' : 'Favorite'}
            </button>
            <Link to={`/edit/${id}`} className="btn btn-amber">✏️ Edit</Link>
            <button onClick={handleDelete} className="btn btn-danger">🗑️ Delete</button>
          </div>
        </div>

        <div style={styles.grid}>
          <div style={styles.main}>
            <div style={styles.section}>
              <h2 style={styles.sectionTitle}>About this Recipe</h2>
              <p style={styles.description}>{displayed.description}</p>
            </div>

            <div style={styles.section}>
              <h2 style={styles.sectionTitle}>🥕 Ingredients</h2>
              <div style={styles.ingredientGrid}>
                {displayed.ingredients?.map((ing, i) => (
                  <div key={i} style={styles.ingredient}>
                    <span style={styles.ingName}>{ing.name}</span>
                    <span style={styles.ingQty}>{ing.quantity}</span>
                  </div>
                ))}
              </div>
            </div>

            <div style={styles.section}>
              <h2 style={styles.sectionTitle}>📋 Instructions</h2>
              {displayed.steps?.map((step, i) => (
                <div key={i} style={styles.step}>
                  <div style={styles.stepNum}>{i + 1}</div>
                  <p style={styles.stepText}>{step}</p>
                </div>
              ))}
            </div>
          </div>

          <div style={styles.sidebar}>
            {displayed.health_score && (
              <div style={styles.card}>
                <h3 style={styles.cardTitle}>💚 Health Info</h3>
                <div style={{ ...styles.healthScore, ...(healthClass === 'health-high' ? { background: '#d1fae5', color: '#059669' } : healthClass === 'health-mid' ? { background: '#fef3c7', color: '#d97706' } : { background: '#fee2e2', color: '#dc2626' }) }}>
                  {displayed.health_score}/10
                </div>
                {displayed.health_description && <p style={{ fontSize: 14, color: '#374151', lineHeight: 1.6, marginTop: 12 }}>{displayed.health_description}</p>}
                {displayed.nutrients?.length > 0 && (
                  <div style={{ marginTop: 12 }}>
                    <p style={{ fontSize: 12, fontWeight: 700, color: '#6b7280', marginBottom: 8 }}>NUTRIENTS</p>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                      {displayed.nutrients.map(n => <span key={n} className="badge" style={{ background: '#e8f5e9', color: '#2d6a4f', fontSize: 11 }}>{n}</span>)}
                    </div>
                  </div>
                )}
                {displayed.dietary_tags?.length > 0 && (
                  <div style={{ marginTop: 12 }}>
                    <p style={{ fontSize: 12, fontWeight: 700, color: '#6b7280', marginBottom: 8 }}>DIETARY</p>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                      {displayed.dietary_tags.map(t => <span key={t} className="badge" style={{ background: '#fff8e1', color: '#f57f17', fontSize: 11 }}>{t}</span>)}
                    </div>
                  </div>
                )}
              </div>
            )}

            <div style={styles.card}>
              <h3 style={styles.cardTitle}>🛒 Order Ingredients</h3>
              <p style={{ fontSize: 13, color: '#6b7280', marginBottom: 12 }}>Get ingredients delivered fast:</p>
              {groceryApps.map(app => (
                <a key={app.name} href={app.url} target="_blank" rel="noopener noreferrer" style={styles.groceryBtn}>
                  <span>{app.icon}</span>
                  <span>{app.name}</span>
                  <span style={{ marginLeft: 'auto', fontSize: 12 }}>→</span>
                </a>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

const styles = {
  page: { minHeight: '100vh', background: '#fdf8f0' },
  hero: { position: 'relative', height: 420, overflow: 'hidden' },
  heroImg: { width: '100%', height: '100%', objectFit: 'cover' },
  heroOverlay: { position: 'absolute', inset: 0, background: 'linear-gradient(to top, rgba(0,0,0,0.8) 0%, rgba(0,0,0,0.2) 60%, transparent 100%)' },
  heroContent: { position: 'absolute', bottom: 0, left: 0, right: 0, padding: '32px 40px', color: 'white' },
  back: { display: 'inline-block', color: 'rgba(255,255,255,0.8)', fontSize: 14, marginBottom: 12, textDecoration: 'none' },
  badges: { display: 'flex', gap: 8, marginBottom: 12, flexWrap: 'wrap' },
  title: { fontSize: 40, fontWeight: 900, marginBottom: 12, fontFamily: "'Playfair Display', serif", lineHeight: 1.2 },
  meta: { display: 'flex', gap: 20, fontSize: 15, opacity: 0.9, flexWrap: 'wrap' },
  container: { maxWidth: 1100, margin: '0 auto', padding: '32px 24px' },
  toolbar: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 32, flexWrap: 'wrap', gap: 16 },
  langSelector: { display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' },
  langBtn: { padding: '8px 14px', borderRadius: 20, border: '2px solid #e5e7eb', background: 'white', cursor: 'pointer', fontSize: 13, fontWeight: 500, transition: 'all 0.2s' },
  langActive: { background: '#1a4731', color: 'white', borderColor: '#1a4731' },
  actions: { display: 'flex', gap: 10, flexWrap: 'wrap' },
  grid: { display: 'grid', gridTemplateColumns: '1fr 320px', gap: 32 },
  main: {},
  sidebar: { display: 'flex', flexDirection: 'column', gap: 20 },
  section: { background: 'white', borderRadius: 16, padding: 24, marginBottom: 20, boxShadow: '0 2px 12px rgba(0,0,0,0.06)' },
  sectionTitle: { fontSize: 22, fontWeight: 700, marginBottom: 16, fontFamily: "'Playfair Display', serif" },
  description: { fontSize: 16, lineHeight: 1.8, color: '#374151' },
  ingredientGrid: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 },
  ingredient: { display: 'flex', justifyContent: 'space-between', padding: '10px 14px', background: '#f9fafb', borderRadius: 8, alignItems: 'center' },
  ingName: { fontWeight: 500, fontSize: 14 },
  ingQty: { color: '#2d6a4f', fontWeight: 600, fontSize: 13 },
  step: { display: 'flex', gap: 16, marginBottom: 16, alignItems: 'flex-start' },
  stepNum: { width: 32, height: 32, background: '#1a4731', color: 'white', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, flexShrink: 0, fontSize: 14 },
  stepText: { fontSize: 15, lineHeight: 1.7, color: '#374151', paddingTop: 4 },
  card: { background: 'white', borderRadius: 16, padding: 20, boxShadow: '0 2px 12px rgba(0,0,0,0.06)' },
  cardTitle: { fontSize: 18, fontWeight: 700, marginBottom: 14, fontFamily: "'Playfair Display', serif" },
  healthScore: { fontSize: 36, fontWeight: 900, textAlign: 'center', padding: '16px', borderRadius: 12 },
  groceryBtn: { display: 'flex', alignItems: 'center', gap: 10, padding: '10px 14px', border: '1px solid #e5e7eb', borderRadius: 10, marginBottom: 8, textDecoration: 'none', color: '#374151', fontSize: 14, fontWeight: 500, transition: 'background 0.2s' },
};
