# byd-dash

A car dashboard web app (Arabic UI, RTL) that runs in the browser of the head unit of a Chinese-market BYD Seal 05 DM-i 2025 (55 km battery, DiLink 2.x, system version 26.1.1).
Live: https://saufalsaraj-beep.github.io/byd-dash/ (GitHub Pages, branch `main`, folder `/`).

## How the owner likes to work
- Reply in Iraqi Arabic, short and clear.
- When the owner says not to change anything, change nothing.
- This repo and the site are public: never commit personal data, device IDs or keys.

## Files (each layer overrides functions of the ones before it, load order matters)
- `index.html`: base app. Pages (energy, reminders, prayer, shortcuts), GPS, prayer times computed on the device (default Mosul, UTC+3), weather from Open-Meteo, animated sky.
- `pro.css`, `pro.js`: glossy design, extra page colours, energy log (petrol + home charging), adhan chime, night dimming, speed correction.
- `v4.js`: home/work buttons (long press saves), fullscreen on first tap, trip summary.
- `v6.js`: the dashboard, with themes gold, dots, day, neon, jade, dusk, auto. It is the only interface: the owner asked to delete the old ones (classic, side bar, cockpit, full map, drive). `openPage(id)` shows a page over it, from the القائمة button; an empty id goes back. Car data goes through `carData()`; a native app can provide `window.CarBridge` (`speed`, `gear`, `evRange`, `fuelRange`, `tirePressure`). Car specs are in `CARSPEC`.
- `limit.js`, `roads/`: speed limit of the current road, matched on the device from OpenStreetMap data (half-degree tiles, downloaded 2027-01-02). Covers many highways, almost no streets inside Mosul. `roads/mosul.json` has every street there (grouped by street id), so the owner can set a limit by tapping the sign; it is kept in `S.myRoads` by street id, so keep the ids when refreshing that file. Never guess a limit. The owner asked to remove Waze; navigation links open Google Maps.
- `img/`, `fonts/`: car pictures and fonts used by `v6.js`. Sources and licences are in `CREDITS.md`; keep it, the car needs attribution.

## Constraints
- Old, weak Android WebView: plain scripts, flexbox without `gap`, no CSS grid, no optional chaining, keep animation light.
- Saved data is in `localStorage` key `dash1`. Keep existing keys so the owner's records survive updates.
- Speed is from GPS plus a correction (`S.corr`, default 3 km/h). The owner confirmed it matches the car.
- Power gauge, P/D and compass are estimates from GPS. The web page cannot read car data.
- When a script or stylesheet changes, bump its `?v=` in `index.html`.

## Testing
Open `index.html` locally or with a local server. GPS needs https or localhost. Check at 1280x720. After pushing, Pages takes a minute or two and may cache for about 10 minutes.

## Possible cleanup
The layers override each other (`fuel`, the settings dialog). Merging them into one script would make changes easier; ask the owner first.
