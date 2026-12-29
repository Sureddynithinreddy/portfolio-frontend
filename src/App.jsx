import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import Home from "./pages/user/Home";

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/create-project" element={<Navigate to="/#contact" replace />} />
        <Route path="/signup" element={<Navigate to="/#contact" replace />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
