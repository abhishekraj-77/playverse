import { BrowserRouter, Routes, Route } from "react-router-dom";
import Home from "./pages/Home";
import DressUp from "./games/dressup/DressUp";
import MatchGame from "./games/match/MatchGame";
import HouseGame from "./games/house/HouseGame";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/games/dressup" element={<DressUp />} />
        <Route path="/games/match" element={<MatchGame />} />
        <Route path="/games/house" element={<HouseGame />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;