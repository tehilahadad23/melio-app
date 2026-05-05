import { useState } from "react";
import { useNavigate } from "react-router-dom";
import "./personalArea.css";

export default function PersonalArea() {
  const navigate = useNavigate();

  const [uploadedFiles, setUploadedFiles] = useState([]);

  const handleFileUpload = (e) => {
    const file = e.target.files[0];

    if (file) {
      const newFile = {
        id: Date.now(),
        name: file.name,
        url: URL.createObjectURL(file),
      };

      setUploadedFiles([...uploadedFiles, newFile]);
    }
  };

  return (
    <div className="area-page">
      <input
        type="file"
        id="fileUpload"
        accept="image/*,.pdf,.doc,.docx"
        style={{ display: "none" }}
        onChange={handleFileUpload}
      />

      <h1 className="logo">Melio</h1>
      <h2 className="area-title">האזור האישי שלך</h2>

      <div className="main-categories">
        <div className="large-category" onClick={() => navigate("/dashboard")}>
          בדיקות דם
        </div>

        <div className="large-category" onClick={() => navigate("/dashboard")}>
          שיניים
        </div>

        <div className="large-category" onClick={() => navigate("/dashboard")}>
          כללי
        </div>
      </div>

      <div className="bottom-actions">
        <div className="mini-action" onClick={() => navigate("/")}>
          ראשי
        </div>

        <div className="mini-action">AI</div>

        <div
          className="mini-action"
          onClick={() => document.getElementById("fileUpload").click()}
        >
          העלאה
        </div>

        <div className="mini-action">חיפוש</div>
        <div className="mini-action">מיון</div>
        <div className="mini-action">קטגוריה</div>
      </div>

      {uploadedFiles.length > 0 && (
        <div className="uploaded-files">
          <h3>המסמכים שהועלו</h3>

          {uploadedFiles.map((file) => (
            <div key={file.id} className="uploaded-file">
              <span>{file.name}</span>

              <a href={file.url} target="_blank">
                צפייה
              </a>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}