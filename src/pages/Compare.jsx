import { useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { useLanguage } from '../context/LanguageContext'
import api from '../utils/api'

export default function Compare() {
  const { t } = useLanguage()
  const [searchParams] = useSearchParams()
  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const ids = (searchParams.get('ids') || '').split(',').filter(Boolean).slice(0, 3)
    if (ids.length === 0) {
      setLoading(false)
      return
    }
    Promise.all(ids.map(id => api.get(`/warehouses/${id}`).then(r => r.data.warehouse).catch(() => null)))
      .then(list => setItems(list.filter(Boolean)))
      .finally(() => setLoading(false))
  }, [searchParams])

  if (loading) return <div className="spinner" />

  if (items.length < 2) {
    return (
      <div className="section">
        <div className="container">
          <h1 className="section-title">{t('compareTitle')}</h1>
          <div className="empty-state">
            <h3>{t('compareSelect')}</h3>
            <Link to="/warehouses" className="btn btn-primary" style={{ marginTop: 16 }}>{t('navWarehouses')}</Link>
          </div>
        </div>
      </div>
    )
  }

  const rows = [
    { label: t('filterLocation'), key: 'location' },
    { label: t('available'), key: 'availableCapacity', format: v => `${Number(v).toLocaleString()} kg` },
    { label: t('capacity'), key: 'totalCapacity', format: v => `${Number(v).toLocaleString()} kg` },
    { label: t('temperature'), key: 'temp', format: (_, w) => `${w.temperatureMin}–${w.temperatureMax}°C` },
    { label: t('price'), key: 'price', format: v => `${Number(v).toLocaleString()} soʻm` },
    { label: t('produce'), key: 'supportedProduce', format: v => (v || []).join(', ') },
  ]

  return (
    <div className="section">
      <div className="container">
        <div className="section-header">
          <h1 className="section-title">{t('compareTitle')}</h1>
          <Link to="/warehouses" className="btn btn-ghost btn-sm">{t('back')}</Link>
        </div>

        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th style={{ width: 160 }}></th>
                {items.map(w => (
                  <th key={w._id}>
                    <Link to={`/warehouses/${w._id}`} style={{ color: 'var(--navy)', fontWeight: 700 }}>
                      {w.name}
                    </Link>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map(row => (
                <tr key={row.key}>
                  <td style={{ fontWeight: 600, color: 'var(--text-muted)', fontSize: 12 }}>{row.label}</td>
                  {items.map(w => (
                    <td key={w._id}>
                      {row.format
                        ? row.format(w[row.key], w)
                        : w[row.key]}
                    </td>
                  ))}
                </tr>
              ))}
              <tr>
                <td></td>
                {items.map(w => (
                  <td key={w._id}>
                    <Link to={`/book/${w._id}`} className="btn btn-primary btn-sm">{t('bookNow')}</Link>
                  </td>
                ))}
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
