import { useEffect, useState } from 'react'
import { useLanguage } from '../context/LanguageContext'
import api from '../utils/api'

export default function AdminDashboard() {
  const { t } = useLanguage()
  const [stats, setStats] = useState(null)
  const [users, setUsers] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    Promise.all([
      api.get('/admin/stats'),
      api.get('/admin/users')
    ]).then(([s, u]) => {
      if (s.data.success) setStats(s.data.stats)
      if (u.data.success) setUsers(u.data.users)
    }).finally(() => setLoading(false))
  }, [])

  if (loading) return <div className="spinner" />

  return (
    <div className="dashboard">
      <div className="container">
        <h1 className="dashboard-header">{t('adminDashboard')}</h1>

        {stats && (
          <div className="stats-row">
            <div className="stat-card"><div className="value">{stats.users}</div><div className="label">{t('totalUsers')}</div></div>
            <div className="stat-card"><div className="value">{stats.warehouses}</div><div className="label">{t('totalWarehouses')}</div></div>
            <div className="stat-card"><div className="value">{stats.bookings}</div><div className="label">{t('totalBookings')}</div></div>
            <div className="stat-card"><div className="value">{stats.pendingBookings}</div><div className="label">{t('pending')}</div></div>
          </div>
        )}

        <h2 style={{ marginBottom: 16 }}>{t('totalUsers')}</h2>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>{t('name')}</th>
                <th>{t('email')}</th>
                <th>{t('role')}</th>
                <th>Created</th>
              </tr>
            </thead>
            <tbody>
              {users.map(u => (
                <tr key={u.id}>
                  <td>{u.name}</td>
                  <td>{u.email}</td>
                  <td>{u.role}</td>
                  <td>{u.createdAt?.slice(0, 10)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
