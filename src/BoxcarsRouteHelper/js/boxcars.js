/// <reference path="Cities.js" />
/// <reference path="Regions.js" />
/// <reference path="Destinations.js" />
/// <reference path="Payouts.js" />

var Boxcars = Boxcars || {};

(function() {
    Boxcars.PageSwitchers = (function() {
        var routesId = "#routes-container";
        var destinationsId = "#destinations-container";
        var showRoutesCallback;
        var showDestinationsCallback;

        var showRoutes = function() {
            if (showRoutesCallback && typeof (showRoutesCallback) === "function")
                showRoutesCallback();

            $(destinationsId).hide();
            $(routesId).show();
        };

        var showDestinations = function() {
            if (showDestinationsCallback && typeof (showDestinationsCallback) === "function")
                showDestinationsCallback();

            $(routesId).hide();
            $(destinationsId).show();
        };

        var attachHandlers = function() {
            $("#btn-routes").click(showRoutes);
            $("#btn-destinations").click(showDestinations);
        };

        var onShowRoutes = function(callback) {
            showRoutesCallback = callback;
        };
        var onShowDestinations = function(callback) {
            showDestinationsCallback = callback;
        };
        return {
            attachHandlers: attachHandlers,
            onShowRoutes: onShowRoutes,
            onShowDestinatations: onShowDestinations
        };
    })();

    Boxcars.Util = (function() {
        var getInputValue = function(id) {
            return document.getElementById(id).value;
        };

        var handleTypeaheadChange = function(id, handler) {
            $("#" + id)
                .on("change", handler)
                .bind("typeahead:select", handler)
                .bind("typeahead:autocomplete", handler)
                .bind("typeahead:change", handler);
        };

        // Finds a city whatever its capitalization. Returns undefined if there is no such city.
        var findCity = function(text) {
            var wanted = text.trim().toLowerCase();
            return Boxcars.Data.cities.filter(function(city) {
                return city.toLowerCase() === wanted;
            })[0];
        };

        // Shows text in an output element. A blank value keeps the element's height.
        var show = function(id, text) {
            document.getElementById(id).textContent = text || "\u00a0";
        };

        return {
            findCity: findCity,
            show: show,
            getInputValue: getInputValue,
            handleTypeaheadChange: handleTypeaheadChange
        };
    })();

    Boxcars.CityAutoComplete = (function() {
        // constructs the suggestion engine
        var bloodhound = new Bloodhound({
            datumTokenizer: Bloodhound.tokenizers.whitespace,
            queryTokenizer: Bloodhound.tokenizers.whitespace,
            // City array is defined in Cities.js
            local: Boxcars.Data.cities
        });

        var attachHandlers = function() {
            $("input.city-complete").typeahead({
                hint: true,
                highlight: true,
                minLength: 1
            },
            {
                name: "cities",
                source: bloodhound,
                limit: 3
            });
        };

        return {
            attachHandlers: attachHandlers
        };
    })();

    Boxcars.Destinations = (function() {

        var originId = "input-destinations-origin";
        var buttonGroups = (function() {

            var selectedClass = "btn-success";
            var unselectedClass = "btn-default";
            var changeHandler;

            var getSelectorForGroup = function(groupName) {
                return ".grouped-button[data-group=\"" + groupName + "\"]";
            };
            var clearGroup = function(groupName) {
                $(getSelectorForGroup(groupName)).addClass(unselectedClass).removeClass(selectedClass).attr("aria-pressed", "false");
            };
            var clear = function() {
                clearGroup("region");
                clearGroup("city");
            };
            var setSelectedClasses = function(el) {
                var groupName = el.data("group");
                clearGroup(groupName);
                el.addClass(selectedClass).removeClass(unselectedClass).attr("aria-pressed", "true");
            };
            var clickHandler = function() {
                setSelectedClasses($(this));
                if (changeHandler && typeof (changeHandler) === "function") {
                    changeHandler();
                }
            };

            var getSelectedForGroup = function(groupName) {
                var selector = getSelectorForGroup(groupName) + "." + selectedClass;
                var button = $(selector);
                if (button.length === 0)
                    return "none";
                return button.data("oddeven");
            };
            var getSelected = function() {
                var region = getSelectedForGroup("region");
                var city = getSelectedForGroup("city");

                return {
                    region: region,
                    city: city
                };
            };

            var clearOnFocus = function (id) {
                $("#" + id).on("focus", function () {
                    var el = $(this);
                    el.val("");
                    render();
                });
            };

            var attachHandlers = function () {
                $(".grouped-button").click(clickHandler);
                $("#" + originId).on("focus", function() {
                    var el = $(this);
                    el.typeahead("val", "");
                    render();
                });
                clearOnFocus("input-destinations-region");
                clearOnFocus("input-destinations-city");
            };

            var onChange = function(handler) {
                changeHandler = handler;
            };
            return {
                attachHandlers: attachHandlers,
                getSelected: getSelected,
                clear: clear,
                onChange: onChange
            };
        })();

        var regionRollId = "input-destinations-region";
        var cityRollId = "input-destinations-city";

        var clear = function() {
            buttonGroups.clear();
            document.getElementById(regionRollId).value = "";
            document.getElementById(cityRollId).value = "";
            $("#" + originId).typeahead("val", "");
            render();
        };

        // The lookups return undefined when the rolls or city don't match anything.
        var getRegion = function(regionOddEven, regionNumber) {
            var regionKey = regionOddEven + ":" + regionNumber;
            var region = Boxcars.Data.regions[regionKey];
            return region;
        }

        var getDestination = function (regionOddEven, regionNumber, cityOddEven, cityNumber) {
            var region = getRegion(regionOddEven, regionNumber);
            var destinationKey = region + ":" + cityOddEven + ":" + cityNumber;
            var destination = Boxcars.Data.destinations[destinationKey];
            return destination;

        };

        var getRegionForCity = function(cityText) {
            for (var key in Boxcars.Data.destinations) {
                if (Boxcars.Data.destinations[key].name === cityText) {
                    var region = key.split(':')[0];
                    return region;
                }
            }
        };

        var showRegion = function(id, region) {
            document.getElementById(id).textContent = region ? "(" + region + ")" : "";
        };

        // Works out everything on screen from the current inputs, so no old result can be left behind.
        var render = function() {
            var buttons = buttonGroups.getSelected();
            var regionRoll = Boxcars.Util.getInputValue(regionRollId);
            var cityRoll = Boxcars.Util.getInputValue(cityRollId);
            var origin = Boxcars.Util.findCity(Boxcars.Util.getInputValue(originId));
            var destination = getDestination(buttons.region, regionRoll, buttons.city, cityRoll);

            showRegion("origin-region", origin && getRegionForCity(origin));
            showRegion("destination-region", getRegion(buttons.region, regionRoll));
            Boxcars.Util.show("destination-output", destination && destination.name);
            Boxcars.Util.show("output-destination-routeValue",
                origin && destination && Boxcars.Routes.getRouteValue(origin, destination.name));
        };

        var attachHandlers = function() {
            buttonGroups.attachHandlers();
            buttonGroups.onChange(render);
            $("#" + regionRollId).on("change", render);
            $("#" + cityRollId).on("change", render);
            Boxcars.Util.handleTypeaheadChange(originId, render);

        };

        return {
            attachHandlers: attachHandlers,
            clear: clear
        };
    })();

    Boxcars.Routes = (function() {
        var originId = "origin-input";
        var destinationId = "destination-input";


        var clear = function() {
            $("#" + originId).typeahead("val", "");
            $("#" + destinationId).typeahead("val", "");
            render();
        };

        // Returns undefined if either city is unknown.
        var getRouteValue = function (origin, destination) {
            var originIndex = Boxcars.Data.cities.indexOf(origin);
            var destinationIndex = Boxcars.Data.cities.indexOf(destination);
            if (originIndex === -1 || destinationIndex === -1)
                return undefined;

            return Boxcars.Data.payouts[originIndex][destinationIndex];
        };

        var render = function() {
            var origin = Boxcars.Util.findCity(Boxcars.Util.getInputValue(originId));
            var destination = Boxcars.Util.findCity(Boxcars.Util.getInputValue(destinationId));
            Boxcars.Util.show("route-output", getRouteValue(origin, destination));
        };

        var attachHandlers = function() {
            Boxcars.Util.handleTypeaheadChange(originId, render);
            Boxcars.Util.handleTypeaheadChange(destinationId, render);
        };

        return {
            attachHandlers: attachHandlers,
            clear: clear,
            getRouteValue: getRouteValue
        };
    })();
})();

$(function() {
    Boxcars.CityAutoComplete.attachHandlers();

    Boxcars.PageSwitchers.attachHandlers();
    Boxcars.PageSwitchers.onShowRoutes(Boxcars.Routes.clear);
    Boxcars.PageSwitchers.onShowDestinatations(Boxcars.Destinations.clear);

    Boxcars.Routes.attachHandlers();
    Boxcars.Destinations.attachHandlers();
});