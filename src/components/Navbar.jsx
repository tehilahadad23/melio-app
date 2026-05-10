import { useState, useRef, useEffect } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import { logout } from '../services/authService'

const NAV_ITEMS = [
  { icon: '🏠', label: 'ראשי', path: '/dashboard' },
  { icon: '📁', label: 'מסמכים', path: '/documents' },
  { icon: '📅', label: 'ציר זמן', path: '/timeline' },
  { icon: '👨‍👩‍👧', label: 'משפחה', path: '/family' },
  { icon: '👨‍⚕️', label: 'רופאים', path: '/doctors' },
  { icon: '👤', label: 'האזור האישי', path: '/personal' },
  { icon: '💬', label: 'קהילה', path: '/forum' },
  { icon: '📊', label: 'מעקב בריאות', path: '/health' },
]

export default function Navbar() {
  const navigate = useNavigate()
  const location = useLocation()
  const [menuOpen, setMenuOpen] = useState(false)
  const menuRef = useRef(null)

  useEffect(() => {
    const handler = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) setMenuOpen(false)
    }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [])

  const currentItem = NAV_ITEMS.find(item => item.path === location.pathname)

  return (
    <nav className="sticky top-0 z-40 bg-white/85 backdrop-blur border-b border-[#CBBBAA]/60 shadow-sm" dir="rtl">
      <div className="max-w-5xl mx-auto px-5 h-14 flex items-center justify-between">

        {/* לוגו */}
        <div
          onClick={() => navigate('/dashboard')}
          className="flex items-center gap-2 cursor-pointer select-none"
        >
          <div className="w-8 h-8 rounded-full bg-gradient-to-br from-[#A89582] to-[#8f7d6d] flex items-center justify-center text-white text-sm font-bold shadow-sm">
            M
          </div>
          <span className="text-xl font-bold text-[#A89582] tracking-wide">Melio</span>
          <span className="hidden sm:block text-xs text-[#CBBBAA] font-normal">| הרפואה שלי</span>
        </div>

        {/* ימין: יציאה + dropdown ניווט */}
        <div className="flex items-center gap-2">

          <button
            onClick={logout}
            className="text-sm text-[#A89582]/70 hover:text-red-400 transition-colors px-3 py-1.5 rounded-full hover:bg-red-50"
          >
            🚪 יציאה
          </button>

          <div className="relative" ref={menuRef}>
            <button
              onClick={() => setMenuOpen(v => !v)}
              className="flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#CBBBAA]/30 hover:bg-[#CBBBAA]/50 text-[#3A3A3A] text-sm font-medium transition-all"
            >
              <span>{currentItem?.icon || '☰'}</span>
              <span className="hidden sm:inline max-w-[100px] truncate">{currentItem?.label || 'תפריט'}</span>
              <span className="text-[10px] text-[#A89582] mt-0.5">{menuOpen ? '▲' : '▼'}</span>
            </button>

            {menuOpen && (
              <div className="absolute left-0 top-full mt-2 w-52 bg-white/98 border border-[#CBBBAA]/60 rounded-2xl shadow-xl overflow-hidden">
                {NAV_ITEMS.map(item => {
                  const active = location.pathname === item.path
                  return (
                    <button
                      key={item.path}
                      onClick={() => { navigate(item.path); setMenuOpen(false) }}
                      className={`w-full flex items-center gap-3 px-5 py-3.5 text-sm font-medium text-right transition-colors ${
                        active
                          ? 'bg-[#A89582]/15 text-[#A89582] border-r-2 border-[#A89582]'
                          : 'text-[#3A3A3A] hover:bg-[#CBBBAA]/20'
                      }`}
                    >
                      <span className="text-base">{item.icon}</span>
                      <span>{item.label}</span>
                    </button>
                  )
                })}
              </div>
            )}
          </div>

        </div>
      </div>
    </nav>
  )
}
