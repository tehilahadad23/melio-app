import { BrowserRouter, Routes, Route } from "react-router-dom";
import LoginPage from "./loginPage";
import PersonalArea from "./pages/personalArea";
import Dashboard from "./pages/dashboard";

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<LoginPage />} />
        <Route path="/personal" element={<PersonalArea />} />
        <Route path="/dashboard" element={<Dashboard />} />
      </Routes>
    </BrowserRouter>
  );
}