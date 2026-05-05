import { useNavigate } from "react-router-dom";
import "../dashboard.css";

export default function PersonalArea() {
  const navigate = useNavigate();

  return (
    <div className="area-page">
      <h1 className="logo">Melio</h1>
      <h2 className="area-title">האזור האישי שלך</h2>

      {/* עיגולים גדולים */}
      <div className="main-categories">
        <div
          className="large-category"
          onClick={() => navigate("/dashboard")}
        >
          בדיקות דם
        </div>

        <div
          className="large-category"
          onClick={() => navigate("/dashboard")}
        >
          שיניים
        </div>

        <div
          className="large-category"
          onClick={() => navigate("/dashboard")}
        >
          כללי
        </div>
      </div>

      {/* עיגולים קטנים */}
      <div className="bottom-actions">
        <div
          className="mini-action"
          onClick={() => navigate("/")}
        >
          ראשי
        </div>

        <div className="mini-action">AI</div>
        <div className="mini-action">העלאה</div>
        <div className="mini-action">חיפוש</div>
        <div className="mini-action">מיון</div>
        <div className="mini-action">קטגוריה</div>
      </div>
    </div>
  );
}