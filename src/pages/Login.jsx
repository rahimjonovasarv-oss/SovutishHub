import { useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { useLanguage } from '../context/LanguageContext'
import { useAuth } from '../context/AuthContext'

export default function Login() {
  const { t } = useLanguage()
  const { login } = useAuth()
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const next = params.get('next') || '/'
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      const res = await login(email, password)
      if (res.success) {
        navigate(next || '/')
      } else {
        setError(res.message || t('error'))
      }
    } catch (err) {
      setError(err.response?.data?.message || t('error'))
    } finally {
      setLoading(false)
    }
  }

  const quickLogin = async (demoEmail) => {
    setEmail(demoEmail)
    setPassword('demo123')
    setLoading(true)
    try {
      const res = await login(demoEmail, 'demo123')
      if (res.success) navigate(next || '/')
      else setError(res.message)
    } catch (err) {
      setError(err.response?.data?.message || t('error'))
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="auth-page">
      <div className="auth-card">
        <h1>{t('loginTitle')}</h1>
        <p className="subtitle">{t('appName')}</p>

        {error && <div className="alert alert-error">{error}</div>}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>{t('email')}</label>
            <input
              type="email"
              className="form-control"
              value={email}
              onChange={e => setEmail(e.target.value)}
              required
            />
          </div>
          <div className="form-group">
            <label>{t('password')}</label>
            <input
              type="password"
              className="form-control"
              value={password}
              onChange={e => setPassword(e.target.value)}
              required
            />
          </div>
          <button type="submit" className="btn btn-primary" style={{ width: '100%' }} disabled={loading}>
            {loading ? t('loading') : t('loginBtn')}
          </button>
        </form>

        <p style={{ textAlign: 'center', marginTop: 18, fontSize: 14 }}>
          {t('noAccount')} <Link to="/register" style={{ color: 'var(--primary)', fontWeight: 600 }}>{t('registerBtn')}</Link>
        </p>

        <div className="demo-box">
          <h4>{t('demoAccounts')}</h4>
          <p style={{ marginBottom: 8 }}>{t('demoPassword')}</p>
          <button type="button" onClick={() => quickLogin('farmer@demo.com')}>{t('loginAsFarmer')} (farmer@demo.com)</button>
          <button type="button" onClick={() => quickLogin('owner@demo.com')}>{t('loginAsOwner')} (owner@demo.com)</button>
          <button type="button" onClick={() => quickLogin('admin@demo.com')}>{t('loginAsAdmin')} (admin@demo.com)</button>
        </div>
      </div>
    </div>
  )
}
