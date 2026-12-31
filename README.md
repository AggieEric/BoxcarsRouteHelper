# BoxcarsRouteHelper

A helper webpage for players of the board game [Boxcars](https://www.riograndegames.com/games/boxcars/).
It covers the United States and United Kingdom maps and does two things:

- **Destinations:** turns a pair of dice rolls into a region and a destination city, and shows the payout from your origin.
- **Routes:** shows the payout between any two cities.

## Run it locally

The site is plain HTML, CSS and JavaScript, with no build step and no server code.
Open `src/BoxcarsRouteHelper/index.html` in a browser.

You only need Visual Studio (on Windows) to regenerate the data files with the old C# generator.

## Test it

The tests load the real pages in headless Chrome and need only Python 3 and Chrome:

```bash
python3 tests/run.py
```

To watch them in your own browser, run `python3 tests/run.py --serve` and open the address it prints.

## Documentation

- [How it works](docs/how-it-works.md): code layout, data format, where the data comes from, and input handling
- [Hosting on Fly.io](docs/hosting.md): how to test and deploy the site
- [Runbook](docs/runbook.md): what to do when deploys fail
- [Backlog](docs/backlog.md): planned work
- [Great Britain payoff chart](docs/Boxcars20chart201.pdf) (PDF): the game's own chart, for checking the UK payouts

## Credits

Boxcars is published by [Rio Grande Games](https://www.riograndegames.com/games/boxcars/). The game data and the
payoff chart in `docs/` come from the game and belong to their respective owners. The chart PDF was downloaded
from [BoardGameGeek](https://boardgamegeek.com). This is an unofficial fan project, not affiliated with or
endorsed by Rio Grande Games.
