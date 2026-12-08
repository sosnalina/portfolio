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

  // WMO weather code → icon state. Icons are Hadar's to draw; until they
  // exist every state shows the placeholder circle, and the state name is
  // exposed as data-weather-state for styling later.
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
        iconEl.setAttribute("data-weather-state", WMO_STATES[current.weather_code] || "unknown");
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
