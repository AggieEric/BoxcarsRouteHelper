# BoxcarsRouteHelper

A helper webpage for players of the board game [Boxcars](http://riograndegames.com/Game/1270-BOXCARS).
It covers the United States and United Kingdom maps and does two things:

- **Destinations:** turns a pair of dice rolls into a region and a destination city, and shows the payout from your origin.
- **Routes:** shows the payout between any two cities.

## Run it locally

The site is plain HTML, CSS and JavaScript, with no build step and no server code.
Open `src/BoxcarsRouteHelper/index.html` in a browser.

You only need Visual Studio (on Windows) to regenerate the data files with the old C# generator.

## Documentation

- [How it works](docs/how-it-works.md): code layout, data format, where the data comes from, and known issues
- [Hosting on Fly.io](docs/hosting.md): how to test and deploy the site
