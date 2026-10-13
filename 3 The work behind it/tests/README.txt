Automated tests for Down the AI Rabbit Hole

Setup (once): install Node.js, then in this folder run:
  npm install playwright
  npx playwright install chromium

Run:
  node conform.js   Station Pack check (set VERBOSE=1 to list every check)
  node check.js     balance report
  node sweep.js     every station, choice and chance card (VERBOSE=1 lists every check)
  node suite.js     full playthroughs (add 1 to 6 to run one part, e.g. node suite.js 1)
  node audit.js     layouts at six screen sizes
  node data.js      saving results in different situations (to include a web link: in the main folder run
                    python -m http.server 8766, then set WEB_URL=http://127.0.0.1:8766/1%20PLAY%20THE%20GAME.html)
  node frame.js     the game inside locked-down web frames: first copy '1 PLAY THE GAME.html' into frame-hosts
                    as game.html, run  python -m http.server 8765  inside frame-hosts, then run this in a second window

Screenshots and output go into an 'output' folder here.
