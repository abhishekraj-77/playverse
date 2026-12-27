import { BrowserRouter, Routes, Route, Link } from "react-router-dom";
import DressUp from "./games/dressup/DressUp";

function Home() {
  return (
    <main style={{ textAlign: "center", padding: "64px 16px" }}>
      <h1>Welcome to PlayVerse!</h1>
      <Link
        to="/games/dressup"
        style={{ display: "inline-block", padding: "16px 32px", borderRadius: 32, background: "#6d28d9", color: "#fff", fontWeight: "bold", textDecoration: "none" }}
      >
        Play Fashion Star Studio
      </Link>
    </main>
  );
}

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/games/dressup" element={<DressUp />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;