import { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../utils/api';
import toast from 'react-hot-toast';

export default function AuthPage() {
  const [mode, setMode] = useState('login');
  const [form, setForm] = useState({ name: '', email: '', password: '', confirm: '' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [showForgot, setShowForgot] = useState(false);
  const [forgotEmail, setForgotEmail] = useState('');
  const { login } = useAuth();
  const navigate = useNavigate();
  const [params] = useSearchParams();

  useEffect(() => {
    if (params.get('error') === 'google_failed') setError('Google sign in failed. Please try again.');
  }, [params]);

  const set = (k, v) => { setForm(f => ({ ...f, [k]: v })); setError(''); };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (mode === 'register' && form.password !== form.confirm) {
      setError('Passwords do not match.'); return;
    }
    setLoading(true);
    try {
      const endpoint = mode === 'login' ? '/auth/login' : '/auth/register';
      const payload = mode === 'login' ? { email: form.email, password: form.password }
        : { name: form.name, email: form.email, password: form.password };
      const res = await api.post(endpoint, payload);
      login(res.data.token, res.data.user);
      toast.success(`Welcome${mode === 'register' ? ', ' + res.data.user.name : ' back'}! 🎉`);
      navigate('/');
    } catch (err) {
      setError(err.response?.data?.message || 'Something went wrong.');
    } finally { setLoading(false); }
  };

  const handleForgot = async (e) => {
    e.preventDefault();
    try {
      const res = await api.post('/auth/forgot-password', { email: forgotEmail });
      toast.success(res.data.message);
      setShowForgot(false);
    } catch (err) { setError(err.response?.data?.message || 'Error'); }
  };

  return (
    <div style={styles.page}>
      <div style={styles.overlay} />
      <div style={styles.left}>
        <div style={styles.heroText}>
          <div style={{ fontSize: 64, marginBottom: 16, animation: 'float 3s ease-in-out infinite' }}>🍽️</div>
          <h1 style={styles.heroTitle}>Your Personal Recipe Book</h1>
          <p style={styles.heroSub}>Discover, cook, and share amazing recipes from around the world</p>
          <div style={styles.features}>
            {['🌍 Global Recipes', '🌿 Seasonal Picks', '📊 Health Insights', '🌐 Multi-language'].map(f => (
              <span key={f} style={styles.featurePill}>{f}</span>
            ))}
          </div>
        </div>
      </div>

      <div style={styles.right}>
        <div style={styles.card} className="fade-in">
          {showForgot ? (
            <>
              <h2 style={styles.cardTitle}>🔑 Reset Password</h2>
              <p style={{ color: '#6b7280', marginBottom: 20, fontSize: 14 }}>Enter your email to receive reset instructions.</p>
              {error && <div style={styles.errorBox}>{error}</div>}
              <form onSubmit={handleForgot}>
                <div className="form-group">
                  <label>Email</label>
                  <input className="form-input" type="email" required value={forgotEmail} onChange={e => setForgotEmail(e.target.value)} placeholder="your@email.com" />
                </div>
                <button type="submit" className="btn btn-primary" style={{ width: '100%', padding: 12 }}>Send Reset Link</button>
              </form>
              <button onClick={() => setShowForgot(false)} style={styles.switchBtn}>← Back to Sign In</button>
            </>
          ) : (
            <>
              <div style={styles.tabs}>
                <button style={tabStyle(mode === 'login')} onClick={() => { setMode('login'); setError(''); }}>Sign In</button>
                <button style={tabStyle(mode === 'register')} onClick={() => { setMode('register'); setError(''); }}>Sign Up</button>
              </div>

              <h2 style={styles.cardTitle}>{mode === 'login' ? 'Welcome Back! 👋' : 'Create Account 🚀'}</h2>

              {error && <div style={styles.errorBox}>{error}</div>}

              <form onSubmit={handleSubmit}>
                {mode === 'register' && (
                  <div className="form-group">
                    <label>Full Name</label>
                    <input className="form-input" required value={form.name} onChange={e => set('name', e.target.value)} placeholder="John Doe" />
                  </div>
                )}
                <div className="form-group">
                  <label>Email</label>
                  <input className="form-input" type="email" required value={form.email} onChange={e => set('email', e.target.value)} placeholder="your@email.com" />
                </div>
                <div className="form-group">
                  <label>Password</label>
                  <input className="form-input" type="password" required value={form.password} onChange={e => set('password', e.target.value)} placeholder="••••••••" />
                </div>
                {mode === 'register' && (
                  <div className="form-group">
                    <label>Confirm Password</label>
                    <input className="form-input" type="password" required value={form.confirm} onChange={e => set('confirm', e.target.value)} placeholder="••••••••" />
                  </div>
                )}
                {mode === 'login' && (
                  <button type="button" onClick={() => setShowForgot(true)} style={styles.forgotBtn}>Forgot password?</button>
                )}
                <button type="submit" className="btn btn-primary" disabled={loading} style={{ width: '100%', padding: 13, fontSize: 15, marginTop: 8 }}>
                  {loading ? '⏳ Please wait...' : mode === 'login' ? 'Sign In' : 'Create Account'}
                </button>
              </form>

              <div style={styles.divider}><span>or</span></div>

              <a href="http://localhost:5000/auth/google" style={styles.googleBtn}>
                <svg width="20" height="20" viewBox="0 0 24 24">
                  <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                  <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                  <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
                  <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
                </svg>
                Continue with Google
              </a>

              <p style={styles.switchText}>
                {mode === 'login' ? "Don't have an account? " : 'Already have an account? '}
                <button onClick={() => { setMode(mode === 'login' ? 'register' : 'login'); setError(''); }} style={styles.switchLink}>
                  {mode === 'login' ? 'Sign Up' : 'Sign In'}
                </button>
              </p>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

const tabStyle = (active) => ({
  flex: 1, padding: '10px', border: 'none', cursor: 'pointer',
  background: active ? '#1a4731' : 'transparent',
  color: active ? 'white' : '#6b7280',
  fontWeight: 600, fontSize: 14, borderRadius: 8,
  transition: 'all 0.2s',
});

const styles = {
  page: {
    minHeight: '100vh', display: 'flex',
    background: '#1a4731',
  },
  overlay: {
    position: 'fixed', inset: 0,
    background: 'url("https://images.unsplash.com/photo-1495521821757-a1efb6729352?w=1200") center/cover',
    opacity: 0.15, pointerEvents: 'none',
  },
  left: {
    flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center',
    padding: '40px', color: 'white',
  },
  heroText: { maxWidth: 420, textAlign: 'center' },
  heroTitle: { fontSize: 42, fontWeight: 900, lineHeight: 1.2, marginBottom: 16, fontFamily: "'Playfair Display', serif" },
  heroSub: { fontSize: 18, opacity: 0.85, marginBottom: 32, lineHeight: 1.6 },
  features: { display: 'flex', flexWrap: 'wrap', gap: 10, justifyContent: 'center' },
  featurePill: { background: 'rgba(255,255,255,0.2)', padding: '8px 16px', borderRadius: 20, fontSize: 14, backdropFilter: 'blur(4px)' },
  right: {
    width: 460, display: 'flex', alignItems: 'center', justifyContent: 'center',
    padding: '40px 32px', background: 'rgba(255,255,255,0.05)',
  },
  card: {
    background: 'white', borderRadius: 24, padding: '36px 32px',
    width: '100%', boxShadow: '0 20px 60px rgba(0,0,0,0.3)',
  },
  tabs: { display: 'flex', background: '#f3f4f6', borderRadius: 10, padding: 4, marginBottom: 24, gap: 4 },
  cardTitle: { fontSize: 26, fontWeight: 700, marginBottom: 20, fontFamily: "'Playfair Display', serif" },
  errorBox: { background: '#fee2e2', color: '#dc2626', padding: '10px 14px', borderRadius: 8, fontSize: 14, marginBottom: 16, fontWeight: 500 },
  forgotBtn: { background: 'none', border: 'none', color: '#2d6a4f', fontSize: 13, cursor: 'pointer', marginBottom: 4, fontWeight: 500 },
  divider: { textAlign: 'center', margin: '20px 0', position: 'relative', color: '#9ca3af', fontSize: 13 },
  googleBtn: {
    display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10,
    width: '100%', padding: '12px', border: '2px solid #e5e7eb', borderRadius: 10,
    background: 'white', color: '#374151', fontWeight: 600, fontSize: 15,
    cursor: 'pointer', transition: 'all 0.2s', textDecoration: 'none',
  },
  switchText: { textAlign: 'center', marginTop: 20, fontSize: 14, color: '#6b7280' },
  switchBtn: { background: 'none', border: 'none', color: '#2d6a4f', cursor: 'pointer', fontWeight: 600, marginTop: 16, display: 'block', width: '100%', textAlign: 'center' },
  switchLink: { background: 'none', border: 'none', color: '#1a4731', fontWeight: 700, cursor: 'pointer', fontSize: 14 },
};
