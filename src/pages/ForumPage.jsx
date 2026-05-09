import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { FORUM_GROUPS, getPostCounts } from '../services/forumService'
import Navbar from '../components/Navbar'

function ForumPage() {
  const navigate = useNavigate()
  const [counts, setCounts] = useState({})

  const profile = (() => {
    try { return JSON.parse(localStorage.getItem('personalProfile') || '{}') } catch { return {} }
  })()

  const userCommunities = profile.communities || []
  const visibleGroups = userCommunities.length > 0
    ? FORUM_GROUPS.filter(g => userCommunities.includes(g.id))
    : FORUM_GROUPS

  useEffect(() => {
    getPostCounts().then(setCounts)
  }, [])

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#F5F1EC] to-[#E8DED2]" dir="rtl">
      <Navbar />
      <div className="flex flex-col items-center px-5 pt-8 pb-20">

        <div className="w-full max-w-2xl mb-6 text-right">
          <h1 className="text-2xl font-bold text-[#3A3A3A]">הקהילה שלי</h1>
          <p className="text-sm text-[#A89582] mt-0.5">שיתוף אנונימי עם אנשים שחווים את אותו תהליך</p>
        </div>

        {userCommunities.length === 0 && (
          <div className="w-full max-w-2xl bg-[#CBBBAA]/20 border border-[#CBBBAA]/50 rounded-2xl px-5 py-4 mb-6 flex items-center justify-between gap-4">
            <p className="text-sm text-[#A89582] text-right">טרם בחרת קהילות רלוונטיות לפרופיל שלך</p>
            <button
              onClick={() => navigate('/personal')}
              className="flex-shrink-0 bg-[#A89582] text-white px-4 py-2 rounded-full text-xs font-medium hover:bg-[#8f7d6d] transition-colors"
            >
              הגדרי עכשיו
            </button>
          </div>
        )}

        <div className="w-full max-w-2xl bg-[#CBBBAA]/10 border border-[#CBBBAA]/30 rounded-2xl px-5 py-3 mb-7 text-xs text-[#A89582]/80 text-right">
          כל הפוסטים אנונימיים לחלוטין · התוכן נבדק אוטומטית לפני פרסום
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 gap-5 w-full max-w-2xl">
          {visibleGroups.map(group => (
            <div
              key={group.id}
              onClick={() => navigate('/forum/' + group.id)}
              className="bg-white/80 border border-[#CBBBAA] rounded-[25px] p-5 text-center cursor-pointer hover:bg-[#E8DED2] hover:scale-105 transition-all shadow-sm"
            >
              <div className="text-3xl mb-2">{group.icon}</div>
              <p className="font-semibold text-[#3A3A3A] text-sm mb-1">{group.label}</p>
              <p className="text-xs text-[#A89582]">{counts[group.id] || 0} פוסטים</p>
            </div>
          ))}
        </div>

        {userCommunities.length > 0 && (
          <button
            onClick={() => navigate('/personal')}
            className="mt-8 text-xs text-[#A89582]/60 hover:text-[#A89582] transition-colors"
          >
            עריכת הקהילות שלי ←
          </button>
        )}

      </div>
    </div>
  )
}

export default ForumPage
