const puppeteer = require('puppeteer');
const delay = ms => new Promise(r => setTimeout(r, ms));

(async () => {
    const browser = await puppeteer.launch({ headless: true });
    const page = await browser.newPage();
    await page.setViewport({ width: 1280, height: 720 });

    console.log('Opening game...');
    await page.goto('https://pooybooy.github.io/chromatose/', { waitUntil: 'networkidle0' });
    await delay(1000);

    console.log('Capturing 1D view...');
    await page.screenshot({ path: 'screenshots/01-1d-view.png' });

    console.log('Moving right to trigger 2D...');
    await page.keyboard.down('KeyD');
    await delay(5000);
    await page.keyboard.up('KeyD');
    await delay(500);

    console.log('Capturing 2D room...');
    await page.screenshot({ path: 'screenshots/02-2d-room.png' });

    console.log('Enabling debug overlay...');
    await page.keyboard.press('Tab');
    await delay(300);

    console.log('Capturing debug overlay...');
    await page.screenshot({ path: 'screenshots/03-debug-overlay.png' });

    console.log('Moving to Dormant Core...');
    await page.keyboard.down('KeyA');
    await delay(1500);
    await page.keyboard.up('KeyA');
    await delay(300);
    await page.screenshot({ path: 'screenshots/04-dormant-core.png' });

    console.log('Moving to Wall Gap...');
    await page.keyboard.down('KeyD');
    await delay(2500);
    await page.keyboard.up('KeyD');
    await delay(300);
    await page.screenshot({ path: 'screenshots/05-wall-gap.png' });

    console.log('Moving to Focal Object...');
    await page.keyboard.down('KeyD');
    await delay(2500);
    await page.keyboard.up('KeyD');
    await delay(300);
    await page.screenshot({ path: 'screenshots/06-focal-object.png' });

    console.log('Capturing clean view...');
    await page.keyboard.press('Tab');
    await delay(300);
    await page.screenshot({ path: 'screenshots/07-focal-clean.png' });

    console.log('Done! 7 screenshots saved.');
    await browser.close();
})();
