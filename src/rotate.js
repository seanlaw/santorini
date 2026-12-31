import { BOARD_SIZE } from "./game.js";

// Where a square appears, as [row, col] from the top left, once the board has
// made this many quarter turns to the right.
export function seenFrom(turns, row, col) {
  let square = [row, col];
  for (let i = 0; i < turns % 4; i++) square = [square[1], BOARD_SIZE - 1 - square[0]];
  return square;
}
