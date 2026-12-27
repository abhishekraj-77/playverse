function Parts({ parts }) {
  return parts.map((p, index) => (
    <path
      key={index}
      d={p.d}
      fill={p.fill || "none"}
      stroke={p.stroke || (p.fill ? "#35205c33" : "none")}
      strokeWidth={p.width || 1.5}
      strokeDasharray={p.dash}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  ));
}

export default Parts;