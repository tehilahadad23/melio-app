import { useState, useEffect } from 'react'
import { useAuth } from '../context/AuthContext'
import { getDoctors, addDoctor, deleteDoctor, updateDoctor } from '../services/doctorService'
import { useNavigate } from 'react-router-dom'
import Navbar from '../components/Navbar'

const HEALTH_FUNDS = ["כללית", "מאוחדת", "מכבי", "לאומית", "אחר"]

const SPECIALTIES = [
  "רופא משפחה", "גינקולוג", "רופא ילדים", "אורתופד",
  "קרדיולוג", "דרמטולוג", "אנדוקרינולוג", "אורולוג",
  "נוירולוג", "פסיכיאטר", "תזונאי", "אחר"
]

function DoctorsPage() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const [doctors, setDoctors] = useState([])
  const [showForm, setShowForm] = useState(false)
  const [editingId, setEditingId] = useState(null)
  const [formData, setFormData] = useState({
    name: '', email: '', phone: '', specialty: '', healthFund: '', address: ''
  })

  useEffect(() => { fetchDoctors() }, [user])

  const fetchDoctors = async () => {
    const docs = await getDoctors(user.uid)
    setDoctors(docs)
  }

  const handleSave = async () => {
    if (!formData.name || !formData.email) { alert('אנא מלאי שם ומייל'); return }
    if (editingId) await updateDoctor(editingId, formData)
    else await addDoctor(user.uid, formData)
    setFormData({ name: '', email: '', phone: '', specialty: '', healthFund: '', address: '' })
    setShowForm(false)
    setEditingId(null)
    fetchDoctors()
  }

  const handleEdit = (doctor) => {
    setFormData({
      name: doctor.name || '', email: doctor.email || '',
      phone: doctor.phone || '', specialty: doctor.specialty || '',
      healthFund: doctor.healthFund || '', address: doctor.address || ''
    })
    setEditingId(doctor.id)
    setShowForm(true)
  }

  const handleDelete = async (doctorId) => {
    if (!window.confirm('האם את בטוחה שרוצה למחוק את הרופא?')) return
    await deleteDoctor(doctorId)
    fetchDoctors()
  }

  const inputClass = "w-full border border-[#CBBBAA] rounded-2xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#A89582] bg-white/60 transition-all"
  const labelClass = "block text-sm font-medium text-[#3A3A3A] mb-1"

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#F5F1EC] to-[#E8DED2]" dir="rtl">
      <Navbar />
      <div className="flex flex-col items-center px-5 pt-8 pb-20">
      <h2 className="text-2xl font-bold text-[#3A3A3A] mb-1">הרופאים שלי</h2>
      <p className="text-sm text-[#A89582] mb-6">ניהול אנשי קשר רפואיים</p>

      {/* כותרת + כפתור הוספה */}
      <div className="w-full max-w-3xl flex justify-between items-center mb-6">
        <p className="text-[#3A3A3A]/60 text-sm">{doctors.length} רופאים שמורים</p>
        <button
          onClick={() => { setShowForm(true); setEditingId(null); setFormData({ name: '', email: '', phone: '', specialty: '', healthFund: '', address: '' }) }}
          className="bg-gradient-to-r from-[#A89582] to-[#8f7d6d] text-white px-6 py-2.5 rounded-full text-sm font-semibold hover:shadow-md hover:scale-105 transition-all"
        >
          + הוסיפי רופא
        </button>
      </div>

      {/* טופס הוספה/עריכה */}
      {showForm && (
        <div className="w-full max-w-3xl bg-white/80 border border-[#CBBBAA] rounded-[30px] shadow-md p-7 mb-8">
          <h3 className="text-lg font-bold text-[#A89582] mb-5">
            {editingId ? '✏️ עריכת רופא' : '➕ הוספת רופא חדש'}
          </h3>
          <div className="grid md:grid-cols-2 gap-4">
            <div>
              <label className={labelClass}>שם הרופא *</label>
              <input placeholder="ד״ר ישראל ישראלי" value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })} className={inputClass} />
            </div>
            <div>
              <label className={labelClass}>מייל *</label>
              <input type="email" placeholder="doctor@example.com" value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })} className={inputClass} />
            </div>
            <div>
              <label className={labelClass}>התמחות</label>
              <select value={formData.specialty}
                onChange={(e) => setFormData({ ...formData, specialty: e.target.value })} className={inputClass}>
                <option value="">בחרי התמחות</option>
                {SPECIALTIES.map(s => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>
            <div>
              <label className={labelClass}>קופת חולים</label>
              <select value={formData.healthFund}
                onChange={(e) => setFormData({ ...formData, healthFund: e.target.value })} className={inputClass}>
                <option value="">בחרי קופה</option>
                {HEALTH_FUNDS.map(f => <option key={f} value={f}>{f}</option>)}
              </select>
            </div>
            <div>
              <label className={labelClass}>טלפון</label>
              <input placeholder="03-1234567" value={formData.phone}
                onChange={(e) => setFormData({ ...formData, phone: e.target.value })} className={inputClass} />
            </div>
            <div>
              <label className={labelClass}>כתובת מרפאה</label>
              <input placeholder="רחוב הרצל 1, תל אביב" value={formData.address}
                onChange={(e) => setFormData({ ...formData, address: e.target.value })} className={inputClass} />
            </div>
          </div>
          <div className="flex gap-3 mt-6">
            <button onClick={handleSave}
              className="bg-gradient-to-r from-[#A89582] to-[#8f7d6d] text-white px-7 py-2.5 rounded-full text-sm font-semibold hover:shadow-md transition-all">
              {editingId ? 'עדכון' : 'שמירה'}
            </button>
            <button onClick={() => { setShowForm(false); setEditingId(null) }}
              className="border border-[#CBBBAA] text-[#3A3A3A] px-7 py-2.5 rounded-full text-sm font-semibold hover:bg-[#E8DED2] transition-colors">
              ביטול
            </button>
          </div>
        </div>
      )}

      {/* רשימת רופאים */}
      {doctors.length === 0 ? (
        <div className="w-full max-w-3xl bg-white/75 border border-[#CBBBAA] rounded-[30px] shadow-md p-12 text-center">
          <p className="text-5xl mb-3">👨‍⚕️</p>
          <p className="font-semibold text-[#A89582] mb-1">אין רופאים עדיין</p>
          <p className="text-sm text-[#3A3A3A]/50">הוסיפי את הרופא הראשון שלך</p>
        </div>
      ) : (
        <div className="w-full max-w-3xl grid md:grid-cols-2 gap-5">
          {doctors.map(doctor => (
            <div key={doctor.id} className="bg-white/80 border border-[#CBBBAA] rounded-[25px] shadow-sm p-6 hover:shadow-md transition-shadow">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-12 h-12 rounded-full bg-[#CBBBAA]/30 flex items-center justify-center text-2xl flex-shrink-0">
                  👨‍⚕️
                </div>
                <div>
                  <h3 className="font-bold text-[#3A3A3A]">{doctor.name}</h3>
                  {doctor.specialty && <p className="text-sm text-[#A89582]">{doctor.specialty}</p>}
                </div>
              </div>
              <div className="space-y-1 text-sm text-[#3A3A3A]/70 mb-4">
                <p>📧 {doctor.email}</p>
                {doctor.phone && <p>📞 {doctor.phone}</p>}
                {doctor.healthFund && <p>🏥 {doctor.healthFund}</p>}
                {doctor.address && <p>📍 {doctor.address}</p>}
              </div>
              <div className="flex gap-2">
                <button onClick={() => handleEdit(doctor)}
                  className="text-xs bg-[#CBBBAA]/30 text-[#A89582] hover:bg-[#CBBBAA]/60 px-4 py-1.5 rounded-full transition-colors font-medium">
                  עריכה
                </button>
                <button onClick={() => handleDelete(doctor.id)}
                  className="text-xs bg-red-50 text-red-400 hover:bg-red-100 px-4 py-1.5 rounded-full transition-colors font-medium">
                  מחיקה
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      </div>
    </div>
  )
}

export default DoctorsPage
