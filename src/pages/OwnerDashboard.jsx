import { useEffect, useState, useRef } from 'react'
import { useLanguage } from '../context/LanguageContext'
import api from '../utils/api'

const API_ORIGIN = import.meta.env.VITE_API_URL
  ? import.meta.env.VITE_API_URL.replace(/\/api\/?$/, '')
  : (typeof window !== 'undefined' && window.location.port === '5173'
      ? ''
      : 'http://localhost:5000')

function imgUrl(src) {
  if (!src) return 'https://images.unsplash.com/photo-1581092160562-40aa08e78837?w=600'
  if (src.startsWith('http') || src.startsWith('data:')) return src
  return `${API_ORIGIN}${src}`
}

export default function OwnerDashboard() {
  const { t } = useLanguage()
  const [warehouses, setWarehouses] = useState([])
  const [requests, setRequests] = useState([])
  const [loading, setLoading] = useState(true)
  const [tab, setTab] = useState('requests')
  const [showAdd, setShowAdd] = useState(false)
  const [uploading, setUploading] = useState(false)
  const fileRef = useRef(null)
  const [form, setForm] = useState({
    name: '',
    phone: '+998',
    description: '',
    location: '',
    totalCapacity: '',
    temperatureMin: 0,
    temperatureMax: 5,
    price: '',
    supportedProduce: 'olma,uzum',
    images: [],
    preview: null
  })

  const load = async () => {
    setLoading(true)
    try {
      const [wRes, rRes] = await Promise.all([
        api.get('/warehouses/owner/my'),
        api.get('/bookings/incoming')
      ])
      if (wRes.data.success) setWarehouses(wRes.data.warehouses)
      if (rRes.data.success) setRequests(rRes.data.bookings)
    } catch {} finally {
      setLoading(false)
    }
  }

  useEffect(() => { load() }, [])

  const handleStatus = async (id, status) => {
    try {
      await api.patch(`/bookings/${id}/status`, { status })
      load()
    } catch (err) {
      alert(err.response?.data?.message || t('error'))
    }
  }

  const toggleWarehouseActive = async (w) => {
    try {
      await api.put(`/warehouses/${w._id}`, { availability: !w.availability })
      load()
    } catch (err) {
      alert(err.response?.data?.message || t('error'))
    }
  }

  const onFilePick = async (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    const allowed = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp']
    if (!allowed.includes(file.type) && !file.type.startsWith('image/')) {
      alert('Faqat JPG, PNG yoki WEBP')
      return
    }
    if (file.size > 5 * 1024 * 1024) {
      alert('Rasm 5MB dan kichik bo‘lsin')
      return
    }

    setUploading(true)
    // Darhol local preview
    const dataUrl = await new Promise((resolve, reject) => {
      const reader = new FileReader()
      reader.onload = () => resolve(reader.result)
      reader.onerror = reject
      reader.readAsDataURL(file)
    }).catch(() => null)

    if (dataUrl) setForm(f => ({ ...f, preview: dataUrl }))

    try {
      const fd = new FormData()
      fd.append('image', file)
      const res = await api.post('/upload', fd)
      if (res.data?.success && res.data.url) {
        setForm(f => ({ ...f, images: [res.data.url], preview: imgUrl(res.data.url) || dataUrl }))
        setUploading(false)
        if (fileRef.current) fileRef.current.value = ''
        return
      }
      throw new Error(res.data?.message || 'Upload failed')
    } catch (err) {
      console.warn('Multipart upload failed, trying base64...', err?.response?.data || err.message)
      // Fallback: base64 endpoint
      try {
        if (!dataUrl) throw err
        const res2 = await api.post('/upload/base64', { dataUrl })
        if (res2.data?.success && res2.data.url) {
          setForm(f => ({ ...f, images: [res2.data.url], preview: imgUrl(res2.data.url) || dataUrl }))
          return
        }
        // Last resort: store data URL in form (still shows on card in demo)
        setForm(f => ({ ...f, images: [dataUrl], preview: dataUrl }))
        alert('Rasm lokal saqlandi (server upload ishlamadi). Saqlashda ham ko‘rinadi.')
      } catch (err2) {
        const msg = err2.response?.data?.message || err.userMessage || err.message || 'Rasm yuklanmadi'
        alert(msg)
        // Keep preview so user can still save with data URL
        if (dataUrl) setForm(f => ({ ...f, images: [dataUrl], preview: dataUrl }))
      }
    } finally {
      setUploading(false)
      if (fileRef.current) fileRef.current.value = ''
    }
  }

  const clearImage = () => {
    setForm(f => ({ ...f, images: [], preview: null }))
    if (fileRef.current) fileRef.current.value = ''
  }

  const handleAdd = async (e) => {
    e.preventDefault()
    if (!form.name.trim() || !form.location.trim() || !form.totalCapacity) {
      alert(t('required'))
      return
    }
    let phone = form.phone.trim()
    if (phone && !phone.startsWith('+998')) {
      phone = '+998' + phone.replace(/^\+?998/, '').replace(/\D/g, '')
    }
    try {
      await api.post('/warehouses', {
        name: form.name,
        phone,
        description: form.description,
        location: form.location,
        totalCapacity: Number(form.totalCapacity),
        temperatureMin: Number(form.temperatureMin),
        temperatureMax: Number(form.temperatureMax),
        price: Number(form.price) || 0,
        supportedProduce: form.supportedProduce.split(',').map(s => s.trim()).filter(Boolean),
        images: form.images.length
          ? form.images
          : ['https://images.unsplash.com/photo-1581092160562-40aa08e78837?w=800'],
        availability: true
      })
      setShowAdd(false)
      setForm({
        name: '', phone: '+998', description: '', location: '', totalCapacity: '',
        temperatureMin: 0, temperatureMax: 5, price: '', supportedProduce: 'olma,uzum',
        images: [], preview: null
      })
      load()
    } catch (err) {
      alert(err.response?.data?.message || t('error'))
    }
  }

  const statusBadge = (s) => {
    const map = { pending: 'badge-pending', accepted: 'badge-accepted', rejected: 'badge-rejected', cancelled: 'badge-cancelled' }
    const labels = { pending: t('statusPending'), accepted: t('statusAccepted'), rejected: t('statusRejected'), cancelled: t('statusCancelled') }
    return <span className={`badge ${map[s] || ''}`}>{labels[s] || s}</span>
  }

  return (
    <div className="dashboard">
      <div className="container">
        <div className="dashboard-header">
          <h1>{t('navDashboard')}</h1>
          <button type="button" className="btn btn-primary btn-sm" onClick={() => setShowAdd(true)}>
            {t('addWarehouse')}
          </button>
        </div>

        <div style={{ display: 'flex', gap: 8, marginBottom: 24 }}>
          <button type="button" className={`btn btn-sm ${tab === 'requests' ? 'btn-primary' : 'btn-ghost'}`} onClick={() => setTab('requests')}>
            {t('incomingRequests')} ({requests.filter(r => r.status === 'pending').length})
          </button>
          <button type="button" className={`btn btn-sm ${tab === 'warehouses' ? 'btn-primary' : 'btn-ghost'}`} onClick={() => setTab('warehouses')}>
            {t('myWarehouses')} ({warehouses.length})
          </button>
        </div>

        {loading ? <div className="spinner" /> : tab === 'requests' ? (
          requests.length === 0 ? <div className="empty-state">{t('noRequests')}</div> : (
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>{t('warehouseName')}</th>
                    <th>Fermer</th>
                    <th>{t('produceType')}</th>
                    <th>{t('quantity')}</th>
                    <th>{t('startDate')}</th>
                    <th>Status</th>
                    <th></th>
                  </tr>
                </thead>
                <tbody>
                  {requests.map(b => (
                    <tr key={b._id}>
                      <td>{b.warehouseName}</td>
                      <td>{b.farmerName}<div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{b.farmerEmail}</div></td>
                      <td>{b.produceType}</td>
                      <td>{b.quantity?.toLocaleString()} kg</td>
                      <td>{b.startDate?.slice?.(0, 10)} → {b.endDate?.slice?.(0, 10)}</td>
                      <td>{statusBadge(b.status)}</td>
                      <td>
                        {b.status === 'pending' && (
                          <div style={{ display: 'flex', gap: 6 }}>
                            <button type="button" className="btn btn-success btn-sm" onClick={() => handleStatus(b._id, 'accepted')}>{t('accept')}</button>
                            <button type="button" className="btn btn-danger btn-sm" onClick={() => handleStatus(b._id, 'rejected')}>{t('reject')}</button>
                          </div>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )
        ) : (
          <div className="grid-3">
            {warehouses.map(w => (
              <div key={w._id} className="card" style={{ overflow: 'hidden' }}>
                <img
                  src={imgUrl(w.images?.[0])}
                  alt={w.name}
                  style={{ width: '100%', height: 140, objectFit: 'cover' }}
                  onError={e => { e.target.src = 'https://images.unsplash.com/photo-1581092160562-40aa08e78837?w=600' }}
                />
                <div style={{ padding: 16 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8, alignItems: 'start' }}>
                    <h3 style={{ fontSize: 16 }}>{w.name}</h3>
                    <span className={`badge ${w.availability ? 'badge-available' : 'badge-full'}`}>
                      {w.availability ? 'ACTIVE' : 'INACTIVE'}
                    </span>
                  </div>
                  <p style={{ color: 'var(--text-muted)', fontSize: 13 }}>📍 {w.location}</p>
                  {w.phone && <p style={{ fontSize: 13 }}>📞 {w.phone}</p>}
                  <p style={{ margin: '8px 0', fontSize: 13.5 }}>
                    {t('available')}: <strong>{w.availableCapacity?.toLocaleString()} kg</strong>
                  </p>
                  <button
                    type="button"
                    className={`btn btn-sm ${w.availability ? 'btn-danger' : 'btn-success'}`}
                    onClick={() => toggleWarehouseActive(w)}
                  >
                    {w.availability ? 'INACTIVE qilish' : 'ACTIVE qilish'}
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        {showAdd && (
          <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 200, padding: 16 }}>
            <form onSubmit={handleAdd} className="card" style={{ padding: 28, width: '100%', maxWidth: 480, maxHeight: '92vh', overflowY: 'auto' }}>
              <h2 style={{ marginBottom: 20 }}>{t('addWarehouse')}</h2>

              <div className="form-group">
                <label>{t('warehouseName')}</label>
                <input className="form-control" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} required />
              </div>

              <div className="form-group">
                <label>Telefon (+998)</label>
                <input
                  className="form-control"
                  value={form.phone}
                  onChange={e => setForm({ ...form, phone: e.target.value })}
                  placeholder="+99890XXXXXXX"
                />
              </div>

              <div className="form-group">
                <label>Ombor rasmi (JPG, PNG, WEBP)</label>
                <input
                  ref={fileRef}
                  type="file"
                  accept="image/jpeg,image/jpg,image/png,image/webp,capture=environment"
                  capture="environment"
                  onChange={onFilePick}
                  style={{ fontSize: 14 }}
                />
                <p style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 6 }}>
                  Kompyuter / galereya / kamera (telefonda)
                </p>
                {uploading && <p style={{ fontSize: 13 }}>Yuklanmoqda...</p>}
                {form.preview && (
                  <div style={{ marginTop: 10, position: 'relative', display: 'inline-block' }}>
                    <img src={form.preview} alt="preview" style={{ maxWidth: '100%', maxHeight: 160, borderRadius: 10, border: '1px solid var(--border)' }} />
                    <button type="button" className="btn btn-danger btn-sm" style={{ marginTop: 8 }} onClick={clearImage}>
                      Rasmni o‘chirish
                    </button>
                  </div>
                )}
              </div>

              <div className="form-group">
                <label>{t('description')}</label>
                <textarea className="form-control" value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} />
              </div>
              <div className="form-group">
                <label>{t('filterLocation')}</label>
                <input className="form-control" value={form.location} onChange={e => setForm({ ...form, location: e.target.value })} required />
              </div>
              <div className="form-group">
                <label>{t('totalCapacity')}</label>
                <input type="number" className="form-control" value={form.totalCapacity} onChange={e => setForm({ ...form, totalCapacity: e.target.value })} required />
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                <div className="form-group">
                  <label>{t('tempMin')}</label>
                  <input type="number" className="form-control" value={form.temperatureMin} onChange={e => setForm({ ...form, temperatureMin: e.target.value })} />
                </div>
                <div className="form-group">
                  <label>{t('tempMax')}</label>
                  <input type="number" className="form-control" value={form.temperatureMax} onChange={e => setForm({ ...form, temperatureMax: e.target.value })} />
                </div>
              </div>
              <div className="form-group">
                <label>{t('price')}</label>
                <input type="number" className="form-control" value={form.price} onChange={e => setForm({ ...form, price: e.target.value })} />
              </div>
              <div className="form-group">
                <label>{t('supportedProduce')} (vergul bilan)</label>
                <input className="form-control" value={form.supportedProduce} onChange={e => setForm({ ...form, supportedProduce: e.target.value })} />
              </div>
              <div style={{ display: 'flex', gap: 10 }}>
                <button type="submit" className="btn btn-primary" disabled={uploading}>{t('save')}</button>
                <button type="button" className="btn btn-ghost" onClick={() => setShowAdd(false)}>{t('cancel')}</button>
              </div>
            </form>
          </div>
        )}
      </div>
    </div>
  )
}
