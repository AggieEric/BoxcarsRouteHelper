# How it works

Everything runs in the browser. The project is an ASP.NET 4.5 web project only because that is how
Visual Studio hosted it in 2015: there are no server pages or handlers, and `Web.config` holds only
default settings.

## Layout

| Path | What it is |
|---|---|
| `src/BoxcarsRouteHelper/index.html` | Landing page: choose a map |
| `src/BoxcarsRouteHelper/UnitedStates.html`, `UnitedKingdom.html` | The app. Identical except for the four data scripts they load |
| `src/BoxcarsRouteHelper/js/boxcars.js` | All application logic |
| `src/BoxcarsRouteHelper/js/{Cities,Regions,Destinations,Payouts}[_UK].js` | Generated game data |
| `src/BoxcarsRouteHelper/js/typeahead.js` | typeahead.js 0.11.1, for city autocomplete |
| `src/BoxcarsRouteHelper/Content`, `Scripts`, `fonts` | Bootstrap 3.3.5 and jQuery 2.1.4, checked in |
| `src/BoxcarsRouteHelper/Strap.html`, `Bootswatch.html` | Leftover 2015 layout experiments; nothing links to them |
| `src/JavascriptDataGenerator` | C# tool that writes the data files from the spreadsheet |
| `Data/BoxcarsData.xlsx` | **Source of truth** for the game data |
| `src/BoxcarsData.xlsx` | Older, US-only copy; the generator does not read it |

## Lookups

A destination takes two rolls, each an odd/even choice plus a number from 2 to 12:

1. `regions["ODD:7"]` gives `"North Central"`.
2. `destinations["North Central:EVEN:8"]` gives `{name: "Chicago", index: 12}`.
3. `payouts[i][j]` gives the payout, where `i` and `j` are the positions of the origin and destination in `cities`.

For example, those rolls with Boston as the origin give Chicago, $10,000.

`boxcars.js` is split into modules on a global `Boxcars` object: `PageSwitchers` (swaps the two views),
`CityAutoComplete`, `Destinations`, `Routes` and `Util`.

## Data

| | US | UK |
|---|---|---|
| Cities | 67 | 100 |
| Regions | 7 | 10 |
| Region rolls | 22 | 22 |
| Destination rolls | 154 | 220 |

Both maps assign to the same `Boxcars.Data` global, so one page can't currently load both.
City order matters: the payout grid's rows and columns follow it.

In December 2026 the generated files were compared with `Data/BoxcarsData.xlsx`, and every city, region,
destination and payout matched. The payout grids are symmetric and every possible roll has a destination.

### Regenerating

The generators are NUnit tests marked `[Ignore]`, run by hand from Visual Studio. To use one, remove
`Ignore` and run its `Generate` test; it overwrites the matching file in `js/`.

They are hard-coded to the UK sheets and output files. Regenerating US data means editing the sheet and
file names (`UK-Payouts` to `Payouts`, `Cities_UK.js` to `Cities.js`, and so on). The US `Payouts` sheet
also has extra rows below the 67 cities, which the payout generator no longer skips.

## Known issues

Data:

- **Peterborough to Peebles pays $0.** It is almost certainly a data-entry error: nearby cities pay
  $11,000 to $19,000 to Peebles. The spreadsheet has the same value, so correct it there after checking the
  game. The only other $0 pairs, San Francisco/Oakland and St Paul/Minneapolis, are neighboring cities.

Behavior (each reproduced in a browser):

- Entering a region number before choosing Odd or Even shows "(undefined)".
- A city that isn't an exact match, including `boston` in lowercase, shows "(undefined)" and "BAD INPUT".
- A roll outside 2 to 12 throws an error and leaves the previous destination on screen.
- Switching views clears the inputs but leaves the old region labels.
- Pinch zoom is disabled, a 2015 workaround for iPhones zooming in on text fields.
