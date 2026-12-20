// Component: a round score chart drawn with SVG, no chart library (Lab 3/4 + Lab 13 props).
// How it works: the circle's outline is one long dash. stroke-dasharray sets the dash length to
// (score% of the circumference), and the rest of the outline is a gap.
// "label" is the small text under the number; size="small" draws a compact ring with no label.
function ScoreDonut({ score, size = 200, label = 'Job ready' }) {
  const radius = 64;
  const circumference = 2 * Math.PI * radius;
  const filled = (score / 100) * circumference;
  const small = size < 100;

  return (
    <svg width={size} height={size} viewBox="0 0 160 160" role="img" aria-label={`Readiness score ${score} out of 100`}>
      <circle cx="80" cy="80" r={radius} fill="none" stroke="#e5e7ef" strokeWidth={small ? 14 : 12} />
      <circle cx="80" cy="80" r={radius} fill="none" stroke="#42448f" strokeWidth={small ? 14 : 12} strokeLinecap="round"
        strokeDasharray={`${filled} ${circumference}`} transform="rotate(-90 80 80)" />
      <text x="80" y={small ? 92 : 84} textAnchor="middle" fontSize={small ? 36 : 38} fontWeight="700" fill="#1e2233">{score}%</text>
      {!small && (
        <text x="80" y="108" textAnchor="middle" fontSize="11" letterSpacing="1.5" fill="#64748b">{label.toUpperCase()}</text>
      )}
    </svg>
  );
}

export default ScoreDonut;
