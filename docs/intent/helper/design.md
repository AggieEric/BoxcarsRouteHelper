# Route helper: design

Status: built. Written afterwards, in December 2026, from the behavior of the existing app.

## Problem

In Boxcars, players roll dice to get a destination, then look up its payout from their current city. Doing that with the
printed charts is slow: the UK payoff chart alone is a grid of 100 by 100 cities.

## Who it's for

People sitting around the board, sharing a phone or laptop. It's used for a few seconds at a time, between turns.

## Decisions

| Decision | Why |
|---|---|
| Static pages with all the data included | Nothing to run or pay for beyond simple hosting, and lookups are instant |
| One page per map | The maps share no cities or regions, and a game uses only one |
| Destinations is the first view | It's needed on nearly every trip; Routes is for occasional comparisons |
| Players roll real dice and enter the result | It helps with the board game rather than replacing any of it |
| A result is shown only when its inputs are valid | A blank is better than a wrong or old payout, which could be paid out |
| Entering a field empties it | Every use is a new roll, so the old value is never wanted |
| The whole Destinations view works from the keyboard | It's the quickest way to enter a roll on a laptop |

## Out of scope

Tracking players, money or positions, and rolling dice.

## Open questions

None.
