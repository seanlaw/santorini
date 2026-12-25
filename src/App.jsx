import { useEffect, useRef, useState } from "react";
import { Art, ArtDefinitions } from "./Art.jsx";
import {
  DOME,
  WIN_LEVEL,
  WORKERS,
  legalBuilds,
  legalMoves,
  legalPlacements,
  nextWorker,
  replay,
  teamOf,
  workerAt,
} from "./game.js";
import { loadSteps, saveSteps } from "./storage.js";

const capitalize = (text) => text[0].toUpperCase() + text.slice(1);
const squareName = (row, col) => `row ${row + 1}, column ${col + 1}`;

function prompt(game, selected) {
  const team = capitalize(game.turn);
  if (game.phase === "over") return `${capitalize(game.winner)} wins!`;
  if (game.phase === "place") return `${team}: place a worker on an empty square.`;
  if (game.phase === "build") return `${team}: build next to the worker you moved.`;
  return selected ? `${team}: choose where to move.` : `${team}: choose a worker to move.`;
}

// Why the selected worker can't move to an empty square.
function whyNot(game, worker, row, col) {
  const [fromRow, fromCol] = game.positions[worker];
  const height = game.heights[row][col];
  if (Math.max(Math.abs(row - fromRow), Math.abs(col - fromCol)) > 1) {
    return "Too far: workers move one square at a time.";
  }
  if (height === DOME) return "That tower has a dome, so it's closed.";
  return `Too high: climb to level ${height - 1} before level ${height}.`;
}

// The two workers of a team look alike, so a move says where it started.
function describeSteps(steps) {
  const lastSeen = {};
  return steps.map(({ action, worker, row, col }) => {
    const team = capitalize(teamOf(worker));
    const square = squareName(row, col);
    if (action === "build") return `${team} built on ${square}`;
    const from = lastSeen[worker];
    lastSeen[worker] = square;
    return action === "place"
      ? `${team} placed on ${square}`
      : `${team} moved from ${from} to ${square}`;
  });
}

function Square({ row, col, height, worker, legal, active, selected, onClick }) {
  const label = [
    capitalize(squareName(row, col)),
    height === DOME ? "domed" : `level ${height}`,
    worker && worker.replace("-", " worker "),
    legal && "available",
  ];
  const classes = [
    "square",
    (row + col) % 2 === 1 && "dark",
    legal && "legal",
    active && "active",
    selected && "selected",
  ];
  return (
    <button
      type="button"
      className={classes.filter(Boolean).join(" ")}
      aria-label={label.filter(Boolean).join(", ")}
      onClick={onClick}
    >
      {["level-1", "level-2", "level-3", "dome"].slice(0, height).map((part) => (
        <Art key={part} name={part} />
      ))}
      {height > 0 && height < DOME && <span className="height">{height}</span>}
      {worker && <Art name={teamOf(worker)} className={`worker on-${height}`} />}
    </button>
  );
}

// Opens as soon as it is rendered. Stop rendering it when onClose is called.
function Dialog({ children, ...props }) {
  const ref = useRef(null);
  useEffect(() => {
    if (!ref.current.open) ref.current.showModal();
  }, []);
  return (
    <dialog ref={ref} {...props}>
      {children}
    </dialog>
  );
}

function HistoryDialog({ steps, onClose }) {
  return (
    <Dialog id="history" aria-labelledby="history-title" onClose={onClose}>
      <h2 id="history-title">History</h2>
      <p>Latest first. Undo takes back one step at a time.</p>
      <ol id="steps" reversed tabIndex={0} aria-label="Steps">
        {describeSteps(steps)
          .map((text, index) => <li key={index}>{text}</li>)
          .reverse()}
      </ol>
      <form method="dialog">
        <button>Close</button>
      </form>
    </Dialog>
  );
}

function RulesDialog({ onClose }) {
  return (
    <Dialog id="rules" aria-labelledby="rules-title" onClose={onClose}>
      <h2 id="rules-title">How to play</h2>
      <p className="key-rule">
        <strong>To win, move a worker up to level 3.</strong> Reaching level 2 isn't enough.
      </p>
      <ol>
        <li>
          <strong>Place.</strong> Purple puts two workers on the board, then orange does.
        </li>
        <li>
          <strong>Move.</strong> On your turn, move one of your workers one square in any
          direction. The square can't have a worker or a dome.
        </li>
        <li>
          <strong>Build.</strong> Then add one level next to the worker you moved. Building on
          level 3 adds a dome, which closes that square.
        </li>
      </ol>
      <p className="key-rule">
        <strong>Climb only one level per move:</strong> ground, then 1, then 2, then 3. You can
        step down any number of levels.
      </p>
      <p>If you can't move on your turn, you lose.</p>
      <form method="dialog">
        <button>Close</button>
      </form>
    </Dialog>
  );
}

const CONFETTI = ["#f0c33c", "#ffffff", "#6aaee3", "#f08a3c", "#c9a2e0"];

function WinDialog({ game, onNewGame, onClose }) {
  const [confetti] = useState(() =>
    Array.from({ length: 30 }, (_, i) => ({
      left: `${Math.random() * 100}%`,
      background: CONFETTI[i % CONFETTI.length],
      animationDelay: `${-Math.random() * 3}s`,
    })),
  );
  const { winner } = game;
  const loser = teamOf(WORKERS.find((worker) => teamOf(worker) !== winner));
  const climbed = WORKERS.some((worker) => {
    const [row, col] = game.positions[worker];
    return teamOf(worker) === winner && game.heights[row][col] === WIN_LEVEL;
  });
  return (
    <Dialog id="win" className={winner} aria-labelledby="win-title" onClose={onClose}>
      <div id="confetti" aria-hidden="true">
        {confetti.map((style, index) => <i key={index} style={style} />)}
      </div>
      <Art name={winner} className="win-bust" />
      <h2 id="win-title">{capitalize(winner)} wins!</h2>
      <p>
        {climbed
          ? `${capitalize(winner)} climbed to the third level.`
          : `${capitalize(loser)} has no move left.`}
      </p>
      <button type="button" onClick={onNewGame}>New game</button>
      <form method="dialog">
        <button>Look at the board</button>
      </form>
    </Dialog>
  );
}

export default function App() {
  const [steps, setSteps] = useState(loadSteps);
  const [selected, setSelected] = useState(null);
  const [warning, setWarning] = useState("");
  const [showHistory, setShowHistory] = useState(false);
  const [showRules, setShowRules] = useState(false);
  const [winClosed, setWinClosed] = useState(false);
  const game = replay(steps);
  const over = game.phase === "over";

  useEffect(() => saveSteps(steps), [steps]);

  function changeSteps(next) {
    setSteps(next);
    setSelected(null);
    setWarning("");
    setWinClosed(false);
  }

  function newGame() {
    const underway = steps.length > 0 && !over;
    if (!underway || confirm("Start a new game? The current one will be lost.")) {
      changeSteps([]);
    }
  }

  const targets = selected
    ? legalMoves(game, selected)
    : [...legalPlacements(game), ...legalBuilds(game)];

  function clickSquare(row, col, worker, legal) {
    if (legal) {
      const actor = selected ?? nextWorker(game);
      changeSteps([...steps, { action: game.phase, worker: actor, row, col }]);
    } else if (game.phase === "move" && worker) {
      if (teamOf(worker) !== game.turn) {
        setWarning("That worker isn't yours.");
      } else if (!legalMoves(game, worker).length) {
        setWarning("That worker can't move.");
      } else {
        setSelected(worker === selected ? null : worker);
        setWarning("");
      }
    } else if (selected) {
      setWarning(whyNot(game, selected, row, col));
    }
  }

  return (
    <>
      <ArtDefinitions />
      <main>
        <header>
          <h1>Santorini</h1>
          <button type="button" onClick={() => setShowRules(true)}>Rules</button>
        </header>
        <p id="status" role="status" className={over ? `won ${game.winner}` : undefined}>
          {warning && <strong>{warning} </strong>}
          {prompt(game, selected)}
        </p>
        <div id="board" role="group" aria-label="Game board">
          {game.heights.flatMap((line, row) =>
            line.map((height, col) => {
              const worker = workerAt(game, row, col);
              const legal = targets.some(([r, c]) => r === row && c === col);
              return (
                <Square
                  key={`${row}-${col}`}
                  row={row}
                  col={col}
                  height={height}
                  worker={worker}
                  legal={legal}
                  active={legal || (worker && legalMoves(game, worker).length > 0)}
                  selected={worker && worker === (selected ?? game.moved)}
                  onClick={() => clickSquare(row, col, worker, legal)}
                />
              );
            }),
          )}
        </div>
        <footer>
          <p>Numbers show how many levels a building has. A blue dome closes it.</p>
          <div className="buttons">
            <button type="button" disabled={!steps.length} onClick={() => changeSteps(steps.slice(0, -1))}>
              Undo
            </button>
            <button type="button" disabled={!steps.length} onClick={() => setShowHistory(true)}>
              History
            </button>
            <button type="button" onClick={newGame}>New game</button>
          </div>
        </footer>
      </main>
      {showRules && <RulesDialog onClose={() => setShowRules(false)} />}
      {showHistory && <HistoryDialog steps={steps} onClose={() => setShowHistory(false)} />}
      {over && !winClosed && (
        <WinDialog game={game} onNewGame={newGame} onClose={() => setWinClosed(true)} />
      )}
    </>
  );
}
