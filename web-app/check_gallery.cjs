const puppeteer = require('puppeteer-core');
const fs = require('fs');
const path = require('path');

async function testFinalGallery() {
  const items = [
    // 1. Saplings & Seedlings (रोपे व कलमे)
    { 
      group: '1. NURSERY SAPLINGS & SEEDLINGS (रोपे व कलमे)', 
      title: 'टोमॅटो / मिरची / वांगी रोपे (Plug Tray)', 
      url: '/assets/products/seedling-plug-tray.svg',
      desc: 'Nursery seedling pro-tray with green saplings in cavity plugs'
    },
    { 
      group: '1. NURSERY SAPLINGS & SEEDLINGS (रोपे व कलमे)', 
      title: 'मिरची रोपे - Byadgi / Teja / G4', 
      url: 'https://images.unsplash.com/photo-1530836369250-ef72a3f5cda8?auto=format&fit=crop&w=400&q=80',
      desc: 'Green vegetable nursery plug tray tending'
    },
    { 
      group: '1. NURSERY SAPLINGS & SEEDLINGS (रोपे व कलमे)', 
      title: 'वांगी / भेंडी / कोबी रोपे (Soil Plugs)', 
      url: 'https://images.unsplash.com/photo-1523348837708-15d4a09cfac2?auto=format&fit=crop&w=400&q=80',
      desc: 'Lush potted seedlings in rich organic soil plugs'
    },
    { 
      group: '1. NURSERY SAPLINGS & SEEDLINGS (रोपे व कलमे)', 
      title: 'सीताफळ / लिंबू / आंबा / पेरू कलमे', 
      url: '/assets/products/fruit-graft-polybag.svg',
      desc: 'Certified nursery fruit graft in polybag container'
    },

    // 2. Certified Seeds (बियाणे)
    { 
      group: '2. CERTIFIED SEEDS (बियाणे)', 
      title: 'भाजीपाला बियाणे (Chilli, Tomato, Brinjal, Okra Seeds)', 
      url: '/assets/products/seed-packet.svg',
      desc: 'Certified seed packet with 98% germination seal'
    },
    { 
      group: '2. CERTIFIED SEEDS (बियाणे)', 
      title: 'गहू वाण / Wheat Seeds (HD 2967, Lokwan)', 
      url: 'https://images.unsplash.com/photo-1574323347407-f5e1ad6d020b?auto=format&fit=crop&w=400&q=80',
      desc: 'Clean golden certified wheat grains'
    },
    { 
      group: '2. CERTIFIED SEEDS (बियाणे)', 
      title: 'तांदूळ बियाणे / Rice Paddy Seeds', 
      url: 'https://images.unsplash.com/photo-1586201375761-83865001e31c?auto=format&fit=crop&w=400&q=80',
      desc: 'Certified paddy / rice seed grains'
    },
    { 
      group: '2. CERTIFIED SEEDS (बियाणे)', 
      title: 'कपाशी बियाणे / Cotton Seeds (Bt Bollgard)', 
      url: '/assets/products/seed-packet.svg',
      desc: 'Certified hybrid cotton seed packaging'
    },

    // 3. Fertilizers (खते)
    { 
      group: '3. FERTILIZERS & NUTRIENTS (खते)', 
      title: 'युरिया / डीएपी / एनपीके (50kg खतांचे पोते)', 
      url: '/assets/products/fertilizer-bag.svg',
      desc: '50kg woven fertilizer sack with mineral pellets'
    },
    { 
      group: '3. FERTILIZERS & NUTRIENTS (खते)', 
      title: 'नॅनो डीएपी / युरिया / लिक्विड स्प्रे बॉटल', 
      url: '/assets/products/liquid-fertilizer.svg',
      desc: 'Liquid foliar spray nutrient bottle with measuring cap'
    },
    { 
      group: '3. FERTILIZERS & NUTRIENTS (खते)', 
      title: 'झिंक / मॅग्नेशियम / मायक्रोन्युट्रिएंट खत', 
      url: '/assets/products/fertilizer-bag.svg',
      desc: 'Govt. approved micronutrient bag'
    },
    { 
      group: '3. FERTILIZERS & NUTRIENTS (खते)', 
      title: 'सेंद्रिय बायो-एनपीके / खत', 
      url: '/assets/products/liquid-fertilizer.svg',
      desc: 'Bio-fertilizer liquid activator'
    }
  ];

  // Read the local SVG contents as data URIs for puppeteer rendering
  const svgDir = path.join(__dirname, 'public/assets/products');
  const getUrl = (u) => {
    if (u.startsWith('/assets/products/')) {
      const fileName = path.basename(u);
      const svgPath = path.join(svgDir, fileName);
      if (fs.existsSync(svgPath)) {
        const content = fs.readFileSync(svgPath, 'utf8');
        return `data:image/svg+xml;utf8,${encodeURIComponent(content)}`;
      }
    }
    return u;
  };

  const groups = [...new Set(items.map(i => i.group))];

  const html = `<!DOCTYPE html>
<html>
<head>
  <style>
    body { font-family: 'Segoe UI', system-ui, -apple-system, sans-serif; background: #f8fafc; padding: 24px; color: #1e293b; }
    h1 { font-size: 22px; font-weight: 800; color: #15803d; margin-bottom: 24px; }
    h2 { font-size: 16px; font-weight: 700; color: #166534; border-bottom: 2px solid #22c55e; padding-bottom: 6px; margin-top: 24px; }
    .grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 16px; margin-top: 14px; }
    .card { background: white; border-radius: 10px; border: 1px solid #e2e8f0; overflow: hidden; box-shadow: 0 2px 4px rgba(0,0,0,0.06); }
    .img-box { width: 100%; height: 160px; background: #f1f5f9; display: flex; align-items: center; justify-content: center; overflow: hidden; }
    img { width: 100%; height: 100%; object-fit: cover; }
    .content { padding: 12px; }
    .title { font-size: 13.5px; font-weight: 700; color: #0f172a; line-height: 1.3; }
    .desc { font-size: 11.5px; color: #64748b; margin-top: 4px; }
  </style>
</head>
<body>
  <h1>🌾 KrushiLink Verified Domain-Accurate Product Images</h1>
  ${groups.map(g => `
    <h2>${g}</h2>
    <div class="grid">
      ${items.filter(i => i.group === g).map(item => `
        <div class="card">
          <div class="img-box">
            <img src="${getUrl(item.url)}" alt="${item.title}" />
          </div>
          <div class="content">
            <div class="title">${item.title}</div>
            <div class="desc">${item.desc}</div>
          </div>
        </div>
      `).join('')}
    </div>
  `).join('')}
</body>
</html>`;

  const browser = await puppeteer.launch({
    executablePath: 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
    headless: 'new',
    args: ['--no-sandbox', '--disable-setuid-sandbox']
  });

  const page = await browser.newPage();
  await page.setViewport({ width: 1200, height: 1300 });
  await page.setContent(html, { waitUntil: 'load', timeout: 20000 });
  await new Promise(r => setTimeout(r, 4000));
  
  const outPath = 'C:\\Users\\ASUS\\.gemini\\antigravity\\brain\\4116cef0-5cfa-4c85-9e54-bff9d50e0029\\verified_domain_gallery.png';
  await page.screenshot({ path: outPath, fullPage: true });
  console.log('Verified gallery saved to:', outPath);
  await browser.close();
}

testFinalGallery().catch(console.error);
