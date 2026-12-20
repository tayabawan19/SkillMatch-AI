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
const GREEN = '#86d84f';
const DARK = '#0f1512';

// Component: the "SkillMatch Ai" logo drawn as green pixels, with the last letter shown
// dark inside a glowing block, like a text cursor (Lab 3 SVG + Lab 13 props).
// "cell" is the size of one pixel in screen pixels.
function Logo({ cell = 3 }) {
  const text = 'SkillMatch Ai';
  const squares = []; // every square to draw: { x, y, color, dot }
  let x = 1; // current column, starting 1 column in from the left

  for (let i = 0; i < text.length; i++) {
    const rows = FONT[text[i]];
    const width = rows[0].length;
    const isCursor = i === text.length - 1;

    if (isCursor) {
      // The block: one column of padding on each side and rows 0-7, letter pixels dark, the rest green.
      for (let col = -1; col <= width; col++) {
        for (let row = 0; row < 8; row++) {
          const lit = row < 7 && col >= 0 && col < width && rows[row][col] === '#';
          squares.push({ x: x + col, y: row, color: lit ? DARK : GREEN, dot: !lit });
        }
      }
    } else {
      rows.forEach((line, row) => {
        line.split('').forEach((pixel, col) => {
          if (pixel === '#') squares.push({ x: x + col, y: row, color: GREEN, dot: false });
        });
      });
    }
    x += width + 1; // one empty column between letters
  }

  const columns = x + 1;
  return (
    <svg width={columns * cell} height={9 * cell} viewBox={`0 0 ${columns} 9`} role="img" aria-label="SkillMatch Ai">
      {squares.map((sq) => (
        <g key={`${sq.x}-${sq.y}`}>
          <rect x={sq.x + 0.08} y={sq.y + 0.5} width="0.84" height="0.84" rx="0.08" fill={sq.color}
            style={sq.dot ? { filter: `drop-shadow(0 0 0.6px ${GREEN})` } : undefined} />
          {sq.dot && <rect x={sq.x + 0.42} y={sq.y + 0.84} width="0.16" height="0.16" fill="#3f7a2a" />}
        </g>
      ))}
    </svg>
  );
}

export default Logo;
