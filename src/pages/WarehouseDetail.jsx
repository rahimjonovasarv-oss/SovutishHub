import { useEffect, useState } from 'react'
import { useParams, Link, useNavigate } from 'react-router-dom'
import { useLanguage } from '../context/LanguageContext'
import { useAuth } from '../context/AuthContext'
import api from '../utils/api'
import WarehouseMap from '../components/WarehouseMap'

const API_ORIGIN = import.meta.env.VITE_API_URL
  ? import.meta.env.VITE_API_URL.replace(/\/api\/?$/, '')
  : (typeof window !== 'undefined' && window.location.port === '5173' ? '' : 'http://localhost:5000')
function imgUrl(src) {
  if (!src) return 'https://images.unsplash.com/photo-1581092160562-40aa08e78837?w=800'
  if (src.startsWith('http') || src.startsWith('data:')) return src
  return `${API_ORIGIN}${src}`
}


export default function WarehouseDetail() {
  const { id } = useParams()
  const { t } = useLanguage()
  const { user, isAuthenticated } = useAuth()
  const navigate = useNavigate()
  const [warehouse, setWarehouse] = useState(null)
  const [loading, setLoading] = useState(true)
  const [calcQty, setCalcQty] = useState(1000)
  const [calcDays, setCalcDays] = useState(30)

  useEffect(() => {
    api.get(`/warehouses/${id}`)
      .then(res => { if (res.data.success) setWarehouse(res.data.warehouse) })
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [id])

  if (loading) return <div className="spinner" />
  if (!warehouse) return <div className="container section"><div className="empty-state">{t('noData')}</div></div>

  // Estimate: price is per kg/month → daily rate * qty * days
  const monthlyRate = warehouse.price || 0
  const dailyRate = monthlyRate / 30
  const estimate = Math.round(dailyRate * calcQty * calcDays)

  return (
    <div className="section">
      <div className="container">
        <button className="btn btn-ghost btn-sm" onClick={() => navigate(-1)} style={{ marginBottom: 20 }}>
          ← {t('back')}
        </button>

        <div className="detail-hero">
          <img
            src={imgUrl(warehouse.images?.[0])}
            alt={warehouse.name}
            onError={e => { e.target.src = 'https://images.unsplash.com/photo-1581092160562-40aa08e78837?w=800' }}
          />
          <div className="detail-info">
            <span className={`badge ${warehouse.availability ? 'badge-available' : 'badge-full'}`}>
              {warehouse.availability ? t('statusAvailable') : t('statusFull')}
            </span>
            <h1>{warehouse.name}</h1>
            <p className="text-muted">📍 {warehouse.location}</p>
            <p style={{ lineHeight: 1.7, color: 'var(--text-secondary)', fontSize: 14.5 }}>{warehouse.description}</p>

            <dl className="detail-grid">
              <div>
                <dt>{t('available')}</dt>
                <dd>{warehouse.availableCapacity?.toLocaleString()} kg</dd>
              </div>
              <div>
                <dt>{t('capacity')}</dt>
                <dd>{warehouse.totalCapacity?.toLocaleString()} kg</dd>
              </div>
              <div>
                <dt>{t('temperature')}</dt>
                <dd>{warehouse.temperatureMin}°C – {warehouse.temperatureMax}°C</dd>
              </div>
              <div>
                <dt>{t('price')}</dt>
                <dd>{warehouse.price?.toLocaleString()} soʻm / {t('perMonth')}</dd>
              </div>
            </dl>

            <div>
              <strong style={{ fontSize: 13, color: 'var(--text-muted)' }}>{t('produce')}</strong>
              <div className="produce-tags" style={{ marginTop: 8 }}>
                {warehouse.supportedProduce?.map(p => <span key={p} className="produce-tag">{p}</span>)}
              </div>
            </div>

            {isAuthenticated && user?.role === 'farmer' && warehouse.availability && warehouse.availableCapacity > 0 ? (
              <Link to={`/book/${warehouse._id}`} className="btn btn-primary" style={{ marginTop: 8 }}>
                {t('bookNow')}
              </Link>
            ) : !isAuthenticated ? (
              <Link to="/login" className="btn btn-primary" style={{ marginTop: 8 }}>
                {t('navLogin')} → {t('bookNow')}
              </Link>
            ) : null}
          </div>
        </div>

        
        <div style={{ marginTop: 28 }}>
          <WarehouseMap location={warehouse.location} name={warehouse.name} />
        </div>

        {/* Cost calculator */}
        <div className="calc-panel" style={{ marginTop: 32, maxWidth: 480 }}>
          <h3 style={{ fontSize: 16, fontWeight: 700, color: 'var(--navy)', marginBottom: 16 }}>{t('calcTitle')}</h3>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
            <div className="form-group" style={{ margin: 0 }}>
              <label>{t('calcQuantity')}</label>
              <input type="number" className="form-control" min="1" value={calcQty}
                onChange={e => setCalcQty(Number(e.target.value) || 0)} />
            </div>
            <div className="form-group" style={{ margin: 0 }}>
              <label>{t('calcDays')}</label>
              <input type="number" className="form-control" min="1" value={calcDays}
                onChange={e => setCalcDays(Number(e.target.value) || 0)} />
            </div>
          </div>
          <div className="calc-result">
            <div style={{ fontSize: 13, opacity: 0.8, marginBottom: 4 }}>{t('calcEstimate')}</div>
            <div className="amount">{estimate.toLocaleString()} soʻm</div>
            <div className="note">{t('calcNote')}</div>
          </div>
        </div>
      </div>
    </div>
  )
}
