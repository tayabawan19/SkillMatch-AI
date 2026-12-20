// Tests for the score formula, using Node's built-in test runner (node:test).  Run: npm test
const test = require('node:test');
const assert = require('node:assert');
const { calculateScore, calculatePotentialScore, getPriority, scoreIncreaseIfClosed } = require('../server/services/scoring');

test('all matched gives 100 and Strong Fit', () => {
  const result = calculateScore([
    { kind: 'required', status: 'matched' },
    { kind: 'preferred', status: 'matched' },
  ]);
  assert.strictEqual(result.score, 100);
  assert.strictEqual(result.tier, 'Strong Fit');
  assert.strictEqual(result.matched, 2);
});

test('all missing gives 0 and Early Stage', () => {
  const result = calculateScore([
    { kind: 'required', status: 'missing' },
    { kind: 'preferred', status: 'missing' },
  ]);
  assert.strictEqual(result.score, 0);
  assert.strictEqual(result.tier, 'Early Stage');
  assert.strictEqual(result.missing, 2);
});

test('README example: 3 required (2 matched, 1 missing) + 1 preferred partial = 64', () => {
  const skills = [
    { name: 'A', kind: 'required', status: 'matched' },
    { name: 'B', kind: 'required', status: 'matched' },
    { name: 'C', kind: 'required', status: 'missing' },
    { name: 'D', kind: 'preferred', status: 'partial' },
  ];
  const result = calculateScore(skills);
  assert.strictEqual(result.score, 64); // 4.5 / 7 = 0.642...
  assert.strictEqual(result.tier, 'Good Fit');
  assert.deepStrictEqual([result.matched, result.partial, result.missing], [2, 1, 1]);
  assert.strictEqual(calculatePotentialScore(skills), 100);
  assert.strictEqual(scoreIncreaseIfClosed(skills, 'C'), 29); // 6.5 / 7 = 93
});

test('empty list gives 0 without dividing by zero', () => {
  const result = calculateScore([]);
  assert.strictEqual(result.score, 0);
  assert.strictEqual(calculatePotentialScore([]), 0);
});

test('tier boundaries', () => {
  // 4 required, 3 matched + 1 partial = 7/8 = 88 -> Strong Fit
  assert.strictEqual(calculateScore([
    { kind: 'required', status: 'matched' }, { kind: 'required', status: 'matched' },
    { kind: 'required', status: 'matched' }, { kind: 'required', status: 'partial' },
  ]).tier, 'Strong Fit');
  // 1 required partial = 50 -> Developing
  assert.strictEqual(calculateScore([{ kind: 'required', status: 'partial' }]).tier, 'Developing');
});

test('priority rules', () => {
  assert.strictEqual(getPriority({ kind: 'required', status: 'missing' }), 'High');
  assert.strictEqual(getPriority({ kind: 'required', status: 'partial' }), 'Medium');
  assert.strictEqual(getPriority({ kind: 'preferred', status: 'missing' }), 'Medium');
  assert.strictEqual(getPriority({ kind: 'preferred', status: 'partial' }), 'Low');
  assert.strictEqual(getPriority({ kind: 'required', status: 'matched' }), '');
});
