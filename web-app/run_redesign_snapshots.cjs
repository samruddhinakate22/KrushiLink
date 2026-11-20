const puppeteer = require('puppeteer-core');
const path = require('path');

const ARTIFACT_DIR = 'C:\\Users\\ASUS\\.gemini\\antigravity\\brain\\4116cef0-5cfa-4c85-9e54-bff9d50e0029';

async function takeSnapshots() {
  const browser = await puppeteer.launch({
    executablePath: 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
    headless: 'new',
    args: ['--no-sandbox', '--disable-setuid-sandbox']
  });

  const page = await browser.newPage();
  await page.setViewport({ width: 1280, height: 950 });

  // Pre-seed localStorage with logged in farmer
  await page.goto('http://127.0.0.1:5173/', { waitUntil: 'domcontentloaded' });
  await page.evaluate(() => {
    const user = {
      id: 32,
      name: 'Prasad Karande (Farmer)',
      email: 'farmer@krushilink.org',
      phone: '9028304180',
      role: 'farmer',
      roles: ['farmer'],
      district: 'Kolhapur',
      state: 'Maharashtra',
      is_verified: true
    };
    localStorage.setItem('krushilink_user', JSON.stringify(user));
    localStorage.setItem('krushilink_district', 'Kolhapur');
  });

  // Reload to activate farmer dashboard
  console.log('Loading Farmer Home Dashboard...');
  await page.goto('http://127.0.0.1:5173/', { waitUntil: 'networkidle0', timeout: 25000 });
  await new Promise(r => setTimeout(r, 3000));

  // Snapshot 1: Farmer Home Dashboard (Verified Nurseries & Trending Products without images)
  const homePath = path.join(ARTIFACT_DIR, 'REDESIGN_01_farmer_home_dashboard.png');
  await page.screenshot({ path: homePath, fullPage: true });
  console.log('Saved:', homePath);

  // Snapshot 2: Farmer Catalog View
  console.log('Navigating to Catalog View...');
  await page.evaluate(() => {
    const btns = Array.from(document.querySelectorAll('button, a'));
    const catBtn = btns.find(b => b.innerText.includes('Explore Catalog') || b.innerText.includes('Full Catalog') || b.innerText.includes('Catalog') || b.innerText.includes('उत्पादने'));
    if (catBtn) catBtn.click();
  });
  await new Promise(r => setTimeout(r, 3000));

  const catalogPath = path.join(ARTIFACT_DIR, 'REDESIGN_02_farmer_catalog_view.png');
  await page.screenshot({ path: catalogPath, fullPage: true });
  console.log('Saved:', catalogPath);

  // Snapshot 3: Agri Shops View (Benchmark confirmation)
  console.log('Navigating to Agri Shops...');
  await page.evaluate(() => {
    const btns = Array.from(document.querySelectorAll('button, a'));
    const shopBtn = btns.find(b => b.innerText.includes('Agri Shops') || b.innerText.includes('कृषी दुकाने') || b.innerText.includes('Shops'));
    if (shopBtn) shopBtn.click();
  });
  await new Promise(r => setTimeout(r, 3000));

  const shopPath = path.join(ARTIFACT_DIR, 'REDESIGN_03_agri_shops_benchmark.png');
  await page.screenshot({ path: shopPath, fullPage: true });
  console.log('Saved:', shopPath);

  await browser.close();
  console.log('All verification snapshots completed!');
}

takeSnapshots().catch(err => {
  console.error('Snapshot error:', err);
  process.exit(1);
});
