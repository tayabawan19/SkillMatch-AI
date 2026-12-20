import { useEffect, useState } from 'react';

// Component: a round score chart drawn with SVG, no chart library (Lab 3/4 + Lab 13 props).
// How it works: the circle's outline is one long dash. stroke-dasharray sets the dash length to
// (score% of the circumference), and the rest of the outline is a gap.
// Animation: it first draws 0, then (after mount) the real score; the CSS transition fills the ring once.
// "label" is the small text under the number; a size under 100 draws a compact ring with no label.
function ScoreDonut({ score, size = 200, label = 'Readiness' }) {
  const [shown, setShown] = useState(0);
  const radius = 64;
  const circumference = 2 * Math.PI * radius;
  const small = size < 100;

  // After the first paint, switch to the real score so the transition plays (Lab 14 useEffect).
  useEffect(() => {
    const timer = setTimeout(() => setShown(score), 60);
    return () => clearTimeout(timer); // cleanup if the component disappears first
  }, [score]);

  return (
    <svg width={size} height={size} viewBox="0 0 160 160" role="img" aria-label={`Readiness score ${score} out of 100`}>
      <circle cx="80" cy="80" r={radius} fill="none" strokeWidth={small ? 14 : 10} className="stroke-zinc-100" />
      <circle cx="80" cy="80" r={radius} fill="none" strokeWidth={small ? 14 : 10} strokeLinecap="round"
        strokeDasharray={`${(shown / 100) * circumference} ${circumference}`} transform="rotate(-90 80 80)"
        className="stroke-accent-600 transition-[stroke-dasharray] duration-1000 ease-out motion-reduce:transition-none" />
      <text x="80" y={small ? 92 : 86} textAnchor="middle" fontSize={small ? 36 : 44} fontWeight="600"
        fontFamily="Bricolage Grotesque, sans-serif" className="fill-zinc-900">{score}</text>
      {!small && (
        <text x="80" y="110" textAnchor="middle" fontSize="11" letterSpacing="1.2" className="fill-zinc-500">{label.toUpperCase()}</text>
      )}
    </svg>
  );
}

export default ScoreDonut;
