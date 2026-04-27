import { useState } from "react";

const mockDocuments = [
  { id: 1, name: "תוצאות בדיקת דם", date: "2024-03-10", category: "רפואי", url: "#" },
  { id: 2, name: "טיפול שיניים", date: "2024-05-20", category: "שיניים", url: "#" }
];

export default function Dashboard() {
  const [docs] = useState(mockDocuments);

  return (
    <div style={{ padding: "30px", direction: "rtl" }}>
      <h1 style={{ textAlign: "center" }}>המסמכים שלי</h1>
      <div style={{ display: "flex", gap: "20px", flexWrap: "wrap" }}>
        {docs.map((doc) => (
          <div key={doc.id} style={{
            borderRadius: "12px",
            padding: "20px",
            background: "#1e1e2e",
            borderTop: "4px solid #4A90D9",
            boxShadow: "0 4px 12px rgba(0,0,0,0.3)",
            minWidth: "200px"
          }}>
            <h3>{doc.name}</h3>
            <p style={{ color: "#aaa" }}>תאריך: {doc.date}</p>
            <p style={{ color: "#aaa" }}>קטגוריה: {doc.category}</p>
            <a href={doc.url} style={{ color: "#4A90D9", marginLeft: "10px" }}>צפייה</a>
            <a href={doc.url} style={{ color: "#50C878" }}>הורדה</a>
          </div>
        ))}
      </div>
    </div>
  );
}
