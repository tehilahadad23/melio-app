import { useState } from "react";
import { useNavigate } from "react-router-dom";
import "../dashboard.css";

export default function HomePage() {
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");

  const loginToPersonalArea = () => {
    if (email === "" || code === "") {
      alert("יש למלא אימייל וקוד כניסה");
      return;
    }

    navigate("/personal");
  };

  return (
    <div className="home-layout">
      <h1 className="logo">Melio</h1>
      <p className="home-subtitle">התיק הרפואי האישי שלך</p>

      <div className="login-card">
        <h2>כניסה לאזור אישי</h2>

        <input
          type="email"
          placeholder="הכניסי אימייל"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />

        <input
          type="password"
          placeholder="קוד כניסה"
          value={code}
          onChange={(e) => setCode(e.target.value)}
        />

        <button onClick={loginToPersonalArea}>
          כניסה
        </button>
      </div>
    </div>
  );
}