import { describe, expect, test } from "vitest";
import { findBlockers, squaresOf } from "./view.js";

// A board with these heights ("row,col": height) and workers (name: [row, col]).
function blockers({ heights = {}, positions = {}, targets = [] }) {
  const board = Array.from({ length: 5 }, (_, row) =>
    Array.from({ length: 5 }, (_, col) => heights[`${row},${col}`] ?? 0),
  );
  return [...findBlockers(squaresOf({ heights: board, positions }, targets))];
}

describe("fading what is in the way", () => {
  test("a tall tower fades in front of a worker", () => {
    const found = blockers({ heights: { "2,2": 4 }, positions: { "white-1": [1, 2] } });
    expect(found).toContain("2-2-dome");
    expect(found.every((id) => id.startsWith("2-2-"))).toBe(true);
  });

  test("a tall tower fades in front of a legal square", () => {
    expect(blockers({ heights: { "2,2": 3 }, targets: [[1, 2]] })).toContain("2-2-level-3");
  });

  test("towers behind, beside or with nothing behind them stay solid", () => {
    const positions = { "white-1": [2, 2] };
    expect(blockers({ heights: { "1,2": 4 }, positions })).toEqual([]);
    expect(blockers({ heights: { "2,1": 4, "2,3": 4 }, positions })).toEqual([]);
    expect(blockers({ heights: { "3,2": 4 } })).toEqual([]);
  });

  test("a low building doesn't fade, nor does the building a worker stands on", () => {
    expect(blockers({ heights: { "3,2": 1 }, positions: { "white-1": [2, 2] } })).toEqual([]);
    expect(blockers({ heights: { "2,2": 3 }, positions: { "white-1": [2, 2] } })).toEqual([]);
  });

  test("a worker on a tower fades in front of another worker", () => {
    const positions = { "white-1": [1, 2], "blue-1": [2, 2] };
    expect(blockers({ heights: { "2,2": 2 }, positions })).toContain("2-2-worker");
  });
});
