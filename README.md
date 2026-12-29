# Rumble Rabble

A top-down fantasy brawler for up to 5 players in the browser. 18 fighters, 6 game modes, 6 terrains, and bots to fill empty spots.

```
npm install
npm start      # http://localhost:3000
npm test
```

Plain JavaScript with no build step. `server.js` runs the matches, and the same rules in `public/sim.js` run in the browser so movement feels instant. Lobbies live in the server's memory, so run exactly one copy of it. Set `PORT` to change the port.
