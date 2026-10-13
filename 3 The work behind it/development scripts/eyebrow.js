const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage();
  await p.goto('file:///C:/path/to/1%20PLAY%20THE%20GAME.html'); await p.waitForTimeout(300);
  const eb = async () => (await p.locator('#app .eyebrow').first().textContent()).trim();
  const run = async (answer) => {
    await p.click('#start'); await p.click('#next'); await p.click('#yes');
    await p.click('[data-r="teen"][data-d="1"]'); await p.click('#next');
    await p.locator('#ln-entry-T1').fill('30'); await p.click('#go'); await p.waitForTimeout(150);
    for (let i = 0; i < 10; i++) {
      await p.click('#action [data-k="B"]'); await p.waitForTimeout(150);
      if (await p.locator('#holdbar').count()) await p.waitForTimeout(41000);
      if (await p.locator('#deck').count()) { await p.keyboard.press('2'); await p.waitForTimeout(850); await p.click('#deckGo'); }
      await p.click('#next'); await p.waitForTimeout(150);
    }
    console.log('hall eyebrow:', await eb(), '|', (await p.locator('#app h2').textContent()).trim());
    await p.click('#out'); await p.waitForTimeout(150);
    await p.click(answer === 'yes' ? '#yesBox' : '#noBox'); await p.waitForTimeout(1000);
    console.log(`after "${answer}":`, await eb());
    await p.click('#again'); await p.waitForTimeout(200);
  };
  await run('yes'); await run('no');
  console.log('rows saved:', await p.evaluate(() => JSON.parse(localStorage.getItem('wonderland.plays.v3') || '[]').length));
  await b.close();
})();
