const puppeteer = require('puppeteer-core');
const path = require('path');
const fs = require('fs');

async function testImages() {
  const images = [
    // Saplings / Seedlings
    { category: 'SAPLING', label: 'Tomato Seedling Tray', url: 'https://images.unsplash.com/photo-1591857177580-dc82b9ac4e1e?auto=format&fit=crop&w=400&q=80' },
    { category: 'SAPLING', label: 'Soil Seedling Plugs', url: 'https://images.unsplash.com/photo-1523348837708-15d4a09cfac2?auto=format&fit=crop&w=400&q=80' },
    { category: 'SAPLING', label: 'Young Sprout Row', url: 'https://images.unsplash.com/photo-1466692476868-aef1dfb1e735?auto=format&fit=crop&w=400&q=80' },
    { category: 'SAPLING', label: 'Potted Nursery Sapling', url: 'https://images.unsplash.com/photo-1588872657578-7efd1f1555ed?auto=format&fit=crop&w=400&q=80' },
    { category: 'SAPLING', label: 'Fruit Grafts in Containers', url: 'https://images.unsplash.com/photo-1416879595882-3373a0480b5b?auto=format&fit=crop&w=400&q=80' },
    { category: 'SAPLING', label: 'Green Sprout Leaf', url: 'https://images.unsplash.com/photo-1516253593875-bd7ba052fbc5?auto=format&fit=crop&w=400&q=80' },
    { category: 'SAPLING', label: 'Nursery Greenhouse Plants', url: 'https://images.unsplash.com/photo-1585320806297-9794b3e4eeae?auto=format&fit=crop&w=400&q=80' },
    { category: 'SAPLING', label: 'Chilli Saplings Plug', url: 'https://images.unsplash.com/photo-1530836369250-ef72a3f5cda8?auto=format&fit=crop&w=400&q=80' },

    // Seeds
    { category: 'SEEDS', label: 'Wheat Seeds Grain', url: 'https://images.unsplash.com/photo-1574323347407-f5e1ad6d020b?auto=format&fit=crop&w=400&q=80' },
    { category: 'SEEDS', label: 'Agricultural Seed Grains', url: 'https://images.unsplash.com/photo-1592982537447-7440770cbfc9?auto=format&fit=crop&w=400&q=80' },
    { category: 'SEEDS', label: 'Soybean / Legume Seeds', url: 'https://images.unsplash.com/photo-1543362906-acfc16c67564?auto=format&fit=crop&w=400&q=80' },
    { category: 'SEEDS', label: 'Rice / Paddy Seeds', url: 'https://images.unsplash.com/photo-1586201375761-83865001e31c?auto=format&fit=crop&w=400&q=80' },
    { category: 'SEEDS', label: 'Certified Seed Sacks/Bags', url: 'https://images.unsplash.com/photo-1605000797499-95a51c5269ae?auto=format&fit=crop&w=400&q=80' },
    { category: 'SEEDS', label: 'Seeds in Hands / Planting', url: 'https://images.unsplash.com/photo-1509358271058-acd22cc93898?auto=format&fit=crop&w=400&q=80' },
    { category: 'SEEDS', label: 'Assorted Crop Seeds Bowl', url: 'https://images.unsplash.com/photo-1515543237350-b3eea1ec8082?auto=format&fit=crop&w=400&q=80' },
    { category: 'SEEDS', label: 'Black / Vegetable Seeds', url: 'https://images.unsplash.com/photo-1508747703725-719777637510?auto=format&fit=crop&w=400&q=80' },

    // Fertilizers
    { category: 'FERTILIZERS', label: 'White Fertilizer Granules', url: 'https://images.unsplash.com/photo-1628352081506-83c43123ed6d?auto=format&fit=crop&w=400&q=80' },
    { category: 'FERTILIZERS', label: 'Organic Compost / Manure', url: 'https://images.unsplash.com/photo-1500651230702-0e2d8a49d4ad?auto=format&fit=crop&w=400&q=80' },
  ];

  const html = `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <style>
    body { font-family: sans-serif; background: #f8fafc; padding: 20px; }
    h2 { margin-top: 30px; border-bottom: 2px solid #22c55e; padding-bottom: 8px; }
    .grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 16px; margin-bottom: 30px; }
    .card { background: white; border-radius: 8px; padding: 10px; box-shadow: 0 1px 3px rgba(0,0,0,0.1); text-align: center; }
    img { width: 100%; height: 180px; object-fit: cover; border-radius: 6px; }
    .title { font-size: 13px; font-weight: bold; margin-top: 8px; }
  </style>
</head>
<body>
  <h1>Image Candidates Verification Gallery</h1>
  <h2>1. Nursery Saplings & Seedlings (रोपे व कलमे)</h2>
  <div class="grid">
    ${images.filter(i => i.category === 'SAPLING').map(i => `
      <div class="card">
        <img src="${i.url}" />
        <div class="title">${i.label}</div>
      </div>
    `).join('')}
  </div>

  <h2>2. Certified Agricultural Seeds (बियाणे)</h2>
  <div class="grid">
    ${images.filter(i => i.category === 'SEEDS').map(i => `
      <div class="card">
        <img src="${i.url}" />
        <div class="title">${i.label}</div>
      </div>
    `).join('')}
  </div>

  <h2>3. Fertilizers & Plant Nutrients (खते)</h2>
  <div class="grid">
    ${images.filter(i => i.category === 'FERTILIZERS').map(i => `
      <div class="card">
        <img src="${i.url}" />
        <div class="title">${i.label}</div>
      </div>
    `).join('')}
  </div>
</body>
</html>`;

  const htmlPath = path.join(__dirname, 'gallery.html');
  fs.writeFileSync(htmlPath, html, 'utf8');

  const browser = await puppeteer.launch({
    executablePath: 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
    headless: 'new',
    args: ['--no-sandbox', '--disable-setuid-sandbox']
  });

  const page = await browser.newPage();
  await page.setViewport({ width: 1200, height: 1400 });
  await page.goto('file:///' + htmlPath.replace(/\\/g, '/'), { waitUntil: 'networkidle0', timeout: 30000 });
  
  const outPath = 'C:\\Users\\ASUS\\.gemini\\antigravity\\brain\\4116cef0-5cfa-4c85-9e54-bff9d50e0029\\candidate_gallery.png';
  await page.screenshot({ path: outPath, fullPage: true });
  console.log('Gallery screenshot saved to:', outPath);
  await browser.close();
}

testImages().catch(err => {
  console.error('Test error:', err);
  process.exit(1);
});
