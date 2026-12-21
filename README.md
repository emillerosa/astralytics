# astralytics

your personal cosmic intelligence. a chrome new tab planner built from your birth chart and your numerology.

## what it does
- asks for name, birth date, time and city the first time it opens
- works out a sidereal (lahiri), whole sign birth chart and the next 12 months of transits in the browser
- today: the day's move, a chart wheel with live transits, what's in the sky
- year, calendar, goals, business roadmap, higher self and a "me" page with chart and numerology readings
- optional mayan sign (dreamspell count)
- everything is stored in the browser (localStorage). nothing is sent anywhere

## run it locally
1. open chrome://extensions and turn on developer mode
2. click "load unpacked" and choose this folder
3. open a new tab

## files
- `manifest.json`: chrome extension manifest (v3), replaces the new tab page
- `index.html`: the page and its styles
- `main.js`: first-time setup and start-up
- `astro.js`: chart and transit engine (uses astronomy-engine)
- `interp.js`: turns the chart and the year's sky into readings
- `words.js`: general reading text
- `app.js`: the app views
- `cities.js`: city list with time zones
- `astronomy.js`: astronomy-engine library

see LICENSES.txt for third-party licences.
