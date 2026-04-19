import { useState, useEffect } from 'react';
import { PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import api from '../utils/api';

const COLORS = ['#1a4731', '#2d6a4f', '#52b788', '#d4a017', '#f4c842', '#dc2626', '#7c3aed', '#2563eb'];

export default function HealthDashboard() {
  const [stats, setStats] = useState(null);
  const [recipes, setRecipes] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([api.get('/recipes/stats'), api.get('/recipes')])
      .then(([s, r]) => { setStats(s.data); setRecipes(r.data); })
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div style={{ padding: 40 }}><div className="spinner" /></div>;

  const categoryData = stats.byCategory.map(c => ({ name: c._id, value: c.count }));
  const difficultyData = stats.byDifficulty.map(d => ({ name: d._id, value: d.count }));
  const healthDist = [
    { name: 'Low (1-4)', value: recipes.filter(r => r.health_score <= 4).length, color: '#dc2626' },
    { name: 'Mid (5-7)', value: recipes.filter(r => r.health_score >= 5 && r.health_score <= 7).length, color: '#d97706' },
    { name: 'High (8-10)', value: recipes.filter(r => r.health_score >= 8).length, color: '#059669' },
  ];
  const topHealthy = [...recipes].sort((a, b) => b.health_score - a.health_score).slice(0, 5);
  const calorieData = recipes.filter(r => r.calories_per_serving).sort((a, b) => a.calories_per_serving - b.calories_per_serving).slice(0, 8).map(r => ({ name: r.name.slice(0, 12), calories: r.calories_per_serving }));

  return (
    <div style={styles.page}>
      <div style={styles.hero}>
        <h1 style={styles.title}>📊 Health Dashboard</h1>
        <p style={styles.sub}>Nutrition insights across all recipes</p>
      </div>

      <div style={styles.container}>
        <div style={styles.statsRow}>
          {[
            { label: 'Total Recipes', value: stats.total, icon: '🍽️', color: '#1a4731' },
            { label: 'Favorites', value: stats.favorites, icon: '❤️', color: '#dc2626' },
            { label: 'Avg Health Score', value: stats.avgHealth.toFixed(1) + '/10', icon: '💚', color: '#059669' },
            { label: 'Categories', value: stats.byCategory.length, icon: '📂', color: '#d97706' },
          ].map(s => (
            <div key={s.label} style={{ ...styles.statCard, borderTop: `4px solid ${s.color}` }}>
              <div style={{ fontSize: 32 }}>{s.icon}</div>
              <div style={{ fontSize: 28, fontWeight: 900, color: s.color }}>{s.value}</div>
              <div style={{ fontSize: 13, color: '#6b7280', fontWeight: 500 }}>{s.label}</div>
            </div>
          ))}
        </div>

        <div style={styles.chartsRow}>
          <div style={styles.chartCard}>
            <h3 style={styles.chartTitle}>Recipes by Category</h3>
            <ResponsiveContainer width="100%" height={260}>
              <PieChart>
                <Pie data={categoryData} cx="50%" cy="50%" outerRadius={90} dataKey="value" label={({ name, value }) => `${name} (${value})`} labelLine={false}>
                  {categoryData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>

          <div style={styles.chartCard}>
            <h3 style={styles.chartTitle}>Health Score Distribution</h3>
            <ResponsiveContainer width="100%" height={260}>
              <PieChart>
                <Pie data={healthDist} cx="50%" cy="50%" outerRadius={90} dataKey="value" label={({ name, value }) => `${name}: ${value}`}>
                  {healthDist.map((d, i) => <Cell key={i} fill={d.color} />)}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>

          <div style={styles.chartCard}>
            <h3 style={styles.chartTitle}>Difficulty Breakdown</h3>
            <ResponsiveContainer width="100%" height={260}>
              <BarChart data={difficultyData}>
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="value" fill="#2d6a4f" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {calorieData.length > 0 && (
          <div style={styles.chartCard}>
            <h3 style={styles.chartTitle}>Calories per Serving Comparison</h3>
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={calorieData} layout="vertical">
                <XAxis type="number" />
                <YAxis type="category" dataKey="name" width={90} />
                <Tooltip />
                <Bar dataKey="calories" fill="#d4a017" radius={[0, 6, 6, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}

        <div style={styles.chartCard}>
          <h3 style={styles.chartTitle}>🏆 Top 5 Healthiest Recipes</h3>
          <div style={styles.topList}>
            {topHealthy.map((r, i) => (
              <div key={r._id} style={styles.topItem}>
                <span style={styles.rank}>{i + 1}</span>
                <img src={r.imageUrl} alt={r.name} style={styles.topImg}
                  onError={e => { e.target.src = 'https://images.unsplash.com/photo-1495521821757-a1efb6729352?w=100'; }} />
                <div style={{ flex: 1 }}>
                  <p style={{ fontWeight: 600, fontSize: 15 }}>{r.name}</p>
                  <p style={{ fontSize: 12, color: '#6b7280' }}>{r.category} · {r.region}</p>
                </div>
                <div style={{ ...styles.scoreChip, background: r.health_score >= 8 ? '#d1fae5' : '#fef3c7', color: r.health_score >= 8 ? '#059669' : '#d97706' }}>
                  ⭐ {r.health_score}/10
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

const styles = {
  page: { minHeight: '100vh', background: '#fdf8f0' },
  hero: { background: 'linear-gradient(135deg, #1a4731, #2d6a4f)', padding: '48px 24px', textAlign: 'center', color: 'white' },
  title: { fontSize: 40, fontWeight: 900, fontFamily: "'Playfair Display', serif" },
  sub: { fontSize: 16, opacity: 0.85, marginTop: 8 },
  container: { maxWidth: 1200, margin: '0 auto', padding: '32px 24px' },
  statsRow: { display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 20, marginBottom: 28 },
  statCard: { background: 'white', borderRadius: 16, padding: '24px', textAlign: 'center', boxShadow: '0 2px 12px rgba(0,0,0,0.06)', display: 'flex', flexDirection: 'column', gap: 6, alignItems: 'center' },
  chartsRow: { display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 20, marginBottom: 20 },
  chartCard: { background: 'white', borderRadius: 16, padding: '24px', boxShadow: '0 2px 12px rgba(0,0,0,0.06)', marginBottom: 20 },
  chartTitle: { fontSize: 18, fontWeight: 700, marginBottom: 16, fontFamily: "'Playfair Display', serif" },
  topList: { display: 'flex', flexDirection: 'column', gap: 12 },
  topItem: { display: 'flex', alignItems: 'center', gap: 14, padding: '12px', background: '#f9fafb', borderRadius: 12 },
  rank: { width: 28, height: 28, background: '#1a4731', color: 'white', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, fontSize: 13, flexShrink: 0 },
  topImg: { width: 48, height: 48, borderRadius: 8, objectFit: 'cover' },
  scoreChip: { padding: '4px 12px', borderRadius: 20, fontSize: 13, fontWeight: 700 },
};
