import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useLanguage } from '../context/LanguageContext'
import api from '../utils/api'

export default function FarmerDashboard() {
  const { t } = useLanguage()
  const [bookings, setBookings] = useState([])
  const [loading, setLoading] = useState(true)
  const [tgStatus, setTgStatus] = useState({ botEnabled: false, linked: false })
  const [linkCode, setLinkCode] = useState(null)

  const load = () => {
    api.get('/bookings/my')
      .then(res => { if (res.data.success) setBookings(res.data.bookings) })
      .finally(() => setLoading(false))
    api.get('/telegram/status').then(res => {
      if (res.data.success) setTgStatus(res.data)
    }).catch(() => {})
  }

  useEffect(() => { load() }, [])

  const cancel = async (id) => {
    if (!window.confirm(t('cancelBooking') + '?')) return
    try {
      await api.patch(`/bookings/${id}/cancel`)
      load()
    } catch (err) {
      alert(err.response?.data?.message || t('error'))
    }
  }

  const genLinkCode = async () => {
    try {
      const res = await api.post('/telegram/link-code')
      if (res.data.success) setLinkCode(res.data.code)
      else alert(res.data.message)
    } catch (err) {
      alert(err.response?.data?.message || t('error'))
    }
  }

  const statusBadge = (s) => {
    const map = { pending: 'badge-pending', accepted: 'badge-accepted', rejected: 'badge-rejected', cancelled: 'badge-cancelled' }
    const labels = { pending: t('statusPending'), accepted: t('statusAccepted'), rejected: t('statusRejected'), cancelled: t('statusCancelled') }
    return <span className={`badge ${map[s] || ''}`}>{labels[s] || s}</span>
  }

  const StatusFlow = ({ status }) => {
    const steps = [
      { key: 'pending', label: t('statusSubmitted') },
      { key: 'response', label: t('statusOwnerResponds') },
      { key: 'done', label: t('statusUpdated') }
    ]
    let activeIdx = 0
    if (status === 'pending') activeIdx = 1
    else if (['accepted', 'rejected', 'cancelled'].includes(status)) activeIdx = 2

    return (
      <div className="status-flow">
        {steps.map((s, i) => (
          <div key={s.key} style={{ display: 'contents' }}>
            <div className={`status-step ${i < activeIdx ? 'done' : ''} ${i === activeIdx ? 'active' : ''}`}>
              <div className="status-dot" />
              <span>{s.label}</span>
            </div>
            {i < steps.length - 1 && <div className={`status-line ${i < activeIdx ? 'done' : ''}`} />}
          </div>
        ))}
      </div>
    )
  }

  return (
    <div className="dashboard">
      <div className="container">
        <div className="dashboard-header">
          <h1>{t('myBookings')}</h1>
          <div style={{ display: 'flex', gap: 10 }}>
            <Link to="/warehouses" className="btn btn-primary btn-sm">{t('ctaFarmer')}</Link>
          </div>
        </div>

        {/* Telegram linking */}
        {tgStatus.botEnabled && (
          <div className="alert alert-info" style={{ marginBottom: 20 }}>
            {tgStatus.linked ? (
              <span>✅ {t('telegramLinked')}</span>
            ) : (
              <div>
                <strong>{t('telegramLink')}</strong>
                {!linkCode ? (
                  <button className="btn btn-sm btn-accent" style={{ marginLeft: 12 }} onClick={genLinkCode}>
                    {t('telegramGenerate')}
                  </button>
                ) : (
                  <div style={{ marginTop: 8 }}>
                    <code style={{ background: 'white', padding: '4px 10px', borderRadius: 6, fontWeight: 700 }}>{linkCode}</code>
                    <span style={{ marginLeft: 10, fontSize: 13 }}>{t('telegramCodeHint')}</span>
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {loading ? <div className="spinner" /> : bookings.length === 0 ? (
          <div className="empty-state">
            <h3>{t('noBookings')}</h3>
            <Link to="/warehouses" className="btn btn-primary" style={{ marginTop: 16 }}>{t('ctaFarmer')}</Link>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            {bookings.map(b => (
              <div key={b._id} className="card" style={{ padding: 20 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', flexWrap: 'wrap', gap: 12 }}>
                  <div>
                    <strong style={{ fontSize: 16, color: 'var(--navy)' }}>{b.warehouseName}</strong>
                    <div className="text-muted" style={{ fontSize: 13 }}>{b.warehouseLocation}</div>
                  </div>
                  {statusBadge(b.status)}
                </div>
                <StatusFlow status={b.status} />
                <div style={{ display: 'flex', gap: 20, fontSize: 13.5, color: 'var(--text-secondary)', flexWrap: 'wrap' }}>
                  <span>{b.produceType}</span>
                  <span>{b.quantity?.toLocaleString()} kg</span>
                  <span>{b.startDate?.slice(0, 10)} → {b.endDate?.slice(0, 10)}</span>
                </div>
                {b.status === 'pending' && (
                  <button className="btn btn-ghost btn-sm" style={{ marginTop: 12 }} onClick={() => cancel(b._id)}>
                    {t('cancelBooking')}
                  </button>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
