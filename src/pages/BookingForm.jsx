import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useLanguage } from '../context/LanguageContext'
import api from '../utils/api'

export default function BookingForm() {
  const { id } = useParams()
  const { t } = useLanguage()
  const navigate = useNavigate()
  const [warehouse, setWarehouse] = useState(null)
  const [form, setForm] = useState({
    produceType: '', quantity: '', startDate: '', endDate: '', notes: ''
  })
  const [error, setError] = useState('')
  const [success, setSuccess] = useState(false)
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    api.get(`/warehouses/${id}`).then(res => {
      if (res.data.success) {
        setWarehouse(res.data.warehouse)
        if (res.data.warehouse.supportedProduce?.length) {
          setForm(f => ({ ...f, produceType: res.data.warehouse.supportedProduce[0] }))
        }
      }
    })
  }, [id])

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setSubmitting(true)
    try {
      const res = await api.post('/bookings', {
        warehouseId: id,
        produceType: form.produceType,
        quantity: Number(form.quantity),
        startDate: form.startDate,
        endDate: form.endDate,
        notes: form.notes
      })
      if (res.data.success) {
        setSuccess(true)
        setTimeout(() => navigate('/dashboard/farmer'), 1500)
      }
    } catch (err) {
      setError(err.response?.data?.message || t('error'))
    } finally {
      setSubmitting(false)
    }
  }

  if (!warehouse) return <div className="spinner" />

  return (
    <div className="section">
      <div className="container" style={{ maxWidth: 560 }}>
        <h1 style={{ marginBottom: 8 }}>{t('bookingTitle')}</h1>
        <p style={{ color: 'var(--text-muted)', marginBottom: 24 }}>
          {warehouse.name} — {warehouse.location}
        </p>

        {success && <div className="alert alert-success">{t('bookingSuccess')}</div>}
        {error && <div className="alert alert-error">{error}</div>}

        <form onSubmit={handleSubmit} className="card" style={{ padding: 28 }}>
          <div className="form-group">
            <label>{t('produceType')}</label>
            <select
              className="form-control"
              value={form.produceType}
              onChange={e => setForm({ ...form, produceType: e.target.value })}
              required
            >
              {warehouse.supportedProduce?.map(p => (
                <option key={p} value={p}>{p}</option>
              ))}
            </select>
          </div>
          <div className="form-group">
            <label>{t('quantity')}</label>
            <input
              type="number"
              className="form-control"
              min="1"
              max={warehouse.availableCapacity}
              value={form.quantity}
              onChange={e => setForm({ ...form, quantity: e.target.value })}
              required
            />
            <small style={{ color: 'var(--text-muted)' }}>
              Max: {warehouse.availableCapacity?.toLocaleString()} kg
            </small>
          </div>
          <div className="form-group">
            <label>{t('startDate')}</label>
            <input
              type="date"
              className="form-control"
              value={form.startDate}
              onChange={e => setForm({ ...form, startDate: e.target.value })}
              required
            />
          </div>
          <div className="form-group">
            <label>{t('endDate')}</label>
            <input
              type="date"
              className="form-control"
              value={form.endDate}
              onChange={e => setForm({ ...form, endDate: e.target.value })}
              required
            />
          </div>
          <div className="form-group">
            <label>{t('notes')}</label>
            <textarea
              className="form-control"
              rows={3}
              value={form.notes}
              onChange={e => setForm({ ...form, notes: e.target.value })}
            />
          </div>
          <button type="submit" className="btn btn-primary" style={{ width: '100%' }} disabled={submitting}>
            {submitting ? t('loading') : t('submitBooking')}
          </button>
        </form>
      </div>
    </div>
  )
}
