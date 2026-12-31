# Santorini

The board game Santorini as a small web app, built with React: a 5x5 island
board seen at an angle and two teams of marble gods and goddesses, one in white
togas and one in blue. Two players share one screen, and the whole game fits an
iPhone 17 held upright.

Everything runs in the browser. The current game is saved there too, so closing
the page doesn't lose it.

## Rules

These are the standard two-player rules, without god powers.

1. White places two workers on any empty squares, then blue does the same.
   White takes the first turn.
2. On your turn, move one worker to a neighbouring square, diagonals included.
   It can climb one level at most, and drop any number. It can't enter a square
   with a worker or a dome.
3. Then build one level on a square next to that worker, with the same limits
   on workers and domes. Building on level 3 adds a dome.

You win at once by moving a worker up to level 3. You lose if you can't move
on your turn. Blocks never run out.

**Rules** opens a short reminder of these rules during play.

**Rotate** turns the board a quarter turn, to see behind tall buildings.

**History** lists every placement, move and build. **Undo** takes back the
latest one, and you can keep pressing it to rewind to the start, even after a
win. An undone step can't be redone, and starting a new game clears the history.

## Run it on your computer

You need [Node.js](https://nodejs.org) 22.12 or newer.

```bash
npm install
```

```bash
npm run dev
```

Then open the address it prints. To open the game on a phone on the same
network, use `npm run dev -- --host` instead.

`npm test` checks the rules. `npm run build` writes the finished site to
`dist/`, which any web server can host.

## Deploy to GitHub Pages

`.github/workflows/deploy.yml` tests, builds and publishes the site on every
push to `main`. To set it up once:

1. Under **Settings > General**, make `main` the default branch.
2. Under **Settings > Pages**, set **Source** to **GitHub Actions**.
3. Under **Actions**, choose **Deploy to GitHub Pages** and select
   **Run workflow**.

The game is then at https://seanlaw.github.io/santorini/.

## Files

- `src/game.js`: the rules, with tests in `src/game.test.js`
- `src/App.jsx`: the screen
- `src/Art.jsx`: the drawings of the workers and buildings
- `src/storage.js`: saves the current game in the browser
- `src/style.css`: colors and layout
