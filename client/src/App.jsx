import { BrowserRouter, Routes, Route, Link } from "react-router-dom";
import DressUp from "./games/dressup/DressUp";
import MatchGame from "./games/match/MatchGame";

const buttonStyle = { display: "inline-block", margin: 8, padding: "16px 32px", borderRadius: 32, background: "#6d28d9", color: "#fff", fontWeight: "bold", textDecoration: "none" };

function Home() {
  return (
    <main style={{ textAlign: "center", padding: "64px 16px" }}>
      <h1>Welcome to PlayVerse!</h1>
      <Link to="/games/dressup" style={buttonStyle}>Fashion Star Studio</Link>
      <Link to="/games/match" style={buttonStyle}>Copy the Look</Link>
    </main>
  );
}

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/games/dressup" element={<DressUp />} />
        <Route path="/games/match" element={<MatchGame />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;