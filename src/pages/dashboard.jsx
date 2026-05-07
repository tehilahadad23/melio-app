import { useState } from "react";

const mockDocuments = [
  {
    id: 1,
    name: "תוצאות בדיקת דם",
    date: "2024-03-10",
    category: "רפואי",
    url: "#"
  },
  {
    id: 2,
    name: "טיפול שיניים",
    date: "2024-05-20",
    category: "שיניים",
    url: "#"
  },
  {
    id: 3,
    name: "חשבון חשמל",
    date: "2024-01-15",
    category: "כללי",
    url: "#"
  }
];

export default function Dashboard() {
  const [docs] = useState(mockDocuments);

  return (
    <div style={{ padding: "20px" }}>
      <button onClick={() => navigate('/doctors')}>
        הרופאים שלי 👨‍⚕️
      </button>
      <h1>המסמכים שלי</h1>
      {docs.map((doc) => (
        <div key={doc.id} style={{ border: "1px solid #ccc", margin: "10px", padding: "10px" }}>
          <h3>{doc.name}</h3>
          <p>תאריך: {doc.date}</p>
          <p>קטגוריה: {doc.category}</p>
          <a href={doc.url}>צפייה</a>
        </div>
      ))}
    </div>
  );
}
