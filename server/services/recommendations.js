// Service: picks learning resources for each skill gap, ONLY from our checked Resource catalog.
const Resource = require('../models/Resource');
const { skillKey } = require('./skills');

const PER_SKILL = 2;

// Sort helper: free resources first, then "free audit", then paid; then shorter courses first.
function compareResources(a, b) {
  const costOrder = { Free: 0, 'Free audit': 1, Paid: 2 };
  const byCost = (costOrder[a.cost] ?? 3) - (costOrder[b.cost] ?? 3);
  if (byCost !== 0) return byCost;
  return a.hours - b.hours;
}

// For every missing or partial skill, returns up to 2 catalog resources.
// If the catalog has nothing for a skill, returns ONE clearly labelled search link (never a fake course).
async function buildRecommendations(skills) {
  const gaps = skills.filter((skill) => skill.status !== 'matched');
  const keys = gaps.map((skill) => skillKey(skill.name));
  // One database query for all gaps: any resource whose tags contain one of the gap names.
  const catalog = await Resource.find({ skillTags: { $in: keys } });

  const recommendations = [];
  for (const skill of gaps) {
    const key = skillKey(skill.name);
    const matches = catalog.filter((r) => r.skillTags.includes(key)).sort(compareResources).slice(0, PER_SKILL);

    if (matches.length > 0) {
      matches.forEach((resource) => recommendations.push({ skillName: skill.name, resource: resource._id }));
    } else {
      recommendations.push({
        skillName: skill.name,
        isSearch: true,
        searchUrl: `https://www.google.com/search?q=${encodeURIComponent(`${skill.name} tutorial`)}`,
      });
    }
  }
  return recommendations;
}

module.exports = { buildRecommendations, compareResources };
