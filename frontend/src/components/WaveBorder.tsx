// The crest ends at its starting height and slope so the two tiles join smoothly.
const crest = 'c120 20 220 14 350 -8 s220 -25 370 8 s215 25 350 -6 s250 -14 370 6';
const repeatingPath = `M0 48 ${crest} ${crest} V116 H0 Z`;

const layers = [
  {
    path: 'M0 28 C170 67 330 0 520 23 S820 66 1030 27 S1280 4 1440 24 L1440 96 L0 96 Z',
    offset: 'translate(0 -20)',
    fill: 'var(--wave-accent, #fdcd43)',
    opacity: 'var(--wave-accent-opacity, .55)',
  },
  {
    path: 'M0 38 C190 76 315 13 510 34 S800 77 1025 39 S1250 18 1440 34 L1440 96 L0 96 Z',
    offset: 'translate(0 -10)',
    fill: 'var(--wave-middle, #c8dbb1)',
  },
  {
    path: 'M0 48 C180 88 300 16 510 42 S810 92 1020 52 S1260 24 1440 50 L1440 96 L0 96 Z',
    fill: 'var(--wave-base, #f8f0d5)',
  },
];

export default function WaveBorder({ className, repeat = false }: { className?: string; repeat?: boolean }) {
  return (
    <svg className={className} viewBox={repeat ? '0 0 2880 96' : '0 0 1440 96'} preserveAspectRatio="none" aria-hidden="true" focusable="false">
      {layers.map(({ path, offset, fill, opacity }) => (
        <path key={fill} d={repeat ? repeatingPath : path} transform={repeat ? offset : undefined} fill={fill} opacity={opacity} />
      ))}
    </svg>
  );
}
