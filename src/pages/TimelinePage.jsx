import { useState, useEffect } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { getDocuments } from '../services/documentService'
import { getMembers } from '../services/familyService'
import Navbar from '../components/Navbar'

const TYPE_COLORS = {
  "בדיקות דם": "bg-red-100 border-red-200 text-red-600",
  "דימות": "bg-blue-100 border-blue-200 text-blue-600",
  "תרופות": "bg-purple-100 border-purple-200 text-purple-600",
  "סיכומי ביקורים": "bg-green-100 border-green-200 text-green-600",
  "הפניות": "bg-orange-100 border-orange-200 text-orange-600",
  "אחר": "bg-gray-100 border-gray-200 text-gray-500",
}

const TYPE_DOTS = {
  "בדיקות דם": "bg-red-400",
  "דימות": "bg-blue-400",
  "תרופות": "bg-purple-400",
  "סיכומי ביקורים": "bg-green-400",
  "הפניות": "bg-orange-400",
  "אחר": "bg-gray-400",
}

const TYPE_ICONS = {
  "בדיקות דם": "🩸", "דימות": "🔬", "תרופות": "💊",
  "סיכומי ביקורים": "📋", "הפניות": "📨", "אחר": "📄"
}

const HEBREW_MONTHS = ['ינואר','פברואר','מרץ','אפריל','מאי','יוני','יולי','אוגוסט','ספטמבר','אוקטובר','נובמבר','דצמבר']

function TimelinePage() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [documents, setDocuments] = useState([])
  const [loading, setLoading] = useState(true)
  const [activeFilter, setActiveFilter] = useState(null)
  const [members, setMembers] = useState([])
  const [activeMember, setActiveMember] = useState(null)
  const [activeMemberName, setActiveMemberName] = useState('')

  useEffect(() => {
    const params = new URLSearchParams(location.search)
    const memberParam = params.get('member')
    const nameParam = params.get('name')
    if (memberParam) { setActiveMember(memberParam); setActiveMemberName(nameParam || '') }

    const fetchAll = async () => {
      const [docs, membersList] = await Promise.all([getDocuments(user.uid), getMembers(user.uid)])
      setDocuments(docs.filter(d => d.date).sort((a, b) => new Date(b.date) - new Date(a.date)))
      setMembers(membersList)
      setLoading(false)
    }
    fetchAll()
  }, [user])

  const memberFiltered = (() => {
    if (!activeMember) return documents
    if (activeMember === 'self') return documents.filter(d => !d.memberId)
    return documents.filter(d => d.memberId === activeMember)
  })()

  const filtered = activeFilter ? memberFiltered.filter(d => d.type === activeFilter) : memberFiltered

  const grouped = filtered.reduce((acc, doc) => {
    const d = new Date(doc.date)
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`
    if (!acc[key]) acc[key] = { year: d.getFullYear(), month: d.getMonth(), docs: [] }
    acc[key].docs.push(doc)
    return acc
  }, {})

  const sortedGroups = Object.entries(grouped).sort((a, b) => b[0].localeCompare(a[0]))
  const allTypes = [...new Set(documents.map(d => d.type).filter(Boolean))]

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#F5F1EC] to-[#E8DED2]" dir="rtl">
      <Navbar />
      <div className="max-w-2xl mx-auto px-5 pt-8 pb-20">

        <div className="mb-6">
          <h1 className="text-2xl font-bold text-[#3A3A3A]">
            ציר זמן רפואי{activeMemberName ? ` — ${activeMemberName}` : ''}
          </h1>
          <p className="text-sm text-[#A89582] mt-0.5">{filtered.length} אירועים רפואיים</p>
        </div>

        {/* פילטר בני משפחה */}
        {members.length > 0 && (
          <div className="flex gap-2 flex-wrap mb-4">
            <button onClick={() => { setActiveMember(null); setActiveMemberName('') }}
              className={`px-3 py-1.5 rounded-full text-xs font-medium transition-all ${!activeMember ? 'bg-[#A89582] text-white' : 'border border-[#CBBBAA] text-[#3A3A3A] hover:bg-[#E8DED2]'}`}>
              הכל
            </button>
            <button onClick={() => { setActiveMember('self'); setActiveMemberName('') }}
              className={`px-3 py-1.5 rounded-full text-xs font-medium transition-all ${activeMember === 'self' ? 'bg-[#A89582] text-white' : 'border border-[#CBBBAA] text-[#3A3A3A] hover:bg-[#E8DED2]'}`}>
              שלי
            </button>
            {members.map(m => (
              <button key={m.id} onClick={() => { setActiveMember(m.id); setActiveMemberName(m.name) }}
                className={`px-3 py-1.5 rounded-full text-xs font-medium transition-all ${activeMember === m.id ? 'bg-[#A89582] text-white' : 'border border-[#CBBBAA] text-[#3A3A3A] hover:bg-[#E8DED2]'}`}>
                {m.name}
              </button>
            ))}
          </div>
        )}

        {/* פילטר סוגים */}
        {allTypes.length > 1 && (
          <div className="flex gap-2 flex-wrap mb-6">
            <button
              onClick={() => setActiveFilter(null)}
              className={`px-3 py-1.5 rounded-full text-xs font-medium transition-all ${
                !activeFilter ? 'bg-[#A89582] text-white' : 'border border-[#CBBBAA] text-[#3A3A3A] hover:bg-[#E8DED2]'
              }`}
            >הכל</button>
            {allTypes.map(type => (
              <button key={type}
                onClick={() => setActiveFilter(t => t === type ? null : type)}
                className={`px-3 py-1.5 rounded-full text-xs font-medium transition-all ${
                  activeFilter === type ? 'bg-[#A89582] text-white' : 'border border-[#CBBBAA] text-[#3A3A3A] hover:bg-[#E8DED2]'
                }`}
              >
                {TYPE_ICONS[type] || '📄'} {type}
              </button>
            ))}
          </div>
        )}

        {loading ? (
          <p className="text-center text-[#A89582] py-10">טוען...</p>
        ) : filtered.length === 0 ? (
          <div className="text-center py-16">
            <p className="text-4xl mb-3">📭</p>
            <p className="text-[#A89582]">אין מסמכים להצגה</p>
          </div>
        ) : (
          <div className="relative">
            {/* קו ציר הזמן */}
            <div className="absolute right-[7px] top-0 bottom-0 w-0.5 bg-[#CBBBAA]/50" />

            {sortedGroups.map(([key, group]) => (
              <div key={key} className="mb-8">
                {/* כותרת חודש */}
                <div className="flex items-center gap-3 mb-4 relative">
                  <div className="w-4 h-4 rounded-full bg-[#A89582] border-2 border-white shadow-sm flex-shrink-0 relative z-10" />
                  <h3 className="text-sm font-bold text-[#A89582]">
                    {HEBREW_MONTHS[group.month]} {group.year}
                  </h3>
                  <span className="text-xs text-[#A89582]/50">{group.docs.length} מסמכים</span>
                </div>

                {/* מסמכים בחודש */}
                <div className="mr-7 flex flex-col gap-3">
                  {group.docs.map(doc => (
                    <div
                      key={doc.id}
                      onClick={() => navigate('/category/' + encodeURIComponent(doc.type))}
                      className="relative flex items-start gap-3 cursor-pointer group"
                    >
                      {/* נקודה על הציר */}
                      <div className={`absolute -right-[25px] top-3.5 w-2.5 h-2.5 rounded-full flex-shrink-0 border-2 border-white ${TYPE_DOTS[doc.type] || 'bg-gray-400'}`} />

                      <div className="flex-1 bg-white/80 border border-[#CBBBAA] rounded-2xl px-4 py-3 hover:shadow-md hover:bg-white transition-all">
                        <div className="flex items-start justify-between gap-2">
                          <div className="flex-1 text-right">
                            <p className="text-sm font-semibold text-[#3A3A3A] leading-snug">{doc.name}</p>
                            {doc.notes && (
                              <p className="text-xs text-[#3A3A3A]/50 mt-0.5 line-clamp-1">{doc.notes}</p>
                            )}
                          </div>
                          <div className="flex flex-col items-end flex-shrink-0">
                            <span className={`text-[10px] px-2 py-0.5 rounded-full border ${TYPE_COLORS[doc.type] || TYPE_COLORS['אחר']}`}>
                              {TYPE_ICONS[doc.type] || '📄'} {doc.type}
                            </span>
                            <span className="text-[10px] text-[#A89582]/60 mt-1">{doc.date}</span>
                          </div>
                        </div>
                        {doc.subFolder && (
                          <span className="inline-block mt-1.5 text-[10px] bg-[#CBBBAA]/20 text-[#A89582] px-2 py-0.5 rounded-full">{doc.subFolder}</span>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

export default TimelinePage
