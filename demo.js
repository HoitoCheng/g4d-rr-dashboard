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

  console.log('1️⃣ Opening dashboard...');
  await page.goto(URL, { waitUntil: 'networkidle' });
  await page.waitForSelector('.leaflet-container', { timeout: 15000 });
  await sleep(2000);

  console.log('2️⃣ Clicking a disaster marker...');
  const markers = page.locator('.leaflet-marker-icon');
  const count = await markers.count();
  if (count > 0) {
    await markers.first().click({ timeout: 5000 });
    await sleep(3000);
    // Click on the map to close popup
    await page.locator('.leaflet-container').click({ position: { x: 400, y: 300 }, timeout: 5000 });
    await sleep(1000);
  }

  console.log('3️⃣ Sidebar search...');
  const searchInput = page.locator('input[placeholder="Search disasters..."]');
  if (await searchInput.isVisible()) {
    await searchInput.click();
    await searchInput.fill('flood');
    await sleep(2000);
    await searchInput.clear();
    await sleep(500);
  }

  console.log('4️⃣ Filter by Flood...');
  const floodBtn = page.locator('button:has-text("Flood")').first();
  if (await floodBtn.isVisible()) {
    await floodBtn.click();
    await sleep(2000);
    // Reset
    await page.locator('button:has-text("All")').first().click();
    await sleep(1000);
  }

  console.log('5️⃣ GNSS mode...');
  const gnssBtn = page.locator('button:has-text("GNSS")');
  if (await gnssBtn.isVisible()) {
    await gnssBtn.click();
    await sleep(3000);
  }

  console.log('6️⃣ Drones mode...');
  const droneBtn = page.locator('button:has-text("Drones")');
  if (await droneBtn.isVisible()) {
    await droneBtn.click();
    await sleep(3000);
  }

  console.log('7️⃣ Environment mode...');
  const envBtn = page.locator('button:has-text("Environment")');
  if (await envBtn.isVisible()) {
    await envBtn.click();
    await sleep(3000);
  }

  console.log('8️⃣ Back to Overview...');
  const overviewBtn = page.locator('button:has-text("Overview")');
  if (await overviewBtn.isVisible()) {
    await overviewBtn.click();
    await sleep(1000);
  }

  console.log('9️⃣ Early Warning panel...');
  const ewBtn = page.locator('button:has-text("Early Warning")').first();
  if (await ewBtn.isVisible()) {
    await ewBtn.click();
    await sleep(3000);
  }

  console.log('🔟 Time Series panel...');
  const tsBtn = page.locator('button:has-text("Time Series")').first();
  if (await tsBtn.isVisible()) {
    await tsBtn.click();
    await sleep(3000);
  }

  console.log('1️⃣1️⃣ SAR panel...');
  const sarBtn = page.locator('button:has-text("SAR")').first();
  if (await sarBtn.isVisible()) {
    await sarBtn.click();
    await sleep(3000);
  }

  console.log('1️⃣2️⃣ Close panels...');
  await sarBtn.click();
  await sleep(1000);

  console.log('1️⃣3️⃣ Toggle theme...');
  const headerBtns = page.locator('header button');
  const btnCount = await headerBtns.count();
  if (btnCount > 0) {
    await headerBtns.last().click();
    await sleep(1500);
    await headerBtns.last().click();
    await sleep(1500);
  }

  console.log('1️⃣4️⃣ Tweaks panel...');
  const tweaksBtn = page.locator('button[title="Design tweaks"]');
  if (await tweaksBtn.isVisible()) {
    await tweaksBtn.click();
    await sleep(2000);
  }

  console.log('✅ Demo complete! Video saved to ./demo-video/');
  await browser.close();
}

run().catch(e => {
  console.error('Error:', e.message);
  process.exit(1);
});
