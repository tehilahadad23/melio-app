import { useNavigate } from 'react-router-dom'

function HomePage() {
  const navigate = useNavigate()

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-50 via-white to-slate-50" dir="rtl">

      {/* סרגל נגישות */}
      <div className="flex justify-end gap-2 p-4 max-w-7xl mx-auto">
        <button className="w-9 h-9 rounded-full bg-white shadow-sm hover:shadow-md transition-shadow text-slate-500 text-sm font-medium border border-slate-100">
          א+
        </button>
        <button className="w-9 h-9 rounded-full bg-white shadow-sm hover:shadow-md transition-shadow text-slate-500 text-sm font-medium border border-slate-100">
          א-
        </button>
        <button className="w-9 h-9 rounded-full bg-white shadow-sm hover:shadow-md transition-shadow text-slate-500 border border-slate-100 text-sm">
          🌙
        </button>
      </div>

      {/* אזור הירו */}
      <div className="max-w-7xl mx-auto px-6 pt-8 pb-20">
        <div className="grid lg:grid-cols-2 gap-16 items-center">

          {/* צד טקסט */}
          <div className="text-center lg:text-right">

            <div className="inline-flex items-center gap-2 bg-teal-50 text-teal-700 px-4 py-1.5 rounded-full text-xs font-medium mb-6 border border-teal-100">
              <span className="w-1.5 h-1.5 bg-teal-500 rounded-full"></span>
              התיק הרפואי הדיגיטלי שלך
            </div>

            <h1 className="text-5xl lg:text-7xl font-bold text-slate-900 mb-4 tracking-tight">
              Melio
            </h1>

            <h2 className="text-2xl lg:text-3xl font-semibold text-teal-700 mb-6 leading-tight">
              ניהול חכם של המידע<br/>
              הרפואי שלך
            </h2>

            <p className="text-base text-slate-500 leading-relaxed mb-10 max-w-xl mx-auto lg:mr-0">
              Melio מאפשרת לך לרכז, לארגן ולנהל את כל המסמכים הרפואיים שלך במקום אחד מאובטח.
              ממשק פשוט וידידותי, המתאים לכל גיל - גישה מהירה וזמינות בכל עת ובכל מקום.
            </p>

            <button
              onClick={() => navigate('/login')}
              className="bg-teal-600 text-white text-base font-semibold px-10 py-3.5 rounded-xl shadow-md hover:bg-teal-700 hover:shadow-lg transition-all duration-200"
            >
              כניסה לאזור אישי ←
            </button>

            <p className="text-xs text-slate-400 mt-5 tracking-wide">
              פלטפורמה מאובטחת לניהול מידע רפואי אישי
            </p>
          </div>

          {/* צד ויזואלי - מסך מדומה מקצועי */}
          <div className="relative flex items-center justify-center">

            {/* רקע עדין */}
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="w-80 h-80 rounded-full bg-teal-50 opacity-60"></div>
            </div>

            {/* המסך המרכזי */}
            <div className="relative bg-white rounded-2xl shadow-xl w-72 border border-slate-100 z-10">

              {/* כותרת המסך */}
              <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100">
                <div className="flex gap-1.5">
                  <div className="w-2.5 h-2.5 rounded-full bg-slate-200"></div>
                  <div className="w-2.5 h-2.5 rounded-full bg-slate-200"></div>
                  <div className="w-2.5 h-2.5 rounded-full bg-slate-200"></div>
                </div>
                <span className="text-xs text-slate-400 font-medium">Melio</span>
              </div>

              {/* תוכן המסך */}
              <div className="p-4 space-y-2.5">

                <div className="flex items-center justify-between p-3 rounded-lg bg-slate-50 border border-slate-100">
                  <div className="w-8 h-8 rounded-lg bg-teal-600 flex items-center justify-center">
                    <div className="w-3 h-3 border-2 border-white rounded-sm"></div>
                  </div>
                  <div className="flex-1 text-right mr-3">
                    <p className="text-xs font-semibold text-slate-700">בדיקות דם</p>
                    <p className="text-xs text-slate-400">לפני 3 ימים</p>
                  </div>
                </div>

                <div className="flex items-center justify-between p-3 rounded-lg bg-slate-50 border border-slate-100">
                  <div className="w-8 h-8 rounded-lg bg-teal-500 flex items-center justify-center">
                    <div className="w-3 h-3 border-2 border-white rounded-sm"></div>
                  </div>
                  <div className="flex-1 text-right mr-3">
                    <p className="text-xs font-semibold text-slate-700">מרשם</p>
                    <p className="text-xs text-slate-400">לפני שבוע</p>
                  </div>
                </div>

                <div className="flex items-center justify-between p-3 rounded-lg bg-slate-50 border border-slate-100">
                  <div className="w-8 h-8 rounded-lg bg-cyan-600 flex items-center justify-center">
                    <div className="w-3 h-3 border-2 border-white rounded-sm"></div>
                  </div>
                  <div className="flex-1 text-right mr-3">
                    <p className="text-xs font-semibold text-slate-700">סיכום ביקור</p>
                    <p className="text-xs text-slate-400">לפני שבועיים</p>
                  </div>
                </div>

              </div>

              {/* פס תחתון */}
              <div className="px-4 py-3 border-t border-slate-100">
                <div className="w-full h-1.5 bg-slate-100 rounded-full">
                  <div className="w-2/3 h-1.5 bg-teal-500 rounded-full"></div>
                </div>
                <p className="text-xs text-slate-400 mt-1.5 text-center">3 מתוך 12 מסמכים</p>
              </div>
            </div>

            {/* אלמנטים דקורטיביים - קטנים ועדינים */}
            <div className="absolute top-6 right-4 w-10 h-10 bg-white rounded-xl shadow-md border border-slate-100 flex items-center justify-center">
              <div className="w-4 h-4 border-2 border-teal-500 rounded-sm"></div>
            </div>
            <div className="absolute bottom-10 left-4 w-10 h-10 bg-white rounded-xl shadow-md border border-slate-100 flex items-center justify-center">
              <div className="w-4 h-4 border-2 border-teal-400 rounded-full"></div>
            </div>
            <div className="absolute top-24 left-8 w-8 h-8 bg-teal-50 rounded-lg border border-teal-100"></div>

          </div>
        </div>
      </div>

      {/* כרטיסי פיצ'רים */}
      <div className="max-w-6xl mx-auto px-6 pb-20">

        <div className="text-center mb-10">
          <h2 className="text-2xl font-bold text-slate-800">המערכת שלנו</h2>
          <div className="w-12 h-0.5 bg-teal-500 mx-auto mt-3"></div>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-5">

          <div className="bg-white rounded-2xl p-6 border border-slate-100 hover:shadow-md transition-all duration-300 hover:-translate-y-0.5">
            <div className="w-10 h-10 rounded-xl bg-teal-50 flex items-center justify-center mb-4 border border-teal-100">
              <div className="w-4 h-4 border-2 border-teal-600 rounded-sm"></div>
            </div>
            <h3 className="text-base font-bold text-slate-800 mb-2">ארגון אוטומטי</h3>
            <p className="text-slate-500 text-sm leading-relaxed">
              המערכת מסווגת אוטומטית את המסמכים לפי קטגוריות ותאריכים
            </p>
          </div>

          <div className="bg-white rounded-2xl p-6 border border-slate-100 hover:shadow-md transition-all duration-300 hover:-translate-y-0.5">
            <div className="w-10 h-10 rounded-xl bg-teal-50 flex items-center justify-center mb-4 border border-teal-100">
              <div className="w-4 h-4 border-2 border-teal-600 rounded-full"></div>
            </div>
            <h3 className="text-base font-bold text-slate-800 mb-2">אבטחת מידע מתקדמת</h3>
            <p className="text-slate-500 text-sm leading-relaxed">
              אחסון מוצפן בענן עם גיבויים אוטומטיים והרשאות גישה אישיות
            </p>
          </div>

          <div className="bg-white rounded-2xl p-6 border border-slate-100 hover:shadow-md transition-all duration-300 hover:-translate-y-0.5">
            <div className="w-10 h-10 rounded-xl bg-teal-50 flex items-center justify-center mb-4 border border-teal-100">
              <div className="w-5 h-3 border-2 border-teal-600 rounded-sm relative">
                <div className="absolute -top-1 right-1 w-1.5 h-1.5 bg-teal-600 rounded-full"></div>
              </div>
            </div>
            <h3 className="text-base font-bold text-slate-800 mb-2">זיהוי חכם</h3>
            <p className="text-slate-500 text-sm leading-relaxed">
              ניתוח אוטומטי של מסמכים והפקת תובנות בשפה מובנת
            </p>
          </div>

          <div className="bg-white rounded-2xl p-6 border border-slate-100 hover:shadow-md transition-all duration-300 hover:-translate-y-0.5">
            <div className="w-10 h-10 rounded-xl bg-teal-50 flex items-center justify-center mb-4 border border-teal-100">
              <div className="flex gap-0.5">
                <div className="w-1 h-4 bg-teal-600 rounded-full"></div>
                <div className="w-1 h-3 bg-teal-400 rounded-full mt-auto"></div>
                <div className="w-1 h-4 bg-teal-600 rounded-full"></div>
              </div>
            </div>
            <h3 className="text-base font-bold text-slate-800 mb-2">פשוט לשימוש</h3>
            <p className="text-slate-500 text-sm leading-relaxed">
              ממשק נקי וידידותי, מותאם לכל גיל - שימוש קל ואינטואיטיבי
            </p>
          </div>

        </div>
      </div>

    </div>
  )
}

export default HomePage