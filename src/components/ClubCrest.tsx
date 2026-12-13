'use client';

/**
 * New Malden Little League — club crest.
 * Hand-drawn vector badge: outer ring with club name, inner roundel,
 * heraldic shield with football, chevron and founding year.
 * Reads clearly at 16px and works filled in a single colour (variant="mono").
 */

export type CrestVariant = 'full' | 'mono' | 'light';

interface ClubCrestProps {
  size?: number;
  variant?: CrestVariant;
  className?: string;
  /** hide the circular name band (compact mark) */
  showBand?: boolean;
  title?: string;
}

const PALETTE = {
  full: {
    ring: '#12304f',
    ringEdge: '#c9a227',
    band: '#12304f',
    field: '#f4efe2',
    shield: '#12304f',
    shieldEdge: '#c9a227',
    chevron: '#c9a227',
    ball: '#f4efe2',
    ballLine: '#12304f',
    text: '#f4efe2',
    year: '#c9a227',
    star: '#c9a227',
  },
  light: {
    ring: '#f4efe2',
    ringEdge: '#c9a227',
    band: '#f4efe2',
    field: '#12304f',
    shield: '#f4efe2',
    shieldEdge: '#c9a227',
    chevron: '#c9a227',
    ball: '#12304f',
    ballLine: '#f4efe2',
    text: '#12304f',
    year: '#c9a227',
    star: '#c9a227',
  },
  mono: {
    ring: 'currentColor',
    ringEdge: 'currentColor',
    band: 'currentColor',
    field: 'none',
    shield: 'currentColor',
    shieldEdge: 'currentColor',
    chevron: 'none',
    ball: 'none',
    ballLine: 'currentColor',
    text: 'currentColor',
    year: 'currentColor',
    star: 'currentColor',
  },
} as const;

/** five-pointed star, centred on (cx, cy) */
function starPath(cx: number, cy: number, r: number): string {
  const pts: string[] = [];
  for (let i = 0; i < 10; i++) {
    const angle = (Math.PI / 5) * i - Math.PI / 2;
    const rad = i % 2 === 0 ? r : r * 0.42;
    pts.push(`${(cx + Math.cos(angle) * rad).toFixed(2)},${(cy + Math.sin(angle) * rad).toFixed(2)}`);
  }
  return `M${pts.join('L')}Z`;
}

export default function ClubCrest({ size = 120, variant = 'full', className, showBand = true, title = 'New Malden Little League crest' }: ClubCrestProps) {
  const c = PALETTE[variant];
  const uidBase = variant + (showBand ? 'b' : 'n');

  return (
    <svg
      viewBox="0 0 240 240"
      width={size}
      height={size}
      className={className}
      role="img"
      aria-label={title}
      xmlns="http://www.w3.org/2000/svg"
    >
      <title>{title}</title>

      <defs>
        <path id={`${uidBase}-topArc`} d="M 18 120 A 102 102 0 0 1 222 120" fill="none" />
        <clipPath id={`${uidBase}-shieldClip`}>
          <path d="M 72 80 H 168 V 132 C 168 156, 148 172, 120 184 C 92 172, 72 156, 72 132 Z" />
        </clipPath>
      </defs>

      {/* ── outer roundel ─────────────────────────────────────────────────── */}
      <circle cx="120" cy="120" r="118" fill={c.ring} />
      <circle cx="120" cy="120" r="112" fill="none" stroke={c.ringEdge} strokeWidth="3" />
      <circle cx="120" cy="120" r="88" fill={c.field} stroke={c.ringEdge} strokeWidth="3" />

      {/* ── name band ─────────────────────────────────────────────────────── */}
      {showBand && (
        <>
          <text
            fill={c.text}
            fontSize="16.5"
            fontWeight="700"
            letterSpacing="3.4"
            fontFamily="ui-sans-serif, system-ui, -apple-system, sans-serif"
          >
            <textPath href={`#${uidBase}-topArc`} startOffset="50%" textAnchor="middle">
              NEW MALDEN LITTLE LEAGUE
            </textPath>
          </text>
          <text
            x="120"
            y="222"
            fill={c.text}
            fontSize="15"
            fontWeight="700"
            letterSpacing="3"
            textAnchor="middle"
            fontFamily="ui-sans-serif, system-ui, -apple-system, sans-serif"
          >
            EST. 1978
          </text>
          <path d={starPath(31, 196, 8)} fill={c.star} />
          <path d={starPath(209, 196, 8)} fill={c.star} />
        </>
      )}

      {/* ── shield ────────────────────────────────────────────────────────── */}
      <path
        d="M 72 80 H 168 V 132 C 168 156, 148 172, 120 184 C 92 172, 72 156, 72 132 Z"
        fill={c.shield}
        stroke={c.shieldEdge}
        strokeWidth="3.5"
        strokeLinejoin="round"
      />

      {/* chevron band */}
      <path d="M 72 132 L 120 116 L 168 132 V 146 L 120 130 L 72 146 Z" fill={c.chevron} clipPath={`url(#${uidBase}-shieldClip)`} />

      {/* founding year */}
      <text
        x="120"
        y="174"
        fill={c.year}
        fontSize="21"
        fontWeight="800"
        letterSpacing="1.5"
        textAnchor="middle"
        fontFamily="ui-sans-serif, system-ui, -apple-system, sans-serif"
      >
        1978
      </text>

      {/* ── football ──────────────────────────────────────────────────────── */}
      <g clipPath={`url(#${uidBase}-shieldClip)`}>
        <circle cx="120" cy="97" r="17" fill={c.ball} stroke={c.ballLine} strokeWidth="2.4" />
        {/* central pentagon */}
        <path d="M120 88.2 L126.6 93 L124.1 100.9 L115.9 100.9 L113.4 93 Z" fill={c.ballLine} />
        {/* seam spokes */}
        <g stroke={c.ballLine} strokeWidth="2.2" strokeLinecap="round">
          <path d="M120 88.2 V 80" />
          <path d="M126.6 93 L134.9 90" />
          <path d="M124.1 100.9 L128 108.6" />
          <path d="M115.9 100.9 L112 108.6" />
          <path d="M113.4 93 L105.1 90" />
        </g>
      </g>
    </svg>
  );
}

/**
 * Compact single-colour mark: shield with the football and chevron knocked out
 * as negative space, so it reads cleanly at 16px and reverses onto any colour.
 */
export function CrestMark({ size = 18, className }: { size?: number; className?: string }) {
  return (
    <svg
      viewBox="0 0 48 58"
      width={size}
      height={(size * 58) / 48}
      className={className}
      fill="currentColor"
      role="img"
      aria-label="New Malden Little League"
      xmlns="http://www.w3.org/2000/svg"
    >
      <title>New Malden Little League</title>
      <defs>
        <mask id="nml-crest-mark-mask">
          {/* shield silhouette */}
          <path d="M3 3 H45 V31 C45 43, 35 51, 24 55.5 C13 51, 3 43, 3 31 Z" fill="#fff" />
          {/* knocked-out football */}
          <circle cx="24" cy="23" r="9.4" fill="#000" />
          <path d="M24 18.2 L28 21.2 L26.5 26 L21.5 26 L20 21.2 Z" fill="#fff" />
          {/* knocked-out chevron */}
          <path d="M3 34.6 L24 26.6 L45 34.6 V41 L24 33 L3 41 Z" fill="#000" />
        </mask>
      </defs>
      <path d="M3 3 H45 V31 C45 43, 35 51, 24 55.5 C13 51, 3 43, 3 31 Z" mask="url(#nml-crest-mark-mask)" />
    </svg>
  );
}
