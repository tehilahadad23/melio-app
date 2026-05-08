import { useState } from 'react'
import { registerWithEmail } from '../services/authService'
import { saveUserProfile } from '../services/userService'
import { useNavigate } from 'react-router-dom'

function RegisterPage() {
  const navigate = useNavigate()
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [formData, setFormData] = useState({
    firstName: '', lastName: '', email: '', password: '',
    phone: '', birthDate: '', gender: ''
  })

  const handleChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value })

  const validateEmail = (email) => /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/.test(email)

  const validatePassword = (password) => {
    if (password.length < 8) return 'הסיסמה חייבת להכיל לפחות 8 תווים'
    if (!/[A-Z]/.test(password)) return 'הסיסמה חייבת להכיל לפחות אות גדולה אחת'
    if (!/[a-z]/.test(password)) return 'הסיסמה חייבת להכיל לפחות אות קטנה אחת'
    return ''
  }

  const handleRegister = async () => {
    setError('')
    if (!formData.firstName || !formData.lastName) { setError('אנא מלאי שם פרטי ושם משפחה'); return }
    if (!validateEmail(formData.email)) { setError('אנא הכניסי כתובת אימייל תקינה'); return }
    const passwordError = validatePassword(formData.password)
    if (passwordError) { setError(passwordError); return }
    if (!formData.phone) { setError('אנא הכניסי מספר טלפון'); return }
    if (!formData.birthDate) { setError('אנא הכניסי תאריך לידה'); return }
    if (!formData.gender) { setError('אנא בחרי מין'); return }
    try {
      setLoading(true)
      const user = await registerWithEmail(formData.email, formData.password)
      await saveUserProfile(user.uid, {
        firstName: formData.firstName, lastName: formData.lastName,
        phone: formData.phone, birthDate: formData.birthDate,
        gender: formData.gender, email: formData.email
      })
      navigate('/dashboard')
    } catch (err) {
      if (err.code === 'auth/email-already-in-use') setError('אימייל זה כבר רשום, אנא התחברי')
      else setError('שגיאה בהרשמה, נסי שנית')
    } finally {
      setLoading(false)
    }
  }

  const inputClass = "w-full border border-[#CBBBAA] rounded-2xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-[#A89582] bg-white/60 transition-all"
  const labelClass = "block text-sm font-medium text-[#3A3A3A] mb-1"

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#F5F1EC] to-[#E8DED2] flex items-center justify-center py-10 px-4" dir="rtl">
      <div className="w-full max-w-lg">

        <div className="bg-white/80 border border-[#CBBBAA] rounded-[35px] shadow-lg p-10">

          <div className="text-center mb-8">
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-gradient-to-br from-[#A89582] to-[#8f7d6d] shadow-md mb-4">
              <span className="text-3xl">🌿</span>
            </div>
            <h1 className="text-4xl font-bold text-[#A89582] tracking-wide">הרשמה ל-Melio</h1>
            <p className="text-[#3A3A3A]/60 mt-2 text-sm">צרי את החשבון האישי שלך</p>
          </div>

          <div className="space-y-4 mb-6">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className={labelClass}>שם פרטי</label>
                <input name="firstName" placeholder="תהילה" onChange={handleChange} className={inputClass} />
              </div>
              <div>
                <label className={labelClass}>שם משפחה</label>
                <input name="lastName" placeholder="כהן" onChange={handleChange} className={inputClass} />
              </div>
            </div>

            <div>
              <label className={labelClass}>כתובת אימייל</label>
              <input name="email" type="email" placeholder="your@email.com" onChange={handleChange} className={inputClass} />
            </div>

            <div>
              <label className={labelClass}>סיסמה</label>
              <input name="password" type="password" placeholder="לפחות 8 תווים, אות גדולה וקטנה" onChange={handleChange} className={inputClass} />
            </div>

            <div>
              <label className={labelClass}>מספר טלפון</label>
              <input name="phone" placeholder="050-0000000" onChange={handleChange} className={inputClass} />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className={labelClass}>תאריך לידה</label>
                <input name="birthDate" type="date" onChange={handleChange} className={inputClass} />
              </div>
              <div>
                <label className={labelClass}>מין</label>
                <select name="gender" onChange={handleChange} className={inputClass}>
                  <option value="">בחרי</option>
                  <option value="female">נקבה</option>
                  <option value="male">זכר</option>
                  <option value="other">אחר</option>
                </select>
              </div>
            </div>
          </div>

          {error && (
            <div className="bg-red-50 border border-red-200 rounded-2xl px-4 py-3 mb-5">
              <p className="text-red-500 text-sm">{error}</p>
            </div>
          )}

          <button
            onClick={handleRegister}
            disabled={loading}
            className="w-full bg-gradient-to-r from-[#A89582] to-[#8f7d6d] text-white font-semibold py-3 rounded-full hover:shadow-lg hover:scale-105 transition-all duration-300 disabled:opacity-50 disabled:scale-100 mb-4"
          >
            {loading ? 'נרשמת...' : 'יצירת חשבון'}
          </button>

          <div className="flex items-center gap-3 mb-4">
            <div className="flex-1 h-px bg-[#CBBBAA]/50"></div>
            <span className="text-[#A89582]/60 text-xs">או</span>
            <div className="flex-1 h-px bg-[#CBBBAA]/50"></div>
          </div>

          <button
            onClick={() => navigate('/login')}
            className="w-full border border-[#CBBBAA] text-[#3A3A3A] font-medium py-3 rounded-full hover:bg-[#E8DED2] transition-colors text-sm"
          >
            יש לך חשבון? כנסי עכשיו
          </button>

        </div>

        <p className="text-center text-[#A89582]/60 text-xs mt-5">
          פלטפורמה מאובטחת לניהול מידע רפואי אישי
        </p>
      </div>
    </div>
  )
}

export default RegisterPage
