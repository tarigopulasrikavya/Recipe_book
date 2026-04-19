import { useNavigate, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { Home, Heart, BarChart2, Sun, PlusCircle, LogOut, BookOpen, MapPin } from 'lucide-react'

export default function Navbar() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const { pathname } = useLocation()

  const links = [
    { path: '/', icon: <Home size={16} />, label: 'Recipes' },
    { path: '/seasonal', icon: <Sun size={16} />, label: 'Seasonal' },
    { path: '/favorites', icon: <Heart size={16} />, label: 'Favorites' },
    { path: '/health', icon: <BarChart2 size={16} />, label: 'Health' },
    { path: '/regional', icon: <MapPin size={16} />, label: 'Regional' },
    { path: '/add', icon: <PlusCircle size={16} />, label: 'Add Recipe' },
  ]

  return (
    <nav className="navbar">
      <div className="navbar-inner">
        <div className="navbar-brand" style={{ cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 8 }} onClick={() => navigate('/')}>
          <BookOpen size={22} color="#e8b84b" />
          Recipe Book
        </div>
        <div className="navbar-links">
          {links.map((l) => (
            <button key={l.path} className={`nav-link${pathname === l.path ? ' active' : ''}`} onClick={() => navigate(l.path)}>
              {l.icon} <span>{l.label}</span>
            </button>
          ))}
          <div style={{ width: 1, height: 24, background: 'rgba(255,255,255,0.2)', margin: '0 4px' }} />
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '0 8px' }}>
            {user?.avatar && <img src={user.avatar} alt="" style={{ width: 28, height: 28, borderRadius: '50%', border: '2px solid #e8b84b' }} />}
            <span style={{ fontSize: '0.82rem', color: 'rgba(255,255,255,0.7)' }}>{user?.name?.split(' ')[0]}</span>
          </div>
          <button className="nav-link" onClick={logout} title="Logout">
            <LogOut size={16} />
          </button>
        </div>
      </div>
    </nav>
  )
}