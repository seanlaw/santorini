import { DOME, legalMoves, workerAt } from "./game.js";
import { STATUES } from "./statues.js";

// The board is drawn as a flat picture of a tilted scene. A point is
// [x, y, z]: x runs right from the middle of the board, y runs back from its
// front edge, z is the height, and one unit is one square.
const TILT = (46 * Math.PI) / 180;
const DISTANCE = 11; // smaller makes the far rows shrink more
const ZOOM = 832;
const CENTER_X = 250;
const CENTER_Y = 292;
const SIN = Math.sin(TILT);
const COS = Math.cos(TILT);

const scaleAt = (y, z) => ZOOM / (DISTANCE + (y - 2.5) * COS - z * SIN);

function project([x, y, z]) {
  const scale = scaleAt(y, z);
  return [CENTER_X + x * scale, CENTER_Y - ((y - 2.5) * SIN + z * COS) * scale];
}

const outline = (points) =>
  points.map((point) => project(point).map((n) => n.toFixed(1)).join(",")).join(" ");

const Shape = ({ points, ...props }) => <polygon points={outline(points)} {...props} />;

const flat = (x, y, half, z) => [
  [x - half, y - half, z],
  [x + half, y - half, z],
  [x + half, y + half, z],
  [x - half, y + half, z],
];
const box = (half) => flat(0, 0, half, 0);
const octagon = (radius) =>
  Array.from({ length: 8 }, (_, i) => {
    const angle = ((i + 0.5) * Math.PI) / 4;
    return [radius * Math.cos(angle), radius * Math.sin(angle), 0];
  });
const lift = (plan, x, y, z, grow = 1) => plan.map(([px, py]) => [x + px * grow, y + py * grow, z]);

// The three storeys. An opening is [middle, width, bottom, top] as parts of a wall.
const LEVELS = [
  { plan: box(0.42), half: 0.42, height: 0.36, front: [[0.27, 0.26, 0, 0.62]], side: [[0.3, 0.16, 0.25, 0.62], [0.7, 0.16, 0.25, 0.62]], stairs: true },
  { plan: box(0.36), half: 0.36, height: 0.35, front: [[0.28, 0.17, 0.25, 0.68], [0.72, 0.17, 0.25, 0.68]], side: [[0.5, 0.2, 0.25, 0.68]] },
  { plan: octagon(0.32), half: 0.27, height: 0.33, front: [[0.5, 0.46, 0.08, 0.74]], side: [[0.5, 0.46, 0.08, 0.74]] },
];
const roofOf = (level) => LEVELS.slice(0, level).reduce((sum, { height }) => sum + height, 0);

const CAMERA = [0, 2.5 - DISTANCE * COS, DISTANCE * SIN];

// The walls of a block that face the viewer, lit from the left. at(u, v) turns a
// place on a wall (0 to 1 each way) into a point.
function wallsOf(plan, x, y, z, height) {
  return plan.flatMap(([ax, ay], i) => {
    const [bx, by] = plan[(i + 1) % plan.length];
    const length = Math.hypot(bx - ax, by - ay);
    const [nx, ny] = [(by - ay) / length, (ax - bx) / length];
    if (nx * (CAMERA[0] - x - ax) + ny * (CAMERA[1] - y - ay) <= 0) return [];
    return [{
      key: i,
      isFront: ny < -0.9,
      color: `hsl(212 ${22 + 8 * nx}% ${86 - 11 * nx + 1.5 * ny}%)`,
      at: (u, v) => [x + ax + (bx - ax) * u, y + ay + (by - ay) * u, z + height * v],
    }];
  });
}

function Arch({ at, opening: [middle, width, bottom, top] }) {
  const half = width / 2;
  const spring = top - (top - bottom) * 0.35;
  const curve = [0, 30, 60, 90, 120, 150, 180].map((degrees) => {
    const angle = (degrees * Math.PI) / 180;
    return [middle + half * Math.cos(angle), spring + (top - spring) * Math.sin(angle)];
  });
  const shape = [[middle - half, bottom], [middle + half, bottom], ...curve];
  const inset = shape.map(([u, v]) => at(Math.min(u + width * 0.2, middle + half), v));
  return (
    <>
      <Shape points={shape.map(([u, v]) => at(u, v))} fill="#a9b8c9" />
      <Shape points={inset} fill="#4b6079" />
    </>
  );
}

const STAIRS = [[0.5, 0], [0.96, 0], [0.96, 0.72], [0.86, 0.72], [0.86, 0.58], [0.77, 0.58], [0.77, 0.44], [0.68, 0.44], [0.68, 0.3], [0.59, 0.3], [0.59, 0.15], [0.5, 0.15]];

function Level({ x, y, z, level }) {
  const { plan, height, front, side, stairs } = level;
  const top = z + height;
  const lip = 0.045;
  return (
    <>
      {wallsOf(plan, x, y, z, height).map(({ key, isFront, color, at }) => (
        <g key={key}>
          <Shape points={[at(0, 0), at(1, 0), at(1, 1), at(0, 1)]} fill={color} stroke={color} />
          {(isFront ? front : side).map((opening, i) => <Arch key={i} at={at} opening={opening} />)}
          {isFront && stairs && (
            <>
              <Shape points={STAIRS.map(([u, v]) => at(u - 0.025, v + 0.05))} fill="#fff" />
              <Shape points={STAIRS.map(([u, v]) => at(u, v))} fill="#c3cedb" />
            </>
          )}
          <Shape points={[at(0, 0.78), at(1, 0.78), at(1, 1), at(0, 1)]} fill="#1d344024" />
        </g>
      ))}
      {wallsOf(lift(plan, 0, 0, 0, 1.06), x, y, top - lip, lip).map(({ key, color, at }) => (
        <Shape key={key} points={[at(0, 0), at(1, 0), at(1, 1), at(0, 1)]} fill={color} />
      ))}
      <Shape points={lift(plan, x, y, top, 1.06)} fill="#fff" stroke="#9fb0c2" strokeWidth="0.8" />
      <Shape points={lift(plan, x, y, top, 0.92)} fill="#e9eef4" stroke="#b9c6d4" strokeWidth="1" />
    </>
  );
}

function Dome({ x, y, z }) {
  const [cx, cy] = project([x, y, z]);
  const r = 0.265 * scaleAt(y, z);
  return (
    <g transform={`translate(${cx} ${cy}) scale(${r})`}>
      <ellipse rx="1.06" ry={1.06 * SIN} cy="0.05" fill="#c3d2de" />
      <path d={`M-1 0A1 1 0 0 1 1 0A1 ${SIN} 0 0 1 -1 0Z`} fill="url(#dome-blue)" />
      <path
        d={`M0 ${-COS}C-0.5 -0.5 -0.62 0.2 -0.55 0.64M0 ${-COS}C0.5 -0.5 0.62 0.2 0.55 0.64M0 ${-COS}V${SIN}`}
        fill="none" stroke="#0d3f74" strokeOpacity="0.45" strokeWidth="0.05"
      />
      <ellipse cx="-0.42" cy="-0.42" rx="0.2" ry="0.3" transform="rotate(38 -0.42 -0.42)" fill="#fff" opacity="0.55" />
      <circle cy={-COS - 0.1} r="0.15" fill="#eeb52b" stroke="#7a4d05" strokeWidth="0.03" />
    </g>
  );
}

// The pictures are 500 x 720, with the middle of the round base at (261, 602).
const STATUE_WIDTH = 1.15; // in squares
const STATUE_ANCHOR = [261 / 500, 602 / 720];
// Roughly the base, body and head, so that only the statue itself can be clicked.
const STATUE_SHAPE = "M118 590L190 520L175 400L110 330L125 230L190 220L170 110L260 50L355 110L335 230L410 300L345 400L345 520L404 590L390 640L261 664L130 640Z";

function Statue({ worker, x, y, z }) {
  const [cx, cy] = project([x, y - 0.1, z]);
  const width = STATUE_WIDTH * scaleAt(y, z);
  const size = width / 500;
  const left = cx - width * STATUE_ANCHOR[0];
  const top = cy - 720 * size * STATUE_ANCHOR[1];
  return (
    <g className="statue">
      <ellipse cx={cx + width * 0.05} cy={cy + width * 0.045} rx={width * 0.31} ry={width * 0.14} fill="#0004" />
      <image href={STATUES[worker]} x={left} y={top} width={width} height={720 * size} />
      <path d={STATUE_SHAPE} transform={`translate(${left} ${top}) scale(${size})`} fill="transparent" />
    </g>
  );
}

// A wavy coastline around the board, as points on the ground.
const coast = (reach) =>
  Array.from({ length: 96 }, (_, i) => {
    const angle = (i / 96) * 2 * Math.PI;
    const [cos, sin] = [Math.cos(angle), Math.sin(angle)];
    const square = 1 / (Math.abs(cos) ** 10 + Math.abs(sin) ** 10) ** 0.1;
    const radius = square * (2.62 + reach) + 0.045 * Math.sin(angle * 13) + 0.03 * Math.sin(angle * 22 + 1);
    return [radius * cos, 2.5 + radius * sin];
  });
const COAST = coast(0.12);
const SHORE = coast(0.24);

function Island() {
  const at = (points, z) => points.map(([x, y]) => [x, y, z]);
  return (
    <g aria-hidden="true">
      <Shape points={at(SHORE, -0.66)} fill="#eaf8fc" stroke="#eaf8fc" strokeWidth="9" strokeLinejoin="round" opacity="0.75" />
      <Shape points={at(SHORE, -0.62)} fill="#ecdcb4" />
      {COAST.map(([ax, ay], i) => {
        const [bx, by] = COAST[(i + 1) % COAST.length];
        if (ay > 2.5) return null; // the far side is hidden
        const slope = (by - ay) / Math.hypot(bx - ax, by - ay);
        const color = `hsl(${14 + 3 * (i % 3)} 34% ${35 - 16 * slope + 3 * (i % 2)}%)`;
        return (
          <Shape key={i} points={[[ax, ay, -0.6], [bx, by, -0.6], [bx, by, 0], [ax, ay, 0]]} fill={color} stroke={color} strokeWidth="0.7" />
        );
      })}
      <Shape points={at(COAST, -0.06)} fill="#4f8f3f" />
      <Shape points={at(COAST, 0)} fill="#79bd62" stroke="#94cf7c" />
    </g>
  );
}

// The low white walls between squares, and the taller one around the board.
function GridWalls() {
  const bar = (x1, x2, y1, y2, height) => {
    const plan = [[x1, y1], [x2, y1], [x2, y2], [x1, y2]];
    return (
      <g key={`${x1} ${y1}`}>
        {wallsOf(plan, 0, 0, 0, height).map(({ key, color, at }) => (
          <Shape key={key} points={[at(0, 0), at(1, 0), at(1, 1), at(0, 1)]} fill={color} />
        ))}
        <Shape points={plan.map(([x, y]) => [x, y, height])} fill="#fbfaf5" />
      </g>
    );
  };
  const inner = [4, 3, 2, 1];
  return (
    <g aria-hidden="true">
      {bar(-2.59, 2.59, 5, 5.09, 0.09)}
      {inner.map((y) => bar(-2.5, 2.5, y - 0.03, y + 0.03, 0.045))}
      {inner.map((n) => bar(n - 2.53, n - 2.47, 0, 5, 0.045))}
      {bar(-2.59, -2.5, 0, 5, 0.09)}
      {bar(2.5, 2.59, 0, 5, 0.09)}
      {bar(-2.59, 2.59, -0.09, 0, 0.09)}
    </g>
  );
}

export function Board({ game, targets, chosen, onSquare }) {
  const squares = game.heights
    .flatMap((line, row) =>
      line.map((height, col) => {
        const worker = workerAt(game, row, col);
        const legal = targets.some(([r, c]) => r === row && c === col);
        return {
          key: `${row}-${col}`,
          x: col - 2,
          y: 4.5 - row,
          roof: roofOf(Math.min(height, LEVELS.length)),
          row, col, height, worker, legal,
          active: legal || (worker && legalMoves(game, worker).length > 0),
          selected: worker && worker === chosen,
          click: () => onSquare(row, col, worker, legal),
        };
      }),
    );

  // Squares run from the back row to the front, so nearer things cover farther ones.
  return (
    <svg id="board" viewBox="0 60 500 442" role="group" aria-label="Game board">
      <defs>
        <radialGradient id="dome-blue" cx="0.32" cy="0.25" r="0.85">
          <stop offset="0" stopColor="#6fb6ee" />
          <stop offset="0.5" stopColor="#1f6fb8" />
          <stop offset="1" stopColor="#0b3a6e" />
        </radialGradient>
      </defs>
      <Island />
      {squares.map(({ key, x, y, row, col, selected, height }) => (
        <g key={key} aria-hidden="true">
          <Shape
            points={flat(x, y, 0.5, 0)}
            fill={selected && !height ? "#ffe27a" : (row + col) % 2 ? "#7cc067" : "#93cf79"}
          />
        </g>
      ))}
      <GridWalls />
      <g aria-hidden="true">
        {squares.filter(({ height }) => height > 0).map(({ key, x, y, height }) => {
          const reach = 0.1 + 0.09 * height;
          const near = y - 0.45;
          const right = x + 0.45;
          const far = Math.min(right + reach, 2.6); // no shadow on the sea
          return (
            <Shape
              key={key}
              points={[[x - 0.45, near, 0], [x - 0.35, near - 0.09, 0], [far, near - 0.09, 0], [far, y + 0.3, 0], [right, y + 0.45, 0]]}
              fill="#1d344038"
            />
          );
        })}
      </g>
      {squares.map(({ key, x, y, row, col, height, roof, worker, legal, active, selected, click }) => {
        const label = [
          `Row ${row + 1}, column ${col + 1}`,
          height === DOME ? "domed" : `level ${height}`,
          worker && worker.replace("-", " worker "),
          legal && "available",
        ];
        const half = height ? LEVELS[Math.min(height, LEVELS.length) - 1].half : 0.46;
        return (
          <g
            key={key}
            role="button"
            tabIndex={0}
            className={["square", active && "active", selected && "selected"].filter(Boolean).join(" ")}
            aria-label={label.filter(Boolean).join(", ")}
            onClick={click}
            onKeyDown={(event) => {
              if (event.key !== "Enter" && event.key !== " ") return;
              event.preventDefault();
              if (!event.repeat) click();
            }}
          >
            <Shape points={flat(x, y, 0.5, 0)} fill="transparent" />
            {LEVELS.slice(0, height).map((level, i) => (
              <Level key={i} x={x} y={y} z={roofOf(i)} level={level} />
            ))}
            {selected && height > 0 && <Shape points={flat(x, y, half, roof)} fill="#ffe27a" />}
            {height === DOME && <Dome x={x} y={y} z={roof} />}
            {legal && <Shape className="target" points={flat(x, y, half * 0.93, roof)} />}
            <Shape className="focus" points={flat(x, y, half, roof)} />
            {worker && <Statue worker={worker} x={x} y={y} z={roof} />}
          </g>
        );
      })}
      {/* Numbers and dots go last, so a tower in front never hides them. */}
      <g aria-hidden="true">
        {squares.map(({ key, x, y, row, col, height, roof, legal, click }) => {
          // The far left corner of a roof stays in view behind most towers.
          const corner = height ? LEVELS[Math.min(height, LEVELS.length) - 1].half * 0.8 : 0;
          const [numberX, numberY] = project([x - corner, y + corner, roof]);
          // Beside the head of a worker standing just in front, not on its face.
          const aside = workerAt(game, row + 1, col) ? 0.32 : 0;
          const [dotX, dotY] = project([x + aside, y, roof]);
          return (
            <g key={key}>
              {height > 0 && height < DOME && (
                <g className="height">
                  <circle cx={numberX} cy={numberY} r="10.5" />
                  <text x={numberX} y={numberY + 5}>{height}</text>
                </g>
              )}
              {legal && (
                <g className="dot" onClick={click}>
                  <circle cx={dotX} cy={dotY} r="20" fill="transparent" />
                  <circle cx={dotX} cy={dotY} r="9" />
                </g>
              )}
            </g>
          );
        })}
      </g>
    </svg>
  );
}
