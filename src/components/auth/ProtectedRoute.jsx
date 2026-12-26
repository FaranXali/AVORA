import { Navigate, useLocation } from 'react-router-dom'
import { Loader2 } from 'lucide-react'
import { useAuth } from '../../hooks/useAuth'
import { AvoraLogo } from '../ui/AvoraLogo'

export function ProtectedRoute({ children }) {
  const { isAuthenticated, isCheckingSession } = useAuth()
  const location = useLocation()

  if (isCheckingSession) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-[#FFF9F5] bg-dot-editorial-soft px-6">
        <AvoraLogo theme="light" />
        <div className="mt-6 flex items-center gap-2.5 text-[13px] font-semibold text-[#171717]/65">
          <Loader2 className="h-4 w-4 animate-spin text-[#FF5738]" />
          <span>Checking your session...</span>
        </div>
      </div>
    )
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />
  }

  return children
}
