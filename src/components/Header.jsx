import { Link, useNavigate, useLocation } from 'react-router-dom'
import { useLanguage } from '../context/LanguageContext'
import { useAuth } from '../context/AuthContext'
import { useTheme } from '../context/ThemeContext'

const THEME_ICONS = { light: '☀️', dark: '🌙', night: '🌌' }

export default function Header({ snow, onToggleSnow }) {
  const { t, lang, changeLanguage } = useLanguage()
  const { user, logout, isAuthenticated } = useAuth()
  const { theme, setTheme, themes } = useTheme()
  const navigate = useNavigate()
  const location = useLocation()

  const handleLogout = () => {
    logout()
    navigate('/')
  }

  const dashboardPath = user?.role === 'farmer'
    ? '/dashboard/farmer'
    : user?.role === 'warehouse_owner'
      ? '/dashboard/owner'
      : user?.role === 'admin'
        ? '/dashboard/admin'
        : '/'

  const goAddWarehouse = () => {
    if (!isAuthenticated) {
      navigate('/register?need=1&next=/dashboard/owner')
      return
    }
    if (user.role === 'warehouse_owner' || user.role === 'admin') {
      navigate('/dashboard/owner')
    } else {
      navigate('/register?need=owner')
    }
  }

  return (
    <header className="header">
      <div className="container header-inner">
        <Link to="/" className="logo">
          <div className="logo-mark">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M12 2v6m0 0l-3-3m3 3l3-3" /><rect x="3" y="10" width="18" height="12" rx="2" /><path d="M7 15h.01M12 15h.01M17 15h.01" />
            </svg>
          </div>
          <span>{t('appName')}</span>
        </Link>

        <nav className="nav">
          <Link to="/" className={location.pathname === '/' ? 'active' : ''}>{t('navHome')}</Link>
          <Link to="/warehouses" className={location.pathname.startsWith('/warehouses') ? 'active' : ''}>{t('navWarehouses')}</Link>
          <Link to="/guide" className={location.pathname === '/guide' ? 'active' : ''}>{t('navGuide')}</Link>

          <button type="button" className="nav-btn" onClick={goAddWarehouse}>
            {t('addWarehouse')}
          </button>

          {isAuthenticated && (
            <Link to={dashboardPath} className={location.pathname.startsWith('/dashboard') ? 'active' : ''}>
              {t('navDashboard')}
            </Link>
          )}

          {isAuthenticated ? (
            <>
              <span className="user-chip">{user.name}</span>
              <button type="button" className="nav-btn" onClick={handleLogout}>{t('navLogout')}</button>
            </>
          ) : (
            <>
              <Link to="/login">{t('navLogin')}</Link>
              <Link to="/register" className="btn btn-primary btn-sm" style={{ color: 'white', marginLeft: 4 }}>
                {t('navRegister')}
              </Link>
            </>
          )}

          <button
            type="button"
            className={`nav-btn snow-btn ${snow ? 'active' : ''}`}
            onClick={onToggleSnow}
            title="Qor"
            aria-pressed={snow}
          >
            ❄️
          </button>

          <div className="theme-switcher" title="Theme">
            {themes.map(th => (
              <button
                key={th}
                type="button"
                className={theme === th ? 'active' : ''}
                onClick={() => setTheme(th)}
                title={th}
              >
                {THEME_ICONS[th]}
              </button>
            ))}
          </div>

          <div className="lang-switcher">
            {['uz', 'ru', 'en'].map(l => (
              <button
                key={l}
                type="button"
                className={lang === l ? 'active' : ''}
                onClick={() => changeLanguage(l)}
              >
                {l.toUpperCase()}
              </button>
            ))}
          </div>
        </nav>
      </div>
    </header>
  )
}
