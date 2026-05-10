import { useState } from 'react'
import { loginWithEmail, resetPassword } from '../services/authService'
import { useNavigate } from 'react-router-dom'

function LoginPage() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [resetSent, setResetSent] = useState(false)
  const navigate = useNavigate()

  const validateEmail = (email) => {
    return /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/.test(email)
  }

  const validatePassword = (password) => {
    if (password.length < 8) return 'הסיסמה חייבת להכיל לפחות 8 תווים'
    if (!/[A-Z]/.test(password)) return 'הסיסמה חייבת להכיל לפחות אות גדולה אחת'
    if (!/[a-z]/.test(password)) return 'הסיסמה חייבת להכיל לפחות אות קטנה אחת'
    return ''
  }

  const handleLogin = async () => {
    setError('')
    if (!validateEmail(email)) { setError('אנא הכניסי כתובת אימייל תקינה'); return }
    const passwordError = validatePassword(password)
    if (passwordError) { setError(passwordError); return }
    try {
      setLoading(true)
      await loginWithEmail(email, password)
    } catch (err) {
      if (err.code === 'auth/user-not-found') setError('משתמש לא נמצא, אנא הירשמי תחילה')
      else if (err.code === 'auth/wrong-password') setError('סיסמה שגויה, נסי שנית')
      else setError('שגיאה בהתחברות, נסי שנית')
    } finally {
      setLoading(false)
    }
  }

  const handleKeyDown = (e) => { if (e.key === 'Enter') handleLogin() }

  const handleResetPassword = async () => {
    if (!validateEmail(email)) { setError('אנא הכניסי כתובת אימייל תקינה לשחזור סיסמה'); return }
    try {
      await resetPassword(email)
      setResetSent(true)
      setError('')
    } catch {
      setError('שגיאה בשליחת המייל, בדקי את כתובת האימייל')
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#F5F1EC] to-[#E8DED2] flex items-center justify-center px-4" dir="rtl">
      <div className="w-full max-w-md">

        <div className="bg-white/80 border border-[#CBBBAA] rounded-[35px] shadow-lg p-10">

          <div className="text-center mb-8">
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-gradient-to-br from-[#A89582] to-[#8f7d6d] shadow-md mb-4">
              <span className="text-3xl">🌿</span>
            </div>
            <h1 className="text-5xl font-bold text-[#A89582] tracking-wide">Melio</h1>
            <p className="text-[#3A3A3A]/60 mt-2 text-sm">ברוכה הבאה חזרה</p>
          </div>

          <div className="space-y-4 mb-6">
            <div>
              <label className="block text-sm font-medium text-[#3A3A3A] mb-1">כתובת אימייל</label>
              <input
                type="email"
                placeholder="your@email.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                onKeyDown={handleKeyDown}
                className="w-full border border-[#CBBBAA] rounded-2xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-[#A89582] bg-white/60 transition-all"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-[#3A3A3A] mb-1">סיסמה</label>
              <input
                type="password"
                placeholder="הכניסי את הסיסמה שלך"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                onKeyDown={handleKeyDown}
                className="w-full border border-[#CBBBAA] rounded-2xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-[#A89582] bg-white/60 transition-all"
              />
            </div>
          </div>

          {error && (
            <div className="bg-red-50 border border-red-200 rounded-2xl px-4 py-3 mb-5">
              <p className="text-red-500 text-sm">{error}</p>
            </div>
          )}

          {resetSent && (
            <div className="bg-green-50 border border-green-200 rounded-2xl px-4 py-3 mb-5">
              <p className="text-green-600 text-sm">✅ מייל לשחזור סיסמה נשלח! בדקי את תיבת הדואר שלך.</p>
            </div>
          )}

          <div className="text-left mb-2">
            <button onClick={handleResetPassword} className="text-xs text-[#A89582] hover:underline">
              שכחתי סיסמה
            </button>
          </div>

          <button
            onClick={handleLogin}
            disabled={loading}
            className="w-full bg-gradient-to-r from-[#A89582] to-[#8f7d6d] text-white font-semibold py-3 rounded-full hover:shadow-lg hover:scale-105 transition-all duration-300 disabled:opacity-50 disabled:scale-100 mb-4"
          >
            {loading ? 'מתחברת...' : 'כניסה לאזור האישי'}
          </button>

          <div className="flex items-center gap-3 mb-4">
            <div className="flex-1 h-px bg-[#CBBBAA]/50"></div>
            <span className="text-[#A89582]/60 text-xs">או</span>
            <div className="flex-1 h-px bg-[#CBBBAA]/50"></div>
          </div>

          <button
            onClick={() => navigate('/register')}
            className="w-full border border-[#CBBBAA] text-[#3A3A3A] font-medium py-3 rounded-full hover:bg-[#E8DED2] transition-colors text-sm"
          >
            אין לך חשבון? הירשמי עכשיו
          </button>

        </div>

        <p className="text-center text-[#A89582]/60 text-xs mt-5">
          פלטפורמה מאובטחת לניהול מידע רפואי אישי
        </p>
      </div>
    </div>
  )
}

export default LoginPage
