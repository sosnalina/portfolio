# Weather icon states — top bar (home-page-spec §3.1)

Open-Meteo returns one WMO weather code for "now". Each code maps to one icon state below. Hadar designs the icons; the code reads the state name from `js/home/top-bar.js` (`WMO_STATES`) and the icon element carries it as `data-weather-state`.

Size in Figma: 12 × 12px, next to the temperature (node `2590:3017`).

| # | State (`data-weather-state`) | WMO codes | What it means |
|---|---|---|---|
| 1 | `clear` | 0 | Clear sky |
| 2 | `mainly-clear` | 1 | Mainly clear |
| 3 | `partly-cloudy` | 2 | Partly cloudy |
| 4 | `overcast` | 3 | Overcast |
| 5 | `fog` | 45, 48 | Fog, depositing rime fog |
| 6 | `drizzle` | 51, 53, 55 | Drizzle: light, moderate, dense |
| 7 | `freezing-drizzle` | 56, 57 | Freezing drizzle: light, dense |
| 8 | `rain` | 61, 63, 65 | Rain: slight, moderate, heavy |
| 9 | `freezing-rain` | 66, 67 | Freezing rain: light, heavy |
| 10 | `snow` | 71, 73, 75, 77 | Snowfall: slight, moderate, heavy; snow grains |
| 11 | `showers` | 80, 81, 82 | Rain showers: slight, moderate, violent |
| 12 | `snow-showers` | 85, 86 | Snow showers: slight, heavy |
| 13 | `thunderstorm` | 95 | Thunderstorm |
| 14 | `thunderstorm-hail` | 96, 99 | Thunderstorm with slight / heavy hail |

Any other code shows `unknown` (the placeholder circle).

In Herzliya, 1–4, 6, 8, 11 and 13 are the realistic ones. Freezing states, snow and hail almost never happen there, so states 7, 9, 10, 12 and 14 could share one icon, or fall back to `rain` / `thunderstorm`. That choice is Hadar's.

Optional, not built: Open-Meteo can also say whether it is day or night (`is_day`). States 1–3 could then have a night version (moon instead of sun).
