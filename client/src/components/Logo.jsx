// A tiny pixel font: each letter is 7 rows; "#" is a lit pixel, "." is empty (Lab 3 SVG).
const FONT = {
  S: ['.###', '#...', '#...', '.##.', '...#', '...#', '###.'],
  k: ['#...', '#...', '#..#', '#.#.', '##..', '#.#.', '#..#'],
  i: ['#', '.', '#', '#', '#', '#', '#'],
  l: ['#.', '#.', '#.', '#.', '#.', '#.', '.#'],
  M: ['#...#', '##.##', '#.#.#', '#.#.#', '#...#', '#...#', '#...#'],
  a: ['....', '....', '.##.', '...#', '.###', '#..#', '.###'],
  t: ['.#.', '.#.', '###', '.#.', '.#.', '.#.', '..#'],
  c: ['....', '....', '.##.', '#..#', '#...', '#..#', '.##.'],
  h: ['#...', '#...', '###.', '#..#', '#..#', '#..#', '#..#'],
  A: ['.##.', '#..#', '#..#', '####', '#..#', '#..#', '#..#'],
  ' ': ['.', '.', '.', '.', '.', '.', '.'],
};
// Colours are CSS variables, so the logo changes with light / dark mode (the hex after the comma is a fallback).
const INK = 'var(--color-zinc-800, #27272a)'; // the app's text colour
const ACCENT = 'var(--color-accent-600, #2754c5)'; // the app's accent colour

// Component: the "SkillMatch Ai" logo drawn as small square pixels, with the last letter shown
// white inside an accent-blue block, like a text cursor (Lab 3 SVG + Lab 13 props).
// "cell" is the size of one pixel in screen pixels.
function Logo({ cell = 3 }) {
  const text = 'SkillMatch Ai';
  const squares = []; // every square to draw: { x, y, color }
  let x = 1; // current column, starting 1 column in from the left

  for (let i = 0; i < text.length; i++) {
    const rows = FONT[text[i]];
    const width = rows[0].length;
    const isCursor = i === text.length - 1;

    if (isCursor) {
      // The block: one column of padding on each side and rows 0-7, letter pixels white, the rest blue.
      for (let col = -1; col <= width; col++) {
        for (let row = 0; row < 8; row++) {
          const lit = row < 7 && col >= 0 && col < width && rows[row][col] === '#';
          squares.push({ x: x + col, y: row, color: lit ? '#ffffff' : ACCENT });
        }
      }
    } else {
      rows.forEach((line, row) => {
        line.split('').forEach((pixel, col) => {
          if (pixel === '#') squares.push({ x: x + col, y: row, color: INK });
        });
      });
    }
    x += width + 1; // one empty column between letters
  }

  const columns = x + 1;
  return (
    <svg width={columns * cell} height={9 * cell} viewBox={`0 0 ${columns} 9`} role="img" aria-label="SkillMatch Ai">
      {squares.map((sq) => (
        <rect key={`${sq.x}-${sq.y}`} x={sq.x + 0.05} y={sq.y + 0.5} width="0.9" height="0.9" rx="0.1" style={{ fill: sq.color }} />
      ))}
    </svg>
  );
}

export default Logo;
