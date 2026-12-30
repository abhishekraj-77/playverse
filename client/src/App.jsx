import { lazy, Suspense } from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import Home from "./pages/Home";
import DressUp from "./games/dressup/DressUp";
import MatchGame from "./games/match/MatchGame";
import HouseGame from "./games/house/HouseGame";
import RailGame from "./games/railway/RailGame";

// Phaser is large, so download it only when the runner is opened
const RunnerGame = lazy(() => import("./games/runner/RunnerGame"));

function App() {
  return (
    <BrowserRouter>
      <Suspense fallback={<p style={{ textAlign: "center" }}>Loading…</p>}>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/games/dressup" element={<DressUp />} />
          <Route path="/games/match" element={<MatchGame />} />
          <Route path="/games/house" element={<HouseGame />} />
          <Route path="/games/runner" element={<RunnerGame />} />
          <Route path="/games/railway" element={<RailGame />} />
        </Routes>
      </Suspense>
    </BrowserRouter>
  );
}

export default App;