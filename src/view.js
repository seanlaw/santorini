// Where everything on the board appears in the picture, and what hides what.
import { DOME, workerAt } from "./game.js";

// The board is drawn as a flat picture of a tilted scene. A point is
// [x, y, z]: x runs right from the middle of the board, y runs back from its
// front edge, z is the height, and one unit is one square.
const TILT = (46 * Math.PI) / 180;
const DISTANCE = 11; // smaller makes the far rows shrink more
const ZOOM = 832;
const CENTER_X = 250;
const CENTER_Y = 292;
export const SIN = Math.sin(TILT);
export const COS = Math.cos(TILT);

export const scaleAt = (y, z) => ZOOM / (DISTANCE + (y - 2.5) * COS - z * SIN);

export function project([x, y, z]) {
  const scale = scaleAt(y, z);
  return [CENTER_X + x * scale, CENTER_Y - ((y - 2.5) * SIN + z * COS) * scale];
}

export const flat = (x, y, half, z) => [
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
export const lift = (plan, x, y, z, grow = 1) => plan.map(([px, py]) => [x + px * grow, y + py * grow, z]);

// The three storeys. An opening is [middle, width, bottom, top] as parts of a wall.
export const LEVELS = [
  { plan: box(0.42), half: 0.42, height: 0.36, front: [[0.27, 0.26, 0, 0.62]], side: [[0.3, 0.16, 0.25, 0.62], [0.7, 0.16, 0.25, 0.62]], stairs: true },
  { plan: box(0.36), half: 0.36, height: 0.35, front: [[0.28, 0.17, 0.25, 0.68], [0.72, 0.17, 0.25, 0.68]], side: [[0.5, 0.2, 0.25, 0.68]] },
  { plan: octagon(0.32), half: 0.27, height: 0.33, front: [[0.5, 0.46, 0.08, 0.74]], side: [[0.5, 0.46, 0.08, 0.74]] },
];
export const roofOf = (level) => LEVELS.slice(0, level).reduce((sum, { height }) => sum + height, 0);

export const CAMERA = [0, 2.5 - DISTANCE * COS, DISTANCE * SIN];

export const DOME_RADIUS = 0.265;

// The statue pictures are 500 x 720, with the middle of the round base at (261, 602).
export const STATUE = { width: 500, height: 720, baseX: 261, baseY: 602 };
const STATUE_SQUARES = 1.15; // the width of a picture, in squares
// Roughly the base, body and head. The rest of the picture is empty.
export const STATUE_OUTLINE = [
  [118, 590], [190, 520], [175, 400], [110, 330], [125, 230], [190, 220], [170, 110], [260, 50],
  [355, 110], [335, 230], [410, 300], [345, 400], [345, 520], [404, 590], [390, 640], [261, 664], [130, 640],
];
// Points spread over the head, body, legs and base.
const STATUE_POINTS = [
  [265, 110], [230, 130], [300, 130], [265, 170],
  [265, 240], [215, 240], [315, 240], [265, 300], [220, 310], [310, 310],
  [265, 400], [225, 400], [305, 400], [240, 480], [290, 480],
  [215, 560], [305, 560], [150, 605], [261, 635], [370, 605],
];

// Where a statue standing at (x, y, z) is drawn, and how to place its points.
export function statueAt(x, y, z) {
  const [cx, cy] = project([x, y - 0.1, z]);
  const size = (STATUE_SQUARES * scaleAt(y, z)) / STATUE.width;
  const left = cx - STATUE.baseX * size;
  const top = cy - STATUE.baseY * size;
  return { cx, cy, size, left, top, place: ([px, py]) => [left + px * size, top + py * size] };
}

function inside([x, y], polygon) {
  let result = false;
  polygon.forEach(([ax, ay], i) => {
    const [bx, by] = polygon[(i + 1) % polygon.length];
    if (ay > y !== by > y && x < ax + ((y - ay) * (bx - ax)) / (by - ay)) result = !result;
  });
  return result;
}

// The parts standing on a square: its levels, its dome and its worker. Each can
// say whether it covers a point of the picture.
function partsOf({ x, y, row, col, height, roof, worker }) {
  const parts = LEVELS.slice(0, height).map(({ plan, height: tall }, i) => {
    const z = roofOf(i);
    // A block covers what its top, its bottom or any wall between them covers.
    const top = lift(plan, x, y, z + tall, 1.06).map(project);
    const bottom = lift(plan, x, y, z).map(project);
    const walls = top.map((point, n) => {
      const next = (n + 1) % top.length;
      return [point, top[next], bottom[next], bottom[n]];
    });
    return {
      id: `${row}-${col}-level-${i + 1}`,
      covers: (point) => [top, bottom, ...walls].some((shape) => inside(point, shape)),
    };
  });
  if (height === DOME) {
    const [cx, cy] = project([x, y, roof]);
    const radius = DOME_RADIUS * scaleAt(y, roof);
    parts.push({
      id: `${row}-${col}-dome`,
      covers: ([px, py]) => Math.hypot(px - cx, py - cy) < radius,
    });
  }
  if (worker) {
    const shape = STATUE_OUTLINE.map(statueAt(x, y, roof).place);
    parts.push({ id: `${row}-${col}-worker`, covers: (point) => inside(point, shape) });
  }
  return parts;
}

const GRID = [-0.8, -0.4, 0, 0.4, 0.8];
// How much of a worker or a legal square may be hidden before things fade.
const WORKER_LIMIT = 0.25;
const SQUARE_LIMIT = 0.35;

// The squares of a game, with their places in the scene.
export function squaresOf(game, targets) {
  return game.heights.flatMap((line, row) =>
    line.map((height, col) => {
      const level = Math.min(height, LEVELS.length);
      return {
        key: `${row}-${col}`,
        row,
        col,
        height,
        x: col - 2,
        y: 4.5 - row,
        roof: roofOf(level),
        half: level ? LEVELS[level - 1].half : 0.46,
        worker: workerAt(game, row, col),
        legal: targets.some(([r, c]) => r === row && c === col),
      };
    }),
  );
}

// The ids of the parts to fade: those in front of a worker or a legal square
// that would otherwise be too hidden.
export function findBlockers(squares) {
  const blockers = new Set();
  const parts = squares.map((square) => ({ row: square.row, parts: partsOf(square) }));
  function check(row, points, limit) {
    const nearer = parts.filter((other) => other.row > row).flatMap((other) => other.parts);
    const covering = points.map((point) => nearer.filter((part) => part.covers(point)));
    if (covering.filter((found) => found.length).length < limit * points.length) return;
    covering.flat().forEach(({ id }) => blockers.add(id));
  }
  for (const { row, x, y, roof, half, worker, legal } of squares) {
    if (worker) check(row, STATUE_POINTS.map(statueAt(x, y, roof).place), WORKER_LIMIT);
    if (legal) {
      const points = GRID.flatMap((u) => GRID.map((v) => project([x + u * half, y + v * half, roof])));
      check(row, points, SQUARE_LIMIT);
    }
  }
  return blockers;
}
