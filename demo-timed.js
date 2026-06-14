import { chromium } from 'playwright';

const URL = 'https://taul922.github.io/g4d-rr-dashboard/';

function sleep(ms) {
  return new Promise(r => setTimeout(r, ms));
}

async function run() {
  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({
    viewport: { width: 1440, height: 900 },
    recordVideo: { dir: './demo-video', size: { width: 1440, height: 900 } },
  });
  const page = await context.newPage();

  // Navigation timeline (aligned with narration.mp3 ~92s)
  const start = Date.now();
  const elapsed = () => ((Date.now() - start) / 1000).toFixed(1);

  console.log('0s  Opening dashboard...');
  await page.goto(URL, { waitUntil: 'networkidle' });
  await page.waitForSelector('.leaflet-container', { timeout: 15000 });
  await sleep(6000);  // 0-6s: "This is G4DRR..."

  console.log('6s  Clicking marker...');
  const markers = page.locator('.leaflet-marker-icon');
  const count = await markers.count();
  if (count > 0) {
    await markers.first().click({ timeout: 5000 });
    await sleep(8000);  // 6-14s: "...detailed info..."
  }
  // Close popup
  await page.locator('.leaflet-container').click({ position: { x: 400, y: 300 }, timeout: 5000 });
  await sleep(2000);  // 14-16s

  console.log('16s Search...');
  const searchInput = page.locator('input[placeholder="Search disasters..."]');
  if (await searchInput.isVisible()) {
    await searchInput.click();
    await searchInput.fill('flood');
    await sleep(4000);  // 16-20s: "...search by keyword..."
    await searchInput.clear();
    await sleep(500);
  }

  console.log('20s Filter...');
  const floodBtn = page.locator('button:has-text("Flood")').first();
  if (await floodBtn.isVisible()) {
    await floodBtn.click();
    await sleep(4000);  // 20-24s: "...filter by disaster type..."
    // Reset to All
    await page.locator('button:has-text("All")').first().click();
    await sleep(2000);  // 24-26s
  }

  console.log('26s GNSS mode...');
  await page.locator('button:has-text("GNSS")').click();
  await sleep(6000);  // 26-32s: "...GNSS stations from AFREF..."

  console.log('32s Drones mode...');
  await page.locator('button:has-text("Drones")').click();
  await sleep(6000);  // 32-38s: "...drone route planning..."

  console.log('38s Environment mode...');
  await page.locator('button:has-text("Environment")').click();
  await sleep(6000);  // 38-44s: "...environmental metrics..."

  console.log('44s Early Warning panel...');
  await page.locator('button:has-text("Overview")').click();
  await sleep(1000);
  await page.locator('button:has-text("Early Warning")').first().click();
  await sleep(7000);  // 45-52s: "...real-time GNSS displacement alerts..."

  console.log('52s Time Series panel...');
  await page.locator('button:has-text("Time Series")').first().click();
  await sleep(7000);  // 52-59s: "...24-month displacement history..."

  console.log('59s SAR panel...');
  await page.locator('button:has-text("SAR")').first().click();
  await sleep(7000);  // 59-66s: "...SAR and Galileo..."

  console.log('66s Theme toggle...');
  await page.locator('button:has-text("SAR")').first().click();
  await sleep(1000);
  const headerBtns = page.locator('header button');
  const btnCount = await headerBtns.count();
  if (btnCount > 0) {
    await headerBtns.last().click();
    await sleep(5000);  // 67-72s: "...dark and light themes..."
    await headerBtns.last().click();
    await sleep(2000);
  }

  console.log('74s Tweaks panel...');
  const tweaksBtn = page.locator('button[title="Design tweaks"]');
  if (await tweaksBtn.isVisible()) {
    await tweaksBtn.click();
    await sleep(6000);  // 74-80s: "...adjust density and transparency..."
  }

  console.log('80s Hold for outro...');
  await sleep(15000);  // 80-95s: hold for closing remarks

  console.log(`✅ Done at ${elapsed()}s, video saved to ./demo-video/`);
  await browser.close();
}

run().catch(e => { console.error('Error:', e.message); process.exit(1); });
