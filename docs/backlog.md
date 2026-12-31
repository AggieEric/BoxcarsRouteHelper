# Backlog

In suggested order. Move finished items to Done.

## 1. Deploy automatically from GitHub

Pushing to `master` deploys the site.

- [x] Run the browser tests on every pull request and before each deploy
- [x] Deploy only when something that affects the site changes
- [ ] Create the Fly token and save it on GitHub ([how](hosting.md#the-deploy-token))
- [ ] Revoke the unused Fly token that `fly launch` created, which lasts until 2141
- [ ] See a merge go live by itself

Done when a push to `master` updates the live site and a failed deploy shows up in GitHub.

## 2. Track each player's history within a game

Start a game, add its players, and record each player's trips: origin, destination and payout.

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
