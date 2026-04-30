import { useState } from 'react'
import { registerWithEmail } from '../services/authService'
import { saveUserProfile } from '../services/userService'
import { useNavigate } from 'react-router-dom'

function RegisterPage() {
  const navigate = useNavigate()
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    password: '',
    phone: '',
    birthDate: '',
    gender: ''
  })

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value })
  }

  const validateEmail = (email) => {
    return /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/.test(email)
  }

  const validatePassword = (password) => {
    if (password.length < 8) return 'הסיסמה חייבת להכיל לפחות 8 תווים'
    if (!/[A-Z]/.test(password)) return 'הסיסמה חייבת להכיל לפחות אות גדולה אחת'
    if (!/[a-z]/.test(password)) return 'הסיסמה חייבת להכיל לפחות אות קטנה אחת'
    return ''
  }

  const handleRegister = async () => {
    setError('')

    if (!formData.firstName || !formData.lastName) {
      setError('אנא מלאי שם פרטי ושם משפחה')
      return
    }
    if (!validateEmail(formData.email)) {
      setError('אנא הכניסי כתובת אימייל תקינה')
      return
    }
    const passwordError = validatePassword(formData.password)
    if (passwordError) {
      setError(passwordError)
      return
    }
    if (!formData.phone) {
      setError('אנא הכניסי מספר טלפון')
      return
    }
    if (!formData.birthDate) {
      setError('אנא הכניסי תאריך לידה')
      return
    }
    if (!formData.gender) {
      setError('אנא בחרי מין')
      return
    }

    try {
      setLoading(true)
      const user = await registerWithEmail(formData.email, formData.password)
      await saveUserProfile(user.uid, {
        firstName: formData.firstName,
        lastName: formData.lastName,
        phone: formData.phone,
        birthDate: formData.birthDate,
        gender: formData.gender,
        email: formData.email
      })
      navigate('/dashboard')
    } catch (err) {
      if (err.code === 'auth/email-already-in-use') {
        setError('אימייל זה כבר רשום, אנא התחברי')
      } else {
        setError('שגיאה בהרשמה, נסי שנית')
      }
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-sky-50 via-white to-teal-50 flex items-center justify-center py-10" dir="rtl">
      
      <div className="w-full max-w-lg mx-4">

        {/* כרטיס הרשמה */}
        <div className="bg-white rounded-3xl shadow-xl p-8 border border-slate-100">

          {/* לוגו וכותרת */}
          <div className="text-center mb-8">
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-gradient-to-br from-teal-500 to-cyan-600 shadow-lg mb-4">
              <span className="text-3xl">💙</span>
            </div>
            <h1 className="text-3xl font-bold text-slate-800">הרשמה ל-Melio</h1>
            <p className="text-slate-500 mt-1 text-sm">צרי את החשבון האישי שלך</p>
          </div>

          {/* שדות טופס */}
          <div className="space-y-4 mb-6">

            {/* שם פרטי + שם משפחה */}
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-sm font-medium text-slate-600 mb-1">שם פרטי</label>
                <input
                  name="firstName"
                  placeholder="תהילה"
                  onChange={handleChange}
                  className="w-full border border-slate-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-transparent transition-all"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-600 mb-1">שם משפחה</label>
                <input
                  name="lastName"
                  placeholder="כהן"
                  onChange={handleChange}
                  className="w-full border border-slate-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-transparent transition-all"
                />
              </div>
            </div>

            {/* אימייל */}
            <div>
              <label className="block text-sm font-medium text-slate-600 mb-1">כתובת אימייל</label>
              <input
                name="email"
                type="email"
                placeholder="your@email.com"
                onChange={handleChange}
                className="w-full border border-slate-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-transparent transition-all"
              />
            </div>

            {/* סיסמה */}
            <div>
              <label className="block text-sm font-medium text-slate-600 mb-1">סיסמה</label>
              <input
                name="password"
                type="password"
                placeholder="לפחות 8 תווים, אות גדולה וקטנה"
                onChange={handleChange}
                className="w-full border border-slate-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-transparent transition-all"
              />
            </div>

            {/* טלפון */}
            <div>
              <label className="block text-sm font-medium text-slate-600 mb-1">מספר טלפון</label>
              <input
                name="phone"
                placeholder="050-0000000"
                onChange={handleChange}
                className="w-full border border-slate-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-transparent transition-all"
              />
            </div>

            {/* תאריך לידה + מין */}
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-sm font-medium text-slate-600 mb-1">תאריך לידה</label>
                <input
                  name="birthDate"
                  type="date"
                  onChange={handleChange}
                  className="w-full border border-slate-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-transparent transition-all"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-600 mb-1">מין</label>
                <select
                  name="gender"
                  onChange={handleChange}
                  className="w-full border border-slate-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-transparent transition-all"
                >
                  <option value="">בחרי</option>
                  <option value="female">נקבה</option>
                  <option value="male">זכר</option>
                  <option value="other">אחר</option>
                </select>
              </div>
            </div>

          </div>

          {/* הודעת שגיאה */}
          {error && (
            <div className="bg-red-50 border border-red-100 rounded-xl px-4 py-3 mb-6">
              <p className="text-red-600 text-sm">{error}</p>
            </div>
          )}

          {/* כפתור הרשמה */}
          <button
            onClick={handleRegister}
            disabled={loading}
            className="w-full bg-gradient-to-r from-teal-600 to-cyan-600 text-white font-semibold py-3 rounded-xl hover:shadow-lg hover:scale-105 transition-all duration-300 disabled:opacity-50 disabled:scale-100 mb-4"
          >
            {loading ? 'נרשמת...' : 'יצירת חשבון'}
          </button>

          {/* קו הפרדה */}
          <div className="flex items-center gap-3 mb-4">
            <div className="flex-1 h-px bg-slate-200"></div>
            <span className="text-slate-400 text-xs">או</span>
            <div className="flex-1 h-px bg-slate-200"></div>
          </div>

          {/* כפתור כניסה */}
          <button
            onClick={() => navigate('/login')}
            className="w-full border border-slate-200 text-slate-600 font-medium py-3 rounded-xl hover:bg-slate-50 transition-colors text-sm"
          >
            יש לך חשבון? כנסי עכשיו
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

export default RegisterPage