import { useState } from "react";
import "../dashboard.css";

export default function Dashboard() {
  const [docs, setDocs] = useState([
    { id: 1, name: "תוצאות בדיקת דם", category: "בדיקות", file: null },
    { id: 2, name: "טיפול שיניים", category: "שיניים", file: null }
  ]);

  const [category, setCategory] = useState("");

  const uploadFile = (e) => {
    const file = e.target.files[0];

    if (!file) return;

    const newDoc = {
      id: Date.now(),
      name: file.name,
      category: category || "כללי",
      file: URL.createObjectURL(file)
    };

    setDocs([...docs, newDoc]);
    setCategory("");
  };

  const deleteDoc = (id) => {
    setDocs(docs.filter((doc) => doc.id !== id));
  };

  return (
    <div className="dashboard">
      <h1 className="logo">Melio</h1>
      <p className="subtitle">התיק הרפואי שלך, תמיד בהישג יד</p>

      <div className="upload-box">
        <input
          type="text"
          placeholder="שם קטגוריה למשל: בדיקות דם"
          value={category}
          onChange={(e) => setCategory(e.target.value)}
        />

        <label className="upload-btn">
          העלאת מסמך
          <input type="file" onChange={uploadFile} hidden />
        </label>
      </div>

      <div className="cards">
        {docs.map((doc) => (
          <div key={doc.id} className="circle-card">
            <h3>{doc.category}</h3>
            <p>{doc.name}</p>

            <div className="actions">
              {doc.file && (
                <>
                  <a href={doc.file} target="_blank" rel="noreferrer">
                    צפייה
                  </a>

                  <a href={doc.file} download={doc.name}>
                    הורדה
                  </a>
                </>
              )}

              <button onClick={() => deleteDoc(doc.id)}>מחיקה</button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}