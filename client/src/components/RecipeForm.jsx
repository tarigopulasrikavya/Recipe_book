import { useState } from 'react';
import api from '../utils/api';
import toast from 'react-hot-toast';

const EMPTY = {
  name: '', description: '', category: 'Dinner', season: 'All Year', region: '',
  cook_time: 30, difficulty: 'Medium', health_score: 5, calories_per_serving: '',
  health_description: '', ingredients: [{ name: '', quantity: '' }],
  steps: [''], nutrients: '', dietary_tags: '', imageUrl: '',
};

export default function RecipeForm({ initial, onSubmit, loading }) {
  const [form, setForm] = useState(initial || EMPTY);
  const [uploading, setUploading] = useState(false);
  const [imgPreview, setImgPreview] = useState(initial?.imageUrl || '');

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const handleImage = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setUploading(true);
    const fd = new FormData();
    fd.append('image', file);
    try {
      const res = await api.post('/upload', fd);
      set('imageUrl', res.data.imageUrl);
      setImgPreview(res.data.imageUrl);
      toast.success('Image uploaded!');
    } catch { toast.error('Image upload failed'); }
    finally { setUploading(false); }
  };

  const addIngredient = () => set('ingredients', [...form.ingredients, { name: '', quantity: '' }]);
  const removeIngredient = (i) => set('ingredients', form.ingredients.filter((_, idx) => idx !== i));
  const setIngredient = (i, k, v) => {
    const arr = [...form.ingredients];
    arr[i] = { ...arr[i], [k]: v };
    set('ingredients', arr);
  };

  const addStep = () => set('steps', [...form.steps, '']);
  const removeStep = (i) => set('steps', form.steps.filter((_, idx) => idx !== i));
  const setStep = (i, v) => {
    const arr = [...form.steps];
    arr[i] = v;
    set('steps', arr);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const data = {
      ...form,
      nutrients: typeof form.nutrients === 'string' ? form.nutrients.split(',').map(s => s.trim()).filter(Boolean) : form.nutrients,
      dietary_tags: typeof form.dietary_tags === 'string' ? form.dietary_tags.split(',').map(s => s.trim()).filter(Boolean) : form.dietary_tags,
    };
    onSubmit(data);
  };

  return (
    <form onSubmit={handleSubmit} style={styles.form}>
      <div style={styles.grid2}>
        <div className="form-group">
          <label>Recipe Name *</label>
          <input className="form-input" required value={form.name} onChange={e => set('name', e.target.value)} placeholder="e.g. Masala Dosa" />
        </div>
        <div className="form-group">
          <label>Region / Origin</label>
          <input className="form-input" value={form.region} onChange={e => set('region', e.target.value)} placeholder="e.g. Indian, Italian" />
        </div>
      </div>

      <div className="form-group">
        <label>Description</label>
        <textarea className="form-input" rows={3} value={form.description} onChange={e => set('description', e.target.value)} placeholder="Brief description of the recipe..." style={{ resize: 'vertical' }} />
      </div>

      <div style={styles.grid3}>
        <div className="form-group">
          <label>Category</label>
          <select className="form-input" value={form.category} onChange={e => set('category', e.target.value)}>
            {['Breakfast','Lunch','Dinner','Dessert','Snack','Drinks'].map(c => <option key={c}>{c}</option>)}
          </select>
        </div>
        <div className="form-group">
          <label>Season</label>
          <select className="form-input" value={form.season} onChange={e => set('season', e.target.value)}>
            {['Spring','Summer','Autumn','Winter','All Year'].map(s => <option key={s}>{s}</option>)}
          </select>
        </div>
        <div className="form-group">
          <label>Difficulty</label>
          <select className="form-input" value={form.difficulty} onChange={e => set('difficulty', e.target.value)}>
            {['Easy','Medium','Hard'].map(d => <option key={d}>{d}</option>)}
          </select>
        </div>
      </div>

      <div style={styles.grid3}>
        <div className="form-group">
          <label>Cook Time (minutes)</label>
          <input className="form-input" type="number" min={1} value={form.cook_time} onChange={e => set('cook_time', e.target.value)} />
        </div>
        <div className="form-group">
          <label>Health Score (1-10)</label>
          <input className="form-input" type="number" min={1} max={10} value={form.health_score} onChange={e => set('health_score', e.target.value)} />
        </div>
        <div className="form-group">
          <label>Calories per Serving</label>
          <input className="form-input" type="number" value={form.calories_per_serving} onChange={e => set('calories_per_serving', e.target.value)} />
        </div>
      </div>

      <div style={styles.grid2}>
        <div className="form-group">
          <label>Nutrients (comma separated)</label>
          <input className="form-input" value={typeof form.nutrients === 'string' ? form.nutrients : form.nutrients?.join(', ')} onChange={e => set('nutrients', e.target.value)} placeholder="Protein, Vitamin C, Iron" />
        </div>
        <div className="form-group">
          <label>Dietary Tags (comma separated)</label>
          <input className="form-input" value={typeof form.dietary_tags === 'string' ? form.dietary_tags : form.dietary_tags?.join(', ')} onChange={e => set('dietary_tags', e.target.value)} placeholder="Vegan, Gluten-Free, Keto" />
        </div>
      </div>

      <div className="form-group">
        <label>Health Description</label>
        <textarea className="form-input" rows={2} value={form.health_description} onChange={e => set('health_description', e.target.value)} placeholder="Health benefits of this recipe..." style={{ resize: 'vertical' }} />
      </div>

      <div className="form-group">
        <label>Recipe Image</label>
        <div style={styles.imgUpload}>
          {imgPreview && <img src={imgPreview} alt="preview" style={styles.imgPreview} />}
          <div>
            <input type="file" accept="image/*" onChange={handleImage} id="img-upload" style={{ display: 'none' }} />
            <label htmlFor="img-upload" className="btn btn-outline" style={{ cursor: 'pointer' }}>
              {uploading ? '⏳ Uploading...' : '📷 Upload Image'}
            </label>
            <p style={{ fontSize: 12, color: '#6b7280', marginTop: 6 }}>Or paste URL:</p>
            <input className="form-input" value={form.imageUrl} onChange={e => { set('imageUrl', e.target.value); setImgPreview(e.target.value); }} placeholder="https://..." style={{ marginTop: 4 }} />
          </div>
        </div>
      </div>

      <div style={styles.section}>
        <div style={styles.sectionHeader}>
          <h3 style={styles.sectionTitle}>🥕 Ingredients</h3>
          <button type="button" className="btn btn-outline" style={{ padding: '6px 14px', fontSize: 13 }} onClick={addIngredient}>+ Add</button>
        </div>
        {form.ingredients.map((ing, i) => (
          <div key={i} style={styles.ingredientRow}>
            <input className="form-input" placeholder="Ingredient name" value={ing.name} onChange={e => setIngredient(i, 'name', e.target.value)} style={{ flex: 2 }} />
            <input className="form-input" placeholder="Quantity" value={ing.quantity} onChange={e => setIngredient(i, 'quantity', e.target.value)} style={{ flex: 1 }} />
            {form.ingredients.length > 1 && (
              <button type="button" onClick={() => removeIngredient(i)} style={styles.removeBtn}>✕</button>
            )}
          </div>
        ))}
      </div>

      <div style={styles.section}>
        <div style={styles.sectionHeader}>
          <h3 style={styles.sectionTitle}>📋 Steps</h3>
          <button type="button" className="btn btn-outline" style={{ padding: '6px 14px', fontSize: 13 }} onClick={addStep}>+ Add</button>
        </div>
        {form.steps.map((step, i) => (
          <div key={i} style={styles.stepRow}>
            <span style={styles.stepNum}>{i + 1}</span>
            <textarea className="form-input" rows={2} placeholder={`Step ${i + 1}...`} value={step} onChange={e => setStep(i, e.target.value)} style={{ flex: 1, resize: 'vertical' }} />
            {form.steps.length > 1 && (
              <button type="button" onClick={() => removeStep(i)} style={styles.removeBtn}>✕</button>
            )}
          </div>
        ))}
      </div>

      <button type="submit" className="btn btn-primary" disabled={loading || uploading} style={{ width: '100%', padding: '14px', fontSize: 16, marginTop: 8 }}>
        {loading ? '⏳ Saving...' : '💾 Save Recipe'}
      </button>
    </form>
  );
}

const styles = {
  form: { display: 'flex', flexDirection: 'column', gap: 0 },
  grid2: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 },
  grid3: { display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 16 },
  section: { background: '#f9fafb', borderRadius: 12, padding: 16, marginBottom: 16 },
  sectionHeader: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  sectionTitle: { fontSize: 16, fontWeight: 700 },
  ingredientRow: { display: 'flex', gap: 8, marginBottom: 8, alignItems: 'center' },
  stepRow: { display: 'flex', gap: 8, marginBottom: 8, alignItems: 'flex-start' },
  stepNum: { width: 28, height: 28, background: '#1a4731', color: 'white', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 13, fontWeight: 700, flexShrink: 0, marginTop: 10 },
  removeBtn: { background: '#fee2e2', border: 'none', color: '#dc2626', borderRadius: 6, width: 28, height: 28, cursor: 'pointer', fontSize: 14, flexShrink: 0 },
  imgUpload: { display: 'flex', gap: 16, alignItems: 'flex-start', flexWrap: 'wrap' },
  imgPreview: { width: 120, height: 90, objectFit: 'cover', borderRadius: 8, border: '2px solid #e5e7eb' },
};
