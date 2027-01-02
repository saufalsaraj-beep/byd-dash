# byd-dash

A car dashboard web app (Arabic UI, RTL) that runs in the browser of the head unit of a Chinese-market BYD Seal 05 DM-i 2025 (55 km battery, DiLink 2.x, system version 26.1.1).
Live: https://saufalsaraj-beep.github.io/byd-dash/ (GitHub Pages, branch `main`, folder `/`).

## How the owner likes to work
- Reply in Iraqi Arabic, short and clear.
- Do not change the Waze map. The owner is still deciding how to solve it (it does not follow the car, traffic is limited).
- When the owner says not to change anything, change nothing.
- This repo and the site are public: never commit personal data, device IDs or keys.

## Files (each layer overrides functions of the ones before it, load order matters)
- `index.html`: base app. Widgets (map, speed, clock, prayer, fuel, reminders, shortcuts), GPS, prayer times computed on the device (default Mosul, UTC+3), weather from Open-Meteo, animated sky.
- `pro.css`, `pro.js`: glossy design, extra themes, gauge styles, energy log (petrol + home charging), adhan chime, night dimming, speed correction.
- `v3.css`, `v3.js`: interface layouts (classic, side, cockpit, full map, drive), clock styles, speed color zones.
- `v4.css`, `v4.js`: auto drive mode, home/work buttons, fullscreen on first tap, long press to show pane buttons, trip summary.
- `v6.js`: futuristic interface (UI `hud`) with themes gold, dots, day, neon, jade, dusk, auto. It is the default and replaced the old `v5.js` cluster, which the owner asked to delete. Car data goes through `carData()`; a native app can provide `window.CarBridge` (`speed`, `gear`, `evRange`, `fuelRange`, `tirePressure`). Car specs are in `CARSPEC`.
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
The layers override each other (`drawGauge`, `fuel`, `layout`, `setPane`). Merging them into one script would make changes easier; ask the owner first.
