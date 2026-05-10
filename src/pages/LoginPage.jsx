import { useState, useEffect } from 'react'
import { loginWithEmail, resetPassword, loginWithGoogle, getGoogleRedirectResult } from '../services/authService'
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

  useEffect(() => {
    getGoogleRedirectResult().catch(() => {})
  }, [])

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

          <div className="text-right mb-4">
            <button onClick={handleResetPassword} className="text-sm text-[#A89582] hover:text-[#8f7d6d] hover:underline font-medium transition-colors">
              שכחתי סיסמה 🔑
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
            onClick={async () => { try { await loginWithGoogle() } catch { setError('שגיאה בהתחברות עם Google') } }}
            className="w-full flex items-center justify-center gap-3 border border-[#CBBBAA] bg-white text-[#3A3A3A] font-medium py-3 rounded-full hover:bg-[#F5F1EC] transition-colors text-sm mb-3"
          >
            <svg width="18" height="18" viewBox="0 0 48 48"><path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"/><path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"/><path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"/><path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.18 1.48-4.97 2.31-8.16 2.31-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"/></svg>
            המשיכי עם Google
          </button>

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
