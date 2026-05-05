import { useState } from "react";
import { useNavigate } from "react-router-dom";
import "./loginPage.css";
import { useEffect } from "react";

export default function LoginPage() {
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [menuOpen, setMenuOpen] = useState(false);
  const [modal, setModal] = useState("");
  const [fontSize, setFontSize] = useState("normal");
  const [contrast, setContrast] = useState(false);
  useEffect(() => {
    document.body.className = "";

    if (fontSize === "big") {
      document.body.classList.add("big-text");
    }

    if (fontSize === "small") {
      document.body.classList.add("small-text");
    }

    if (contrast) {
      document.body.classList.add("high-contrast");
    }

  }, [fontSize, contrast]);

  const handleLogin = () => {
    if (!email || !code) {
      alert("יש למלא אימייל וקוד");
      return;
    }

    navigate("/personal");
  };

  return (
    <div className="login-wrapper">
      <button className="hamburger-btn" onClick={() => setMenuOpen(!menuOpen)}>
        ☰
      </button>

      {menuOpen && (
        <div className="side-menu-panel">
          <h3>תפריט</h3>
          <button onClick={() => setModal("accessibility")}>♿ נגישות</button>
          <button onClick={handleLogin}>👤 כניסה לאזור אישי</button>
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
          placeholder="קוד כניסה"
          value={code}
          onChange={(e) => setCode(e.target.value)}
        />

        <button onClick={handleLogin}>כניסה לאזור האישי</button>

        <p className="register">
          לא רשומה? <span>הרשמה</span>
        </p>
      </div>

      {modal !== "" && (
        <div className="modal" onClick={() => setModal("")}>
          <div
            className="modal-box"
            onClick={(e) => e.stopPropagation()}
          >
            {modal === "accessibility" && (
              <>
                <h2>נגישות</h2>
                <button onClick={() => setFontSize("big")}>הגדלת טקסט</button>

                <button onClick={() => setFontSize("small")}>הקטנת טקסט</button>

                <button onClick={() => setFontSize("normal")}>רגיל</button>

                <button onClick={() => setContrast(!contrast)}>
                  ניגודיות גבוהה
                </button>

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

            <button className="close-btn" onClick={() => setModal("")}>
              ✖️ סגור
            </button>
          </div>
        </div>
      )}
    </div>
  );
}