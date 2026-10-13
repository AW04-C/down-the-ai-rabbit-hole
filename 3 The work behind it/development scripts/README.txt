Smaller scripts used along the way. Most open the game in a test browser (Playwright) and check or measure something.
Paths inside them point to where the files were while the game was being built, so they are a record rather than ready to run.

smoke.js     The first automated smoke test (13 September 2026): opens the game, picks players and clicks through.
tune.js      The first household-type tuning (13 September 2026): simulates 40,000 random families to choose the margin and minimum.
play.js      An early full playthrough with checks at each step.
datatest.js  Checks the research record and the CSV across browser restarts.
sizes.js     Measures button sizes on every screen.
eyebrow.js   Checks the station headings through a full game.
start.js     Checks the start button works by tap, Enter and Y.
title.js     Checks the credit appears once on the intro at three sizes.
look.js      Checks the fonts load and the backdrop is drawn.
look2.js     Measures how long the backdrop takes to draw each frame.
look3.js     Screenshots the intro at six window sizes.
look4.js     Screenshots the rules, a station and the hall at kiosk size.
hh.js        Measures the household screen on phones (found the overflow).
hh2.js       Measures the household rows column by column.
hall.js      Finds the profile bar label that was cut off on phones.
elshots.js   Close-up screenshots of decks, household rows and profile bars on phones.
chip.js      Checks the Time Remaining chip at three widths.
clip.js      Checks Copy CSV inside locked-down frames.
filesave.js  Checks Save results file when the game is opened as a local file.
dbg.js       Debugging the PIN box backdrop tap.
dbg2.js      Debugging the PIN box backdrop tap on a simulated clock.
ref.js       An attempt to capture the reference game automatically (blocked by the network; it was studied in a browser instead).
vercheck.js  Rebuilds and checks the earlier versions.
mkstd.py     Makes the single offline game file.
