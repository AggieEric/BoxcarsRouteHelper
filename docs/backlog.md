# Backlog

In suggested order. Move finished items to Done.

## 1. Play the whole game online

Model all of Boxcars, including the board and the players' positions, so that a group can play over the internet.
Work follows [intent-driven development](intent/README.md): nothing is built until its design and specs are agreed.

- [x] Set up the process and prove it on the route helper
- [ ] Answer the questions below
- [ ] Write the design doc
- [ ] Break the game into areas, and write specs for the first one

To decide first:

- **Rules:** which edition and map come first, and what a complete turn involves
- **Board:** where the rail lines and the stops between cities will come from; the repo has only cities and payouts
- **Online play:** live, or turns spread over days, and what happens when someone drops out
- **Who can play:** a private group, or anyone; a public version needs the publisher's permission considered
- **Where it lives:** this repo or a new one; it needs a server and a database

## On hold: track each player's history within a game

Start a game, add its players, and record each player's trips: origin, destination and payout.

The online game would record every trip itself, so this may not be needed.

Decided:

- One device keeps score for everyone.
- Only the game in progress is kept. Starting a new game replaces it.
- The game is saved in the browser with `localStorage`, so the site stays static, with no server or database.

Work:

- [ ] Start a game on a chosen map and add players
- [ ] Save a trip to a player from the Destinations view
- [ ] Use a player's last destination as their next origin
- [ ] Show each player's trips and total payouts
- [ ] Undo or correct a trip
- [ ] Save after every change, and resume the game when the site is reopened
- [ ] Ask for confirmation before a new game replaces the current one

Done when a full game can be recorded on a phone, and refreshing or closing the browser loses nothing.

Accepted limits: clearing browser data erases the game, private windows don't keep it, and it can't be moved
to another browser or device.

Still open: whether to track only trips, or money as well (purchases, fees and cash on hand).

## Later

- [ ] Replace the Windows-only C# data generator with a cross-platform script
- [ ] Merge the two map pages, which differ only in the data files they load
- [ ] Update or remove the old Bootstrap and jQuery versions
- [ ] Delete `Strap.html`, `Bootswatch.html` and the old `src/BoxcarsData.xlsx`

## Done

- [x] Host the site on Fly.io (December 2026)
- [x] Correct the Peterborough to Peebles payout (December 2026)
- [x] Fix the input bugs and add browser tests (December 2026)
- [x] Support keyboard entry in the Destinations view (December 2026)
- [x] Fix the Rio Grande Games link, which redirected to a misspelled page (December 2026)
- [x] Test every pull request, and deploy automatically from GitHub (December 2026)
