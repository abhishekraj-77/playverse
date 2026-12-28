function Person({ x, y, color, size = 1, hair = "#2b2230" }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${size})`}>
      <circle cy="-4" r="19" fill={hair} />
      <circle r="15" fill="#e0a878" />
      <path d="M-22 70Q-20 18 0 16Q20 18 22 70Z" fill={color} />
      <path d="M-6 0h.1M6 0h.1" stroke="#2b2230" strokeWidth="4" strokeLinecap="round" />
      <path d="M-5 7Q0 11 5 7" stroke="#9d174d" strokeWidth="2" fill="none" />
    </g>
  );
}

function Classroom() {
  return (
    <>
      <rect width="400" height="360" fill="#fde9c8" />
      <rect x="20" y="30" width="360" height="130" rx="6" fill="#166534" stroke="#92400e" strokeWidth="8" />
      <text x="290" y="80" fill="#fff" fontSize="24">A B C</text>
      <text x="290" y="120" fill="#fff" fontSize="24">1 2 3</text>
      <rect y="270" width="400" height="90" fill="#d6a56c" />
      <Person x={55} y={150} color="#9d174d" size={1.4} />
      <Person x={335} y={235} color="#2563eb" />
      {[10, 290].map((x) => (
        <g key={x} fill="#92400e">
          <rect x={x} y="285" width="100" height="16" rx="4" />
          <path d={`M${x + 8} 300h10v55h-10zM${x + 82} 300h10v55h-10z`} />
        </g>
      ))}
    </>
  );
}

function Party() {
  return (
    <>
      <rect width="400" height="360" fill="#fbcfe8" />
      {[30, 80, 320, 370].map((x, i) => (
        <g key={x}>
          <path d={`M${x} 85v60`} stroke="#6b7280" />
          <ellipse cx={x} cy={60} rx="22" ry="28" fill={["#f43f5e", "#3b82f6", "#eab308", "#10b981"][i]} />
        </g>
      ))}
      <rect y="290" width="400" height="70" fill="#c084fc" />
      <Person x={55} y={220} color="#f59e0b" />
      <Person x={345} y={220} color="#10b981" hair="#7c2d12" />
      <path d="M300 300h90v45h-90z" fill="#fff" />
      <path d="M300 315h90" stroke="#f43f5e" strokeWidth="8" />
      <path d="M325 300v-20M345 300v-20M365 300v-20" stroke="#f59e0b" strokeWidth="5" />
    </>
  );
}

function Wedding() {
  return (
    <>
      <rect width="400" height="360" fill="#7f1d3a" />
      <path d="M40 360V90Q200 -40 360 90V360" fill="#fde68a" stroke="#d97706" strokeWidth="18" />
      {[0, 80, 160, 240, 320].map((x) => (
        <path key={x} d={`M${x} 10q40 70 80 0`} fill="none" stroke="#f97316" strokeWidth="11" strokeLinecap="round" strokeDasharray="1 13" />
      ))}
      <rect y="285" width="400" height="75" fill="#b91c1c" />
      <Person x={35} y={215} color="#0f766e" />
      <Person x={85} y={240} color="#7c3aed" size={0.8} />
      <Person x={315} y={240} color="#ea580c" size={0.8} />
      <Person x={365} y={215} color="#be185d" />
      <path d="M330 345q-5-25 10-40q0 15 10 15q0-20 12-28q15 30 3 53z" fill="#f97316" />
      <path d="M322 345h50" stroke="#78350f" strokeWidth="10" />
    </>
  );
}

const SCENES = { classroom: Classroom, party: Party, wedding: Wedding };

function Scene({ name }) {
  const Picture = SCENES[name];
  return (
    <svg className="scene" viewBox="0 0 400 360" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <Picture />
    </svg>
  );
}

export default Scene;