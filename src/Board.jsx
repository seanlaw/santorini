import { useEffect, useRef, useState } from "react";
import { DOME, legalMoves, workerAt } from "./game.js";
import { placeDots } from "./dots.js";
import { COS, DISTANCE, SIN, project, scaleAt } from "./projection.js";
import { seenFrom } from "./rotate.js";
import { STATUES } from "./statues.js";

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

// Turns a point, or a shape around its own middle, by an angle in radians.
const spin = ([x, y], angle) => [
  x * Math.cos(angle) - y * Math.sin(angle),
  x * Math.sin(angle) + y * Math.cos(angle),
];
const spinPlan = (plan, angle) => plan.map((point) => spin(point, angle));
// Turns a point on the board around the middle of the board.
function onBoard([x, y], angle) {
  const [turnedX, turnedY] = spin([x, y - 2.5], angle);
  return [turnedX, turnedY + 2.5];
}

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

function Level({ x, y, z, level, angle }) {
  const { height, front, side, stairs } = level;
  const plan = spinPlan(level.plan, angle);
  const top = z + height;
  const lip = 0.045;
  return (
    <>
      {wallsOf(plan, x, y, z, height).map(({ key, color, at }) => (
        <g key={key}>
          <Shape points={[at(0, 0), at(1, 0), at(1, 1), at(0, 1)]} fill={color} stroke={color} />
          {(key === 0 ? front : side).map((opening, i) => <Arch key={i} at={at} opening={opening} />)}
          {key === 0 && stairs && (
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

function Island({ angle }) {
  const at = (points, z) => points.map((point) => [...onBoard(point, angle), z]);
  const edge = at(COAST, 0);
  return (
    <g aria-hidden="true">
      <Shape points={at(SHORE, -0.66)} fill="#eaf8fc" stroke="#eaf8fc" strokeWidth="9" strokeLinejoin="round" opacity="0.75" />
      <Shape points={at(SHORE, -0.62)} fill="#ecdcb4" />
      {edge.map(([ax, ay], i) => {
        const [bx, by] = edge[(i + 1) % edge.length];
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
function GridWalls({ angle }) {
  const bar = ([x1, x2, y1, y2], height) => {
    const plan = [[x1, y1], [x2, y1], [x2, y2], [x1, y2]].map((point) => onBoard(point, angle));
    return (
      <g key={`${x1} ${y1}`}>
        {wallsOf(plan, 0, 0, 0, height).map(({ key, color, at }) => (
          <Shape key={key} points={[at(0, 0), at(1, 0), at(1, 1), at(0, 1)]} fill={color} />
        ))}
        <Shape points={plan.map(([x, y]) => [x, y, height])} fill="#fbfaf5" />
      </g>
    );
  };
  const inner = [4, 3, 2, 1].flatMap((n) => [
    [-2.5, 2.5, n - 0.03, n + 0.03],
    [n - 2.53, n - 2.47, 0, 5],
  ]);
  const outer = [[-2.59, 2.59, 5, 5.09], [-2.59, -2.5, 0, 5], [2.5, 2.59, 0, 5], [-2.59, 2.59, -0.09, 0]]
    .map((sides) => ({ sides, y: onBoard([(sides[0] + sides[1]) / 2, (sides[2] + sides[3]) / 2], angle)[1] }))
    .sort((a, b) => b.y - a.y);
  return (
    <g aria-hidden="true">
      {outer.filter(({ y }) => y > 2.6).map(({ sides }) => bar(sides, 0.09))}
      {inner.map((sides) => bar(sides, 0.045))}
      {outer.filter(({ y }) => y <= 2.6).map(({ sides }) => bar(sides, 0.09))}
    </g>
  );
}

// The shadow a building throws to the right, kept on the island.
function Shadow({ x, y, height, angle }) {
  const base = spinPlan(LEVELS[0].plan, angle);
  const reach = 0.13 + 0.09 * height;
  const points = [...lift(base, x, y, 0), ...lift(base, x + reach, y - 0.1, 0)].map(([px, py]) => [
    Math.min(px, 2.6),
    py,
  ]);
  return <Shape points={hull(points).map(([px, py]) => [px, py, 0])} fill="#1d344038" />;
}

// The outline around a set of points.
function hull(points) {
  const sorted = [...points].sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const half = (list) => {
    const line = [];
    for (const [x, y] of list) {
      while (line.length > 1) {
        const [[ax, ay], [bx, by]] = line.slice(-2);
        if ((bx - ax) * (y - ay) - (by - ay) * (x - ax) > 0) break;
        line.pop();
      }
      line.push([x, y]);
    }
    return line.slice(0, -1);
  };
  return [...half(sorted), ...half(sorted.reverse())];
}

const TURN_TIME = 550; // milliseconds

// The number of quarter turns shown right now, catching up smoothly with `turns`.
function useTurning(turns) {
  const [shown, setShown] = useState(turns);
  const current = useRef(turns);
  useEffect(() => {
    const from = current.current;
    if (from === turns) return undefined;
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const start = performance.now();
    let frame;
    function step(now) {
      const t = still ? 1 : Math.min(Math.max((now - start) / TURN_TIME, 0), 1);
      const eased = t * t * (3 - 2 * t);
      current.current = t === 1 ? turns : from + (turns - from) * eased;
      setShown(current.current);
      if (t < 1) frame = requestAnimationFrame(step);
    }
    frame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame);
  }, [turns]);
  return shown;
}

// `turns` counts the quarter turns to the right that the board has made.
export function Board({ game, targets, chosen, turns, onSquare }) {
  const shown = useTurning(turns);
  const angle = (-shown * Math.PI) / 2;
  // A half-turned board is wider, so it steps back to stay in the picture.
  const zoom = 1 - 0.24 * Math.abs(Math.sin(2 * angle));
  const squares = game.heights
    .flatMap((line, row) =>
      line.map((height, col) => {
        const worker = workerAt(game, row, col);
        const legal = targets.some(([r, c]) => r === row && c === col);
        const [x, y] = onBoard([col - 2, 4.5 - row], angle);
        return {
          key: `${row}-${col}`,
          x,
          y,
          roof: roofOf(Math.min(height, LEVELS.length)),
          row, col, height, worker, legal,
          active: legal || (worker && legalMoves(game, worker).length > 0),
          selected: worker && worker === chosen,
          click: () => onSquare(row, col, worker, legal),
        };
      }),
    )
    .sort((a, b) => Math.round((b.y - a.y) * 100) || a.x - b.x);

  const dots = placeDots(squares);
  const tile = (x, y, half, z) => lift(spinPlan(box(half), angle), x, y, z);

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
      <g transform={`translate(250 292) scale(${zoom}) translate(-250 -292)`}>
      <Island angle={angle} />
      {squares.map(({ key, x, y, row, col, selected, height }) => (
        <g key={key} aria-hidden="true">
          <Shape
            points={tile(x, y, 0.5, 0)}
            fill={selected && !height ? "#ffe27a" : (row + col) % 2 ? "#7cc067" : "#93cf79"}
          />
        </g>
      ))}
      <GridWalls angle={angle} />
      <g aria-hidden="true">
        {squares.filter(({ height }) => height > 0).map(({ key, x, y, height }) => (
          <Shadow key={key} x={x} y={y} height={height} angle={angle} />
        ))}
      </g>
      {squares.map(({ key, x, y, row, col, height, roof, worker, legal, active, selected, click }) => {
        const [seenRow, seenCol] = seenFrom(turns, row, col);
        const label = [
          `Row ${seenRow + 1}, column ${seenCol + 1}`,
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
            <Shape points={tile(x, y, 0.5, 0)} fill="transparent" />
            {LEVELS.slice(0, height).map((level, i) => (
              <Level key={i} x={x} y={y} z={roofOf(i)} level={level} angle={angle} />
            ))}
            {selected && height > 0 && <Shape points={tile(x, y, half, roof)} fill="#ffe27a" />}
            {height === DOME && <Dome x={x} y={y} z={roof} />}
            {legal && <Shape className="target" points={tile(x, y, half * 0.93, roof)} />}
            <Shape className="focus" points={tile(x, y, half, roof)} />
            {worker && <Statue worker={worker} x={x} y={y} z={roof} />}
          </g>
        );
      })}
      {/* Numbers and dots go last, so a tower in front never hides them. */}
      <g aria-hidden="true">
        {squares.map((square) => {
          const { key, x, y, height, roof, legal, click } = square;
          // The far left corner of a roof stays in view behind most towers.
          const corner = height ? LEVELS[Math.min(height, LEVELS.length) - 1].half * 0.8 : 0;
          const [numberX, numberY] = project([x - corner, y + corner, roof]);
          return (
            <g key={key}>
              {height > 0 && height < DOME && (
                <g className="height">
                  <circle cx={numberX} cy={numberY} r="10.5" />
                  <text x={numberX} y={numberY + 5}>{height}</text>
                </g>
              )}
              {legal && (
                <g className="dot" onClick={click} transform={`translate(${dots.get(key).join(" ")})`}>
                  <circle r="20" fill="transparent" />
                  <circle r="9" />
                </g>
              )}
            </g>
          );
        })}
      </g>
      </g>
    </svg>
  );
}
