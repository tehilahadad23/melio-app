import { useState } from 'react'
import { loginWithEmail } from '../services/authService'
import { useNavigate } from 'react-router-dom'

function LoginPage() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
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

    if (!validateEmail(email)) {
      setError('אנא הכניסי כתובת אימייל תקינה')
      return
    }

    const passwordError = validatePassword(password)
    if (passwordError) {
      setError(passwordError)
      return
    }

    try {
      setLoading(true)
      await loginWithEmail(email, password)
    } catch (err) {
      if (err.code === 'auth/user-not-found') {
        setError('משתמש לא נמצא, אנא הירשמי תחילה')
      } else if (err.code === 'auth/wrong-password') {
        setError('סיסמה שגויה, נסי שנית')
      } else {
        setError('שגיאה בהתחברות, נסי שנית')
      }
    } finally {
      setLoading(false)
    }
  }

  const handleKeyDown = (e) => {
    if (e.key === 'Enter') handleLogin()
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-sky-50 via-white to-teal-50 flex items-center justify-center" dir="rtl">
      
      <div className="w-full max-w-md mx-4">
        
        {/* כרטיס כניסה */}
        <div className="bg-white rounded-3xl shadow-xl p-8 border border-slate-100">
          
          {/* לוגו וכותרת */}
          <div className="text-center mb-8">
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-gradient-to-br from-teal-500 to-cyan-600 shadow-lg mb-4">
              <span className="text-3xl">💙</span>
            </div>
            <h1 className="text-3xl font-bold text-slate-800">Melio</h1>
            <p className="text-slate-500 mt-1 text-sm">ברוכה הבאה חזרה</p>
          </div>

          {/* שדות טופס */}
          <div className="space-y-4 mb-6">

            {/* אימייל */}
            <div>
              <label className="block text-sm font-medium text-slate-600 mb-1">
                כתובת אימייל
              </label>
              <input
                type="email"
                placeholder="your@email.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                onKeyDown={handleKeyDown}
                className="w-full border border-slate-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-transparent transition-all"
              />
            </div>

            {/* סיסמה */}
            <div>
              <label className="block text-sm font-medium text-slate-600 mb-1">
                סיסמה
              </label>
              <input
                type="password"
                placeholder="הכניסי את הסיסמה שלך"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                onKeyDown={handleKeyDown}
                className="w-full border border-slate-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-transparent transition-all"
              />
            </div>

          </div>

          {/* הודעת שגיאה */}
          {error && (
            <div className="bg-red-50 border border-red-100 rounded-xl px-4 py-3 mb-6">
              <p className="text-red-600 text-sm">{error}</p>
            </div>
          )}

          {/* כפתור כניסה */}
          <button
            onClick={handleLogin}
            disabled={loading}
            className="w-full bg-gradient-to-r from-teal-600 to-cyan-600 text-white font-semibold py-3 rounded-xl hover:shadow-lg hover:scale-105 transition-all duration-300 disabled:opacity-50 disabled:scale-100 mb-4"
          >
            {loading ? 'מתחברת...' : 'כניסה לאזור האישי'}
          </button>

          {/* קו הפרדה */}
          <div className="flex items-center gap-3 mb-4">
            <div className="flex-1 h-px bg-slate-200"></div>
            <span className="text-slate-400 text-xs">או</span>
            <div className="flex-1 h-px bg-slate-200"></div>
          </div>

          {/* כפתור הרשמה */}
          <button
            onClick={() => navigate('/register')}
            className="w-full border border-slate-200 text-slate-600 font-medium py-3 rounded-xl hover:bg-slate-50 transition-colors text-sm"
          >
            אין לך חשבון? הירשמי עכשיו
          </button>

        </div>

        {/* טקסט תחתון */}
        <p className="text-center text-slate-400 text-xs mt-6">
          פלטפורמה מאובטחת לניהול מידע רפואי אישי
        </p>

      </div>
    </div>
  )
}

export default LoginPage