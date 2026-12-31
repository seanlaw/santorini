import { expect, test } from "vitest";
import { DOT_GAP, placeDots } from "./dots.js";

const ROOFS = [0, 0.36, 0.71, 1.04];

function smallestGap(squares) {
  const dots = [...placeDots(squares).values()];
  let gap = Infinity;
  dots.forEach(([ax, ay], i) => {
    for (const [bx, by] of dots.slice(0, i)) gap = Math.min(gap, Math.hypot(ax - bx, ay - by));
  });
  return gap;
}

test("a dot sits in the middle of an open square", () => {
  const alone = [{ key: "a", x: 0, y: 2.5, roof: 0, worker: null, legal: true }];
  expect(placeDots(alone).get("a")[0]).toBeCloseTo(250);
});

// Legal squares surround a worker, so at most three of them line up. This tries
// every mix of heights and workers, with one more square in front of them.
test("dots in a line never overlap, whatever stands there", () => {
  let worst = Infinity;
  const kinds = ROOFS.flatMap((roof) => [
    { roof, worker: null, legal: true },
    { roof, worker: "blue-1", legal: false },
    { roof, worker: null, legal: false },
  ]);
  for (const x of [-2, 0, 2]) {
    for (const back of [3.5, 4.5]) {
      for (const a of kinds) for (const b of kinds) for (const c of kinds) for (const d of kinds) {
        const squares = [a, b, c, d].map((kind, i) => ({ ...kind, key: i, x, y: back - i }));
        worst = Math.min(worst, smallestGap(squares));
      }
    }
  }
  expect(worst).toBeGreaterThanOrEqual(DOT_GAP);
});

test("dots on a whole neighborhood never overlap", () => {
  let seed = 1;
  const random = (n) => (seed = (seed * 1103515245 + 12345) % 2147483648) % 4096 % n;
  let worst = Infinity;
  for (let round = 0; round < 20000; round++) {
    const squares = Array.from({ length: 25 }, (_, i) => {
      const [x, y] = [(i % 5) - 2, Math.floor(i / 5) + 0.5];
      const worker = random(8) === 0 ? "blue-1" : null;
      const near = Math.abs(x) <= 1 && Math.abs(y - 3.5) <= 1;
      return { key: i, x, y, roof: ROOFS[random(4)], worker, legal: near && !worker };
    });
    worst = Math.min(worst, smallestGap(squares));
  }
  expect(worst).toBeGreaterThanOrEqual(DOT_GAP);
});
