import { useState, useEffect } from 'react'
import { useAuth } from '../context/AuthContext'
import Navbar from '../components/Navbar'
import { getHealthMetrics, addHealthMetric, deleteHealthMetric, METRIC_TYPES } from '../services/healthService'
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer
} from 'recharts'

export default function HealthPage() {
  const { user } = useAuth()
  const [metrics, setMetrics] = useState([])
  const [activeType, setActiveType] = useState(METRIC_TYPES[0].key)
  const [showForm, setShowForm] = useState(false)
  const [form, setForm] = useState({ value: '', date: '', notes: '' })
  const [loading, setLoading] = useState(true)

  const activeMetric = METRIC_TYPES.find(m => m.key === activeType)

  useEffect(() => {
    if (!user) return
    getHealthMetrics(user.uid).then(data => { setMetrics(data); setLoading(false) })
  }, [user])

  const filtered = metrics
    .filter(m => m.type === activeType)
    .sort((a, b) => new Date(a.date) - new Date(b.date))

  const chartData = filtered.map(m => ({
    date: new Date(m.date).toLocaleDateString('he-IL', { day: '2-digit', month: '2-digit' }),
    value: parseFloat(m.value),
    id: m.id,
    notes: m.notes,
  }))

  const handleAdd = async () => {
    if (!form.value || !form.date) { alert('אנא מלאי ערך ותאריך'); return }
    const newEntry = { type: activeType, value: form.value, date: form.date, notes: form.notes }
    const id = await addHealthMetric(user.uid, newEntry)
    setMetrics(prev => [...prev, { id, ...newEntry, createdAt: new Date().toISOString() }])
    setForm({ value: '', date: '', notes: '' })
    setShowForm(false)
  }

  const handleDelete = async (id) => {
    await deleteHealthMetric(id)
    setMetrics(prev => prev.filter(m => m.id !== id))
  }

  const CustomTooltip = ({ active, payload }) => {
    if (!active || !payload?.length) return null
    return (
      <div className="bg-white border border-[#CBBBAA] rounded-xl px-3 py-2 shadow text-sm text-right">
        <p className="font-bold text-[#A89582]">{payload[0].value} {activeMetric.unit}</p>
        {payload[0].payload.notes && <p className="text-[#3A3A3A]/60 text-xs mt-0.5">{payload[0].payload.notes}</p>}
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#F5F1EC] to-[#E8DED2]" dir="rtl">
      <Navbar />
      <div className="flex flex-col items-center px-5 pt-8 pb-20">

        <div className="w-full max-w-2xl mb-6 text-right">
          <h2 className="text-2xl font-bold text-[#3A3A3A]">מעקב <span className="text-[#A89582]">בריאות</span></h2>
          <p className="text-sm text-[#A89582]/70 mt-0.5">עקבי אחרי הערכים הרפואיים שלך לאורך זמן</p>
        </div>

        {/* טאבים */}
        <div className="w-full max-w-2xl flex gap-2 mb-6 overflow-x-auto pb-1">
          {METRIC_TYPES.map(m => (
            <button key={m.key} onClick={() => setActiveType(m.key)}
              className={`whitespace-nowrap px-4 py-2 rounded-full text-sm font-medium transition-all ${
                activeType === m.key
                  ? 'text-white shadow-md'
                  : 'bg-white/70 border border-[#CBBBAA] text-[#3A3A3A] hover:bg-white'
              }`}
              style={activeType === m.key ? { backgroundColor: m.color } : {}}
            >
              {m.label}
            </button>
          ))}
        </div>

        {/* גרף */}
        <div className="w-full max-w-2xl bg-white/80 border border-[#CBBBAA] rounded-[30px] px-6 py-6 shadow-md mb-5">
          <div className="flex justify-between items-center mb-4">
            <button onClick={() => setShowForm(v => !v)}
              className="bg-gradient-to-r from-[#A89582] to-[#8f7d6d] text-white px-4 py-2 rounded-full text-sm font-medium hover:shadow-md transition-all">
              {showForm ? 'ביטול' : '+ הוסף ערך'}
            </button>
            <h3 className="text-lg font-bold text-[#A89582]">
              {activeMetric.label} <span className="text-sm font-normal text-[#3A3A3A]/50">({activeMetric.unit})</span>
            </h3>
          </div>

          {showForm && (
            <div className="bg-[#CBBBAA]/15 border border-[#CBBBAA] rounded-2xl px-5 py-4 mb-5">
              <div className="flex gap-3 mb-3">
                <input type="number" placeholder={`ערך (${activeMetric.unit})`}
                  value={form.value} onChange={e => setForm(p => ({ ...p, value: e.target.value }))}
                  className="flex-1 border border-[#CBBBAA] rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#A89582] bg-white/80" />
                <input type="date" value={form.date}
                  onChange={e => setForm(p => ({ ...p, date: e.target.value }))}
                  className="flex-1 border border-[#CBBBAA] rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#A89582] bg-white/80" />
              </div>
              <input placeholder="הערות (אופציונלי)" value={form.notes}
                onChange={e => setForm(p => ({ ...p, notes: e.target.value }))}
                className="w-full border border-[#CBBBAA] rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#A89582] bg-white/80 mb-3" />
              <button onClick={handleAdd}
                className="bg-[#A89582] text-white px-6 py-2 rounded-full text-sm font-medium hover:bg-[#8f7d6d] transition-colors">
                שמור
              </button>
            </div>
          )}

          {loading ? (
            <p className="text-center text-gray-400 py-10">⏳ טוען...</p>
          ) : chartData.length === 0 ? (
            <div className="text-center py-10">
              <p className="text-4xl mb-3">📊</p>
              <p className="text-gray-400 text-sm">אין נתונים עדיין — הוסיפי ערך ראשון</p>
            </div>
          ) : (
            <ResponsiveContainer width="100%" height={220}>
              <LineChart data={chartData} margin={{ top: 5, right: 10, left: -10, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#CBBBAA50" />
                <XAxis dataKey="date" tick={{ fontSize: 11, fill: '#A89582' }} />
                <YAxis tick={{ fontSize: 11, fill: '#A89582' }} />
                <Tooltip content={<CustomTooltip />} />
                <Line type="monotone" dataKey="value" stroke={activeMetric.color}
                  strokeWidth={2.5} dot={{ fill: activeMetric.color, r: 4 }}
                  activeDot={{ r: 6 }} />
              </LineChart>
            </ResponsiveContainer>
          )}
        </div>

        {/* רשימת ערכים */}
        {filtered.length > 0 && (
          <div className="w-full max-w-2xl bg-white/75 border border-[#CBBBAA] rounded-[30px] px-6 py-5 shadow-md">
            <h4 className="text-base font-bold text-[#A89582] mb-4">כל הערכים</h4>
            <div className="flex flex-col gap-2">
              {[...filtered].reverse().map(entry => (
                <div key={entry.id}
                  className="flex items-center justify-between px-4 py-3 rounded-2xl bg-[#CBBBAA]/15 hover:bg-[#CBBBAA]/25 transition-colors">
                  <button onClick={() => handleDelete(entry.id)}
                    className="text-red-300 hover:text-red-500 text-sm transition-colors">🗑</button>
                  <div className="text-right flex-1 mx-3">
                    <span className="font-bold text-[#3A3A3A]">{entry.value} {activeMetric.unit}</span>
                    {entry.notes && <span className="text-xs text-[#3A3A3A]/50 mr-2">— {entry.notes}</span>}
                  </div>
                  <span className="text-xs text-[#A89582]">
                    {new Date(entry.date).toLocaleDateString('he-IL')}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

      </div>
    </div>
  )
}
