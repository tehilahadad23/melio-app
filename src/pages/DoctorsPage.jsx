import { useState, useEffect } from 'react'
import { useAuth } from '../context/AuthContext'
import { getDoctors, addDoctor, deleteDoctor, updateDoctor } from '../services/doctorService'
import { useNavigate } from 'react-router-dom'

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

  useEffect(() => {
    fetchDoctors()
  }, [user])

  const fetchDoctors = async () => {
    const docs = await getDoctors(user.uid)
    setDoctors(docs)
  }

  const handleSave = async () => {
    if (!formData.name || !formData.email) {
      alert('אנא מלאי שם ומייל')
      return
    }

    if (editingId) {
      await updateDoctor(editingId, formData)
    } else {
      await addDoctor(user.uid, formData)
    }

    setFormData({ name: '', email: '', phone: '', specialty: '', healthFund: '', address: '' })
    setShowForm(false)
    setEditingId(null)
    fetchDoctors()
  }

  const handleEdit = (doctor) => {
    setFormData({
      name: doctor.name || '',
      email: doctor.email || '',
      phone: doctor.phone || '',
      specialty: doctor.specialty || '',
      healthFund: doctor.healthFund || '',
      address: doctor.address || ''
    })
    setEditingId(doctor.id)
    setShowForm(true)
  }

  const handleDelete = async (doctorId) => {
    if (!window.confirm('האם את בטוחה שרוצה למחוק את הרופא?')) return
    await deleteDoctor(doctorId)
    fetchDoctors()
  }

  return (
    <div className="min-h-screen bg-slate-50" dir="rtl">

      {/* סרגל ניווט */}
      <div className="bg-white border-b border-slate-200 px-6 py-4">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <h1 className="text-2xl font-bold text-teal-700">Melio</h1>
          <button
            onClick={() => navigate('/dashboard')}
            className="text-sm text-slate-500 hover:text-teal-600 transition-colors"
          >
            חזרה לאזור האישי
          </button>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-6 py-10">

        {/* כותרת */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h2 className="text-3xl font-bold text-slate-800">הרופאים שלי</h2>
            <p className="text-slate-500 mt-1">{doctors.length} רופאים שמורים</p>
          </div>
          <button
            onClick={() => { setShowForm(true); setEditingId(null); setFormData({ name: '', email: '', phone: '', specialty: '', healthFund: '', address: '' }) }}
            className="bg-teal-600 text-white px-5 py-2 rounded-xl text-sm font-semibold hover:bg-teal-700 transition-colors"
          >
            + הוסיפי רופא
          </button>
        </div>

        {/* טופס הוספה/עריכה */}
        {showForm && (
          <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6 mb-8">
            <h3 className="text-lg font-bold text-slate-800 mb-4">
              {editingId ? 'עריכת רופא' : 'הוספת רופא חדש'}
            </h3>

            <div className="grid md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-slate-600 mb-1">שם הרופא *</label>
                <input
                  placeholder="ד״ר ישראל ישראלי"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full border border-slate-200 rounded-xl px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-600 mb-1">מייל *</label>
                <input
                  type="email"
                  placeholder="doctor@example.com"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  className="w-full border border-slate-200 rounded-xl px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-600 mb-1">התמחות</label>
                <select
                  value={formData.specialty}
                  onChange={(e) => setFormData({ ...formData, specialty: e.target.value })}
                  className="w-full border border-slate-200 rounded-xl px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500"
                >
                  <option value="">בחרי התמחות</option>
                  {SPECIALTIES.map(s => <option key={s} value={s}>{s}</option>)}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-600 mb-1">קופת חולים</label>
                <select
                  value={formData.healthFund}
                  onChange={(e) => setFormData({ ...formData, healthFund: e.target.value })}
                  className="w-full border border-slate-200 rounded-xl px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500"
                >
                  <option value="">בחרי קופה</option>
                  {HEALTH_FUNDS.map(f => <option key={f} value={f}>{f}</option>)}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-600 mb-1">טלפון</label>
                <input
                  placeholder="03-1234567"
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  className="w-full border border-slate-200 rounded-xl px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-600 mb-1">כתובת מרפאה</label>
                <input
                  placeholder="רחוב הרצל 1, תל אביב"
                  value={formData.address}
                  onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                  className="w-full border border-slate-200 rounded-xl px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500"
                />
              </div>
            </div>

            <div className="flex gap-3 mt-6">
              <button
                onClick={handleSave}
                className="bg-teal-600 text-white px-6 py-2 rounded-xl text-sm font-semibold hover:bg-teal-700 transition-colors"
              >
                {editingId ? 'עדכון' : 'שמירה'}
              </button>
              <button
                onClick={() => { setShowForm(false); setEditingId(null) }}
                className="bg-slate-100 text-slate-600 px-6 py-2 rounded-xl text-sm font-semibold hover:bg-slate-200 transition-colors"
              >
                ביטול
              </button>
            </div>
          </div>
        )}

        {/* רשימת רופאים */}
        {doctors.length === 0 ? (
          <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-12 text-center">
            <p className="text-4xl mb-3">👨‍⚕️</p>
            <p className="font-medium text-slate-600 mb-1">אין רופאים עדיין</p>
            <p className="text-sm text-slate-400">הוסיפי את הרופא הראשון שלך</p>
          </div>
        ) : (
          <div className="grid md:grid-cols-2 gap-4">
            {doctors.map(doctor => (
              <div key={doctor.id} className="bg-white rounded-2xl shadow-sm border border-slate-100 p-5">
                <div className="flex items-start justify-between mb-3">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-full bg-teal-50 flex items-center justify-center text-2xl">
                      👨‍⚕️
                    </div>
                    <div>
                      <h3 className="font-bold text-slate-800">{doctor.name}</h3>
                      {doctor.specialty && (
                        <p className="text-sm text-slate-500">{doctor.specialty}</p>
                      )}
                    </div>
                  </div>
                </div>

                <div className="space-y-1 text-sm text-slate-600 mb-4">
                  <p>📧 {doctor.email}</p>
                  {doctor.phone && <p>📞 {doctor.phone}</p>}
                  {doctor.healthFund && <p>🏥 {doctor.healthFund}</p>}
                  {doctor.address && <p>📍 {doctor.address}</p>}
                </div>

                <div className="flex gap-2">
                  <button
                    onClick={() => handleEdit(doctor)}
                    className="text-xs bg-sky-50 text-sky-600 hover:bg-sky-100 px-3 py-1.5 rounded-lg transition-colors font-medium"
                  >
                    עריכה
                  </button>
                  <button
                    onClick={() => handleDelete(doctor.id)}
                    className="text-xs bg-red-50 text-red-500 hover:bg-red-100 px-3 py-1.5 rounded-lg transition-colors font-medium"
                  >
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