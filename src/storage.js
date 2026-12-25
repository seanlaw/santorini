// Keeps the current game in the browser, so closing the page doesn't lose it.
import { replay } from "./game.js";

const KEY = "santorini-steps";

export function loadSteps() {
  try {
    const steps = JSON.parse(localStorage.getItem(KEY)) ?? [];
    replay(steps); // throws if the saved game is damaged
    return steps;
  } catch {
    return [];
  }
}

export function saveSteps(steps) {
  try {
    localStorage.setItem(KEY, JSON.stringify(steps));
  } catch {
    // Storage is full or blocked. The game still works until the page closes.
  }
}
