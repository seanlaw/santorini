import json
import threading
import unittest
from random import Random
from urllib.error import HTTPError
from urllib.request import Request, urlopen

from app import make_server
from game import Game, IllegalMove

PLACES = [(1, 1), (1, 3), (3, 1), (3, 3)]


def started_game():
    """Purple on (1, 1) and (1, 3), orange on (3, 1) and (3, 3), purple to move."""
    game = Game()
    for square in PLACES:
        game.place(*square)
    return game


class GameTest(unittest.TestCase):
    def setUp(self):
        self.game = started_game()

    def test_each_team_places_two_workers_then_purple_moves(self):
        game = Game()
        turns = []
        for square in PLACES:
            turns.append(game.turn)
            game.place(*square)
        self.assertEqual(turns, ["purple", "purple", "orange", "orange"])
        self.assertEqual((game.turn, game.phase), ("purple", "move"))
        with self.assertRaises(IllegalMove):
            game.place(0, 0)

    def test_workers_cannot_share_a_square(self):
        game = Game()
        game.place(2, 2)
        with self.assertRaises(IllegalMove):
            game.place(2, 2)

    def test_turn_is_move_then_build_then_the_other_team(self):
        with self.assertRaises(IllegalMove):
            self.game.build(0, 0)
        self.game.move("purple-1", 2, 2)
        with self.assertRaises(IllegalMove):
            self.game.move("purple-2", 0, 3)
        with self.assertRaises(IllegalMove):
            self.game.build(0, 0)  # not next to the moved worker
        with self.assertRaises(IllegalMove):
            self.game.build(3, 3)  # occupied
        self.game.build(1, 1)  # the square it left
        self.assertEqual(self.game.heights[1][1], 1)
        self.assertEqual((self.game.turn, self.game.phase), ("orange", "move"))

    def test_illegal_moves_change_nothing(self):
        self.game.heights[0][0] = 4
        self.game.heights[0][1] = 2
        before = self.game.to_dict()
        for move in [
            ("orange-1", 2, 1),  # not their turn
            ("nobody", 2, 2),
            ("purple-1", 1, 1),  # staying put
            ("purple-1", 3, 1),  # two squares away
            ("purple-1", 0, 0),  # domed
            ("purple-1", 0, 1),  # climbs two levels
            ("purple-1", -1, 1),
        ]:
            with self.subTest(move=move), self.assertRaises(IllegalMove):
                self.game.move(*move)
        self.assertEqual(self.game.to_dict(), before)

    def test_cannot_move_onto_a_worker(self):
        self.game.positions["orange-1"] = (2, 1)
        self.assertNotIn((2, 1), self.game.legal_moves("purple-1"))

    def test_level_two_is_reached_only_from_level_one_or_higher(self):
        self.game.heights[0][1] = 2
        self.assertNotIn((0, 1), self.game.legal_moves("purple-1"))
        self.game.heights[1][1] = 1
        self.assertIn((0, 1), self.game.legal_moves("purple-1"))

    def test_climb_one_level_or_drop_any_number(self):
        self.game.heights[1][1] = 2
        self.game.heights[0][1] = 3
        moves = self.game.legal_moves("purple-1")
        self.assertIn((0, 1), moves)
        self.assertIn((0, 0), moves)

    def test_fourth_level_is_a_dome_that_closes_the_square(self):
        self.game.heights[0][0] = 3
        self.game.move("purple-1", 0, 1)
        self.game.build(0, 0)
        self.assertEqual(self.game.heights[0][0], 4)
        self.assertFalse(self.game.is_open((0, 0)))

    def test_moving_up_to_level_three_wins_without_building(self):
        self.game.heights[1][1] = 2
        self.game.heights[2][2] = 3
        self.game.move("purple-1", 2, 2)
        self.assertEqual((self.game.phase, self.game.winner), ("over", "purple"))
        with self.assertRaises(IllegalMove):
            self.game.build(1, 1)
        with self.assertRaises(IllegalMove):
            self.game.move("orange-1", 2, 1)

    def test_team_that_cannot_move_loses(self):
        # Wall orange in, leaving (2, 2) at level 1 until purple raises it.
        for row in range(5):
            for col in range(5):
                if row >= 2 and (row, col) not in PLACES:
                    self.game.heights[row][col] = 4
        self.game.heights[2][2] = 1
        self.game.move("purple-1", 1, 2)
        self.game.build(2, 2)
        self.assertEqual((self.game.phase, self.game.winner), ("over", "purple"))

    def test_history_lists_every_action(self):
        self.game.move("purple-1", 2, 2)
        self.game.build(1, 1)
        with self.assertRaises(IllegalMove):
            self.game.build(0, 0)
        self.assertEqual([s["action"] for s in self.game.history], ["place"] * 4 + ["move", "build"])
        self.assertEqual(
            self.game.history[-1],
            {"action": "build", "worker": "purple-1", "row": 1, "col": 1},
        )

    def test_undo_rewinds_a_whole_game_step_by_step(self):
        game = Game()
        states = []
        random = Random(1)
        while game.phase != "over":
            states.append(game.to_dict())
            if game.phase == "place":
                game.place(*random.choice(game.legal_placements()))
            elif game.phase == "build":
                game.build(*random.choice(game.legal_builds()))
            else:
                moves = [(w, s) for w in game.positions for s in game.legal_moves(w)]
                worker, square = random.choice(moves)
                game.move(worker, *square)
        while states:
            game.undo()
            self.assertEqual(game.to_dict(), states.pop())
        with self.assertRaises(IllegalMove):
            game.undo()

    def test_reset(self):
        self.game.move("purple-1", 2, 2)
        self.game.build(1, 1)
        self.game.reset()
        self.assertEqual(self.game.to_dict(), Game().to_dict())


class ServerTest(unittest.TestCase):
    def setUp(self):
        self.server = make_server(0)
        threading.Thread(target=self.server.serve_forever, daemon=True).start()
        self.addCleanup(self.server.server_close)
        self.addCleanup(self.server.shutdown)

    def request(self, path, body=None, content_type="application/json"):
        data = None if body is None else json.dumps(body).encode()
        request = Request(
            f"http://127.0.0.1:{self.server.server_port}{path}",
            data=data,
            headers={"Content-Type": content_type},
        )
        try:
            with urlopen(request) as response:
                return response.status, response.read()
        except HTTPError as error:
            with error:
                return error.code, error.read()

    def test_page_and_state(self):
        self.assertIn(b"board", self.request("/")[1])
        self.assertEqual(json.loads(self.request("/api/state")[1])["phase"], "place")
        self.assertEqual(self.request("/../app.py")[0], 404)

    def test_play_over_http(self):
        for row, col in PLACES:
            self.assertEqual(self.request("/api/place", {"row": row, "col": col})[0], 200)
        move = {"worker": "purple-1", "row": 2, "col": 2}
        self.assertEqual(self.request("/api/move", move, "text/plain")[0], 415)
        self.assertEqual(self.request("/api/move", {**move, "row": 2.0})[0], 400)
        self.assertEqual(self.request("/api/move", {"worker": "purple-1"})[0], 400)
        self.assertEqual(self.request("/api/move", {**move, "junk": "x" * 2000})[0], 400)
        self.assertEqual(self.request("/api/move", move)[0], 200)
        self.assertEqual(self.request("/api/move", move)[0], 409)
        self.assertEqual(self.request("/api/build", {"row": 1, "col": 1})[0], 200)
        self.assertEqual(self.server.game.turn, "orange")
        self.assertEqual(self.request("/api/undo", {})[0], 200)
        self.assertEqual(self.server.game.phase, "build")
        self.assertEqual(self.request("/api/reset", {})[0], 200)
        self.assertEqual(self.server.game.phase, "place")
        self.assertEqual(self.request("/api/undo", {})[0], 409)


if __name__ == "__main__":
    unittest.main()
