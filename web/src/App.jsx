import { BrowserRouter, Routes, Route, Link } from "react-router-dom";
import Applications from "./pages/Applications";
import AddApplication from "./pages/AddApplication";

export default function App() {
  return (
    <BrowserRouter>
      <header className="header">
        <div className="header-inner">
          <Link to="/" className="brand"><span>●</span> Job Tracker</Link>
          <div className="avatar">L</div>
        </div>
      </header>
      <Routes>
        <Route path="/" element={<Applications />} />
        <Route path="/add" element={<AddApplication />} />
      </Routes>
    </BrowserRouter>
  );
}