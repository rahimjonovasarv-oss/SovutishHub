import { useEffect, useState } from 'react'
import { Link, useSearchParams, useNavigate } from 'react-router-dom'
import { useLanguage } from '../context/LanguageContext'
import api from '../utils/api'

const API_ORIGIN = import.meta.env.VITE_API_URL
  ? import.meta.env.VITE_API_URL.replace(/\/api\/?$/, '')
  : (typeof window !== 'undefined' && window.location.port === '5173' ? '' : 'http://localhost:5000')

function imgUrl(src) {
  if (!src) return 'https://images.unsplash.com/photo-1581092160562-40aa08e78837?w=600'
  if (src.startsWith('http') || src.startsWith('data:')) return src
  return `${API_ORIGIN}${src}`
}


export default function Warehouses() {
  const { t } = useLanguage()
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()
  const [warehouses, setWarehouses] = useState([])
  const [loading, setLoading] = useState(true)
  const [fetchError, setFetchError] = useState('')
  const [compareIds, setCompareIds] = useState([])
  const [inquiryWh, setInquiryWh] = useState(null)
  const [inquiryForm, setInquiryForm] = useState({ name: '', phone: '+998', message: '' })
  const [inquirySending, setInquirySending] = useState(false)
  const [inquiryMsg, setInquiryMsg] = useState('')

  const [filters, setFilters] = useState({
    search: searchParams.get('search') || '',
    location: searchParams.get('location') || '',
    produce: searchParams.get('produce') || '',
    minCapacity: searchParams.get('minCapacity') || '',
    sort: 'price_asc'
  })

  const fetchData = () => {
    setLoading(true); setFetchError('')
    const params = new URLSearchParams()
    if (filters.search) params.set('search', filters.search)
    if (filters.location) params.set('location', filters.location)
    if (filters.produce) params.set('produce', filters.produce)
    if (filters.minCapacity) params.set('minCapacity', filters.minCapacity)
    params.set('available', 'true')

    api.get(`/warehouses?${params}`)
      .then(res => {
        if (res.data.success) {
          let list = res.data.warehouses
          if (filters.sort === 'price_asc') list.sort((a, b) => a.price - b.price)
          if (filters.sort === 'price_desc') list.sort((a, b) => b.price - a.price)
          if (filters.sort === 'capacity') list.sort((a, b) => b.availableCapacity - a.availableCapacity)
          setWarehouses(list)
        }
      })
      .catch((err) => { setWarehouses([]); setFetchError(err.userMessage || err.message || 'Fail to fetch'); })
      .finally(() => setLoading(false))
  }

  useEffect(() => { fetchData() }, [])

  const toggleCompare = (id, e) => {
    e.preventDefault()
    e.stopPropagation()
    setCompareIds(prev => {
      if (prev.includes(id)) return prev.filter(x => x !== id)
      if (prev.length >= 3) return prev
      return [...prev, id]
    })
  }

  const goCompare = () => {
    if (compareIds.length >= 2) {
      navigate(`/compare?ids=${compareIds.join(',')}`)
    }
  }

  return (
    <div className="section">
      <div className="container">
        <h1 className="section-title">{t('warehousesTitle')}</h1>
        <p className="alert alert-info" style={{ margin: '12px 0 24px' }}>{t('demoNote')}</p>
        {fetchError && (
          <div className="alert alert-error" style={{ marginBottom: 20 }}>
            {fetchError}
            <div style={{ marginTop: 8, fontSize: 13 }}>
              Backendni ishga tushiring: <code>cd backend && npm run dev</code> (port 5000). Frontend: <code>npm run dev</code> (port 5173).
            </div>
          </div>
        )}

        <div className="filters-panel">
          <div className="filters-grid">
            <div className="form-group" style={{ margin: 0 }}>
              <label>{t('search')}</label>
              <input className="form-control" placeholder={t('searchPlaceholder')}
                value={filters.search} onChange={e => setFilters({ ...filters, search: e.target.value })} />
            </div>
            <div className="form-group" style={{ margin: 0 }}>
              <label>{t('filterLocation')}</label>
              <input className="form-control" value={filters.location}
                onChange={e => setFilters({ ...filters, location: e.target.value })} />
            </div>
            <div className="form-group" style={{ margin: 0 }}>
              <label>{t('filterProduce')}</label>
              <input className="form-control" value={filters.produce}
                onChange={e => setFilters({ ...filters, produce: e.target.value })} />
            </div>
            <div className="form-group" style={{ margin: 0 }}>
              <label>{t('filterCapacity')}</label>
              <input type="number" className="form-control" value={filters.minCapacity}
                onChange={e => setFilters({ ...filters, minCapacity: e.target.value })} />
            </div>
            <div className="form-group" style={{ margin: 0 }}>
              <label>{t('sortBy')}</label>
              <select className="form-control" value={filters.sort}
                onChange={e => setFilters({ ...filters, sort: e.target.value })}>
                <option value="price_asc">{t('sortPriceAsc')}</option>
                <option value="price_desc">{t('sortPriceDesc')}</option>
                <option value="capacity">{t('sortCapacity')}</option>
              </select>
            </div>
          </div>
          <div style={{ marginTop: 14, display: 'flex', gap: 10 }}>
            <button className="btn btn-primary btn-sm" onClick={fetchData}>{t('filter')}</button>
            <button className="btn btn-ghost btn-sm" onClick={() => {
              setFilters({ search: '', location: '', produce: '', minCapacity: '', sort: 'price_asc' })
              setTimeout(fetchData, 0)
            }}>{t('reset')}</button>
          </div>
        </div>

        {loading ? <div className="spinner" /> : warehouses.length === 0 ? (
          <div className="empty-state">
            <h3>{t('noData')}</h3>
            <p>{t('demoNote')}</p>
          </div>
        ) : (
          <div className="grid-3">
            {warehouses.map(w => (
              <div key={w._id} className="wh-card" style={{ position: 'relative' }}>
                <Link to={`/warehouses/${w._id}`} style={{ display: 'contents' }}>
                  <img className="wh-card-img"
                    src={imgUrl(w.images?.[0])}
                    alt={w.name}
                    onError={e => { e.target.src = 'https://images.unsplash.com/photo-1581092160562-40aa08e78837?w=600' }}
                  />
                </Link>
                <div className="wh-card-body">
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', gap: 8 }}>
                    <Link to={`/warehouses/${w._id}`}><h3>{w.name}</h3></Link>
                    <span className={`badge ${w.availability && w.availableCapacity > 0 ? 'badge-available' : 'badge-full'}`}>
                      {w.availability && w.availableCapacity > 0 ? t('statusAvailable') : t('statusFull')}
                    </span>
                  </div>
                  <div className="wh-meta">
                    <span>📍 {w.location}</span>
                    <span>📦 {w.availableCapacity?.toLocaleString()} kg</span>
                    <span>🌡️ {w.temperatureMin}–{w.temperatureMax}°C</span>
                  </div>
                  <div className="produce-tags">
                    {w.supportedProduce?.map(p => <span key={p} className="produce-tag">{p}</span>)}
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 'auto', paddingTop: 12 }}>
                    <div className="wh-price" style={{ paddingTop: 0 }}>
                      {w.price.toLocaleString()} <small>soʻm</small>
                    </div>
                    <button
                      className={`btn btn-sm ${compareIds.includes(w._id) ? 'btn-accent' : 'btn-ghost'}`}
                      onClick={(e) => toggleCompare(w._id, e)}
                    >
                      {compareIds.includes(w._id) ? '✓' : '+'} {t('addToCompare')}
                    </button>
                  </div>
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    style={{ marginTop: 10, width: '100%' }}
                    onClick={(e) => {
                      e.preventDefault()
                      e.stopPropagation()
                      setInquiryWh(w)
                      setInquiryMsg('')
                      setInquiryForm({ name: '', phone: '+998', message: '' })
                    }}
                  >
                    Telegram orqali ariza
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      
      {inquiryWh && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', zIndex: 220, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 16 }}
          onClick={() => setInquiryWh(null)}>
          <form
            className="card"
            style={{ padding: 24, width: '100%', maxWidth: 420 }}
            onClick={e => e.stopPropagation()}
            onSubmit={async (e) => {
              e.preventDefault()
              setInquirySending(true)
              setInquiryMsg('')
              try {
                const res = await api.post('/inquiry', {
                  warehouseId: inquiryWh._id,
                  name: inquiryForm.name,
                  phone: inquiryForm.phone,
                  message: inquiryForm.message
                })
                setInquiryMsg(res.data.message || 'Yuborildi')
                if (res.data.success) {
                  setTimeout(() => setInquiryWh(null), 1500)
                }
              } catch (err) {
                setInquiryMsg(err.response?.data?.message || err.userMessage || 'Xatolik')
              } finally {
                setInquirySending(false)
              }
            }}
          >
            <h3 style={{ marginBottom: 8 }}>Telegram ariza</h3>
            <p style={{ fontSize: 13, color: 'var(--text-muted)', marginBottom: 14 }}>{inquiryWh.name}</p>
            {inquiryMsg && <div className="alert alert-info">{inquiryMsg}</div>}
            <div className="form-group">
              <label>Ism</label>
              <input className="form-control" required value={inquiryForm.name}
                onChange={e => setInquiryForm({ ...inquiryForm, name: e.target.value })} />
            </div>
            <div className="form-group">
              <label>Telefon (+998)</label>
              <input className="form-control" required value={inquiryForm.phone}
                onChange={e => setInquiryForm({ ...inquiryForm, phone: e.target.value })} />
            </div>
            <div className="form-group">
              <label>Murojaat</label>
              <textarea className="form-control" rows={3} required value={inquiryForm.message}
                onChange={e => setInquiryForm({ ...inquiryForm, message: e.target.value })} />
            </div>
            <div style={{ display: 'flex', gap: 10 }}>
              <button type="submit" className="btn btn-primary" disabled={inquirySending}>
                {inquirySending ? t('loading') : 'Yuborish'}
              </button>
              <button type="button" className="btn btn-ghost" onClick={() => setInquiryWh(null)}>{t('cancel')}</button>
            </div>
          </form>
        </div>
      )}

      {/* Compare bar */}
      <div className={`compare-bar ${compareIds.length > 0 ? 'visible' : ''}`}>
        <div className="compare-bar-items">
          {compareIds.map(id => {
            const w = warehouses.find(x => x._id === id)
            return (
              <div key={id} className="compare-chip">
                {w?.name || id}
                <button onClick={() => setCompareIds(prev => prev.filter(x => x !== id))}>×</button>
              </div>
            )
          })}
        </div>
        <div style={{ display: 'flex', gap: 10 }}>
          <button className="btn btn-ghost btn-sm" style={{ color: 'white', borderColor: 'rgba(255,255,255,0.3)' }}
            onClick={() => setCompareIds([])}>{t('compareClear')}</button>
          <button className="btn btn-primary btn-sm" style={{ background: 'var(--ice)', color: 'var(--navy)' }}
            disabled={compareIds.length < 2} onClick={goCompare}>
            {t('compareNow')} ({compareIds.length}/3)
          </button>
        </div>
      </div>
    </div>
  )
}
