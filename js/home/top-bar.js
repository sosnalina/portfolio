(function () {
  // Top bar (home-page-spec §3.1).
  // Time and date: Hadar's local time in Herzliya, computed in the browser,
  // no external service. Weather: Open-Meteo current temperature + WMO code,
  // no API key. If the weather request fails, is blocked or is slow, the
  // weather row stays hidden — never empty, never "Loading".

  var TIME_ZONE = "Asia/Jerusalem";
  // Herzliya.
  var LATITUDE = 32.1624;
  var LONGITUDE = 34.8447;
  var WEATHER_TIMEOUT_MS = 4000;
  var WEATHER_URL =
    "https://api.open-meteo.com/v1/forecast?latitude=" + LATITUDE +
    "&longitude=" + LONGITUDE +
    "&current=temperature_2m,weather_code&timezone=" + encodeURIComponent(TIME_ZONE);

  // WMO weather code → icon state (spec §3.1, "Weather icon states").
  // The state name is also exposed on the icon as data-weather-state.
  var WMO_STATES = {
    0: "clear",
    1: "mainly-clear",
    2: "partly-cloudy",
    3: "overcast",
    45: "fog", 48: "fog",
    51: "drizzle", 53: "drizzle", 55: "drizzle",
    56: "freezing-drizzle", 57: "freezing-drizzle",
    61: "rain", 63: "rain", 65: "rain",
    66: "freezing-rain", 67: "freezing-rain",
    71: "snow", 73: "snow", 75: "snow", 77: "snow",
    80: "showers", 81: "showers", 82: "showers",
    85: "snow-showers", 86: "snow-showers",
    95: "thunderstorm",
    96: "thunderstorm-hail", 99: "thunderstorm-hail"
  };

  // Icon state → path data, Untitled UI Icons (Weather), 24 × 24 viewBox,
  // same viewBox as the placeholder; drawn at 12px with a 1px stroke (CSS). Approved by Hadar in Figma, 11 Dec
  // (frame "Weather icons — for review" beside Top bar). Source icon names
  // in comments. thunderstorm-hail has no icon of its own in the set and
  // reuses thunderstorm's. A code missing from WMO_STATES keeps the
  // placeholder circle from the markup.
  var CLOUD_TOP = "M7 15C4.23858 15 2 12.7614 2 10C2 7.23858 4.23858 5 7 5C7.03315 5 7.06622 5.00032 7.09922 5.00097C8.0094 3.2196 9.86227 2 12 2C14.5192 2 16.6429 3.69375 17.2943 6.00462C17.3625 6.00155 17.4311 6 17.5 6C19.9853 6 22 8.01472 22 10.5C22 12.9853 19.9853 15 17.5 15C13.7434 15 11.2352 15 7 15Z";
  var CLOUD_OPEN = "M20 15.2422C21.206 14.435 22 13.0602 22 11.5C22 9.15643 20.2085 7.23129 17.9203 7.01937C17.4522 4.17213 14.9798 2 12 2C9.02024 2 6.54781 4.17213 6.07974 7.01937C3.79151 7.23129 2 9.15643 2 11.5C2 13.0602 2.79401 14.435 4 15.2422";
  var THUNDER = "M19 15.7439C20.7478 15.1262 22 13.4593 22 11.5C22 9.15643 20.2085 7.23129 17.9203 7.01937C17.4522 4.17213 14.9798 2 12 2C9.02024 2 6.54781 4.17213 6.07974 7.01937C3.79151 7.23129 2 9.15643 2 11.5C2 13.4593 3.25221 15.1262 5 15.7439M13 10L9 16H15L11 22"; // cloud-lightning
  var WEATHER_ICONS = {
    // sun
    "clear": "M12 2V4M12 20V22M4 12H2M6.31412 6.31412L4.8999 4.8999M17.6859 6.31412L19.1001 4.8999M6.31412 17.69L4.8999 19.1042M17.6859 17.69L19.1001 19.1042M22 12H20M17 12C17 14.7614 14.7614 17 12 17C9.23858 17 7 14.7614 7 12C7 9.23858 9.23858 7 12 7C14.7614 7 17 9.23858 17 12Z",
    // cloud-sun-02
    "mainly-clear": "M10.5 1.5V3.1M3.6 10H2M5.4512 4.95137L4.31982 3.82M15.5498 4.95137L16.6812 3.82M19 10H17.4M6.50007 10.0001C6.50007 7.79093 8.29093 6.00007 10.5001 6.00007C12.0061 6.00007 13.3177 6.83235 14.0001 8.06206M6 22C3.79086 22 2 20.2091 2 18C2 15.7909 3.79086 14 6 14C6.46419 14 6.90991 14.0791 7.32442 14.2245C8.04061 12.3396 9.86387 11 12 11C14.1361 11 15.9594 12.3396 16.6756 14.2245C17.0901 14.0791 17.5358 14 18 14C20.2091 14 22 15.7909 22 18C22 20.2091 20.2091 22 18 22C13.3597 22 9.87921 22 6 22Z",
    // cloud-sun-01
    "partly-cloudy": "M19.368 12.4048C20.935 11.5606 22 9.9047 22 8C22 5.23858 19.7614 3 17 3C14.2386 3 12 5.23858 12 8M12 8C9.86227 8 8.0094 9.2196 7.09922 11.001C7.06622 11.0003 7.03315 11 7 11C4.23858 11 2 13.2386 2 16C2 18.7614 4.23858 21 7 21C11.2352 21 13.7434 21 17.5 21C19.9853 21 22 18.9853 22 16.5C22 14.0147 19.9853 12 17.5 12C17.4311 12 17.3625 12.0016 17.2943 12.0046C16.6429 9.69375 14.5192 8 12 8Z",
    // cloud-01
    "overcast": "M6.5 19C4.01472 19 2 16.9853 2 14.5C2 12.1564 3.79151 10.2313 6.07974 10.0194C6.54781 7.17213 9.02024 5 12 5C14.9798 5 17.4522 7.17213 17.9203 10.0194C20.2085 10.2313 22 12.1564 22 14.5C22 16.9853 19.9853 19 17.5 19C13.1102 19 10.3433 19 6.5 19Z",
    // cloud-raining-06 (horizontal lines read as fog)
    "fog": "M13 21H6M19 18H10M7 18H5M18 21H16M" + CLOUD_TOP.slice(1),
    // cloud-raining-01
    "drizzle": CLOUD_OPEN + "M8 18V20M8 12V14M16 18V20M16 12V14M12 20V22M12 14V16",
    // cloud-raining-04
    "freezing-drizzle": "M16 18.5V21M8 18.5V21M12 19.5V22M" + CLOUD_TOP.slice(1),
    // cloud-raining-02
    "rain": "M16 12V20M8 12V20M12 14V22M" + CLOUD_OPEN.slice(1),
    // cloud-raining-05
    "freezing-rain": "M16 18.5L15 21M8 18.5L7 21M12 18.5L11 21M" + CLOUD_TOP.slice(1),
    // cloud-snowing-02
    "snow": "M8 18H8.01M8 21H8.01M12 18.5H12.01M12 21.5H12.01M16 18H16.01M16 21H16.01M" + CLOUD_TOP.slice(1),
    // cloud-raining-03
    "showers": CLOUD_OPEN + "M12.25 15L9.44995 22M17.05 13L14.25 20M9.05 13L6.25 20",
    // cloud-snowing-01
    "snow-showers": CLOUD_OPEN + "M8 15H8.01M8 19H8.01M12 17H12.01M12 21H12.01M16 15H16.01M16 19H16.01",
    "thunderstorm": THUNDER,
    "thunderstorm-hail": THUNDER
  };

  var SVG_NS = "http://www.w3.org/2000/svg";

  // Swaps the placeholder circle for the state's icon. Unknown state: leaves
  // the placeholder as it is.
  function renderWeatherIcon(iconEl, state) {
    iconEl.setAttribute("data-weather-state", state);
    var d = WEATHER_ICONS[state];
    if (!d) return;
    var path = document.createElementNS(SVG_NS, "path");
    path.setAttribute("d", d);
    iconEl.replaceChildren(path);
  }

  var timeFormat = new Intl.DateTimeFormat("en-US", {
    timeZone: TIME_ZONE, hour: "numeric", minute: "2-digit", hour12: true
  });
  var dateParts = new Intl.DateTimeFormat("en-US", {
    timeZone: TIME_ZONE, month: "short", day: "2-digit", year: "numeric"
  });

  function renderClock(timeEl, dateEl) {
    var now = new Date();
    timeEl.textContent = timeFormat.format(now);
    // "Dec 08 2026", as in Figma.
    var parts = {};
    dateParts.formatToParts(now).forEach(function (p) { parts[p.type] = p.value; });
    dateEl.textContent = parts.month + " " + parts.day + " " + parts.year;
  }

  function loadWeather(row, tempEl, iconEl) {
    if (!window.fetch) return;
    var controller = window.AbortController ? new AbortController() : null;
    var timer = setTimeout(function () { if (controller) controller.abort(); }, WEATHER_TIMEOUT_MS);
    fetch(WEATHER_URL, controller ? { signal: controller.signal } : {})
      .then(function (res) { if (!res.ok) throw new Error("weather " + res.status); return res.json(); })
      .then(function (data) {
        clearTimeout(timer);
        var current = data && data.current;
        if (!current || typeof current.temperature_2m !== "number") return;
        tempEl.textContent = Math.round(current.temperature_2m) + "°C";
        renderWeatherIcon(iconEl, WMO_STATES[current.weather_code] || "unknown");
        row.hidden = false;
      })
      .catch(function () { clearTimeout(timer); /* row stays hidden */ });
  }

  document.addEventListener("DOMContentLoaded", function () {
    var timeEl = document.querySelector('[data-top-bar="time"]');
    var dateEl = document.querySelector('[data-top-bar="date"]');
    if (timeEl && dateEl) {
      renderClock(timeEl, dateEl);
      setInterval(function () { renderClock(timeEl, dateEl); }, 15000);
    }
    var row = document.querySelector('[data-top-bar="weather"]');
    var tempEl = document.querySelector('[data-top-bar="temperature"]');
    var iconEl = document.querySelector('[data-top-bar="weather-icon"]');
    if (row && tempEl && iconEl) loadWeather(row, tempEl, iconEl);
  });
})();
