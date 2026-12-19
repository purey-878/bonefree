const faces = {
  welcome: { eyes: 'M29 39v4M48 39v4', mouth: 'M30 51Q39 62 49 50' },
  curious: { eyes: 'M26 34l6 -2M30 40v3M49 38v3', mouth: 'M36 53Q42 55 46 50' },
  wink: { eyes: 'M29 39v4M44 42q5 -7 10 0', mouth: 'M30 51Q39 62 49 50' },
  thinking: { eyes: 'M31 38v3M50 38v3', mouth: 'M37 53h7' },
  delighted: { eyes: 'M24 42q5 -9 10 0M44 42q5 -9 10 0', mouth: 'M30 51Q39 68 49 51Z' },
};

type Expression = keyof typeof faces;
const portraits = import.meta.glob<string>('../assets/paulo/*.{webp,png,jpg}', {
  eager: true, import: 'default',
});

export function Paulo({ expression, className }: { expression: Expression; className: string }) {
  const portrait = Object.entries(portraits).find(([path]) => path.includes(`/${expression}.`))?.[1];
  if (portrait) return <img className={className} data-expression={expression} src={portrait} alt="" />;

  const face = faces[expression];
  return (
    <svg className={className} data-expression={expression} viewBox="0 0 80 80" fill="none" aria-hidden="true" focusable="false">
      <path d="M43 20C42 10 49 5 59 7C58 17 51 22 43 20Z" fill="#7baf4b" stroke="#164c39" strokeWidth="2.5" strokeLinejoin="round" />
      <path d="M39 22C34 13 28 13 24 14" stroke="#164c39" strokeWidth="3" strokeLinecap="round" />
      <path d="M66 44C66 60 54 70 38 69L23 75L25 64C15 59 11 51 12 41C13 26 25 19 41 20C57 21 67 30 66 44Z" fill="#fff8df" stroke="#164c39" strokeWidth="3" strokeLinejoin="round" />
      <g stroke="#164c39" strokeLinecap="round" strokeWidth="3.5">
        <path d={face.eyes} />
        <path d={face.mouth} fill={expression === 'delighted' ? '#164c39' : 'none'} />
      </g>
      <circle cx="23" cy="48" r="4" fill="#e7aa7b" opacity=".65" /><circle cx="55" cy="48" r="4" fill="#e7aa7b" opacity=".65" />
      <path d="M70 19V27M66 23H74" stroke="#164c39" strokeWidth="2.5" strokeLinecap="round" />
    </svg>
  );
}
