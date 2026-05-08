import { useState } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import { logout } from '../services/authService'

const NAV_ITEMS = [
  { icon: '🏠', label: 'ראשי', path: '/dashboard' },
  { icon: '📁', label: 'מסמכים', path: '/documents' },
  { icon: '👨‍⚕️', label: 'רופאים', path: '/doctors' },
  { icon: '👤', label: 'האזור האישי', path: '/personal' },
]

export default function Navbar() {
  const navigate = useNavigate()
  const location = useLocation()
  const [menuOpen, setMenuOpen] = useState(false)

  return (
    <nav className="sticky top-0 z-40 bg-white/80 backdrop-blur border-b border-[#CBBBAA]/60 shadow-sm" dir="rtl">
      <div className="max-w-5xl mx-auto px-5 h-14 flex items-center justify-between">

        {/* לוגו קטן */}
        <span
          onClick={() => navigate('/dashboard')}
          className="text-2xl font-bold text-[#A89582] tracking-wide cursor-pointer hover:text-[#8f7d6d] transition-colors"
        >
          Melio
        </span>

        {/* ניווט דסקטופ */}
        <div className="hidden sm:flex items-center gap-1">
          {NAV_ITEMS.map(item => {
            const active = location.pathname === item.path
            return (
              <button
                key={item.path}
                onClick={() => navigate(item.path)}
                className={`flex items-center gap-1.5 px-4 py-2 rounded-full text-sm font-medium transition-all ${
                  active
                    ? 'bg-[#A89582] text-white shadow-sm'
                    : 'text-[#3A3A3A] hover:bg-[#CBBBAA]/30'
                }`}
              >
                <span>{item.icon}</span>
                {item.label}
              </button>
            )
          })}
          <button
            onClick={logout}
            className="mr-2 text-xs text-[#A89582]/70 hover:text-[#A89582] transition-colors px-3 py-2"
          >
            יציאה
          </button>
        </div>

        {/* המבורגר מובייל */}
        <button
          onClick={() => setMenuOpen(!menuOpen)}
          className="sm:hidden w-9 h-9 rounded-full bg-[#CBBBAA]/30 flex items-center justify-center text-[#A89582] text-lg"
        >
          {menuOpen ? '✕' : '☰'}
        </button>
      </div>

      {/* תפריט מובייל */}
      {menuOpen && (
        <div className="sm:hidden bg-white/95 border-t border-[#CBBBAA]/40 px-4 py-3 flex flex-col gap-1">
          {NAV_ITEMS.map(item => {
            const active = location.pathname === item.path
            return (
              <button
                key={item.path}
                onClick={() => { navigate(item.path); setMenuOpen(false) }}
                className={`flex items-center gap-2 px-4 py-3 rounded-2xl text-sm font-medium transition-all text-right ${
                  active ? 'bg-[#A89582] text-white' : 'text-[#3A3A3A] hover:bg-[#CBBBAA]/20'
                }`}
              >
                <span>{item.icon}</span>
                {item.label}
              </button>
            )
          })}
          <button onClick={logout}
            className="flex items-center gap-2 px-4 py-3 rounded-2xl text-sm text-[#A89582]/70 hover:bg-red-50 hover:text-red-400 transition-colors">
            🚪 יציאה
          </button>
        </div>
      )}
    </nav>
  )
}
