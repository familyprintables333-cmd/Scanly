export default function PdfMakerBanner3D({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="0 0 800 420" role="img" aria-label="Images turning into a PDF document in a folder" className={'scanly-float ' + className} preserveAspectRatio="xMidYMid slice">
      <defs>
        <linearGradient id="pb-bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#04202b"/><stop offset=".52" stopColor="#06394a"/><stop offset="1" stopColor="#0a6b74"/></linearGradient>
        <linearGradient id="pb-page" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#ffffff"/><stop offset=".62" stopColor="#eef7f8"/><stop offset="1" stopColor="#cfe5e8"/></linearGradient>
        <linearGradient id="pb-red" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#ff6a55"/><stop offset="1" stopColor="#c81e2b"/></linearGradient>
        <linearGradient id="pb-folder" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#ffb340"/><stop offset=".55" stopColor="#f58a1f"/><stop offset="1" stopColor="#d96a08"/></linearGradient>
        <linearGradient id="pb-folder-back" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#ffd27a"/><stop offset="1" stopColor="#ef9a26"/></linearGradient>
        <linearGradient id="pb-photo" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#8fe3ef"/><stop offset=".58" stopColor="#2fa8bf"/><stop offset="1" stopColor="#14707f"/></linearGradient>
        <linearGradient id="pb-gloss" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#fff" stopOpacity=".55"/><stop offset=".45" stopColor="#fff" stopOpacity=".08"/><stop offset="1" stopColor="#fff" stopOpacity="0"/></linearGradient>
        <radialGradient id="pb-glow" cx=".5" cy=".38" r=".65"><stop offset="0" stopColor="#5eead4" stopOpacity=".38"/><stop offset="1" stopColor="#5eead4" stopOpacity="0"/></radialGradient>
        <filter id="pb-shadow" x="-30%" y="-30%" width="160%" height="170%"><feDropShadow dx="0" dy="18" stdDeviation="14" floodColor="#02141b" floodOpacity=".45"/></filter>
        <filter id="pb-soft" x="-30%" y="-30%" width="160%" height="170%"><feDropShadow dx="0" dy="8" stdDeviation="7" floodColor="#02141b" floodOpacity=".35"/></filter>
      </defs>
      <rect width="800" height="420" fill="url(#pb-bg)"/>
      <rect width="800" height="420" fill="url(#pb-glow)"/>
      <circle cx="96" cy="62" r="86" fill="#14b8a6" opacity=".14"/><circle cx="724" cy="48" r="112" fill="#f59e0b" opacity=".12"/>
      <path d="M0 338 C180 292 330 366 520 326 C650 300 740 326 800 306 L800 420 L0 420 Z" fill="#03232e" opacity=".55"/>
      <ellipse cx="405" cy="356" rx="305" ry="30" fill="#02141b" opacity=".42"/>
      <g fill="#a7f3ea"><circle cx="88" cy="116" r="4" opacity=".8"/><circle cx="690" cy="104" r="5" opacity=".7"/><circle cx="640" cy="64" r="3" opacity=".9"/></g>
      <g filter="url(#pb-shadow)" transform="rotate(-9 168 222)">
        <rect x="82" y="118" width="172" height="214" rx="18" fill="url(#pb-page)"/>
        <rect x="82" y="118" width="172" height="214" rx="18" fill="url(#pb-gloss)"/>
        <rect x="100" y="136" width="136" height="126" rx="12" fill="url(#pb-photo)"/>
        <rect x="116" y="208" width="18" height="38" rx="4" fill="#38bdf8"/><rect x="144" y="188" width="18" height="58" rx="4" fill="#2563eb"/><rect x="172" y="168" width="18" height="78" rx="4" fill="#0d9488"/><rect x="200" y="196" width="18" height="50" rx="4" fill="#94a3b8"/><path d="M100 262 L140 216 L176 252 L196 232 L236 262 Z" fill="#128091" opacity=".85"/>
        <rect x="102" y="282" width="92" height="11" rx="5.5" fill="#b9d6da"/><rect x="102" y="304" width="62" height="11" rx="5.5" fill="#d3e7ea"/>
      </g>
      <path d="M258 178 C300 138 330 140 362 168" fill="none" stroke="#5eead4" strokeWidth="9" strokeLinecap="round" strokeDasharray="1 18"/>
      <path d="M350 146 L374 174 L340 180 Z" fill="#5eead4"/>
      <g filter="url(#pb-shadow)">
        <path d="M338 104 L540 78 L574 306 L372 332 Z" fill="#9fc6cc"/>
        <path d="M326 92 L528 66 L562 294 L360 320 Z" fill="#c7dee2"/>
        <path d="M314 80 L516 54 L550 282 L348 308 Z" fill="url(#pb-page)"/>
        <path d="M314 80 L516 54 L550 282 L348 308 Z" fill="url(#pb-gloss)"/>
        <path d="M472 60 L516 54 L550 282 L514 116 Z" fill="#dceef0" opacity=".9"/>
        <rect x="356" y="112" width="118" height="13" rx="6.5" fill="#c3d9dd" transform="rotate(-7 415 118)"/>
        <rect x="362" y="142" width="142" height="13" rx="6.5" fill="#d7e8eb" transform="rotate(-7 433 148)"/>
        <rect x="368" y="172" width="102" height="13" rx="6.5" fill="#d7e8eb" transform="rotate(-7 419 178)"/>
        <g transform="rotate(-7 448 240)"><rect x="374" y="206" width="148" height="66" rx="14" fill="url(#pb-red)"/><rect x="374" y="206" width="148" height="66" rx="14" fill="url(#pb-gloss)"/><text x="448" y="252" textAnchor="middle" fontFamily="Arial, Helvetica, sans-serif" fontSize="40" fontWeight="800" letterSpacing="2" fill="#ffffff">PDF</text></g>
      </g>
      <g filter="url(#pb-shadow)">
        <path d="M548 178 L612 178 L634 202 L742 202 L742 330 Q742 348 724 348 L566 348 Q548 348 548 330 Z" fill="url(#pb-folder-back)"/>
        <path d="M578 150 L690 138 L706 268 L594 280 Z" fill="url(#pb-page)" transform="rotate(4 642 209)"/>
        <rect x="604" y="176" width="76" height="10" rx="5" fill="#c3d9dd" transform="rotate(4 642 181)"/>
        <rect x="606" y="198" width="58" height="10" rx="5" fill="#d7e8eb" transform="rotate(4 635 203)"/>
        <path d="M540 224 L750 224 L728 348 Q725 364 708 364 L562 364 Q546 364 544 348 Z" fill="url(#pb-folder)"/>
        <path d="M540 224 L750 224 L728 348 Q725 364 708 364 L562 364 Q546 364 544 348 Z" fill="url(#pb-gloss)"/>
        <rect x="576" y="262" width="128" height="14" rx="7" fill="#fff" opacity=".28"/>
      </g>
      <g filter="url(#pb-soft)"><circle cx="568" cy="112" r="34" fill="#0fbf9f"/><circle cx="568" cy="112" r="34" fill="url(#pb-gloss)"/><path d="M550 113 L563 126 L588 98" fill="none" stroke="#fff" strokeWidth="10" strokeLinecap="round" strokeLinejoin="round"/></g>
    </svg>
  );
}
