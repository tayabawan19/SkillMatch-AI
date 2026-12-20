// Helper: the SVG path of one pie slice, from "start" to "end" measured in turns (0 = top, 1 = full circle).
// It draws a line from the centre to the edge, an arc along the edge, and closes back to the centre (Lab 3 SVG).
function slicePath(start, end) {
  const point = (turn) => [60 + 56 * Math.sin(turn * 2 * Math.PI), 60 - 56 * Math.cos(turn * 2 * Math.PI)];
  const [x0, y0] = point(start);
  const [x1, y1] = point(end);
  const largeArc = end - start > 0.5 ? 1 : 0; // the arc goes the long way round when the slice is over half
  return `M 60 60 L ${x0} ${y0} A 56 56 0 ${largeArc} 1 ${x1} ${y1} Z`;
}

// Component: a pie chart with a legend of counts and percentages (Lab 13 props + map with key).
// slices = [{ label, value, fill, dot }]: "fill" colours the SVG slice, "dot" colours the legend dot.
function PieChart({ title, note, slices, emptyText }) {
  const total = slices.reduce((sum, slice) => sum + slice.value, 0);

  // Work out where each slice starts and ends. Slices with 0 are skipped (they have no size).
  let start = 0;
  const shapes = slices.filter((slice) => slice.value > 0).map((slice) => {
    const end = start + slice.value / total;
    const shape = { ...slice, start, end };
    start = end;
    return shape;
  });

  return (
    <section>
      <h2 className="text-lg font-semibold text-zinc-900">{title}</h2>
      <p className="mt-1 text-sm text-zinc-500">{note}</p>
      {total === 0 ? (
        <p className="mt-5 text-sm text-zinc-500">{emptyText}</p>
      ) : (
        <div className="mt-5 flex items-center gap-8">
          <svg viewBox="0 0 120 120" className="h-36 w-36 shrink-0 animate-pop" role="img"
            aria-label={`${title}: ${slices.map((s) => `${s.label} ${s.value}`).join(', ')}`}>
            {shapes.map((shape, i) => (
              shape.end - shape.start >= 1 ? (
                <circle key={shape.label} cx="60" cy="60" r="56" className={shape.fill}><title>{`${shape.label}: ${shape.value}`}</title></circle>
              ) : (
                <path key={shape.label} d={slicePath(shape.start, shape.end)} className={`${shape.fill} animate-fade transition-opacity hover:opacity-80`}
                  style={{ stroke: 'var(--page-bg)', strokeWidth: 1.5, animationDelay: `${150 + i * 120}ms` }}>
                  <title>{`${shape.label}: ${shape.value}`}</title>
                </path>
              )
            ))}
          </svg>
          <ul className="space-y-2.5 text-sm">
            {slices.map((slice, i) => (
              <li key={slice.label} className="flex animate-rise items-center gap-2" style={{ animationDelay: `${250 + i * 90}ms` }}>
                <span className={`h-2.5 w-2.5 shrink-0 rounded-full ${slice.dot}`}></span>
                <span className="text-zinc-700">{slice.label}</span>
                <span className="font-medium tabular-nums text-zinc-900">{slice.value}</span>
                <span className="tabular-nums text-zinc-500">{Math.round((slice.value / total) * 100)}%</span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  );
}

export default PieChart;
