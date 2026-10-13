const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch({ proxy: { server: process.env.HTTPS_PROXY } });
  const p = await b.newPage({ viewport: { width: 1280, height: 900 } });
  const shots = [];
  try {
    await p.goto('https://wxmonica.uk/foss_agency/index.html', { waitUntil: 'networkidle', timeout: 45000 });
    await p.waitForTimeout(1500);
    await p.screenshot({ path: process.argv[2] + '/ref-foss-1.png' }); shots.push('foss title');
    const info = await p.evaluate(() => {
      const cs = getComputedStyle(document.body);
      const fonts = [...new Set([...document.querySelectorAll('body *')].slice(0, 400).map(e => getComputedStyle(e).fontFamily))].slice(0, 6);
      const bgs = [...new Set([...document.querySelectorAll('body, body *')].slice(0, 400).map(e => getComputedStyle(e).backgroundColor).filter(c => c !== 'rgba(0, 0, 0, 0)'))].slice(0, 10);
      const colors = [...new Set([...document.querySelectorAll('body *')].slice(0, 400).map(e => getComputedStyle(e).color))].slice(0, 8);
      const imgs = [...document.images].map(i => i.src).slice(0, 12);
      const buttons = [...document.querySelectorAll('button, .button, [role=button], a')].slice(0, 12).map(x => (x.innerText || '').trim()).filter(Boolean);
      return { title: document.title, bodyBg: cs.backgroundColor, bodyFont: cs.fontFamily, fonts, bgs, colors, imgs, buttons };
    });
    console.log(JSON.stringify(info, null, 1));
    const vis = await p.evaluate(() => [...document.querySelectorAll('body *')].filter(e => e.offsetParent !== null && e.children.length === 0 && (e.innerText || '').trim()).slice(0, 25).map(e => e.tagName + ': ' + e.innerText.trim().slice(0, 80)));
    console.log(vis.join('\n'));
  } catch (e) { console.log('FOSS error:', e.message.split('\n')[0]); }
  try {
    await p.goto('https://agencyresearch.net/smart-homes-kr-privacy-quest/', { waitUntil: 'domcontentloaded', timeout: 45000 });
    await p.waitForTimeout(2500);
    await p.screenshot({ path: process.argv[2] + '/ref-agency.png', fullPage: false }); shots.push('agency page');
  } catch (e) { console.log('AGENCY error:', e.message.split('\n')[0]); }
  console.log('shots:', shots.join(', '));
  await b.close();
})();
