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
    <div className="min-h-screen bg-gradient-to-b from-sky-50 via-white to-teal-50" dir="rtl">
      
      {/* סרגל נגישות עליון */}
      <div className="flex justify-end gap-2 p-4 max-w-7xl mx-auto">
        <button className="w-10 h-10 rounded-full bg-white shadow-sm hover:shadow-md transition-shadow text-slate-600 hover:text-teal-600 text-sm font-medium">
          א+
        </button>
        <button className="w-10 h-10 rounded-full bg-white shadow-sm hover:shadow-md transition-shadow text-slate-600 hover:text-teal-600 text-sm font-medium">
          א-
        </button>
        <button className="w-10 h-10 rounded-full bg-white shadow-sm hover:shadow-md transition-shadow text-slate-600 hover:text-teal-600">
          🌙
        </button>
      </div>

      {/* אזור הירו - לוגו, כותרת ואיור */}
      <div className="max-w-7xl mx-auto px-6 pt-8 pb-16">
        <div className="grid lg:grid-cols-2 gap-12 items-center">
          
          {/* צד טקסט */}
          <div className="text-center lg:text-right">
            
            {/* תג קטן למעלה */}
            <div className="inline-flex items-center gap-2 bg-teal-50 text-teal-700 px-4 py-2 rounded-full text-sm font-medium mb-6">
              <span className="w-2 h-2 bg-teal-500 rounded-full animate-pulse"></span>
              התיק הרפואי הדיגיטלי שלך
            </div>

            {/* כותרת ראשית */}
            <h1 className="text-5xl lg:text-7xl font-bold text-slate-800 mb-4 tracking-tight">
              Melio
            </h1>
            
            {/* תת-כותרת */}
            <h2 className="text-2xl lg:text-3xl font-semibold text-teal-700 mb-6 leading-tight">
              כל הבריאות שלך,<br/>
              במקום אחד פשוט וברור
            </h2>

            {/* תיאור */}
            <p className="text-lg text-slate-600 leading-relaxed mb-8 max-w-xl mx-auto lg:mr-0">
              כל הבדיקות, התרופות והמרשמים – מסודרים, מאובטחים ותמיד איתך.
              פשוט להעלות, קל למצוא, נעים להשתמש.
            </p>

            {/* כפתור ראשי */}
            <button 
              onClick={() => navigate('/login')}
              className="bg-gradient-to-r from-teal-600 to-cyan-600 text-white text-lg font-semibold px-10 py-4 rounded-2xl shadow-lg hover:shadow-2xl hover:scale-105 transition-all duration-300"
            >
              כניסה לאזור אישי ←
            </button>

            {/* טקסט מרגיע מתחת */}
            <p className="text-sm text-slate-500 mt-6">
              ✓ ההרשמה חינמית ✓ מאובטח ✓ קל לשימוש בכל גיל
            </p>
          </div>

          {/* צד ויזואלי - דמיית אפליקציה עם אייקונים צפים */}
          <div className="relative h-[500px] flex items-center justify-center">
            
            {/* חוגים זוהרים ברקע */}
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="w-96 h-96 rounded-full bg-gradient-to-br from-teal-200/30 to-cyan-200/30 blur-3xl"></div>
            </div>
            <div className="absolute top-20 right-10 w-32 h-32 rounded-full bg-sky-200/40 blur-2xl"></div>
            <div className="absolute bottom-20 left-10 w-40 h-40 rounded-full bg-teal-200/40 blur-2xl"></div>

            {/* המסך המרכזי - דמיית אפליקציה */}
            <div className="relative bg-white rounded-3xl shadow-2xl p-6 w-72 z-10 border border-slate-100">
              
              {/* כותרת המסך */}
              <div className="flex items-center justify-between mb-4 pb-3 border-b border-slate-100">
                <div className="flex gap-1.5">
                  <div className="w-2.5 h-2.5 rounded-full bg-red-300"></div>
                  <div className="w-2.5 h-2.5 rounded-full bg-yellow-300"></div>
                  <div className="w-2.5 h-2.5 rounded-full bg-green-300"></div>
                </div>
                <div className="text-xs text-slate-400">Melio</div>
              </div>

              {/* תוכן המסך - מסמכים */}
              <div className="space-y-3">
                <div className="flex items-center gap-3 p-3 rounded-xl bg-teal-50 hover:bg-teal-100 transition-colors">
                  <div className="w-10 h-10 rounded-lg bg-teal-500 flex items-center justify-center text-white text-lg">
                    📋
                  </div>
                  <div className="flex-1 text-right">
                    <div className="text-sm font-semibold text-slate-700">בדיקות דם</div>
                    <div className="text-xs text-slate-500">לפני 3 ימים</div>
                  </div>
                </div>

                <div className="flex items-center gap-3 p-3 rounded-xl bg-sky-50 hover:bg-sky-100 transition-colors">
                  <div className="w-10 h-10 rounded-lg bg-sky-500 flex items-center justify-center text-white text-lg">
                    💊
                  </div>
                  <div className="flex-1 text-right">
                    <div className="text-sm font-semibold text-slate-700">מרשם</div>
                    <div className="text-xs text-slate-500">לפני שבוע</div>
                  </div>
                </div>

                <div className="flex items-center gap-3 p-3 rounded-xl bg-emerald-50 hover:bg-emerald-100 transition-colors">
                  <div className="w-10 h-10 rounded-lg bg-emerald-500 flex items-center justify-center text-white text-lg">
                    🏥
                  </div>
                  <div className="flex-1 text-right">
                    <div className="text-sm font-semibold text-slate-700">סיכום ביקור</div>
                    <div className="text-xs text-slate-500">לפני שבועיים</div>
                  </div>
                </div>
              </div>
            </div>

            {/* אייקונים צפים מסביב */}
            <div className="absolute top-8 right-8 w-16 h-16 bg-white rounded-2xl shadow-lg flex items-center justify-center text-3xl animate-bounce" style={{animationDuration: '3s'}}>
              📁
            </div>
            <div className="absolute top-32 left-8 w-14 h-14 bg-white rounded-2xl shadow-lg flex items-center justify-center text-2xl animate-bounce" style={{animationDuration: '4s', animationDelay: '0.5s'}}>
              🔒
            </div>
            <div className="absolute bottom-32 right-4 w-14 h-14 bg-white rounded-2xl shadow-lg flex items-center justify-center text-2xl animate-bounce" style={{animationDuration: '3.5s', animationDelay: '1s'}}>
              ✨
            </div>
            <div className="absolute bottom-8 left-12 w-16 h-16 bg-white rounded-2xl shadow-lg flex items-center justify-center text-3xl animate-bounce" style={{animationDuration: '4.5s', animationDelay: '0.3s'}}>
              ❤️
            </div>

          </div>
        </div>
      </div>

      {/* 3 כרטיסי פיצ'רים */}
      <div className="max-w-6xl mx-auto px-6 py-16">
        <h2 className="text-3xl font-bold text-center text-slate-800 mb-12">
          למה לבחור ב-Melio?
        </h2>
        
        <div className="grid md:grid-cols-4 gap-6">
          
          {/* כרטיס 1 */}
         <div className="bg-white rounded-3xl p-8 shadow-sm hover:shadow-xl transition-all duration-300 border border-slate-100 hover:-translate-y-1">
    <div className="w-14 h-14 rounded-2xl bg-teal-50 flex items-center justify-center mb-4">
      <span className="text-3xl">📁</span>
    </div>
    <h3 className="text-xl font-bold text-slate-800 mb-2">
      ארגון אוטומטי
    </h3>
    <p className="text-slate-600 leading-relaxed">
      המערכת מסווגת אוטומטית את המסמכים לפי קטגוריות ותאריכים
    </p>
  </div>

          {/* כרטיס 2 */}
          <div className="bg-white rounded-3xl p-8 shadow-sm hover:shadow-xl transition-all duration-300 border border-slate-100 hover:-translate-y-1">
    <div className="w-14 h-14 rounded-2xl bg-emerald-50 flex items-center justify-center mb-4">
      <span className="text-3xl">🔒</span>
    </div>
    <h3 className="text-xl font-bold text-slate-800 mb-2">
      אבטחת מידע מתקדמת
    </h3>
    <p className="text-slate-600 leading-relaxed">
      אחסון מוצפן בענן עם גיבויים אוטומטיים והרשאות גישה אישיות
    </p>
  </div>

          {/* כרטיס 3 */}
          <div className="bg-white rounded-3xl p-8 shadow-sm hover:shadow-xl transition-all duration-300 border border-slate-100 hover:-translate-y-1">
    <div className="w-14 h-14 rounded-2xl bg-sky-50 flex items-center justify-center mb-4">
      <span className="text-3xl">✨</span>
    </div>
    <h3 className="text-xl font-bold text-slate-800 mb-2">
      זיהוי חכם
    </h3>
    <p className="text-slate-600 leading-relaxed">
      ניתוח אוטומטי של מסמכים והפקת תובנות בשפה מובנת
    </p>
  </div>
    {/* כרטיס 4 - נוחות שימוש (חדש!) */}
  <div className="bg-white rounded-3xl p-8 shadow-sm hover:shadow-xl transition-all duration-300 border border-slate-100 hover:-translate-y-1">
    <div className="w-14 h-14 rounded-2xl bg-amber-50 flex items-center justify-center mb-4">
      <span className="text-3xl">👆</span>
    </div>
    <h3 className="text-xl font-bold text-slate-800 mb-2">
      פשוט לשימוש
    </h3>
    <p className="text-slate-600 leading-relaxed">
      ממשק נקי וידידותי, מותאם לכל גיל - שימוש קל ואינטואיטיבי
    </p>
  </div>

        </div>
      </div>

    </div>
    </div>

  );
}