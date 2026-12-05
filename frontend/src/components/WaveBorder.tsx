// The crest ends at its starting height and slope so the two tiles join smoothly.
const crest = 'c120 20 220 14 350 -8 s220 -25 370 8 s215 25 350 -6 s250 -14 370 6';
const repeatingPath = `M0 48 ${crest} ${crest} V116 H0 Z`;

export default function WaveBorder({ className, repeat = false }: { className?: string; repeat?: boolean }) {
  return (
    <svg className={className} viewBox={repeat ? '0 0 2880 96' : '0 0 1440 96'} preserveAspectRatio="none" aria-hidden="true" focusable="false">
      <path d={repeat ? repeatingPath : 'M0 28 C170 67 330 0 520 23 S820 66 1030 27 S1280 4 1440 24 L1440 96 L0 96 Z'} transform={repeat ? 'translate(0 -20)' : undefined} fill="var(--wave-accent, #fdcd43)" opacity="var(--wave-accent-opacity, .55)" />
      <path d={repeat ? repeatingPath : 'M0 38 C190 76 315 13 510 34 S800 77 1025 39 S1250 18 1440 34 L1440 96 L0 96 Z'} transform={repeat ? 'translate(0 -10)' : undefined} fill="var(--wave-middle, #c8dbb1)" />
      <path d={repeat ? repeatingPath : 'M0 48 C180 88 300 16 510 42 S810 92 1020 52 S1260 24 1440 50 L1440 96 L0 96 Z'} fill="var(--wave-base, #f8f0d5)" />
      {repeat && [0, 1440].map(offset => (
        <g key={offset} transform={`translate(${offset} 0)`} fill="none" strokeLinecap="round">
          <path
            d="M64 51 Q113 57 173 55 M199 53 Q220 52 243 49
               M382 30 Q438 22 482 19 M502 18 Q530 18 555 19
               M777 54 Q823 63 877 64 M900 64 Q930 62 954 59
               M1102 31 Q1133 26 1166 22 M1191 21 Q1224 19 1265 21"
            stroke="#fffaf0" strokeWidth="1.5" opacity=".8" vectorEffect="non-scaling-stroke"
          />
          <path
            d="M324 52 Q370 46 413 38 M912 76 Q947 74 981 68 M1240 34 Q1270 35 1298 39"
            stroke="#9faf84" strokeWidth="1.25" opacity=".7" vectorEffect="non-scaling-stroke"
          />
          <path
            d="M105 30 h.1 M139 17 h.1 M191 24 h.1 M743 21 h.1 M804 27 h.1 M848 35 h.1 M1339 9 h.1 M1382 19 h.1"
            stroke="#fff5d5" strokeWidth="2.75" opacity=".9" vectorEffect="non-scaling-stroke"
          />
          <path
            d="M158 30 l10 -5 M217 29 h.1 M780 34 l12 -4 M865 21 h.1 M1361 12 l10 5"
            stroke="#f5ce67" strokeWidth="2.2" opacity=".9" vectorEffect="non-scaling-stroke"
          />
        </g>
      ))}
    </svg>
  );
}
