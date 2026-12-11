import { BrowserRouter, Routes, Route } from "react-router-dom";
import BrandMark from "./components/BrandMark.jsx";
import Request from "./pages/Request.jsx";
import Trades from "./pages/Trades.jsx";
import Admin from "./pages/Admin.jsx";
import "./styles.css";

// Fixed, link-free backdrop. The 3D hero render + scrim + faint grid sit behind
// every page so the glass surfaces actually have something to refract.
function Backdrop() {
  return (
    <div className="bg" aria-hidden="true">
      <div className="bg__image" />
      <div className="bg__scrim" />
      <div className="bg__grid" />
    </div>
  );
}

// A top utility strip, NOT a navbar. No links, no labels, no admin entry.
// Just the glyph mark, floating over the backdrop.
function Topbar() {
  return (
    <header className="topbar">
      <BrandMark />
    </header>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <div className="shell">
        <Backdrop />
        <Topbar />
        <main className="page">
          <Routes>
            <Route path="/" element={<Request />} />
            <Route path="/trades/:login" element={<Trades />} />
            {/* Unlisted. Never linked from the end-user surface. */}
            <Route path="/console" element={<Admin />} />
            {/* Unknown routes silently fall back, so there is nothing to enumerate. */}
            <Route path="*" element={<Request />} />
          </Routes>
        </main>
      </div>
    </BrowserRouter>
  );
}
