const puppeteer = require('puppeteer-core');
const path = require('path');
const fs = require('fs');

async function testImages() {
  const browser = await puppeteer.launch({
    executablePath: 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
    headless: 'new',
    args: ['--no-sandbox', '--disable-setuid-sandbox', '--allow-file-access-from-files']
  });

  const page = await browser.newPage();
  
  page.on('console', msg => console.log('PAGE LOG:', msg.text()));
  page.on('requestfailed', request => {
    console.log('REQ FAILED:', request.url(), request.failure().errorText);
  });

  const html = `<!DOCTYPE html>
<html>
<body>
  <img id="img1" src="https://images.unsplash.com/photo-1591857177580-dc82b9ac4e1e?auto=format&fit=crop&w=400&q=80" onload="console.log('IMG1 LOADED')" onerror="console.log('IMG1 ERRORED')" />
  <img id="img2" src="https://images.unsplash.com/photo-1574323347407-f5e1ad6d020b?auto=format&fit=crop&w=400&q=80" onload="console.log('IMG2 LOADED')" onerror="console.log('IMG2 ERRORED')" />
</body>
</html>`;

  await page.setContent(html, { waitUntil: 'load', timeout: 15000 });
  await new Promise(r => setTimeout(r, 4000));
  await browser.close();
}

testImages().catch(err => console.error(err));
