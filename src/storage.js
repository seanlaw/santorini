// Keeps the current game in the browser, so closing the page doesn't lose it.
import { replay } from "./game.js";

const KEY = "santorini-steps";

export function loadSteps() {
  try {
    // The teams used to be purple and orange, so older saved games are renamed.
    const saved = (localStorage.getItem(KEY) ?? "[]")
      .replaceAll('"purple-', '"white-')
      .replaceAll('"orange-', '"blue-');
    const steps = JSON.parse(saved);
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
