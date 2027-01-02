import { lazy, Suspense } from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import Home from "./pages/Home";
import DressUp from "./games/dressup/DressUp";
import MatchGame from "./games/match/MatchGame";
import HouseGame from "./games/house/HouseGame";
import TrainShop from "./games/railway/TrainShop";
import Badminton from "./games/badminton/Badminton";
import Ludo from "./games/ludo/Ludo";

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
          <Route path="/games/railway" element={<TrainShop />} />
          <Route path="/games/badminton" element={<Badminton />} />
          <Route path="/games/ludo" element={<Ludo />} />
        </Routes>
      </Suspense>
    </BrowserRouter>
  );
}

export default App;