// Service: calculates the readiness score. Pure functions: no database, no AI.
// Formula (see README):
//   weight: required = 2, preferred = 1
//   points: matched = 1, partial = 0.5, missing = 0
//   score  = sum(weight x points) / sum(weight) x 100, rounded

const WEIGHTS = { required: 2, preferred: 1 };
const POINTS = { matched: 1, partial: 0.5, missing: 0 };

// Turns a score (0-100) into a tier name.
function getTier(score) {
  if (score >= 80) return 'Strong Fit';
  if (score >= 60) return 'Good Fit';
  if (score >= 40) return 'Developing';
  return 'Early Stage';
}

// Calculates the score, tier and how many skills are matched / partial / missing.
// skills is a list like [{ kind: 'required', status: 'matched' }, ...]
function calculateScore(skills) {
  let earned = 0;
  let total = 0;
  let matched = 0;
  let partial = 0;
  let missing = 0;

  for (const skill of skills) {
    const weight = WEIGHTS[skill.kind] || 1;
    const points = POINTS[skill.status] || 0;
    earned += weight * points;
    total += weight;
    if (skill.status === 'matched') matched++;
    else if (skill.status === 'partial') partial++;
    else missing++;
  }

  // An empty list would mean dividing by zero, so the score is 0.
  const score = total === 0 ? 0 : Math.round((earned / total) * 100);
  return { score, tier: getTier(score), matched, partial, missing };
}

// The score the student would get if every gap were closed (every skill treated as matched).
function calculatePotentialScore(skills) {
  // We copy the fields by name (not with ...spread) so this also works for Mongoose sub-documents.
  const allMatched = skills.map((skill) => ({ name: skill.name, kind: skill.kind, status: 'matched' }));
  return calculateScore(allMatched).score;
}

// How urgent a gap is: missing required = High, partial required or missing preferred = Medium,
// partial preferred = Low. Matched skills are not gaps, so they get ''.
function getPriority(skill) {
  if (skill.status === 'matched') return '';
  if (skill.kind === 'required') return skill.status === 'missing' ? 'High' : 'Medium';
  return skill.status === 'missing' ? 'Medium' : 'Low';
}

// How many points the score would go up if this ONE skill were matched (used to show "impact").
function scoreIncreaseIfClosed(skills, skillName) {
  const before = calculateScore(skills).score;
  // Copy each skill's fields by name (spreading a Mongoose sub-document would lose them).
  const changed = skills.map((s) => ({ name: s.name, kind: s.kind, status: s.name === skillName ? 'matched' : s.status }));
  const after = calculateScore(changed).score;
  return after - before;
}

module.exports = { calculateScore, calculatePotentialScore, getPriority, getTier, scoreIncreaseIfClosed };
