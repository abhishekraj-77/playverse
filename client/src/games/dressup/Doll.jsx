import Parts from "./Parts";

function Doll({ dress, hair, hairColor, shoes, extras, skin = "#f4c59f", eyes = "#4a2a6a" }) {
  const behind = extras.filter((item) => item.back);
  const inFront = extras.filter((item) => !item.back);

  return (
    <svg className="doll" viewBox="0 0 200 360" role="img" aria-label="Your doll">
      {/* Wings and cape go behind everything */}
      {behind.map((item) => <Parts key={item.id} parts={item.parts} />)}
      <g fill={hairColor}>
        <path d={hair.back} />
        <path d={hair.extra} />
      </g>

      {/* Body */}
      <g stroke={skin} strokeLinecap="round" fill="none">
        <path d="M87 230L83 338M113 230L117 338" strokeWidth="15" />
        <path d="M77 146Q62 180 54 224M123 146Q138 180 146 224" strokeWidth="11" />
        <path d="M100 110V140" strokeWidth="16" />
      </g>
      <g fill={skin}>
        <path d="M78 138Q100 150 122 138L117 190L122 235H78L83 190Z" />
        <ellipse cx="79" cy="342" rx="12" ry="6" />
        <ellipse cx="121" cy="342" rx="12" ry="6" />
        <circle cx="53" cy="227" r="7" />
        <circle cx="147" cy="227" r="7" />
      </g>

      <Parts parts={shoes.parts} />
      <Parts parts={dress.parts} />

      {/* Face */}
      <path d="M60 68C60 40 78 31 100 31S140 40 140 68C140 100 118 119 100 119S60 100 60 68Z" fill={skin} />
      <g fill="#fff">
        <ellipse cx="85" cy="80" rx="9" ry="10" />
        <ellipse cx="115" cy="80" rx="9" ry="10" />
      </g>
      <g fill={eyes}>
        <circle cx="85" cy="82" r="6.5" />
        <circle cx="115" cy="82" r="6.5" />
      </g>
      <g fill="#fff">
        <circle cx="87" cy="79" r="2.5" />
        <circle cx="117" cy="79" r="2.5" />
      </g>
      <path d="M75 74Q85 65 95 73M105 73Q115 65 125 74M76 73l-5-4M124 73l5-4" stroke="#35205c" strokeWidth="2.5" fill="none" strokeLinecap="round" />
      <path d="M90 100Q100 103 110 100Q100 114 90 100Z" fill="#d6456b" />
      <g fill="#ff7f9f" opacity="0.4">
        <circle cx="74" cy="96" r="6" />
        <circle cx="126" cy="96" r="6" />
      </g>

      <path d={hair.front} fill={hairColor} />
      {inFront.map((item) => <Parts key={item.id} parts={item.parts} />)}
    </svg>
  );
}

export default Doll;