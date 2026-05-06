import { useState } from 'react'
import { registerWithEmail } from '../services/authService'
import { saveUserProfile } from '../services/userService'
import { useNavigate } from 'react-router-dom'
import "../loginPage.css";

function RegisterPage() {
  const navigate = useNavigate()
  const [error, setError] = useState('')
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
    }
  }

  return (
    <div>
      <h1>הרשמה ל-Melio</h1>

      <input name="firstName" placeholder="שם פרטי" onChange={handleChange} />
      <input name="lastName" placeholder="שם משפחה" onChange={handleChange} />
      <input name="email" type="email" placeholder="אימייל" onChange={handleChange} />
      <input 
        name="password" 
        type="password" 
        placeholder="סיסמה (לפחות 8 תווים, אות גדולה וקטנה)" 
        onChange={handleChange} 
      />
      <input name="phone" placeholder="טלפון" onChange={handleChange} />
      <input name="birthDate" type="date" onChange={handleChange} />
      <select name="gender" onChange={handleChange}>
        <option value="">בחר מין</option>
        <option value="male">זכר</option>
        <option value="female">נקבה</option>
        <option value="other">אחר</option>
      </select>

      {error && <p style={{color: 'red'}}>{error}</p>}

      <button onClick={handleRegister}>הירשמי</button>
      <button onClick={() => navigate('/login')}>יש לך חשבון? כנסי</button>
    </div>
  )
}

export default RegisterPage