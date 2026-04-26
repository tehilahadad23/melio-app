import { useNavigate } from 'react-router-dom'

function HomePage() {
  const navigate = useNavigate()

  return (
    <div>
      {/* נגישות */}
      <div>
        <button>א+</button>
        <button>א-</button>
        <button>🌙</button>
      </div>

      {/* לוגו וכותרת */}
      <h1>Melio</h1>
      <h2>התיק הרפואי שלך, תמיד בהישג יד</h2>

      {/* הסבר */}
      <p>
        מרכזי את כל המסמכים הרפואיים שלך במקום אחד.
        בדיקות, תרופות, הפניות וסיכומי רופא –
        מסודרים, נגישים וזמינים בכל עת.
      </p>

      {/* 3 נקודות מפתח */}
      <div>
        <div>
          <span>📁</span>
          <h3>ארגון חכם</h3>
          <p>כל מסמך במקומו הנכון, מסודר לפי סוג ותאריך</p>
        </div>
        <div>
          <span>🔒</span>
          <h3>מאובטח ופרטי</h3>
          <p>המידע שלך שמור בענן בצורה מאובטחת</p>
        </div>
        <div>
          <span>🤖</span>
          <h3>עם עזרת AI</h3>
          <p>זיהוי אוטומטי של מסמכים וקבלת הסברים פשוטים</p>
        </div>
      </div>

      {/* כפתורי כניסה */}
      <button onClick={() => navigate('/login')}>כניסה לאזור אישי</button>
     
     
    </div>
  )
}

export default HomePage