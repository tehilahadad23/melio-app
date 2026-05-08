import { useNavigate } from 'react-router-dom'

function HomePage() {
  const navigate = useNavigate()

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#F5F1EC] to-[#E8DED2]" dir="rtl">

      {/* הירו */}
      <div className="max-w-6xl mx-auto px-6 pt-16 pb-20">
        <div className="grid lg:grid-cols-2 gap-16 items-center">

          {/* צד טקסט */}
          <div className="text-center lg:text-right">
            <div className="inline-flex items-center gap-2 bg-[#CBBBAA]/30 text-[#A89582] px-4 py-1.5 rounded-full text-xs font-medium mb-6 border border-[#CBBBAA]">
              <span className="w-1.5 h-1.5 bg-[#A89582] rounded-full"></span>
              התיק הרפואי הדיגיטלי שלך
            </div>

            <h1 className="text-6xl lg:text-8xl font-bold text-[#A89582] mb-4 tracking-tight">
              Melio
            </h1>

            <h2 className="text-2xl lg:text-3xl font-semibold text-[#3A3A3A] mb-6 leading-tight">
              ניהול חכם של המידע<br />הרפואי שלך
            </h2>

            <p className="text-base text-[#3A3A3A]/60 leading-relaxed mb-10 max-w-xl mx-auto lg:mr-0">
              Melio מאפשרת לך לרכז, לארגן ולנהל את כל המסמכים הרפואיים שלך במקום אחד מאובטח.
              ממשק פשוט וידידותי, המתאים לכל גיל.
            </p>

            <button
              onClick={() => navigate('/login')}
              className="bg-gradient-to-r from-[#A89582] to-[#8f7d6d] text-white text-base font-semibold px-10 py-3.5 rounded-full shadow-md hover:shadow-lg hover:scale-105 transition-all duration-200"
            >
              כניסה לאזור אישי ←
            </button>

            <p className="text-xs text-[#A89582]/50 mt-5 tracking-wide">
              פלטפורמה מאובטחת לניהול מידע רפואי אישי
            </p>
          </div>

          {/* צד ויזואלי — מסך מדומה */}
          <div className="relative flex items-center justify-center">
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="w-80 h-80 rounded-full bg-[#CBBBAA]/20"></div>
            </div>

            <div className="relative bg-white/80 border border-[#CBBBAA] rounded-[30px] shadow-xl w-72 z-10">
              <div className="flex items-center justify-between px-5 py-4 border-b border-[#CBBBAA]/50">
                <div className="flex gap-1.5">
                  <div className="w-2.5 h-2.5 rounded-full bg-[#CBBBAA]"></div>
                  <div className="w-2.5 h-2.5 rounded-full bg-[#CBBBAA]"></div>
                  <div className="w-2.5 h-2.5 rounded-full bg-[#CBBBAA]"></div>
                </div>
                <span className="text-xs text-[#A89582] font-semibold">Melio</span>
              </div>

              <div className="p-4 space-y-2.5">
                {[
                  { label: 'בדיקות דם', time: 'לפני 3 ימים' },
                  { label: 'מרשם', time: 'לפני שבוע' },
                  { label: 'סיכום ביקור', time: 'לפני שבועיים' },
                ].map(item => (
                  <div key={item.label} className="flex items-center justify-between p-3 rounded-2xl bg-[#F5F1EC] border border-[#CBBBAA]/40">
                    <div className="w-8 h-8 rounded-full bg-[#CBBBAA] flex items-center justify-center text-sm">📄</div>
                    <div className="flex-1 text-right mr-3">
                      <p className="text-xs font-semibold text-[#3A3A3A]">{item.label}</p>
                      <p className="text-xs text-[#A89582]/60">{item.time}</p>
                    </div>
                  </div>
                ))}
              </div>

              <div className="px-4 py-3 border-t border-[#CBBBAA]/50">
                <div className="w-full h-1.5 bg-[#E8DED2] rounded-full">
                  <div className="w-2/3 h-1.5 bg-[#A89582] rounded-full"></div>
                </div>
                <p className="text-xs text-[#A89582]/60 mt-1.5 text-center">3 מתוך 12 מסמכים</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* כרטיסי פיצ'רים */}
      <div className="max-w-5xl mx-auto px-6 pb-20">
        <div className="text-center mb-10">
          <h2 className="text-2xl font-bold text-[#3A3A3A]">המערכת שלנו</h2>
          <div className="w-12 h-0.5 bg-[#A89582] mx-auto mt-3"></div>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-5">
          {[
            { icon: '📂', title: 'ארגון אוטומטי', desc: 'המערכת מסווגת אוטומטית את המסמכים לפי קטגוריות ותאריכים' },
            { icon: '🔒', title: 'אבטחת מידע', desc: 'אחסון מוצפן בענן עם גיבויים אוטומטיים והרשאות גישה אישיות' },
            { icon: '🤖', title: 'זיהוי חכם', desc: 'ניתוח אוטומטי של מסמכים והפקת תובנות בשפה מובנת' },
            { icon: '✨', title: 'פשוט לשימוש', desc: 'ממשק נקי וידידותי, מותאם לכל גיל — שימוש קל ואינטואיטיבי' },
          ].map(card => (
            <div key={card.title} className="bg-white/75 border border-[#CBBBAA] rounded-[25px] p-6 hover:shadow-md hover:-translate-y-1 transition-all duration-300">
              <div className="w-12 h-12 rounded-full bg-[#CBBBAA]/30 flex items-center justify-center text-2xl mb-4">
                {card.icon}
              </div>
              <h3 className="text-base font-bold text-[#3A3A3A] mb-2">{card.title}</h3>
              <p className="text-[#3A3A3A]/60 text-sm leading-relaxed">{card.desc}</p>
            </div>
          ))}
        </div>
      </div>

    </div>
  )
}

export default HomePage
