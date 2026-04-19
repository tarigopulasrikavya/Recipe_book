import { useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

export default function AuthCallback() {
  const [params] = useSearchParams();
  const { login } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    const token = params.get('token');
    const name = params.get('name');
    const email = params.get('email');
    const id = params.get('id');
    if (token) {
      login(token, { id, name, email });
      toast.success(`Welcome, ${name}! 🎉`);
      navigate('/');
    } else {
      navigate('/auth?error=google_failed');
    }
  }, []);

  return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '100vh', background: '#1a4731' }}>
      <div style={{ textAlign: 'center', color: 'white' }}>
        <div className="spinner" style={{ borderTopColor: '#f4c842', margin: '0 auto 16px' }} />
        <p style={{ fontSize: 18 }}>Signing you in...</p>
      </div>
    </div>
  );
}
