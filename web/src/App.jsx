import { BrowserRouter, Routes, Route, Link } from "react-router-dom";
import Applications from "./pages/Applications";
import AddApplication from "./pages/AddApplication";
import JobDetail from "./pages/JobDetail";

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
        <Route path="/jobs/:id" element={<JobDetail />} />
        <Route path="/edit/:id" element={<AddApplication />} />
      </Routes>
    </BrowserRouter>
  );
}