import { useState } from 'react';
import { loginWithEmail } from '../services/authService';
import { useNavigate } from 'react-router-dom';
import "../loginPage.css"

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [menuOpen, setMenuOpen] = useState(false);
  const [modal, setModal] = useState('');
  const [fontSize, setFontSize] = useState('normal');
  const [contrast, setContrast] = useState(false);
  const navigate = useNavigate();

  const handleFontSize = (size) => {
    setFontSize(size);
    document.body.className = '';
    if (size === 'big') document.body.classList.add('big-text');
    if (size === 'small') document.body.classList.add('small-text');
    if (contrast) document.body.classList.add('high-contrast');
  };

  const handleContrast = () => {
    const newContrast = !contrast;
    setContrast(newContrast);
    document.body.className = '';
    if (fontSize === 'big') document.body.classList.add('big-text');
    if (fontSize === 'small') document.body.classList.add('small-text');
    if (newContrast) document.body.classList.add('high-contrast');
  };

  const handleLogin = async () => {
    setError('');
    if (!email || !password) {
      setError('יש למלא אימייל וסיסמה');
      return;
    }
    try {
      await loginWithEmail(email, password);
    } catch (err) {
      if (err.code === 'auth/user-not-found') {
        setError('משתמש לא נמצא, אנא הירשמי תחילה');
      } else if (err.code === 'auth/wrong-password' || err.code === 'auth/invalid-credential') {
        setError('סיסמה שגויה, נסי שנית');
      } else {
        setError('שגיאה בהתחברות, נסי שנית');
      }
    }
  };

  return (
    <div className="login-wrapper">
      <button className="hamburger-btn" onClick={() => setMenuOpen(!menuOpen)}>☰</button>

      {menuOpen && (
        <div className="side-menu-panel">
          <h3>תפריט</h3>
          <button onClick={() => setModal("accessibility")}>♿ נגישות</button>
          <button onClick={() => setModal("password")}>🔐 החלפת סיסמה</button>
          <button onClick={() => setModal("family")}>👨‍👩‍👧 הרשאות לבני משפחה</button>
        </div>
      )}

      <div className="login-box">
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
        {error && <p style={{color: 'red'}}>{error}</p>}
        <button onClick={handleLogin}>כניסה לאזור האישי</button>
        <p className="register">
          לא רשומה? <span onClick={() => navigate('/register')}>הרשמה</span>
        </p>
      </div>

      {modal !== "" && (
        <div className="modal" onClick={() => setModal("")}>
          <div className="modal-box" onClick={(e) => e.stopPropagation()}>
            {modal === "accessibility" && (
              <>
                <h2>נגישות</h2>
                <button onClick={() => handleFontSize("big")}>הגדלת טקסט</button>
                <button onClick={() => handleFontSize("small")}>הקטנת טקסט</button>
                <button onClick={() => handleFontSize("normal")}>רגיל</button>
                <button onClick={handleContrast}>ניגודיות גבוהה</button>
              </>
            )}
            {modal === "password" && (
              <>
                <h2>החלפת סיסמה</h2>
                <input type="password" placeholder="סיסמה נוכחית" />
                <input type="password" placeholder="סיסמה חדשה" />
                <input type="password" placeholder="אימות סיסמה" />
                <button>שמירת סיסמה</button>
              </>
            )}
            {modal === "family" && (
              <>
                <h2>הרשאות לבני משפחה</h2>
                <input type="text" placeholder="שם בן משפחה" />
                <input type="email" placeholder="אימייל" />
                <select>
                  <option>צפייה בלבד</option>
                  <option>צפייה והורדה</option>
                  <option>ניהול מלא</option>
                </select>
                <button>שליחת הזמנה</button>
              </>
            )}
            <button className="close-btn" onClick={() => setModal("")}>✖️ סגור</button>
          </div>
        </div>
      )}
    </div>
  );
}