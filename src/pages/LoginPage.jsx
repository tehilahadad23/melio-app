import { useState } from 'react'
import { loginWithEmail } from '../services/authService'
import { useNavigate } from 'react-router-dom'

function LoginPage() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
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
      await loginWithEmail(email, password)
    } catch (err) {
      if (err.code === 'auth/user-not-found') {
        setError('משתמש לא נמצא, אנא הירשמי תחילה')
      } else if (err.code === 'auth/wrong-password') {
        setError('סיסמה שגויה, נסי שנית')
      } else {
        setError('שגיאה בהתחברות, נסי שנית')
      }
    }
  }

  return (
    <div>
      <h1>Melio</h1>
      <input
        type="email"
        placeholder="אימייל"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
      />
      <input
        type="password"
        placeholder="סיסמה (לפחות 8 תווים, אות גדולה וקטנה)"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
      />
      {error && <p style={{color: 'red'}}>{error}</p>}
      <button onClick={handleLogin}>כניסה</button>
      <button onClick={() => navigate('/register')}>אין לך חשבון? הירשמי</button>
    </div>
  )
}

export default LoginPage