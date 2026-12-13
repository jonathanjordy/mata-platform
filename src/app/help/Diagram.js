// A small kit for the diagrams in Help: boxes, arrows and labels drawn in SVG, in the design system's colors.
// Diagrams are drawn 640 wide, the width of a topic's text column, so their text shows at its real size. On narrower
// screens they scroll sideways instead of shrinking below 12px.

const INK = '#1A1A1A';
const LINE = '#6B7280'; // gray-500: 4.8:1 on white, enough for lines and arrowheads

// Box colors. Dataset and data element use their badge colors; done uses the C1 green of Approved.
const TONES = {
  plain: { fill: '#FFFFFF', stroke: '#E5E7EB', title: INK, sub: '#4B5563' },
  muted: { fill: '#F9FAFB', stroke: '#E5E7EB', title: INK, sub: '#4B5563' },
  ink: { fill: INK, stroke: INK, title: '#FFFFFF', sub: '#9CA3AF' },
  dataset: { fill: 'rgb(239 246 255)', stroke: 'rgb(191 219 254)', title: INK, sub: 'rgb(29 78 216)' },
  element: { fill: 'rgb(250 245 255)', stroke: 'rgb(233 213 255)', title: INK, sub: 'rgb(126 34 206)' },
  done: { fill: 'rgb(240 253 244)', stroke: 'rgb(187 247 208)', title: INK, sub: 'rgb(21 128 61)' },
  // Ticket statuses, in the colors of their badges
  approved: { fill: 'rgb(240 253 244)', stroke: 'rgb(187 247 208)', title: 'rgb(21 128 61)', sub: '#4B5563' },
  waiting: { fill: 'rgb(239 246 255)', stroke: 'rgb(191 219 254)', title: 'rgb(29 78 216)', sub: '#4B5563' },
  stopped: { fill: 'rgb(254 242 242)', stroke: 'rgb(254 202 202)', title: 'rgb(185 28 28)', sub: '#4B5563' },
  closed: { fill: '#F9FAFB', stroke: '#E5E7EB', title: '#4B5563', sub: '#4B5563' },
};

const MONO = 'var(--font-jetbrains-mono), ui-monospace, monospace';

/** The frame around a diagram, with a caption under it. `label` describes the whole picture to screen readers. */
export const Diagram = ({ label, caption, width = 640, height, children, testId }) => (
  <figure className="py-2" data-testid={testId}>
    <div className="overflow-x-auto rounded-xl border border-gray-200 bg-white p-4 sm:p-6">
      <svg
        viewBox={`0 0 ${width} ${height}`}
        role="img"
        aria-label={label}
        className="block w-full h-auto mx-auto"
        style={{ minWidth: width * 0.94, maxWidth: width }}
      >
        {children}
      </svg>
    </div>
    {caption && <figcaption className="mt-3 text-sm leading-relaxed text-gray-600">{caption}</figcaption>}
  </figure>
);

/**
 * A box with a title and an optional line under it. `title` can be an array for a title on two lines.
 * `mono` sets the title in the code font, for technical names.
 */
export const Box = ({ x, y, w, h = 56, title, sub, tone = 'plain', dashed = false, mono = false, align = 'middle' }) => {
  const colors = TONES[tone];
  const lines = [title].flat();
  const titleSize = mono ? 13 : 14;
  const lineHeight = 18;
  const block = lines.length * lineHeight + (sub ? 18 : 0);
  const top = y + (h - block) / 2 + 13; // baseline of the first line
  const textX = align === 'start' ? x + 16 : x + w / 2;
  return (
    <g>
      <rect
        x={x}
        y={y}
        width={w}
        height={h}
        rx={8}
        fill={colors.fill}
        stroke={colors.stroke}
        strokeWidth={1.5}
        strokeDasharray={dashed ? '6 4' : undefined}
      />
      {lines.map((line, index) => (
        <text
          key={index}
          x={textX}
          y={top + index * lineHeight}
          textAnchor={align}
          fontSize={titleSize}
          fontWeight={mono ? 500 : 600}
          fontFamily={mono ? MONO : undefined}
          fill={colors.title}
        >
          {line}
        </text>
      ))}
      {sub && (
        <text x={textX} y={top + lines.length * lineHeight + 2} textAnchor={align} fontSize={12} fontWeight={500} fill={colors.sub}>
          {sub}
        </text>
      )}
    </g>
  );
};

/** A tinted area behind a group of boxes, with its name at the top left. */
export const Area = ({ x, y, w, h, title, tone = 'muted', dashed = false }) => {
  const colors = TONES[tone];
  return (
    <g>
      <rect
        x={x}
        y={y}
        width={w}
        height={h}
        rx={12}
        fill={colors.fill}
        stroke={colors.stroke}
        strokeWidth={1.5}
        strokeDasharray={dashed ? '6 4' : undefined}
      />
      {title && (
        <text x={x + 14} y={y + 22} fontSize={13} fontWeight={600} fill={colors.sub === '#4B5563' ? INK : colors.sub}>
          {title}
        </text>
      )}
    </g>
  );
};

const arrowhead = ([x1, y1], [x2, y2], key) => {
  const angle = Math.atan2(y2 - y1, x2 - x1);
  const size = 8;
  const corner = (spread) => `${x2 - size * Math.cos(angle - spread)},${y2 - size * Math.sin(angle - spread)}`;
  return <polygon key={key} points={`${x2},${y2} ${corner(0.45)} ${corner(-0.45)}`} fill={LINE} />;
};

/**
 * A line through `points` ([x, y] pairs), with an arrowhead at the end (and at the start too with `both`, or none
 * with `head={false}`). `label` sits at `labelAt` on a white patch so the line doesn't run through it.
 */
export const Arrow = ({ points, head = true, both = false, dashed = false, label, labelAt, labelWidth }) => {
  const path = points.map(([x, y], index) => `${index ? 'L' : 'M'}${x} ${y}`).join(' ');
  const last = points.length - 1;
  return (
    <g>
      <path d={path} fill="none" stroke={LINE} strokeWidth={1.5} strokeDasharray={dashed ? '5 4' : undefined} />
      {head && arrowhead(points[last - 1], points[last], 'end')}
      {both && arrowhead(points[1], points[0], 'start')}
      {label && <Label x={labelAt[0]} y={labelAt[1]} width={labelWidth} text={label} />}
    </g>
  );
};

/** A small label centered on (x, y), on a white patch. */
export const Label = ({ x, y, text, width, background = '#FFFFFF' }) => {
  const patch = width ?? text.length * 6.8 + 12;
  return (
    <g>
      <rect x={x - patch / 2} y={y - 10} width={patch} height={20} rx={4} fill={background} />
      <text x={x} y={y + 4} textAnchor="middle" fontSize={12} fontWeight={500} fill="#4B5563">
        {text}
      </text>
    </g>
  );
};

/** Plain text, such as a column heading over a diagram. */
export const Text = ({ x, y, children, anchor = 'start', size = 13, weight = 600, color = '#6B7280' }) => (
  <text x={x} y={y} textAnchor={anchor} fontSize={size} fontWeight={weight} fill={color}>
    {children}
  </text>
);

/** A plain line with no arrowhead, such as "contains" between a dataset and a data element. */
export const Line = ({ points, dashed = false }) => <Arrow points={points} head={false} dashed={dashed} />;
