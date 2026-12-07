export default function Logo({ dark = false, size, className = '' }) {
  const text = dark ? '#FFFFFF' : '#111827';
  return (
    <svg viewBox="0 0 360 150" width={size} className={className} role="img" aria-label="Codlance">
      <defs>
        <linearGradient id="clg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#FACC15" />
          <stop offset=".55" stopColor="#A3E635" />
          <stop offset="1" stopColor="#22C55E" />
        </linearGradient>
      </defs>
      <path
        d="M52 24h42q8 0 14 6l-14 14H62q-8 0-8 8v34q0 8 8 8h32l24 24q-6 6-14 6H52q-26 0-26-26V50q0-26 26-26z"
        fill="url(#clg)"
        transform="translate(0 6) scale(.9)"
      />
      <text x="52" y="78" fontSize="26" fontWeight="800" fill={text} fontFamily="monospace">
        &lt;/&gt;
      </text>
      <g transform="translate(112 4) rotate(35 20 20)">
        <path d="M20 0c12 8 16 22 12 40H8C4 22 8 8 20 0z" fill="#fff" stroke="#111827" strokeWidth="2.5" />
        <circle cx="20" cy="16" r="5" fill="#22C55E" />
        <path d="M8 30l-8 12 9-3zM32 30l8 12-9-3z" fill="#FACC15" stroke="#111827" strokeWidth="2" />
        <path d="M14 40q6 22 6 22 0 0 6-22z" fill="#FACC15" />
      </g>
      <path d="M20 92q70 30 150-14" fill="none" stroke="url(#clg)" strokeWidth="5" strokeLinecap="round" />
      <text x="132" y="104" fontSize="44" fontWeight="800" fontStyle="italic" fill={text} fontFamily="Inter,system-ui,sans-serif">
        Cod<tspan fill="url(#clg)">lance</tspan>
      </text>
      <text x="134" y="130" fontSize="10.5" letterSpacing="3" fontWeight="600" fill={dark ? '#94A3B8' : '#64748B'}>
        CODE · COMPETE · CONQUER
      </text>
    </svg>
  );
}
