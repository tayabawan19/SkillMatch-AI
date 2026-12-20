// Component: a round score chart drawn with SVG, no chart library (Lab 3/4 + Lab 13 props).
// How it works: the circle's outline is one long dash. stroke-dasharray sets the dash length to
// (score% of the circumference), and the rest of the outline is a gap.
function ScoreDonut({ score, size = 160 }) {
  const radius = 60;
  const circumference = 2 * Math.PI * radius;
  const filled = (score / 100) * circumference;
  const color = score >= 80 ? '#16a34a' : score >= 60 ? '#4f46e5' : score >= 40 ? '#d97706' : '#dc2626';

  return (
    <svg width={size} height={size} viewBox="0 0 160 160" role="img" aria-label={`Readiness score ${score} out of 100`}>
      <circle cx="80" cy="80" r={radius} fill="none" stroke="#e2e8f0" strokeWidth="16" />
      <circle cx="80" cy="80" r={radius} fill="none" stroke={color} strokeWidth="16" strokeLinecap="round"
        strokeDasharray={`${filled} ${circumference}`} transform="rotate(-90 80 80)" />
      <text x="80" y="78" textAnchor="middle" fontSize="34" fontWeight="700" fill="#1e293b">{score}</text>
      <text x="80" y="102" textAnchor="middle" fontSize="13" fill="#64748b">out of 100</text>
    </svg>
  );
}

export default ScoreDonut;
