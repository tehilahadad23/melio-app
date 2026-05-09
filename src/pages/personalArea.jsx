import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { FORUM_GROUPS } from '../services/forumService'
import Navbar from '../components/Navbar'

const Field = ({ label, field, type, profile, editing, onChange }) => (
  <div className="mb-4 text-right">
    <p className="text-[#A89582] text-xs font-medium mb-1">{label}</p>
    {editing ? (
      <input
        type={type || 'text'}
        value={profile[field]}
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
      communities: []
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
    localStorage.setItem('personalProfile', JSON.stringify(profile))
    setEditing(false)
    setSaved(true)
    setTimeout(() => setSaved(false), 2000)
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#F5F1EC] to-[#E8DED2]" dir="rtl">
      <Navbar />

      <div className="max-w-2xl mx-auto px-5 py-8">

        {/* כותרת הדף */}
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
                  💾 שמור
                </button>
                <button onClick={() => setEditing(false)}
                  className="border border-[#CBBBAA] text-[#3A3A3A] px-5 py-2 rounded-full text-sm font-semibold hover:bg-[#E8DED2] transition-colors">
                  ביטול
                </button>
              </>
            ) : (
              <button onClick={() => setEditing(true)}
                className="bg-gradient-to-r from-[#A89582] to-[#8f7d6d] text-white px-5 py-2 rounded-full text-sm font-semibold hover:shadow-md transition-all">
                ✏️ עריכה
              </button>
            )}
          </div>
        </div>

        {saved && (
          <div className="bg-green-50 border border-green-200 rounded-2xl px-4 py-3 mb-5 text-center text-green-600 text-sm">
            ✅ נשמר בהצלחה!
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

        <SectionCard icon="💬" title="קהילות רלוונטיות">
          <p className="text-xs text-[#A89582] mb-4">בחרי את הקהילות שרלוונטיות עבורך — תקבלי גישה רק אליהן בפורום</p>
          <div className="grid grid-cols-2 gap-3">
            {FORUM_GROUPS.map(group => {
              const selected = (profile.communities || []).includes(group.id)
              return (
                <button
                  key={group.id}
                  type="button"
                  onClick={() => editing && toggleCommunity(group.id)}
                  className={`flex items-center gap-2 px-4 py-3 rounded-2xl border text-sm text-right transition-all ${
                    selected
                      ? 'bg-[#A89582]/20 border-[#A89582] text-[#A89582] font-medium'
                      : 'border-[#CBBBAA] text-[#3A3A3A]/60'
                  } ${editing ? 'cursor-pointer hover:border-[#A89582]' : 'cursor-default'}`}
                >
                  <span>{group.icon}</span>
                  <span>{group.label}</span>
                  {selected && <span className="mr-auto text-xs">✓</span>}
                </button>
              )
            })}
          </div>
          {(profile.communities || []).length > 0 && (
            <button
              onClick={() => navigate('/forum')}
              className="mt-4 text-sm text-[#A89582] hover:text-[#8f7d6d] underline transition-colors"
            >
              עבור לפורום שלי ←
            </button>
          )}
        </SectionCard>

      </div>
    </div>
  )
}

export default PersonalArea
