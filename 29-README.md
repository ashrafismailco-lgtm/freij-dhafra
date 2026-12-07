# Freij Al Dhafra (فريج الظفرة)

Tatweer Hackathon Edition 2, Track 2: Community. Live prototype: https://freij-dhafra.pages.dev

A mobile-first, Arabic-first web app that turns festival visits in Al Dhafra (Liwa International Festival, Al Dhafra Festival) into lasting, consent-based relationships between visitors and local producers.

## What it does
- QR heritage cards: visitors scan a card and answer short questions about Liwa and Al Dhafra heritage. Sources are listed on each result page.
- Eight 45-second heritage games, solo or in a shared room with a live leaderboard.
- After a game, an opt-in: "Do you want Al Dhafra producers to contact you?" with a clear consent line, interest choices and a way to withdraw.
- Admin dashboard: visitors, players, daily view, games and cards stats, QR print page, and opt-in contacts exported separately from all players.

## Layout
- Front end (Cloudflare Pages): `index.html`, `app.js`, `games.js`, `sprites.js`, `style.css`, `admin.html`. Plain JavaScript, canvas games, no external assets.
- Back end (Cloudflare Worker): `worker.js` and `wrangler.toml`, one SQLite-backed Durable Object (players, rooms, scores, cards, opt-ins, admin).

## Status
Working prototype. Tested with simulated users. A live test with adult family and friends is planned for 10 to 14 December. Card questions need review by a local expert.

Credits and licences: see `CREDITS.txt`.
