const puppeteer = require('puppeteer-core');
const path = require('path');

const ARTIFACT_DIR = 'C:\\Users\\ASUS\\.gemini\\antigravity\\brain\\4116cef0-5cfa-4c85-9e54-bff9d50e0029';

async function takeInnerDashboardSnapshot() {
  const browser = await puppeteer.launch({
    executablePath: 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
    headless: 'new',
    args: ['--no-sandbox', '--disable-setuid-sandbox']
  });

  const page = await browser.newPage();
  await page.setViewport({ width: 1280, height: 950 });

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

  await page.goto('http://127.0.0.1:5173/', { waitUntil: 'networkidle0', timeout: 25000 });
  await new Promise(r => setTimeout(r, 2000));

  // Click on "farmerDashboard" link in navbar
  console.log('Clicking farmerDashboard navbar button...');
  await page.evaluate(() => {
    const btns = Array.from(document.querySelectorAll('button, a'));
    const fdBtn = btns.find(b => b.innerText.includes('farmerDashboard') || b.innerText.includes('शेतकरी डॅशबोर्ड'));
    if (fdBtn) fdBtn.click();
  });
  await new Promise(r => setTimeout(r, 3000));

  const fdPath = path.join(ARTIFACT_DIR, 'REDESIGN_04_farmer_home_dashboard_inner.png');
  await page.screenshot({ path: fdPath, fullPage: true });
  console.log('Saved:', fdPath);

  await browser.close();
}

takeInnerDashboardSnapshot().catch(console.error);
