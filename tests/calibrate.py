#!/usr/bin/env python3
"""Prove that the tests catch each spec being broken. See docs/intent/README.md.

    python3 tests/calibrate.py

First checks that specs and tests match up. Then, for every built spec, breaks the site in a temporary copy and checks
that one of the spec's own tests fails.
"""
import glob
import os
import re
import shutil
import sys
import tempfile
from concurrent.futures import ThreadPoolExecutor

import run

SITE = 'src/BoxcarsRouteHelper'
JS = 'js/boxcars.js'
CSS = 'css/boxcars.css'
MAPS = ('UnitedStates.html', 'UnitedKingdom.html')
WORKERS = 4

SHOW_DESTINATION = 'Boxcars.Util.show("destination-output", destination && destination.name);'
SHOW_ROUTE = 'Boxcars.Util.show("route-output", getRouteValue(origin, destination));'
MATCH_CITY = 'return city.toLowerCase() === wanted;'
FIELD_SIZE = '.form-control { font-size: 16px; }'

# Spec: (files, text to find, text to put in its place). Each one breaks what the spec says.
BREAKAGES = {
    'DEST-001': (JS, SHOW_DESTINATION, 'Boxcars.Util.show("destination-output", "");'),
    'DEST-002': (JS, 'Boxcars.Routes.getRouteValue(origin, destination.name)', '""'),
    'DEST-003': (JS, 'origin && getRegionForCity(origin)', '""'),
    'DEST-004': (JS, 'showRegion("destination-region", getRegion(buttons.region, regionRoll));',
                 'showRegion("destination-region", "");'),
    'DEST-005': (JS, MATCH_CITY, 'return city === text.trim();'),
    'DEST-006': (JS, 'region ? "(" + region + ")" : ""', '"(" + region + ")"'),
    'DEST-007': (JS, SHOW_DESTINATION, 'if (destination) ' + SHOW_DESTINATION),
    'DEST-008': (JS, 'Boxcars.Util.show("output-destination-routeValue",',
                 'if (origin) Boxcars.Util.show("output-destination-routeValue",'),
    'DEST-009': (JS, 'el.val("");', ''),
    'DEST-010': (MAPS, '<button type="button"', '<button type="button" tabindex="-1"'),
    'DEST-011': (CSS, FIELD_SIZE, FIELD_SIZE + ' input[type=number] { left: 400px; position: relative; }'),
    'DEST-012': (JS, '.attr("aria-pressed", "true")', ''),
    'DEST-013': (JS, 'Boxcars.PageSwitchers.onShowDestinatations(Boxcars.Destinations.clear);', ''),
    'ROUTE-001': (JS, SHOW_ROUTE, 'Boxcars.Util.show("route-output", "");'),
    'ROUTE-002': (JS, MATCH_CITY, 'return city === text.trim();'),
    'ROUTE-003': (JS, SHOW_ROUTE, 'if (getRouteValue(origin, destination)) ' + SHOW_ROUTE),
    'ROUTE-004': (JS, 'Boxcars.PageSwitchers.onShowRoutes(Boxcars.Routes.clear);', ''),
    'APP-001': (MAPS, 'initial-scale=1"', 'initial-scale=1, maximum-scale=1"'),
    'APP-002': (CSS, FIELD_SIZE, '.form-control { font-size: 14px; }'),
    'APP-003': ('index.html', 'href="UnitedKingdom.html"', 'href="UnitedStates.html"'),
    'APP-004': (JS, SHOW_DESTINATION, 'Boxcars.Util.show("destination-output", destination.name);'),
}


def read_specs():
    """Returns {spec ID: True if built}."""
    specs = {}
    for path in glob.glob(os.path.join(run.ROOT, 'docs/intent/*/specs.md')):
        with open(path, encoding='utf-8') as f:
            for done, spec in re.findall(r'^- \[([ x])\] \*\*([A-Z]+-\d+)\*\*', f.read(), re.M):
                if spec in specs:
                    sys.exit(spec + ' is defined twice.')
                specs[spec] = done == 'x'
    return specs


def matching_problems(specs, results):
    built = {s for s, done in specs.items() if done}
    tested = {s for r in results for s in r['specs']}
    return (['%s is built but has no test' % s for s in sorted(built - tested)]
            + ['%s is built but has no breakage in calibrate.py' % s for s in sorted(built - set(BREAKAGES))]
            + ['%s has a test but is not in any specs.md' % s for s in sorted(tested - set(specs))]
            + ['%s has a breakage but is not in any specs.md' % s for s in sorted(set(BREAKAGES) - set(specs))])


def calibrate(spec):
    """Returns a problem, or None if the spec's tests catch the breakage."""
    files, find, replacement = BREAKAGES[spec]
    root = tempfile.mkdtemp(prefix='boxcars-calibrate-')
    try:
        shutil.copytree(os.path.join(run.ROOT, 'tests'), os.path.join(root, 'tests'))
        shutil.copytree(os.path.join(run.ROOT, SITE), os.path.join(root, SITE))
        for name in (files,) if isinstance(files, str) else files:
            path = os.path.join(root, SITE, name)
            with open(path, encoding='utf-8', newline='') as f:
                text = f.read()
            if find not in text:
                return 'the text to break is no longer in %s; update calibrate.py' % name
            with open(path, 'w', encoding='utf-8', newline='') as f:
                f.write(text.replace(find, replacement))
        results = run.run(root)
    finally:
        shutil.rmtree(root, ignore_errors=True)

    if not results:
        return 'the tests did not finish'
    if any('Page did not load' in (r['error'] or '') for r in results) or all(r['error'] for r in results):
        return 'the breakage stops a page working, so it shows nothing about this spec'
    if not any(r['error'] for r in results if spec in r['specs']):
        return 'its tests still pass when it is broken'
    return None


def main():
    specs = read_specs()
    results = run.run()
    if not results or any(r['error'] for r in results):
        print('Fix the tests first: python3 tests/run.py')
        return 1
    problems = matching_problems(specs, results)
    if problems:
        print('\n'.join(problems))
        return 1

    built = sorted(s for s, done in specs.items() if done)
    with ThreadPoolExecutor(WORKERS) as pool:
        outcomes = list(zip(built, pool.map(calibrate, built)))
    for spec, problem in outcomes:
        print('%s  %s%s' % ('FAIL' if problem else 'ok  ', spec, ': ' + problem if problem else ''))
    failed = sum(1 for _, problem in outcomes if problem)
    print('\n%d of %d built specs calibrated, %d not built yet'
          % (len(built) - failed, len(built), len(specs) - len(built)))
    return 1 if failed else 0


if __name__ == '__main__':
    sys.exit(main())
