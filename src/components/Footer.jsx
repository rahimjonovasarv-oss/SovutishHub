import { Link } from 'react-router-dom'
import { useLanguage } from '../context/LanguageContext'

export default function Footer() {
  const { t } = useLanguage()
  return (
    <footer className="footer">
      <div className="container">
        <div className="footer-grid">
          <div>
            <h4>{t('appName')}</h4>
            <p style={{ fontSize: 14, lineHeight: 1.7 }}>{t('footerAbout')}</p>
          </div>
          <div>
            <h4>{t('navHome')}</h4>
            <Link to="/">{t('navHome')}</Link>
            <Link to="/warehouses">{t('navWarehouses')}</Link>
            <Link to="/login">{t('navLogin')}</Link>
          </div>
          <div>
            <h4>{t('contact')}</h4>
            <p style={{ fontSize: 14 }}>info@sovutishhub.uz</p>
            <p style={{ fontSize: 14 }}>+998 71 123 45 67</p>
          </div>
        </div>
        <div className="footer-bottom">
          © {new Date().getFullYear()} SovutishHub. {t('footerRights')}
        </div>
      </div>
    </footer>
  )
}
