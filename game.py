"""Santorini rules for two players, without god powers. Knows nothing about the web.

Each team places two workers. A turn is then a move followed by a build:
- Move one worker to a neighbouring square, climbing at most one level.
- Build one level next to that worker. A fourth level is a dome, which closes
  the square.
Moving up to level 3 wins at once. A team that cannot move on its turn loses.
Blocks are unlimited.
"""

BOARD_SIZE = 5
WIN_LEVEL = 3
DOME = 4  # the height of a finished, domed tower
TEAMS = ("purple", "orange")  # in turn order
WORKERS = tuple((f"{team}-{n}", team) for team in TEAMS for n in (1, 2))


class IllegalMove(ValueError):
    """The requested action is not allowed."""


class Game:
    def __init__(self):
        self.reset()

    def reset(self):
        self.heights = [[0] * BOARD_SIZE for _ in range(BOARD_SIZE)]
        self.positions = {}  # worker id -> (row, col)
        self.turn = TEAMS[0]
        self.phase = "place"  # place, move, build or over
        self.moved = None  # the worker that must build
        self.winner = None
        self.history = []  # every action so far, oldest first
        self.snapshots = []  # the state before each action in history

    def record(self, action, worker, row, col):
        """Log a legal action. Call this before changing anything."""
        self.history.append(
            {"action": action, "worker": worker, "row": row, "col": col}
        )
        self.snapshots.append(
            (
                [list(heights) for heights in self.heights],
                dict(self.positions),
                self.turn,
                self.phase,
                self.moved,
                self.winner,
            )
        )

    def undo(self):
        """Take back the latest placement, move or build."""
        if not self.history:
            raise IllegalMove("There is nothing to undo.")
        self.history.pop()
        (
            self.heights,
            self.positions,
            self.turn,
            self.phase,
            self.moved,
            self.winner,
        ) = self.snapshots.pop()

    def is_open(self, square):
        """True if a worker could stand or build there: no worker and no dome."""
        row, col = square
        return self.heights[row][col] < DOME and square not in self.positions.values()

    def neighbours(self, square):
        row, col = square
        return [
            (r, c)
            for r in range(max(0, row - 1), min(BOARD_SIZE, row + 2))
            for c in range(max(0, col - 1), min(BOARD_SIZE, col + 2))
            if (r, c) != square
        ]

    def legal_placements(self):
        if self.phase != "place":
            return []
        squares = [(r, c) for r in range(BOARD_SIZE) for c in range(BOARD_SIZE)]
        return [square for square in squares if self.is_open(square)]

    def legal_moves(self, worker):
        if self.phase != "move" or dict(WORKERS).get(worker) != self.turn:
            return []
        row, col = self.positions[worker]
        highest = self.heights[row][col] + 1
        return [
            (r, c)
            for r, c in self.neighbours((row, col))
            if self.is_open((r, c)) and self.heights[r][c] <= highest
        ]

    def legal_builds(self):
        # Never empty after a move: the square the worker just left is open.
        if self.phase != "build":
            return []
        return [s for s in self.neighbours(self.positions[self.moved]) if self.is_open(s)]

    def place(self, row, col):
        if (row, col) not in self.legal_placements():
            raise IllegalMove("You can't place a worker there.")
        worker = WORKERS[len(self.positions)][0]
        self.record("place", worker, row, col)
        self.positions[worker] = (row, col)
        if len(self.positions) == len(WORKERS):
            self.start_turn(TEAMS[0])
        else:
            self.turn = WORKERS[len(self.positions)][1]

    def move(self, worker, row, col):
        if (row, col) not in self.legal_moves(worker):
            raise IllegalMove("That worker can't move there.")
        self.record("move", worker, row, col)
        self.positions[worker] = (row, col)
        if self.heights[row][col] == WIN_LEVEL:
            self.finish(self.turn)
        else:
            self.moved = worker
            self.phase = "build"

    def build(self, row, col):
        if (row, col) not in self.legal_builds():
            raise IllegalMove("You can't build there.")
        self.record("build", self.moved, row, col)
        self.heights[row][col] += 1
        self.moved = None
        self.start_turn(self.opponent())

    def opponent(self):
        return TEAMS[1 - TEAMS.index(self.turn)]

    def start_turn(self, team):
        self.turn = team
        self.phase = "move"
        if not any(self.legal_moves(worker) for worker in self.positions):
            self.finish(self.opponent())

    def finish(self, winner):
        self.winner = winner
        self.phase = "over"

    def to_dict(self):
        return {
            "heights": [list(heights) for heights in self.heights],
            "phase": self.phase,
            "turn": self.turn,
            "moved": self.moved,
            "winner": self.winner,
            "history": list(self.history),
            # Where the next placement or build may go.
            "targets": self.legal_placements() or self.legal_builds(),
            "workers": [
                {
                    "id": worker,
                    "team": team,
                    "row": self.positions[worker][0],
                    "col": self.positions[worker][1],
                    "moves": self.legal_moves(worker),
                }
                for worker, team in WORKERS
                if worker in self.positions
            ],
        }
