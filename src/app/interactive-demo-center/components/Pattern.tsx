// Local vector studies keep the library independent of third-party image hosts.
const palettes = [
  ['#dce9da', '#18594a', '#d97b59'],
  ['#f6e4ce', '#905a3f', '#c28544'],
  ['#c9e1e1', '#214f50', '#d9855c'],
  ['#193e36', '#b3d5bd', '#edb38a'],
];

export default function Pattern({ seed }: { seed: number }) {
  const [paper, ink, accent] = palettes[seed % palettes.length];
  const x = 85 + ((seed * 63) % 225);
  return (
    <svg
      className="h-full w-full transition-transform duration-700 motion-safe:group-hover:scale-105"
      viewBox="0 0 400 150"
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
    >
      <rect width="400" height="150" fill={paper} />
      <circle cx={x} cy={55 + ((seed * 15) % 50)} r={25 + (seed % 3) * 10} fill={accent} />
      <g stroke={ink} strokeWidth="1" fill="none">
        {Array.from({ length: 21 }, (_, i) => (
          <path
            key={i}
            d={`M-12 ${40 + i * 5} Q${x - 65} ${(seed % 2 === 0 ? 195 : -75) + 6 * i} ${x} ${75 + 2 * i} T 440 ${46 + 8 * i}`}
          />
        ))}
      </g>
    </svg>
  );
}
