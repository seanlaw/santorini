# Santorini

The board game Santorini as a small web app, seen from above: a 5x5 board and
two teams, purple and orange, with two workers each. Two players share one
screen.

## Run

Needs Python 3.9 or newer and nothing else.

```bash
/usr/bin/python3 app.py
```

Then open http://localhost:8000. Use `--port` to pick another port.

The game is held in memory, so it starts over when the server stops.

## Play on a phone from a Raspberry Pi

The Pi and the phone must be on the same home network. On the Pi:

```bash
git clone https://github.com/seanlaw/santorini
```

```bash
cd santorini
```

```bash
python3 app.py --host 0.0.0.0
```

Then open `http://<name>.local:8000` in Safari on the phone, where `<name>` is
what `hostname` prints on the Pi (often `raspberrypi`). If that doesn't load,
use the address from `hostname -I` instead, such as `http://192.168.1.20:8000`.

There is no password, so anyone on the network can play or reset the game.
Don't forward the port to the internet.

### Start it whenever the Pi starts

Stop the game with Ctrl+C, then run these from the `santorini` folder:

```bash
sudo tee /etc/systemd/system/santorini.service <<EOF
[Unit]
Description=Santorini game

[Service]
User=$USER
WorkingDirectory=$PWD
ExecStart=/usr/bin/python3 app.py --host 0.0.0.0
Restart=on-failure

[Install]
WantedBy=multi-user.target
EOF
```

```bash
sudo systemctl enable --now santorini
```

## History and undo

**History** lists every placement, move and build. **Undo** takes back the
latest one, and you can keep pressing it to rewind to the start, even after a
win. An undone step can't be redone, and starting a new game clears the history.

## Rules

These are the standard two-player rules, without god powers.

1. Purple places two workers on any empty squares, then orange does the same.
   Purple takes the first turn.
2. On your turn, move one worker to a neighbouring square, diagonals included.
   It can climb one level at most, and drop any number. It can't enter a square
   with a worker or a dome.
3. Then build one level on a square next to that worker, with the same limits
   on workers and domes. Building on level 3 adds a dome.

You win at once by moving a worker up to level 3. You lose if you can't move
on your turn. Blocks never run out.

## Test

```bash
/usr/bin/python3 -m unittest
```

## Files

- `game.py`: board, workers and rules
- `app.py`: web server and JSON API
- `static/`: the page the browser shows
