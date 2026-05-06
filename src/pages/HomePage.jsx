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
   <div className="min-h-screen bg-gradient-to-br from-teal-50 to-cyan-100 flex flex-col items-center justify-center p-4">
  
  {/* הדר */}
  <div className="text-center mb-8">
    <h1 className="text-4xl font-bold text-teal-700">Melio</h1>
    <p className="text-slate-500 mt-2 text-lg">התיק הרפואי שלך, תמיד בהישג יד</p>
  </div>

  {/* כרטיס לוגין */}
  <div className="bg-white rounded-3xl shadow-lg p-8 w-full max-w-sm">
    <h2 className="text-xl font-bold text-slate-700 mb-6 text-right">כניסה לחשבון</h2>

    <input
      type="email"
      placeholder="אימייל"
      value={email}
      onChange={(e) => setEmail(e.target.value)}
      className="w-full border border-slate-200 rounded-xl p-3 mb-4 text-right outline-none focus:border-teal-400"
    />

    <input
      type="password"
      placeholder="סיסמה"
      value={code}
      onChange={(e) => setCode(e.target.value)}
      className="w-full border border-slate-200 rounded-xl p-3 mb-6 text-right outline-none focus:border-teal-400"
    />

    <button
      onClick={loginToPersonalArea}
      className="w-full bg-gradient-to-r from-teal-500 to-cyan-500 text-white rounded-xl p-3 font-bold text-lg hover:opacity-90 transition"
    >
      כניסה
    </button>

    <p className="text-center text-slate-400 mt-4 text-sm">
      אין לך חשבון?{" "}
      <span
        onClick={() => navigate('/register')}
        className="text-teal-600 font-bold cursor-pointer"
      >
        הירשמ/י
      </span>
    </p>
  </div>

</div>
  );
}