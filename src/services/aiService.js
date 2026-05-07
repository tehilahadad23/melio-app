import { GoogleGenerativeAI } from "@google/generative-ai"

const API_KEY = import.meta.env.VITE_GEMINI_API_KEY
const genAI = new GoogleGenerativeAI(API_KEY)

export const identifyDocument = async (fileName) => {
  const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" })
  
  const prompt = `
    אני מקבל שם של קובץ רפואי: "${fileName}"
    
    זהה לפי השם:
    1. סוג המסמך (אחת מהאפשרויות: בדיקות דם, דימות, תרופות, סיכומי ביקורים, הפניות, אחר)
    2. תאריך אם מופיע
    
    החזר תשובה בפורמט JSON בלבד:
    {
      "type": "סוג המסמך",
      "date": "YYYY-MM-DD או null"
    }
  `
  
  const result = await model.generateContent(prompt)
  const text = result.response.text()
  
  const cleaned = text.replace(/```json|```/g, "").trim()
  return JSON.parse(cleaned)
}