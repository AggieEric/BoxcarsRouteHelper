# Route helper: specs

See the [design](design.md), and [how to write a spec](../README.md#writing-a-spec). These apply to both maps.

A **roll** is Odd or Even plus a number. It's **valid** when both are given and the number is from 2 to 12.

## Destinations view

- [x] **DEST-001** When both rolls are valid, the app shall show the destination city.
- [x] **DEST-002** When the origin is a known city and both rolls are valid, the app shall show the payout.
- [x] **DEST-003** When the origin is a known city, the app shall show the origin's region.
- [x] **DEST-004** When the region roll is valid, the app shall show the region it gives.
- [x] **DEST-005** The app shall accept an origin whatever its capitalization.
- [x] **DEST-006** While the region roll isn't valid, the app shall show no region for it.
- [x] **DEST-007** While either roll isn't valid, the app shall show no destination and no payout.
- [x] **DEST-008** While the origin is empty or unknown, the app shall show no origin region and no payout.
- [x] **DEST-009** When a player enters the origin or a roll number, the app shall empty that field.
- [x] **DEST-010** Tab shall move through the origin, then the number, Odd and Even for the region, then the same for the city.
- [x] **DEST-011** The app shall show each roll's number to the left of its Odd and Even buttons.
- [x] **DEST-012** The app shall tell assistive technology which of Odd and Even is selected.
- [x] **DEST-013** When a player opens the Destinations view, the app shall clear its inputs and results.

## Routes view

- [x] **ROUTE-001** When both cities are known, the app shall show the payout between them.
- [x] **ROUTE-002** The app shall accept cities whatever their capitalization.
- [x] **ROUTE-003** While either city is empty or unknown, the app shall show no payout.
- [x] **ROUTE-004** When a player opens the Routes view, the app shall clear its inputs and results.

## Every page

- [x] **APP-001** The app shall allow pinch zoom.
- [x] **APP-002** The app shall show text fields at 16px or larger, so that iPhones don't zoom in on them.
- [x] **APP-003** The landing page shall link to each map.
- [x] **APP-004** No input shall cause a JavaScript error.
