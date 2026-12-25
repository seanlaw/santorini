// Draws the board and sends actions. The server decides what is legal.
const DOME = 4;
const board = document.getElementById("board");
const statusLine = document.getElementById("status");
let state = null;
let selectedId = null;

const workerAt = (row, col) => state.workers.find((w) => w.row === row && w.col === col);
const capitalize = (text) => text[0].toUpperCase() + text.slice(1);
const workerName = (id) => id.replace("-", " worker ");

function prompt() {
  const team = capitalize(state.turn);
  if (state.phase === "over") return `${capitalize(state.winner)} wins!`;
  if (state.phase === "place") return `${team}: place a worker on an empty square.`;
  if (state.phase === "build") return `${team}: build next to the worker you moved.`;
  return selectedId
    ? `${team}: choose where to move.`
    : `${team}: choose a worker to move.`;
}

function describe(row, col, height, worker) {
  const parts = [`Row ${row + 1}, column ${col + 1}`];
  parts.push(height === DOME ? "domed" : `level ${height}`);
  if (worker) parts.push(workerName(worker.id));
  return parts.join(", ");
}

function describeStep({ action, worker, row, col }) {
  const verb = { place: "placed on", move: "moved to", build: "built on" }[action];
  return `${capitalize(worker.replace("-", " "))} ${verb} row ${row + 1}, column ${col + 1}`;
}

function drawHistory() {
  document.getElementById("undo").disabled = !state.history.length;
  document.getElementById("show-history").disabled = !state.history.length;
  const items = state.history.map((step) => {
    const item = document.createElement("li");
    item.textContent = describeStep(step);
    return item;
  });
  document.getElementById("steps").replaceChildren(...items.reverse());
}

function addPart(square, className, text = "") {
  const part = document.createElement("span");
  part.className = className;
  part.textContent = text;
  square.append(part);
}

function draw(warning) {
  const focused = [...board.children].indexOf(document.activeElement);
  const selected = state.workers.find((w) => w.id === selectedId);
  const targets = selected ? selected.moves : state.targets;
  const highlighted = selectedId || state.moved;
  board.style.gridTemplateColumns = `repeat(${state.heights.length}, 1fr)`;
  board.replaceChildren();

  state.heights.forEach((heights, row) => heights.forEach((height, col) => {
    const worker = workerAt(row, col);
    const legal = targets.some(([r, c]) => r === row && c === col);
    const square = document.createElement("button");
    square.type = "button";
    square.className = "square";
    square.classList.toggle("dark", (row + col) % 2 === 1);
    square.classList.toggle("legal", legal);
    square.classList.toggle("active", legal || Boolean(worker?.moves.length));
    square.classList.toggle("selected", Boolean(worker) && worker.id === highlighted);
    square.setAttribute(
      "aria-label",
      describe(row, col, height, worker) + (legal ? ", available" : ""),
    );
    for (let level = 1; level <= Math.min(height, DOME - 1); level++) {
      addPart(square, `block level-${level}`);
    }
    if (height === DOME) addPart(square, "dome");
    else if (height > 0) addPart(square, "height", height);
    if (worker) addPart(square, `worker ${worker.team}`, worker.id.split("-")[1]);
    square.addEventListener("click", () => clickSquare(row, col, worker, legal));
    board.append(square);
  }));
  drawHistory();
  if (focused >= 0) board.children[focused].focus();
  statusLine.textContent = prompt();
  if (warning) {
    const text = document.createElement("strong");
    text.textContent = warning;
    statusLine.prepend(text, " ");
  }
}

// Why the selected worker can't move to an empty square. The server still decides.
function whyNot(row, col) {
  const from = state.workers.find((w) => w.id === selectedId);
  const height = state.heights[row][col];
  if (Math.max(Math.abs(row - from.row), Math.abs(col - from.col)) > 1) {
    return "Too far: workers move one square at a time.";
  }
  if (height === DOME) return "That tower has a dome, so it's closed.";
  return `Too high: climb to level ${height - 1} before level ${height}.`;
}

function clickSquare(row, col, worker, legal) {
  if (legal) {
    send(`/api/${state.phase}`, { worker: selectedId, row, col });
  } else if (worker && state.phase === "move") {
    if (worker.team !== state.turn) {
      draw("That worker isn't yours.");
    } else if (!worker.moves.length) {
      draw("That worker can't move.");
    } else {
      selectedId = worker.id === selectedId ? null : worker.id;
      draw();
    }
  } else if (selectedId) {
    draw(whyNot(row, col));
  }
}

async function send(path, body) {
  try {
    const options = body && {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    };
    const response = await fetch(path, options);
    const data = await response.json();
    // A refused action usually means another tab played first, so catch up.
    state = response.ok ? data : await (await fetch("/api/state")).json();
    selectedId = null;
    draw(data.error);
  } catch {
    statusLine.textContent = "Can't reach the game server. Is app.py still running?";
  }
}

document.getElementById("undo").addEventListener("click", () => send("/api/undo", {}));
document.getElementById("show-history").addEventListener("click", () => {
  document.getElementById("history").showModal();
});
document.getElementById("reset").addEventListener("click", () => {
  const underway = state?.workers.length && state.phase !== "over";
  if (!underway || confirm("Start a new game? The current one will be lost.")) {
    send("/api/reset", {});
  }
});
send("/api/state");
