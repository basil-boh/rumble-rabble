# Rumble Rabble

A top-down fantasy brawler for up to 5 players in the browser. 18 fighters, 6 game modes, 6 terrains, and bots to fill empty spots.

```
npm install
npm start      # http://localhost:3000
npm test
```

Plain JavaScript with no build step. `server.js` runs the matches, and the same rules in `public/sim.js` run in the browser so movement feels instant. Lobbies live in the server's memory, so run exactly one copy of it. Set `PORT` to change the port.

## Story mode

Story mode and its town are put away for now. All of the code, art and saved progress is still here. `STORY=on npm start` brings it back.

## Accounts and the leaderboard

Players can sign in with a name, a number and a password (`phoenix#4821`). Only online matches with at least two signed-in players count. On your own computer the database is a folder called `data`, made on first start. On a server, set `DATABASE_URL` to a Postgres database; without it the game runs with no accounts there.

## The iPhone app

`ios` holds the app for iPhone and iPad. It shows the live game full screen, so a new version of the game reaches the app without an update. Open `ios/RumbleRabble.xcodeproj` in Xcode, pick your team under Signing & Capabilities, choose your phone and press Run. `ios/project.yml` is the source of that project: after changing it, run `xcodegen` in `ios`.

To try the app against the game on your own computer, add `-GameServer http://localhost:3000` under Product, Scheme, Edit Scheme, Run, Arguments.

The thumb controls are in `public/touch.js` and work the same in the app and in any phone browser. The ability pictures are in `public/icons.js`.
