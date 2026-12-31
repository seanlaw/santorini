import { project } from "./projection.js";

// The gold dots mark where a worker can go. Dots are drawn over everything, so
// they mustn't cover each other, or a tap could pick the wrong square.
export const DOT_GAP = 29; // a dot (9) never touches the tap area (20) of another

// Places for a dot on its square, as [right, back] from the middle.
const MIDDLE = [0, 0];
const SPOTS = [MIDDLE, [0.32, 0], [0.32, 0.33], [0, 0.33], [-0.32, 0.33], [-0.32, 0], [0.32, -0.33], [-0.32, -0.33]];
const PAST_WORKER = [0.32, 0]; // beside the head of a worker standing in front
const PAST_TOWER = [0.32, 0.33]; // the corner that shows behind a much taller tower

// The place of each legal square's dot, by key. A square needs key, x, y, roof,
// worker and legal, where y counts back from the front edge.
export function placeDots(squares) {
  const placed = new Map();
  const nearestFirst = squares.filter(({ legal }) => legal).sort((a, b) => a.y - b.y);
  for (const { key, x, y, roof } of nearestFirst) {
    const front = squares.find((other) => Math.hypot(other.x - x, other.y - (y - 1)) < 0.5);
    let first = MIDDLE;
    if (front?.worker) first = PAST_WORKER;
    if (front && front.roof - roof > 0.6) first = PAST_TOWER;
    const options = [first, ...SPOTS].map(([right, back]) => {
      const point = project([x + right, y + back, roof]);
      const gaps = [...placed.values()].map(([px, py]) => Math.hypot(point[0] - px, point[1] - py));
      return { point, gap: Math.min(...gaps) };
    });
    const clear = options.find(({ gap }) => gap >= DOT_GAP);
    placed.set(key, (clear ?? options.reduce((a, b) => (b.gap > a.gap ? b : a))).point);
  }
  return placed;
}
