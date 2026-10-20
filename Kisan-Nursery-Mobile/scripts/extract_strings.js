const fs = require('fs');
const path = require('path');

const dirs = ['./src/components', './src/app'];
const allStrings = new Set();

for (const d of dirs) {
  if (!fs.existsSync(d)) continue;
  const files = fs.readdirSync(d).filter(f => f.endsWith('.tsx') || f.endsWith('.ts'));
  for (const f of files) {
    const code = fs.readFileSync(path.join(d, f), 'utf8');

    // 1. Text tags
    const textMatches = code.match(/<Text[^>]*>([^<{]+)<\/Text>/g);
    if (textMatches) {
      for (const m of textMatches) {
        const t = m.replace(/<Text[^>]*>/, '').replace(/<\/Text>/, '').trim();
        if (t && t.length > 1 && !t.startsWith('{') && !t.includes('=>')) {
          allStrings.add(t);
        }
      }
    }

    // 2. Placeholder attributes
    const phMatches = code.match(/placeholder=["']([^"']+)["']/g);
    if (phMatches) {
      for (const m of phMatches) {
        const p = m.replace(/^placeholder=["']/, '').replace(/["']$/, '').trim();
        if (p && p.length > 1) allStrings.add(p);
      }
    }
  }
}

console.log('Total unique strings found in app:', allStrings.size);
fs.writeFileSync('./scripts/all_strings.json', JSON.stringify(Array.from(allStrings), null, 2));
console.log('Saved to ./scripts/all_strings.json');
