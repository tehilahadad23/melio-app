import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { getMembers, addMember, deleteMember, RELATIONS } from '../services/familyService'
import Navbar from '../components/Navbar'

const RELATION_ICONS = {
  'בן/בת זוג': '💑', 'בן': '👦', 'בת': '👧',
  'אב': '👨', 'אם': '👩', 'אח': '🧑', 'אחות': '🧑',
  'סבא': '👴', 'סבתא': '👵', 'אחר': '👤'
}

function FamilyPage() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const [members, setMembers] = useState([])
  const [showForm, setShowForm] = useState(false)
  const [form, setForm] = useState({ name: '', relation: '', birthDate: '', notes: '' })
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    getMembers(user.uid).then(setMembers)
  }, [user])

  const handleAdd = async () => {
    if (!form.name || !form.relation) { alert('אנא מלאי שם ויחס'); return }
    setSaving(true)
    await addMember(user.uid, form)
    const updated = await getMembers(user.uid)
    setMembers(updated)
    setForm({ name: '', relation: '', birthDate: '', notes: '' })
    setShowForm(false)
    setSaving(false)
  }

  const handleDelete = async (id) => {
    if (!window.confirm('למחוק את בן/בת המשפחה?')) return
    await deleteMember(id)
    setMembers(prev => prev.filter(m => m.id !== id))
  }

  const inputClass = "w-full border border-[#CBBBAA] rounded-2xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#A89582] bg-white/60 transition-all"

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#F5F1EC] to-[#E8DED2]" dir="rtl">
      <Navbar />
      <div className="max-w-2xl mx-auto px-5 pt-8 pb-20">

        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-bold text-[#3A3A3A]">בני המשפחה שלי</h1>
            <p className="text-sm text-[#A89582] mt-0.5">ניהול רשומות רפואיות עבור המשפחה</p>
          </div>
          <button
            onClick={() => setShowForm(v => !v)}
            className="bg-gradient-to-r from-[#A89582] to-[#8f7d6d] text-white px-5 py-2 rounded-full text-sm font-semibold hover:shadow-md transition-all"
          >
            + הוסף
          </button>
        </div>

        {/* טופס הוספה */}
        {showForm && (
          <div className="bg-white/80 border border-[#CBBBAA] rounded-[25px] px-6 py-5 mb-6 shadow-sm">
            <h3 className="font-bold text-[#A89582] mb-4 text-sm">הוספת בן/בת משפחה</h3>
            <div className="grid grid-cols-2 gap-4 mb-4">
              <div>
                <label className="text-xs text-[#A89582] font-medium block mb-1">שם *</label>
                <input placeholder="שם מלא" value={form.name}
                  onChange={e => setForm(p => ({ ...p, name: e.target.value }))} className={inputClass} />
              </div>
              <div>
                <label className="text-xs text-[#A89582] font-medium block mb-1">קשר משפחתי *</label>
                <select value={form.relation}
                  onChange={e => setForm(p => ({ ...p, relation: e.target.value }))} className={inputClass}>
                  <option value="">בחרי</option>
                  {RELATIONS.map(r => <option key={r} value={r}>{r}</option>)}
                </select>
              </div>
              <div>
                <label className="text-xs text-[#A89582] font-medium block mb-1">תאריך לידה</label>
                <input type="date" value={form.birthDate}
                  onChange={e => setForm(p => ({ ...p, birthDate: e.target.value }))} className={inputClass} />
              </div>
              <div>
                <label className="text-xs text-[#A89582] font-medium block mb-1">הערות</label>
                <input placeholder="מחלות, אלרגיות..." value={form.notes}
                  onChange={e => setForm(p => ({ ...p, notes: e.target.value }))} className={inputClass} />
              </div>
            </div>
            <div className="flex gap-3">
              <button onClick={handleAdd} disabled={saving}
                className="bg-gradient-to-r from-[#A89582] to-[#8f7d6d] text-white px-6 py-2 rounded-full text-sm font-semibold hover:shadow-md transition-all disabled:opacity-50">
                שמור
              </button>
              <button onClick={() => setShowForm(false)}
                className="border border-[#CBBBAA] text-[#3A3A3A] px-6 py-2 rounded-full text-sm font-semibold hover:bg-[#E8DED2] transition-colors">
                ביטול
              </button>
            </div>
          </div>
        )}

        {/* רשימת בני משפחה */}
        {members.length === 0 ? (
          <div className="text-center py-16">
            <p className="text-5xl mb-3">👨‍👩‍👧‍👦</p>
            <p className="text-[#A89582] font-medium mb-1">אין בני משפחה עדיין</p>
            <p className="text-sm text-[#3A3A3A]/40">הוסיפי בן/בת משפחה כדי לנהל את הרשומות שלהם</p>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-4">
            {members.map(member => {
              const age = member.birthDate
                ? Math.floor((Date.now() - new Date(member.birthDate)) / (365.25 * 24 * 3600 * 1000))
                : null
              return (
                <div key={member.id}
                  className="bg-white/80 border border-[#CBBBAA] rounded-[25px] p-5 shadow-sm hover:shadow-md transition-shadow">
                  <div className="text-3xl mb-2 text-center">{RELATION_ICONS[member.relation] || '👤'}</div>
                  <h3 className="font-bold text-[#3A3A3A] text-center mb-0.5">{member.name}</h3>
                  <p className="text-xs text-[#A89582] text-center mb-3">
                    {member.relation}{age !== null ? ` · גיל ${age}` : ''}
                  </p>
                  {member.notes && (
                    <p className="text-xs text-[#3A3A3A]/50 text-center mb-3 line-clamp-2">{member.notes}</p>
                  )}
                  <div className="flex flex-col gap-2">
                    <button
                      onClick={() => navigate('/documents?member=' + member.id + '&name=' + encodeURIComponent(member.name))}
                      className="w-full bg-gradient-to-r from-[#A89582] to-[#8f7d6d] text-white py-2 rounded-full text-xs font-medium hover:shadow-sm transition-all"
                    >
                      מסמכים רפואיים
                    </button>
                    <button
                      onClick={() => navigate('/timeline?member=' + member.id + '&name=' + encodeURIComponent(member.name))}
                      className="w-full border border-[#CBBBAA] text-[#3A3A3A] py-2 rounded-full text-xs font-medium hover:bg-[#E8DED2] transition-colors"
                    >
                      ציר זמן
                    </button>
                    <button onClick={() => handleDelete(member.id)}
                      className="w-full text-xs text-red-400 hover:text-red-500 transition-colors py-1">
                      מחק
                    </button>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}

export default FamilyPage
