import { useState, useEffect } from 'react'
import { Routes, Route, Navigate, useLocation } from 'react-router-dom'
import { useAuth } from './context/AuthContext'
import { useLanguage } from './context/LanguageContext'
import Header from './components/Header'
import Footer from './components/Footer'
import SnowEffect from './components/SnowEffect'
import Home from './pages/Home'
import Warehouses from './pages/Warehouses'
import WarehouseDetail from './pages/WarehouseDetail'
import Login from './pages/Login'
import Register from './pages/Register'
import FarmerDashboard from './pages/FarmerDashboard'
import OwnerDashboard from './pages/OwnerDashboard'
import AdminDashboard from './pages/AdminDashboard'
import BookingForm from './pages/BookingForm'
import Guide from './pages/Guide'
import Compare from './pages/Compare'

function ProtectedRoute({ children, roles }) {
  const { user, loading } = useAuth()
  const location = useLocation()
  if (loading) return <div className="spinner" />
  if (!user) {
    return (
      <Navigate
        to={`/register?next=${encodeURIComponent(location.pathname)}&need=1`}
        replace
      />
    )
  }
  if (roles && !roles.includes(user.role)) return <Navigate to="/" replace />
  return children
}

export default function App() {
  const [snow, setSnow] = useState(() => localStorage.getItem('sovutishhub_snow') === '1')

  useEffect(() => {
    localStorage.setItem('sovutishhub_snow', snow ? '1' : '0')
  }, [snow])

  return (
    <>
      <SnowEffect active={snow} />
      <Header snow={snow} onToggleSnow={() => setSnow(s => !s)} />
      <main>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/warehouses" element={<Warehouses />} />
          <Route path="/warehouses/:id" element={<WarehouseDetail />} />
          <Route path="/guide" element={<Guide />} />
          <Route path="/compare" element={<Compare />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/book/:id" element={
            <ProtectedRoute roles={['farmer']}>
              <BookingForm />
            </ProtectedRoute>
          } />
          <Route path="/dashboard/farmer" element={
            <ProtectedRoute roles={['farmer']}>
              <FarmerDashboard />
            </ProtectedRoute>
          } />
          <Route path="/dashboard/owner" element={
            <ProtectedRoute roles={['warehouse_owner']}>
              <OwnerDashboard />
            </ProtectedRoute>
          } />
          <Route path="/dashboard/admin" element={
            <ProtectedRoute roles={['admin']}>
              <AdminDashboard />
            </ProtectedRoute>
          } />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
      <Footer />
    </>
  )
}
