import { useState } from "react";
import { useNavigate } from "react-router-dom";
import "./loginPage.css";

export default function LoginPage() {
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");

  const handleLogin = () => {
    if (!email || !code) {
      alert("יש למלא אימייל וקוד");
      return;
    }

    navigate("/personal");
  };

  return (
    <div className="login-wrapper">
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
          placeholder="קוד"
          value={code}
          onChange={(e) => setCode(e.target.value)}
        />

        <button onClick={handleLogin}>
          כניסה לאזור האישי
        </button>

        <p className="register">
          לא רשומה? <span>הרשמה</span>
        </p>
      </div>
    </div>
  );
}