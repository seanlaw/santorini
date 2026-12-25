import { describe, expect, test } from "vitest";
import {
  WORKERS,
  legalBuilds,
  legalMoves,
  legalPlacements,
  nextWorker,
  play,
  replay,
} from "./game.js";

const PLACES = [[1, 1], [1, 3], [3, 1], [3, 3]];
const placing = PLACES.map(([row, col], i) => ({ action: "place", worker: WORKERS[i], row, col }));
const move = (worker, row, col) => ({ action: "move", worker, row, col });
const build = (worker, row, col) => ({ action: "build", worker, row, col });

// Purple on (1, 1) and (1, 3), orange on (3, 1) and (3, 3), purple to move.
// `towers` maps "row,col" to a height.
function started(towers = {}) {
  const game = replay(placing);
  const heights = game.heights.map((line, r) => line.map((_, c) => towers[`${r},${c}`] ?? 0));
  return { ...game, heights };
}

describe("placing", () => {
  test("each team places two workers, then purple moves", () => {
    const turns = [0, 1, 2, 3].map((n) => replay(placing.slice(0, n)).turn);
    expect(turns).toEqual(["purple", "purple", "orange", "orange"]);
    expect(replay(placing)).toMatchObject({ turn: "purple", phase: "move" });
    expect(() => play(replay(placing), placing[0])).toThrow();
  });

  test("workers cannot share a square", () => {
    expect(() => replay([placing[0], { ...placing[1], row: 1, col: 1 }])).toThrow();
  });
});

describe("moving", () => {
  test.each([
    ["not their turn", move("orange-1", 2, 1)],
    ["unknown worker", move("nobody", 2, 2)],
    ["staying put", move("purple-1", 1, 1)],
    ["two squares away", move("purple-1", 3, 2)],
    ["onto a dome", move("purple-1", 0, 0)],
    ["climbing two levels", move("purple-1", 0, 1)],
    ["off the board", move("purple-1", -1, 1)],
  ])("refuses %s", (_, step) => {
    expect(() => play(started({ "0,0": 4, "0,1": 2 }), step)).toThrow();
  });

  test("cannot enter another worker's square", () => {
    const game = started();
    game.positions["orange-1"] = [2, 1];
    expect(legalMoves(game, "purple-1")).not.toContainEqual([2, 1]);
  });

  test("climbs one level at most, or drops any number", () => {
    expect(legalMoves(started({ "0,1": 2 }), "purple-1")).not.toContainEqual([0, 1]);
    expect(legalMoves(started({ "0,1": 2, "1,1": 1 }), "purple-1")).toContainEqual([0, 1]);
    expect(legalMoves(started({ "1,1": 2 }), "purple-1")).toContainEqual([0, 0]);
  });
});

describe("building", () => {
  test("follows a move, next to that worker, then the turn passes", () => {
    expect(() => play(started(), build("purple-1", 0, 0))).toThrow();
    const moved = play(started(), move("purple-1", 2, 2));
    expect(() => play(moved, move("purple-2", 0, 3))).toThrow();
    expect(() => play(moved, build("purple-1", 0, 0))).toThrow(); // too far
    expect(() => play(moved, build("purple-1", 3, 3))).toThrow(); // occupied
    const built = play(moved, build("purple-1", 1, 1)); // the square it left
    expect(built.heights[1][1]).toBe(1);
    expect(built).toMatchObject({ turn: "orange", phase: "move" });
  });

  test("a fourth level is a dome that closes the square", () => {
    const moved = play(started({ "0,0": 3 }), move("purple-1", 0, 1));
    const built = play(moved, build("purple-1", 0, 0));
    expect(built.heights[0][0]).toBe(4);
    const later = { ...built, turn: "purple" };
    expect(legalMoves(later, "purple-1")).not.toContainEqual([0, 0]);
  });
});

describe("ending", () => {
  test("moving up to level 3 wins without building", () => {
    const won = play(started({ "1,1": 2, "2,2": 3 }), move("purple-1", 2, 2));
    expect(won).toMatchObject({ phase: "over", winner: "purple" });
    expect(() => play(won, build("purple-1", 1, 1))).toThrow();
    expect(() => play(won, move("orange-1", 2, 1))).toThrow();
  });

  test("a team that cannot move loses", () => {
    const towers = { "2,2": 1 };
    for (const row of [2, 3, 4]) {
      for (const col of [0, 1, 2, 3, 4]) towers[`${row},${col}`] ??= 4;
    }
    for (const square of ["3,1", "3,3"]) towers[square] = 0;
    const moved = play(started(towers), move("purple-1", 1, 2));
    const built = play(moved, build("purple-1", 2, 2));
    expect(built).toMatchObject({ phase: "over", winner: "purple" });
  });
});

test("random games replay to the same state at every step", () => {
  let seed = 1;
  const pick = (list) => list[(seed = (seed * 48271) % 2147483647) % list.length];
  for (let round = 0; round < 20; round++) {
    const steps = [];
    const states = [replay(steps)];
    while (states.at(-1).phase !== "over") {
      const game = states.at(-1);
      const options =
        game.phase === "move"
          ? WORKERS.flatMap((w) => legalMoves(game, w).map(([r, c]) => move(w, r, c)))
          : [...legalPlacements(game), ...legalBuilds(game)].map(([row, col]) => ({
              action: game.phase,
              worker: nextWorker(game),
              row,
              col,
            }));
      steps.push(pick(options));
      states.push(play(game, steps.at(-1)));
    }
    while (steps.length) {
      expect(replay(steps)).toEqual(states.pop());
      steps.pop();
    }
  }
});
