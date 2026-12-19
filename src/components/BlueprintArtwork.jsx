/**
 * Crisp procedural architectural / signal SVG artwork for project cards & modals.
 * Ensures every project card looks like an intentional print specimen without broken external images.
 */
export default function BlueprintArtwork({ pattern = 'grid', accent = 'var(--accent)' }) {
  return (
    <svg
      viewBox="0 0 400 180"
      width="100%"
      height="100%"
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
      style={{ display: 'block' }}
    >
      <defs>
        <pattern id={`dots-${pattern}`} width="16" height="16" patternUnits="userSpaceOnUse">
          <circle cx="2" cy="2" r="0.8" fill="currentColor" opacity="0.22" />
        </pattern>
      </defs>
      <rect width="400" height="180" fill={`url(#dots-${pattern})`} />

      {pattern === 'wave' && (
        <g fill="none" stroke="currentColor" strokeWidth="1.2">
          <path d="M0 95 Q 50 40, 100 95 T 200 95 T 300 95 T 400 95" opacity="0.3" />
          <path d="M0 105 Q 50 55, 100 105 T 200 105 T 300 105 T 400 105" stroke={accent} strokeWidth="1.6" />
          <path d="M0 115 Q 50 70, 100 115 T 200 115 T 300 115 T 400 115" opacity="0.45" />
          <line x1="200" y1="15" x2="200" y2="165" strokeDasharray="3 3" opacity="0.35" />
          <circle cx="200" cy="105" r="4.5" fill={accent} stroke="none" />
        </g>
      )}

      {pattern === 'grid' && (
        <g fill="none" stroke="currentColor">
          <rect x="48" y="24" width="304" height="132" strokeWidth="1" opacity="0.4" />
          <line x1="149" y1="24" x2="149" y2="156" strokeWidth="1" opacity="0.3" />
          <line x1="251" y1="24" x2="251" y2="156" strokeWidth="1" opacity="0.3" />
          <line x1="48" y1="90" x2="352" y2="90" strokeWidth="1" opacity="0.3" />
          <rect x="149" y="42" width="102" height="48" stroke={accent} strokeWidth="1.6" />
          <circle cx="98" cy="123" r="18" stroke={accent} strokeWidth="1.4" />
        </g>
      )}

      {pattern === 'nodes' && (
        <g stroke="currentColor" fill="none">
          <line x1="90" y1="118" x2="175" y2="62" opacity="0.45" />
          <line x1="175" y1="62" x2="268" y2="98" stroke={accent} strokeWidth="1.5" />
          <line x1="175" y1="62" x2="230" y2="136" opacity="0.4" />
          <line x1="268" y1="98" x2="322" y2="48" opacity="0.5" />
          <circle cx="90" cy="118" r="9" fill="var(--bg)" strokeWidth="1.3" />
          <circle cx="175" cy="62" r="14" fill="var(--bg)" stroke={accent} strokeWidth="1.8" />
          <circle cx="268" cy="98" r="11" fill={accent} stroke="none" />
          <circle cx="230" cy="136" r="7" fill="var(--bg)" strokeWidth="1.2" />
          <circle cx="322" cy="48" r="8" fill="var(--bg)" strokeWidth="1.2" />
        </g>
      )}

      {pattern === 'circuit' && (
        <g fill="none" stroke="currentColor" strokeWidth="1.2">
          <polyline points="40,55 120,55 145,80 250,80" opacity="0.45" />
          <polyline points="40,125 135,125 160,100 355,100" stroke={accent} strokeWidth="1.6" />
          <polyline points="210,35 210,80 245,115 355,115" opacity="0.4" />
          <rect x="242" y="68" width="24" height="24" fill="var(--bg)" stroke={accent} strokeWidth="1.5" />
          <circle cx="120" cy="55" r="3.5" fill="currentColor" />
          <circle cx="135" cy="125" r="3.5" fill={accent} stroke="none" />
        </g>
      )}

      {pattern === 'static' && (
        <g>
          {[0, 1, 2, 3, 4, 5, 6, 7].map((idx) => (
            <line
              key={idx}
              x1="40"
              y1={28 + idx * 18}
              x2="360"
              y2={28 + idx * 18}
              stroke={idx === 3 || idx === 5 ? accent : 'currentColor'}
              strokeWidth={idx === 3 ? '2' : '1'}
              strokeDasharray={`${14 + idx * 7} ${6 + idx * 3}`}
              opacity={idx === 3 ? 0.95 : 0.35}
            />
          ))}
          <rect x="168" y="62" width="64" height="56" fill="var(--bg)" stroke={accent} strokeWidth="1.5" />
          <circle cx="200" cy="90" r="12" fill="none" stroke="currentColor" strokeWidth="1.3" />
        </g>
      )}
    </svg>
  );
}
