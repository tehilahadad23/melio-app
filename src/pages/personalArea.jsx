import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import '../dashboard.css'

const Field = ({ label, field, type, profile, editing, onChange }) => (
  <div style={{marginBottom:'15px', textAlign:'right'}}>
    <p style={{color:'#A89582', fontSize:'13px', margin:'0 0 5px'}}>{label}</p>
    {editing ? (
      <input
        type={type || 'text'}
        value={profile[field]}
        onChange={(e) => onChange(field, e.target.value)}
        style={{padding:'10px', borderRadius:'15px', border:'1px solid #CBBBAA', width:'100%', fontSize:'14px'}}
      />
    ) : (
      <p style={{color:'#3A3A3A', margin:0, fontSize:'15px'}}>{profile[field] || '—'}</p>
    )}
  </div>
)

function PersonalArea() {
  const navigate = useNavigate()
  const [profile, setProfile] = useState(() => {
    const saved = localStorage.getItem('personalProfile')
    return saved ? JSON.parse(saved) : {
      firstName: '', lastName: '', birthDate: '', bloodType: '',
      allergies: '', familyDoctor: '', insurance: '', phone: '',
      emergencyContact: '', chronicConditions: '', medications: '', surgeries: ''
    }
  })
  const [editing, setEditing] = useState(false)
  const [saved, setSaved] = useState(false)

  const handleChange = (field, value) => {
    setProfile(prev => ({ ...prev, [field]: value }))
  }

  const handleSave = () => {
    localStorage.setItem('personalProfile', JSON.stringify(profile))
    setEditing(false)
    setSaved(true)
    setTimeout(() => setSaved(false), 2000)
  }

  return (
    <div className="dashboard" style={{justifyContent:'flex-start', paddingTop:'40px'}}>
      <h1 className="logo">Melio</h1>
      <h2 style={{textAlign:'center', color:'#A89582', marginTop:'25px', marginBottom:'30px', fontSize:'20px'}}>
        הפרופיל האישי שלי
      </h2>

      <div className="hero-card" style={{width:'90%', maxWidth:'600px', textAlign:'right', direction:'rtl'}}>

        <h3 style={{color:'#A89582', borderBottom:'1px solid #CBBBAA', paddingBottom:'10px'}}>👤 פרטים אישיים</h3>
        <Field label="שם פרטי" field="firstName" profile={profile} editing={editing} onChange={handleChange} />
        <Field label="שם משפחה" field="lastName" profile={profile} editing={editing} onChange={handleChange} />
        <Field label="תאריך לידה" field="birthDate" type="date" profile={profile} editing={editing} onChange={handleChange} />
        <Field label="טלפון" field="phone" profile={profile} editing={editing} onChange={handleChange} />
        <Field label="איש קשר לחירום" field="emergencyContact" profile={profile} editing={editing} onChange={handleChange} />

        <h3 style={{color:'#A89582', borderBottom:'1px solid #CBBBAA', paddingBottom:'10px', marginTop:'25px'}}>🏥 מידע רפואי</h3>
        <Field label="קבוצת דם" field="bloodType" profile={profile} editing={editing} onChange={handleChange} />
        <Field label="אלרגיות" field="allergies" profile={profile} editing={editing} onChange={handleChange} />
        <Field label="מחלות כרוניות" field="chronicConditions" profile={profile} editing={editing} onChange={handleChange} />
        <Field label="תרופות קבועות" field="medications" profile={profile} editing={editing} onChange={handleChange} />
        <Field label="ניתוחים" field="surgeries" profile={profile} editing={editing} onChange={handleChange} />

        <h3 style={{color:'#A89582', borderBottom:'1px solid #CBBBAA', paddingBottom:'10px', marginTop:'25px'}}>💊 ביטוח ורופאים</h3>
        <Field label="רופא משפחה" field="familyDoctor" profile={profile} editing={editing} onChange={handleChange} />
        <Field label="קופת חולים / ביטוח" field="insurance" profile={profile} editing={editing} onChange={handleChange} />

        <div style={{display:'flex', gap:'10px', justifyContent:'center', marginTop:'25px'}}>
          {editing ? (
            <>
              <button className="main-btn" onClick={handleSave}>💾 שמור</button>
              <button className="main-btn" style={{background:'#aaa'}} onClick={() => setEditing(false)}>ביטול</button>
            </>
          ) : (
            <button className="main-btn" onClick={() => setEditing(true)}>✏️ עריכה</button>
          )}
        </div>
        {saved && <p style={{textAlign:'center', color:'green', marginTop:'10px'}}>✅ נשמר בהצלחה!</p>}
      </div>

      <div className="bottom-actions" style={{marginTop:'40px'}}>
        <div className="mini-action" onClick={() => navigate('/dashboard')}>🏠 ראשי</div>
        <div className="mini-action" onClick={() => navigate('/documents')}>📁 מסמכים</div>
      </div>
    </div>
  )
}

export default PersonalArea