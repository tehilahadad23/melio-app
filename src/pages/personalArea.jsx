import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { FORUM_GROUPS } from '../services/forumService'
import Navbar from '../components/Navbar'

const COMMUNITY_KEYWORDS = {
  pregnancy: ['היריון', 'הריון', 'בהריון', 'בהיריון', 'pregnant', 'לידה', 'שליש', 'שבוע להריון'],
  ivf: ['ivf', 'הפריה', 'פוריות', 'הפריה חוץ', 'טיפולי פוריות', 'הזרעה', 'שחלות'],
  diabetes: ['סוכרת', 'דיאבטס', 'אינסולין', 'diabetes', 'גלוקוז'],
  cancer: ['סרטן', 'כימו', 'כימותרפיה', 'אונקו', 'cancer', 'גידול', 'ביופסיה', 'קרינה'],
  heart: ['לב', 'קרדיו', 'לחץ דם', 'עורקים', 'מסתמים', 'heart', 'אוטם'],
  mental: ['דיכאון', 'חרדה', 'פסיכ', 'נפש', 'mental', 'פאניקה', 'ptsd', 'טראומה', 'ocd'],
  chronic: ['כאב כרוני', 'פיברומיאלגיה', 'כרוני', 'chronic', 'ארתריט', 'דלקת מפרקים', 'לופוס'],
}

const detectCommunities = (profile) => {
  const text = [
    profile.currentStatus || '',
    profile.chronicConditions || '',
    profile.medications || '',
    profile.surgeries || '',
  ].join(' ').toLowerCase()

  return Object.entries(COMMUNITY_KEYWORDS)
    .filter(([, keywords]) => keywords.some(kw => text.includes(kw.toLowerCase())))
    .map(([id]) => id)
}

const Field = ({ label, field, type, profile, editing, onChange }) => (
  <div className="mb-4 text-right">
    <p className="text-[#A89582] text-xs font-medium mb-1">{label}</p>
    {editing ? (
      <input
        type={type || 'text'}
        value={profile[field] || ''}
        onChange={(e) => onChange(field, e.target.value)}
        className="w-full border border-[#CBBBAA] rounded-2xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#A89582] bg-white/60 transition-all"
      />
    ) : (
      <p className="text-[#3A3A3A] text-sm border-b border-[#CBBBAA]/30 pb-1">{profile[field] || '—'}</p>
    )}
  </div>
)

const SectionCard = ({ icon, title, children }) => (
  <div className="bg-white/80 border border-[#CBBBAA] rounded-[25px] shadow-sm px-6 py-5 mb-4">
    <h3 className="text-[#A89582] font-bold text-sm mb-4 flex items-center gap-2">
      <span className="text-lg">{icon}</span> {title}
    </h3>
    {children}
  </div>
)

function PersonalArea() {
  const navigate = useNavigate()
  const [profile, setProfile] = useState(() => {
    const saved = localStorage.getItem('personalProfile')
    return saved ? JSON.parse(saved) : {
      firstName: '', lastName: '', birthDate: '', bloodType: '',
      allergies: '', familyDoctor: '', insurance: '', phone: '',
      emergencyContact: '', chronicConditions: '', medications: '', surgeries: '',
      currentStatus: '', communities: []
    }
  })
  const [editing, setEditing] = useState(false)
  const [saved, setSaved] = useState(false)

  const handleChange = (field, value) => setProfile(prev => ({ ...prev, [field]: value }))

  const toggleCommunity = (id) => {
    setProfile(prev => {
      const current = prev.communities || []
      const updated = current.includes(id) ? current.filter(c => c !== id) : [...current, id]
      return { ...prev, communities: updated }
    })
  }

  const handleSave = () => {
    const detected = detectCommunities(profile)
    const merged = [...new Set([...(profile.communities || []), ...detected])]
    const updated = { ...profile, communities: merged }
    localStorage.setItem('personalProfile', JSON.stringify(updated))
    setProfile(updated)
    setEditing(false)
    setSaved(true)
    setTimeout(() => setSaved(false), 2500)
  }

  const detectedNow = detectCommunities(profile)

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#F5F1EC] to-[#E8DED2]" dir="rtl">
      <Navbar />

      <div className="max-w-2xl mx-auto px-5 py-8">

        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-bold text-[#3A3A3A]">האזור האישי שלי</h1>
            <p className="text-sm text-[#A89582] mt-0.5">פרטים רפואיים ואישיים</p>
          </div>
          <div className="flex gap-2">
            {editing ? (
              <>
                <button onClick={handleSave}
                  className="bg-gradient-to-r from-[#A89582] to-[#8f7d6d] text-white px-5 py-2 rounded-full text-sm font-semibold hover:shadow-md transition-all">
                  שמור
                </button>
                <button onClick={() => setEditing(false)}
                  className="border border-[#CBBBAA] text-[#3A3A3A] px-5 py-2 rounded-full text-sm font-semibold hover:bg-[#E8DED2] transition-colors">
                  ביטול
                </button>
              </>
            ) : (
              <button onClick={() => setEditing(true)}
                className="bg-gradient-to-r from-[#A89582] to-[#8f7d6d] text-white px-5 py-2 rounded-full text-sm font-semibold hover:shadow-md transition-all">
                עריכה
              </button>
            )}
          </div>
        </div>

        {saved && (
          <div className="bg-green-50 border border-green-200 rounded-2xl px-4 py-3 mb-5 text-center text-green-600 text-sm">
            ✅ נשמר בהצלחה!
            {detectedNow.length > 0 && (
              <span className="block text-xs text-green-500 mt-0.5">
                זוהו {detectedNow.length} קהילות רלוונטיות אוטומטית
              </span>
            )}
          </div>
        )}

        <SectionCard icon="👤" title="פרטים אישיים">
          <div className="grid grid-cols-2 gap-x-6">
            <Field label="שם פרטי" field="firstName" profile={profile} editing={editing} onChange={handleChange} />
            <Field label="שם משפחה" field="lastName" profile={profile} editing={editing} onChange={handleChange} />
            <Field label="תאריך לידה" field="birthDate" type="date" profile={profile} editing={editing} onChange={handleChange} />
            <Field label="טלפון" field="phone" profile={profile} editing={editing} onChange={handleChange} />
          </div>
          <Field label="איש קשר לחירום" field="emergencyContact" profile={profile} editing={editing} onChange={handleChange} />
        </SectionCard>

        <SectionCard icon="🏥" title="מידע רפואי">
          <div className="mb-4 text-right">
            <p className="text-[#A89582] text-xs font-medium mb-1">מצב נוכחי</p>
            {editing ? (
              <input
                type="text"
                placeholder='לדוגמה: "אני בהריון", "מטופלת בסוכרת", "טיפולי IVF"'
                value={profile.currentStatus || ''}
                onChange={(e) => handleChange('currentStatus', e.target.value)}
                className="w-full border border-[#CBBBAA] rounded-2xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#A89582] bg-white/60 transition-all"
              />
            ) : (
              <p className="text-[#3A3A3A] text-sm border-b border-[#CBBBAA]/30 pb-1">{profile.currentStatus || '—'}</p>
            )}
            {editing && detectedNow.length > 0 && (
              <p className="text-xs text-[#A89582] mt-1.5">
                זוהו אוטומטית: {detectedNow.map(id => FORUM_GROUPS.find(g => g.id === id)?.label).join(', ')}
              </p>
            )}
          </div>
          <div className="grid grid-cols-2 gap-x-6">
            <Field label="קבוצת דם" field="bloodType" profile={profile} editing={editing} onChange={handleChange} />
            <Field label="אלרגיות" field="allergies" profile={profile} editing={editing} onChange={handleChange} />
          </div>
          <Field label="מחלות כרוניות" field="chronicConditions" profile={profile} editing={editing} onChange={handleChange} />
          <Field label="תרופות קבועות" field="medications" profile={profile} editing={editing} onChange={handleChange} />
          <Field label="ניתוחים" field="surgeries" profile={profile} editing={editing} onChange={handleChange} />
        </SectionCard>

        <SectionCard icon="💊" title="ביטוח ורופאים">
          <div className="grid grid-cols-2 gap-x-6">
            <Field label="רופא משפחה" field="familyDoctor" profile={profile} editing={editing} onChange={handleChange} />
            <Field label="קופת חולים / ביטוח" field="insurance" profile={profile} editing={editing} onChange={handleChange} />
          </div>
        </SectionCard>

        {/* קהילות */}
        <SectionCard icon="💬" title="הקהילות שלי">
          {(profile.communities || []).length === 0 ? (
            <p className="text-sm text-[#3A3A3A]/50 text-right">
              מלאי את שדה "מצב נוכחי" ושמרי — הקהילות יזוהו אוטומטית
            </p>
          ) : (
            <>
              <p className="text-xs text-[#A89582] mb-3">הקהילות זוהו לפי הפרופיל שלך. ניתן להסיר ידנית.</p>
              <div className="flex flex-wrap gap-2">
                {(profile.communities || []).map(id => {
                  const group = FORUM_GROUPS.find(g => g.id === id)
                  if (!group) return null
                  const isAutoDetected = detectedNow.includes(id)
                  return (
                    <div key={id} className="flex items-center gap-1.5 bg-[#A89582]/15 border border-[#A89582]/40 text-[#A89582] px-3 py-1.5 rounded-full text-sm">
                      <span>{group.icon}</span>
                      <span className="font-medium">{group.label}</span>
                      {isAutoDetected && <span className="text-[10px] bg-[#A89582]/20 px-1.5 py-0.5 rounded-full">אוטומטי</span>}
                      {editing && (
                        <button onClick={() => toggleCommunity(id)} className="text-[#A89582]/60 hover:text-red-400 transition-colors mr-1">✕</button>
                      )}
                    </div>
                  )
                })}
              </div>
              {editing && (
                <div className="mt-3">
                  <p className="text-xs text-[#A89582]/70 mb-2">הוסיפי קהילה ידנית:</p>
                  <div className="flex flex-wrap gap-2">
                    {FORUM_GROUPS.filter(g => !(profile.communities || []).includes(g.id)).map(group => (
                      <button key={group.id} onClick={() => toggleCommunity(group.id)}
                        className="text-xs border border-[#CBBBAA] text-[#3A3A3A]/60 px-3 py-1.5 rounded-full hover:border-[#A89582] hover:text-[#A89582] transition-all">
                        + {group.icon} {group.label}
                      </button>
                    ))}
                  </div>
                </div>
              )}
              <button onClick={() => navigate('/forum')}
                className="mt-4 text-sm text-[#A89582] hover:text-[#8f7d6d] underline transition-colors">
                עבור לפורום שלי ←
              </button>
            </>
          )}
        </SectionCard>

      </div>
    </div>
  )
}

export default PersonalArea
