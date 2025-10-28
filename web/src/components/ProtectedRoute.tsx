import { PropsWithChildren } from 'react'
import { Navigate, useLocation } from 'react-router-dom'
import { useAppSelector } from '../hooks/useTypedSelector'

export default function ProtectedRoute({ children }: PropsWithChildren) {
  // si en Redux no hay token, intenta leer localStorage (ej: refresco de página)
  const token = useAppSelector((s) => s.auth.token) ?? localStorage.getItem('token')
  const location = useLocation()

  if (!token) return <Navigate to="/login" replace state={{ from: location }} />
  return <>{children}</>
}