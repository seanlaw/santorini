import { useEffect, useRef, useState } from "react";
import { Board } from "./Board.jsx";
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
} from "./game.js";
import { seenFrom } from "./rotate.js";
import { STATUES } from "./statues.js";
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

// Squares are named as they appear from the side the board is seen from now.
function describeSteps(steps, turns) {
  const lastSeen = {};
  return steps.map(({ action, worker, row, col }) => {
    const team = capitalize(teamOf(worker));
    const square = squareName(...seenFrom(turns, row, col));
    if (action === "build") return `${team} built on ${square}`;
    const from = lastSeen[worker];
    lastSeen[worker] = square;
    return action === "place"
      ? `${team} placed on ${square}`
      : `${team} moved from ${from} to ${square}`;
  });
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

function HistoryDialog({ steps, turns, onClose }) {
  return (
    <Dialog id="history" aria-labelledby="history-title" onClose={onClose}>
      <h2 id="history-title">History</h2>
      <p>Latest first. Undo takes back one step at a time.</p>
      <ol id="steps" reversed tabIndex={0} aria-label="Steps">
        {describeSteps(steps, turns)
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
          <strong>Place.</strong> White puts two workers on the board, then blue does.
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

const CONFETTI = ["#f0c33c", "#6aaee3", "#1f74d4", "#79bd62", "#e4573d"];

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
  const climber = WORKERS.find((worker) => {
    const [row, col] = game.positions[worker];
    return teamOf(worker) === winner && game.heights[row][col] === WIN_LEVEL;
  });
  const statue = climber ?? WORKERS.find((worker) => teamOf(worker) === winner);
  return (
    <Dialog id="win" className={winner} aria-labelledby="win-title" onClose={onClose}>
      <div id="confetti" aria-hidden="true">
        {confetti.map((style, index) => <i key={index} style={style} />)}
      </div>
      <img className="win-statue" src={STATUES[statue]} alt="" />
      <h2 id="win-title">{capitalize(winner)} wins!</h2>
      <p>
        {climber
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
  const [turns, setTurns] = useState(0); // quarter turns of the board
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
      <main>
        <header>
          <h1>Santorini</h1>
          <button type="button" onClick={() => setTurns(turns + 1)}>
            <span aria-hidden="true">↻</span> Rotate
          </button>
          <button type="button" onClick={() => setShowRules(true)}>Rules</button>
        </header>
        <p id="status" role="status" className={over ? `won ${game.winner}` : undefined}>
          {warning && <strong>{warning} </strong>}
          {prompt(game, selected)}
        </p>
        <Board
          game={game}
          targets={targets}
          chosen={selected ?? game.moved}
          turns={turns}
          onSquare={clickSquare}
        />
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
      {showHistory && <HistoryDialog steps={steps} turns={turns} onClose={() => setShowHistory(false)} />}
      {over && !winClosed && (
        <WinDialog game={game} onNewGame={newGame} onClose={() => setWinClosed(true)} />
      )}
    </>
  );
}
