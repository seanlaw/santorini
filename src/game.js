// Santorini rules for two players, without god powers. Knows nothing about React.
//
// Each team places two workers. A turn is then a move followed by a build:
// - Move one worker to a neighbouring square, climbing at most one level.
// - Build one level next to that worker. A fourth level is a dome, which closes
//   the square.
// Moving up to level 3 wins at once. A team that cannot move on its turn loses.
// Blocks are unlimited.
//
// A game is a list of steps: { action, worker, row, col }. Replaying the list
// gives the current state, so undo only has to drop the last step.

export const BOARD_SIZE = 5;
export const WIN_LEVEL = 3;
export const DOME = 4; // the height of a finished, domed tower
export const WORKERS = ["purple-1", "purple-2", "orange-1", "orange-2"]; // placing order

export const teamOf = (worker) => worker.split("-")[0];
const opponent = (team) => (team === "purple" ? "orange" : "purple");
const has = (squares, row, col) => squares.some(([r, c]) => r === row && c === col);

const START = {
  heights: Array.from({ length: BOARD_SIZE }, () => Array(BOARD_SIZE).fill(0)),
  positions: {}, // worker -> [row, col]
  turn: "purple",
  phase: "place", // place, move, build or over
  moved: null, // the worker that must build
  winner: null,
};

export function workerAt(game, row, col) {
  return WORKERS.find((worker) => {
    const square = game.positions[worker];
    return square && square[0] === row && square[1] === col;
  });
}

function openSquares(game) {
  const squares = [];
  for (let row = 0; row < BOARD_SIZE; row++) {
    for (let col = 0; col < BOARD_SIZE; col++) {
      if (game.heights[row][col] < DOME && !workerAt(game, row, col)) squares.push([row, col]);
    }
  }
  return squares;
}

const openNeighbours = (game, [row, col]) =>
  openSquares(game).filter(([r, c]) => Math.abs(r - row) <= 1 && Math.abs(c - col) <= 1);

export const legalPlacements = (game) => (game.phase === "place" ? openSquares(game) : []);

export function legalMoves(game, worker) {
  if (game.phase !== "move" || teamOf(worker) !== game.turn) return [];
  const [row, col] = game.positions[worker];
  const highest = game.heights[row][col] + 1;
  return openNeighbours(game, [row, col]).filter(([r, c]) => game.heights[r][c] <= highest);
}

// Never empty after a move: the square the worker just left is open.
export const legalBuilds = (game) =>
  game.phase === "build" ? openNeighbours(game, game.positions[game.moved]) : [];

function startTurn(game, team) {
  const next = { ...game, turn: team, phase: "move", moved: null };
  const canMove = WORKERS.some((worker) => legalMoves(next, worker).length);
  return canMove ? next : { ...next, phase: "over", winner: opponent(team) };
}

/** Return the game after one step. Throws if the step breaks the rules. */
export function play(game, { action, worker, row, col }) {
  if (action === "place") {
    const count = Object.keys(game.positions).length;
    if (worker !== WORKERS[count] || !has(legalPlacements(game), row, col)) {
      throw new Error("You can't place a worker there.");
    }
    const next = { ...game, positions: { ...game.positions, [worker]: [row, col] } };
    const following = WORKERS[count + 1];
    return following ? { ...next, turn: teamOf(following) } : startTurn(next, "purple");
  }
  if (action === "move") {
    if (!WORKERS.includes(worker) || !has(legalMoves(game, worker), row, col)) {
      throw new Error("That worker can't move there.");
    }
    const next = { ...game, positions: { ...game.positions, [worker]: [row, col] } };
    return game.heights[row][col] === WIN_LEVEL
      ? { ...next, phase: "over", winner: game.turn }
      : { ...next, phase: "build", moved: worker };
  }
  if (action === "build") {
    if (worker !== game.moved || !has(legalBuilds(game), row, col)) {
      throw new Error("You can't build there.");
    }
    const heights = game.heights.map((line) => [...line]);
    heights[row][col] += 1;
    return startTurn({ ...game, heights }, opponent(game.turn));
  }
  throw new Error("Unknown action.");
}

export const replay = (steps) => steps.reduce(play, START);

/** The worker that acts next, where the rules decide it: when placing or building. */
export const nextWorker = (game) =>
  game.phase === "place" ? WORKERS[Object.keys(game.positions).length] : game.moved;
