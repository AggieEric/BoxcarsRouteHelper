// Browser tests. Each test loads a real page in a frame, enters values the way a player would, and
// checks what is on screen. Run them with tests/run.py.
(function () {
    'use strict';

    var SITE = '../src/BoxcarsRouteHelper/';
    var frame = document.getElementById('app');
    var tests = [];
    var errors = [];

    // For both maps, the same two rolls (region Odd 7, city Even 8) from a known origin.
    var maps = [
        {
            page: 'UnitedStates.html', origin: 'Boston', originRegion: 'Northeast', partial: 'bosto',
            region: 'North Central', destination: 'Chicago', payout: '$10,000',
            route: ['Boston', 'Seattle', '$31,500']
        },
        {
            page: 'UnitedKingdom.html', origin: 'York', originRegion: 'White Rose Country', partial: 'yor',
            region: 'Midlands', destination: 'Worcester', payout: '$9,000',
            route: ['Peterborough', 'Peebles', '$17,000']
        }
    ];

    // ---- Helpers ----

    function test(name, body) { tests.push({ name: name, body: body }); }

    function load(page) {
        errors = [];
        return new Promise(function (resolve, reject) {
            frame.onload = function () {
                var win = frame.contentWindow;
                win.addEventListener('error', function (e) { errors.push(e.message); });
                if (!win.Boxcars || !win.Boxcars.Data.cities) {
                    reject(new Error('Page did not load completely: ' + page));
                    return;
                }
                resolve();
            };
            frame.src = SITE + page + '?' + Math.random();
        });
    }

    function el(id) { return frame.contentDocument.getElementById(id); }

    function enter(id, value) {
        var input = el(id);
        input.value = value;
        ['input', 'change'].forEach(function (type) {
            input.dispatchEvent(new frame.contentWindow.Event(type, { bubbles: true }));
        });
    }

    function focus(id) {
        el(id).dispatchEvent(new frame.contentWindow.Event('focus'));
    }

    function groupButton(group, oddEven) {
        return frame.contentDocument.querySelector(
            '.grouped-button[data-group="' + group + '"][data-oddeven="' + oddEven + '"]');
    }

    function choose(group, oddEven) {
        groupButton(group, oddEven).click();
    }

    // Visible text, with non-breaking spaces and surrounding whitespace removed.
    function text(id) { return el(id).textContent.trim(); }

    function equal(actual, expected, what) {
        if (actual !== expected)
            throw new Error(what + ': expected "' + expected + '" but got "' + actual + '"');
    }

    function noErrors() { equal(errors.join('; '), '', 'JavaScript errors'); }

    function rollDestination() {
        choose('region', 'ODD');
        enter('input-destinations-region', '7');
        choose('city', 'EVEN');
        enter('input-destinations-city', '8');
    }

    // Fills in the whole Destinations view and checks that it worked, so that a later check for a
    // cleared value can't pass just because nothing was ever shown.
    function fillDestinations(map) {
        enter('input-destinations-origin', map.origin);
        rollDestination();
        equal(text('destination-region'), '(' + map.region + ')', 'Region (setup)');
        equal(text('destination-output'), map.destination, 'Destination (setup)');
        equal(text('output-destination-routeValue'), map.payout, 'Route Value (setup)');
    }

    // ---- Tests ----

    maps.forEach(function (map) {
        function mapTest(name, body) {
            test(map.page.replace('.html', '') + ': ' + name, function () {
                return load(map.page).then(body);
            });
        }

        // Working behavior that the fixes must not break.

        mapTest('two rolls and an origin give a destination and payout', function () {
            fillDestinations(map);
            equal(text('origin-region'), '(' + map.originRegion + ')', 'Origin region');
            noErrors();
        });

        mapTest('two cities give a route value', function () {
            el('btn-routes').click();
            enter('origin-input', map.route[0]);
            enter('destination-input', map.route[1]);
            equal(text('route-output'), map.route[2], 'Route Value');
            noErrors();
        });

        // Bug: entering a region number before choosing Odd or Even shows "(undefined)".

        mapTest('a region number without Odd or Even shows no region', function () {
            enter('input-destinations-region', '7');
            equal(text('destination-region'), '', 'Region');
            noErrors();
        });

        // Bug: a city that isn't an exact match shows "(undefined)" and "BAD INPUT".

        mapTest('a lowercase origin works in Destinations', function () {
            rollDestination();
            enter('input-destinations-origin', map.origin.toLowerCase());
            equal(text('origin-region'), '(' + map.originRegion + ')', 'Origin region');
            equal(text('output-destination-routeValue'), map.payout, 'Route Value');
            noErrors();
        });

        mapTest('lowercase cities work in Routes', function () {
            el('btn-routes').click();
            enter('origin-input', map.route[0].toLowerCase());
            enter('destination-input', map.route[1].toLowerCase());
            equal(text('route-output'), map.route[2], 'Route Value');
            noErrors();
        });

        mapTest('an unknown origin shows no region', function () {
            enter('input-destinations-origin', map.partial);
            equal(text('origin-region'), '', 'Origin region');
            noErrors();
        });

        mapTest('an unknown origin clears the old route value', function () {
            fillDestinations(map);
            enter('input-destinations-origin', map.partial);
            equal(text('output-destination-routeValue'), '', 'Route Value');
            noErrors();
        });

        mapTest('an unknown city in Routes clears the old route value', function () {
            el('btn-routes').click();
            enter('origin-input', map.route[0]);
            enter('destination-input', map.route[1]);
            equal(text('route-output'), map.route[2], 'Route Value (setup)');
            enter('destination-input', 'nowhere');
            equal(text('route-output'), '', 'Route Value');
            noErrors();
        });

        // Bug: a roll outside 2 to 12 throws an error and leaves the old destination on screen.

        ['region', 'city'].forEach(function (roll) {
            ['1', '13'].forEach(function (number) {
                mapTest('a ' + roll + ' roll of ' + number + ' causes no error and clears the old result', function () {
                    fillDestinations(map);
                    enter('input-destinations-' + roll, number);
                    noErrors();
                    equal(text('destination-output'), '', 'Destination');
                    equal(text('output-destination-routeValue'), '', 'Route Value');
                });
            });
        });

        mapTest('a region roll of 13 shows no region', function () {
            choose('region', 'ODD');
            enter('input-destinations-region', '13');
            equal(text('destination-region'), '', 'Region');
        });

        // Same problem: removing an input leaves the result it produced on screen.

        ['region', 'city'].forEach(function (roll) {
            mapTest('emptying the ' + roll + ' roll clears the old result', function () {
                fillDestinations(map);
                enter('input-destinations-' + roll, '');
                equal(text('destination-output'), '', 'Destination');
                equal(text('output-destination-routeValue'), '', 'Route Value');
            });
        });

        mapTest('emptying the origin clears the old route value', function () {
            fillDestinations(map);
            enter('input-destinations-origin', '');
            equal(text('output-destination-routeValue'), '', 'Route Value');
        });

        // Tapping a field empties it, without the browser reporting a change.

        ['region', 'city'].forEach(function (roll) {
            mapTest('tapping the ' + roll + ' roll clears the old result', function () {
                fillDestinations(map);
                focus('input-destinations-' + roll);
                equal(el('input-destinations-' + roll).value, '', 'Roll');
                equal(text('destination-output'), '', 'Destination');
                equal(text('output-destination-routeValue'), '', 'Route Value');
            });
        });

        mapTest('tapping the origin clears its region and the old route value', function () {
            fillDestinations(map);
            focus('input-destinations-origin');
            equal(el('input-destinations-origin').value, '', 'Origin');
            equal(text('origin-region'), '', 'Origin region');
            equal(text('output-destination-routeValue'), '', 'Route Value');
            equal(text('destination-output'), map.destination, 'Destination');
        });

        // Keyboard entry: origin, then number, Odd and Even for the region, then the same for the city.

        mapTest('Tab goes through the Destinations fields in order', function () {
            var stops = [].filter.call(
                el('destinations-container').querySelectorAll('input, button, a[href], [tabindex]'),
                function (e) { return e.tabIndex >= 0; }
            ).map(function (e) {
                return e.id || e.dataset.group + ' ' + e.dataset.oddeven;
            });
            equal(stops.join(', '), [
                'input-destinations-origin',
                'input-destinations-region', 'region ODD', 'region EVEN',
                'input-destinations-city', 'city ODD', 'city EVEN',
                'btn-routes'
            ].join(', '), 'Tab order');
        });

        mapTest('the numbers are to the left of Odd and Even', function () {
            ['region', 'city'].forEach(function (group) {
                var number = el('input-destinations-' + group).getBoundingClientRect();
                var odd = groupButton(group, 'ODD').getBoundingClientRect();
                var even = groupButton(group, 'EVEN').getBoundingClientRect();
                if (!(number.right <= odd.left && odd.right <= even.left + 1))
                    throw new Error(group + ': the order is not number, Odd, Even');
                equal(Math.round(number.top), Math.round(odd.top), group + ' row');
            });
        });

        mapTest('Odd and Even say which one is selected', function () {
            function pressed() {
                return ['ODD', 'EVEN'].map(function (oddEven) {
                    return groupButton('region', oddEven).getAttribute('aria-pressed');
                }).join(', ');
            }
            equal(pressed(), 'false, false', 'At first');
            choose('region', 'ODD');
            equal(pressed(), 'true, false', 'After Odd');
            choose('region', 'EVEN');
            equal(pressed(), 'false, true', 'After Even');
        });

        // Bug: switching views clears the inputs but leaves the old region labels.

        mapTest('switching views clears the region labels', function () {
            fillDestinations(map);
            el('btn-routes').click();
            el('btn-destinations').click();
            equal(text('origin-region'), '', 'Origin region');
            equal(text('destination-region'), '', 'Region');
        });
    });

    // Bug: pinch zoom is disabled. iPhones zoom in on text fields smaller than 16px, which is why it was
    // turned off, so the fields must be at least that big once zooming is allowed.

    ['index.html', 'UnitedStates.html', 'UnitedKingdom.html'].forEach(function (page) {
        test(page.replace('.html', '') + ': pinch zoom is allowed without iPhones zooming in on text fields', function () {
            return loadAny(page).then(function () {
                var doc = frame.contentDocument;
                var viewport = doc.querySelector('meta[name="viewport"]').content;
                if (/maximum-scale|user-scalable\s*=\s*(no|0)/.test(viewport))
                    throw new Error('Zoom is disabled by the viewport setting "' + viewport + '"');
                doc.querySelectorAll('input:not(.tt-hint)').forEach(function (input) {
                    var size = parseFloat(frame.contentWindow.getComputedStyle(input).fontSize);
                    if (size < 16) throw new Error(input.id + ' text is ' + size + 'px, smaller than 16px');
                });
            });
        });
    });

    // The landing page has no app script, so it can't use the checks in load().
    function loadAny(page) {
        return new Promise(function (resolve) {
            frame.onload = resolve;
            frame.src = SITE + page + '?' + Math.random();
        });
    }

    // ---- Run ----

    var results = [];

    function runNext() {
        var next = tests[results.length];
        if (!next) return finish();
        return Promise.resolve().then(next.body).then(
            function () { record(next.name, null); },
            function (e) { record(next.name, e.message); }
        ).then(runNext);
    }

    function record(name, error) {
        results.push({ name: name, error: error });
        var item = document.createElement('li');
        item.className = error ? 'fail' : 'pass';
        item.textContent = (error ? 'FAIL ' : 'PASS ') + name + (error ? ': ' + error : '');
        document.getElementById('results').appendChild(item);
    }

    function finish() {
        var failed = results.filter(function (r) { return r.error; }).length;
        document.getElementById('summary').textContent =
            (results.length - failed) + ' passed, ' + failed + ' failed';
        if (location.search === '?report')
            return fetch('/results', { method: 'POST', body: JSON.stringify(results) });
    }

    runNext();
})();
