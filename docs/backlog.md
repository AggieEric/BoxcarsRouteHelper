# Backlog

In suggested order. Move finished items to Done.

## 1. Deploy automatically from GitHub

Pushing to `master` deploys the site.

- [ ] Review and commit `.github/workflows/fly-deploy.yml`, which `fly launch` generated
- [ ] Create a Fly deploy token limited to this app, with an expiry date, and save it as the `FLY_API_TOKEN`
      secret on the GitHub fork
- [ ] Enable Actions on the fork, if GitHub has them turned off
- [ ] Skip deploys when only docs change

Done when a push to `master` updates the live site and a failed deploy shows up in GitHub.

## 2. Fix the input bugs

Details are in [Known issues](how-it-works.md#known-issues).

- [ ] Entering a region number before choosing Odd or Even shows "(undefined)"
- [ ] A city that isn't an exact match, such as `boston`, shows "(undefined)" and "BAD INPUT"
- [ ] A roll outside 2 to 12 throws an error and leaves the old destination on screen
- [ ] Switching views leaves the old region labels behind
- [ ] Pinch zoom is disabled; re-enable it without bringing back the iPhone zoom on text fields

Done when partial or bad input never shows "undefined", an error or a stale result, checked on a phone.

## 3. Track each player's history within a game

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

- [ ] Add a browser test for both maps, to run before each automatic deploy
- [ ] Replace the Windows-only C# data generator with a cross-platform script
- [ ] Merge the two map pages, which differ only in the data files they load
- [ ] Update or remove the old Bootstrap and jQuery versions
- [ ] Delete `Strap.html`, `Bootswatch.html` and the old `src/BoxcarsData.xlsx`

## Done

- [x] Host the site on Fly.io (December 2026)
- [x] Correct the Peterborough to Peebles payout (December 2026)
