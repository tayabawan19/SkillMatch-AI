// Service: cleans up skill names so "reactjs", "React.js" and "react" all become "React".
const aliases = require('../data/skill-aliases.json');

// Turns a skill name into its standard spelling using the alias list.
// Example: normalizeSkill('  node ') returns 'Node.js'. Unknown skills keep their own spelling.
function normalizeSkill(name) {
  const trimmed = String(name || '').trim().replace(/\s+/g, ' ');
  const key = trimmed.toLowerCase();
  if (aliases[key]) return aliases[key];
  return trimmed;
}

// A lowercase version of the standard name, used to compare skills and match catalog tags.
function skillKey(name) {
  return normalizeSkill(name).toLowerCase();
}

// Cleans a list of skill names: standard spelling, no empty names, no duplicates.
function cleanSkillNames(names) {
  const seen = new Set();
  const result = [];
  for (const name of names || []) {
    const clean = normalizeSkill(name);
    const key = clean.toLowerCase();
    if (clean && !seen.has(key)) {
      seen.add(key);
      result.push(clean);
    }
  }
  return result;
}

module.exports = { normalizeSkill, skillKey, cleanSkillNames };
