// Draws the board and sends actions. The server decides what is legal.
const DOME = 4;
const board = document.getElementById("board");
const statusLine = document.getElementById("status");
let state = null;
let selectedId = null;
let winShown = false;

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

// The two workers of a team look alike, so a move says where it started.
function describeSteps(history) {
  const lastSeen = {};
  return history.map(({ action, worker, row, col }) => {
    const team = capitalize(worker.split("-")[0]);
    const square = `row ${row + 1}, column ${col + 1}`;
    if (action === "build") return `${team} built on ${square}`;
    const from = lastSeen[worker];
    lastSeen[worker] = square;
    if (action === "place") return `${team} placed on ${square}`;
    return `${team} moved ${from ? `from ${from} ` : ""}to ${square}`;
  });
}

function drawHistory() {
  document.getElementById("undo").disabled = !state.history.length;
  document.getElementById("show-history").disabled = !state.history.length;
  const items = describeSteps(state.history).map((text) => {
    const item = document.createElement("li");
    item.textContent = text;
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

function addArt(square, symbol, className = "art") {
  const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  const use = document.createElementNS("http://www.w3.org/2000/svg", "use");
  svg.setAttribute("class", className);
  use.setAttribute("href", `#${symbol}`);
  svg.append(use);
  square.append(svg);
}

function announceWin() {
  const { winner } = state;
  const climbed = state.workers.some(
    (w) => w.team === winner && state.heights[w.row][w.col] === DOME - 1,
  );
  const loser = state.workers.find((w) => w.team !== winner).team;
  const dialog = document.getElementById("win");
  dialog.className = winner;
  document.querySelector("#win-bust use").setAttribute("href", `#${winner}`);
  document.getElementById("win-title").textContent = `${capitalize(winner)} wins!`;
  document.getElementById("win-reason").textContent = climbed
    ? `${capitalize(winner)} climbed to the third level.`
    : `${capitalize(loser)} has no move left.`;
  const colors = ["#f0c33c", "#ffffff", "#6aaee3", "#f08a3c", "#c9a2e0"];
  const pieces = Array.from({ length: 30 }, (_, i) => {
    const piece = document.createElement("i");
    piece.style.left = `${Math.random() * 100}%`;
    piece.style.background = colors[i % colors.length];
    piece.style.animationDelay = `${-Math.random() * 3}s`;
    return piece;
  });
  document.getElementById("confetti").replaceChildren(...pieces);
  dialog.showModal();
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
      addArt(square, `level-${level}`);
    }
    if (height === DOME) addArt(square, "dome");
    else if (height > 0) addPart(square, "height", height);
    if (worker) addArt(square, worker.team, `worker on-${height}`);
    square.addEventListener("click", () => clickSquare(row, col, worker, legal));
    board.append(square);
  }));
  drawHistory();
  if (focused >= 0) board.children[focused].focus();
  statusLine.textContent = prompt();
  const over = state.phase === "over";
  statusLine.className = over ? `won ${state.winner}` : "";
  if (over && !winShown) announceWin();
  winShown = over;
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

document.getElementById("win-new").addEventListener("click", () => {
  document.getElementById("win").close();
  send("/api/reset", {});
});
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
