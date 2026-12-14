import { useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { useLanguage } from '../context/LanguageContext'
import { useAuth } from '../context/AuthContext'

export default function Register() {
  const { t } = useLanguage()
  const { register } = useAuth()
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const needAuth = params.get('need') === '1' || params.get('need') === 'owner'
  const next = params.get('next') || '/'

  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    role: params.get('need') === 'owner' ? 'warehouse_owner' : 'farmer'
  })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      const res = await register(form)
      if (res.success) {
        if (form.role === 'warehouse_owner') navigate('/dashboard/owner')
        else if (form.role === 'farmer') navigate(next.startsWith('/book') || next === '/warehouses' ? next : '/dashboard/farmer')
        else navigate(next || '/')
      } else setError(res.message || t('error'))
    } catch (err) {
      setError(err.userMessage || err.response?.data?.message || t('error'))
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="auth-page">
      <div className="auth-card">
        <h1>{t('registerTitle')}</h1>
        <p className="subtitle">{t('appName')}</p>

        {needAuth && (
          <div className="alert alert-warning">
            Avval roʻyxatdan oʻting yoki tizimga kiring — keyin ombor/mahsulot qoʻshishingiz mumkin.
          </div>
        )}

        {error && <div className="alert alert-error">{error}</div>}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>{t('name')}</label>
            <input className="form-control" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} required />
          </div>
          <div className="form-group">
            <label>{t('email')}</label>
            <input type="email" className="form-control" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} required />
          </div>
          <div className="form-group">
            <label>{t('password')}</label>
            <input type="password" className="form-control" value={form.password} onChange={e => setForm({ ...form, password: e.target.value })} required minLength={6} />
          </div>
          <div className="form-group">
            <label>{t('role')}</label>
            <select className="form-control" value={form.role} onChange={e => setForm({ ...form, role: e.target.value })}>
              <option value="farmer">{t('roleFarmer')}</option>
              <option value="warehouse_owner">{t('roleOwner')}</option>
            </select>
          </div>
          <button type="submit" className="btn btn-primary" style={{ width: '100%' }} disabled={loading}>
            {loading ? t('loading') : t('registerBtn')}
          </button>
        </form>

        <p style={{ textAlign: 'center', marginTop: 18, fontSize: 14 }}>
          {t('hasAccount')}{' '}
          <Link to={`/login?next=${encodeURIComponent(next)}`} style={{ color: 'var(--ice)', fontWeight: 600 }}>
            {t('loginBtn')}
          </Link>
        </p>
      </div>
    </div>
  )
}
