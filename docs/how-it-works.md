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
| `tests` | Browser tests, run with `python3 tests/run.py` |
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
Peterborough to Peebles was then corrected from $0 to $17,000 in both, using the
[UK payoff chart](Boxcars20chart201.pdf). Two US pairs do pay $0: San Francisco/Oakland and St Paul/Minneapolis.

### Regenerating

The generators are NUnit tests marked `[Ignore]`, run by hand from Visual Studio. To use one, remove
`Ignore` and run its `Generate` test; it overwrites the matching file in `js/`.

They are hard-coded to the UK sheets and output files. Regenerating US data means editing the sheet and
file names (`UK-Payouts` to `Payouts`, `Cities_UK.js` to `Cities.js`, and so on). The US `Payouts` sheet
also has extra rows below the 67 cities, which the payout generator no longer skips.

## Input handling

Each view has one `render` function that works out everything on screen from the current inputs, and every
change calls it. Nothing is updated piecemeal, so an old result can't be left behind. Cities match whatever
their capitalization. An unknown city or impossible roll shows a blank result.

Text fields are 16px because iPhones zoom in on smaller ones.

The Destinations view can be filled in from the keyboard. Tab completes a city, then moves through the number, Odd
and Even for the region, and the same for the city. Space selects Odd or Even.
