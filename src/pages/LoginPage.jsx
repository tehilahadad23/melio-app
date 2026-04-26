import { useState } from 'react'
import { loginWithEmail, registerWithEmail } from '../services/authService'

function LoginPage() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [isRegister, setIsRegister] = useState(false)

  const handleEmail = async () => {
    if (isRegister) {
      await registerWithEmail(email, password)
    } else {
      await loginWithEmail(email, password)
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
        placeholder="סיסמה"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
      />
      <button onClick={handleEmail}>
        {isRegister ? 'הרשמה' : 'כניסה'}
      </button>
      <button onClick={() => setIsRegister(!isRegister)}>
        {isRegister ? 'יש לך חשבון? כנסי' : 'אין לך חשבון? הירשמי'}
      </button>
    </div>
  )
}

export default LoginPage