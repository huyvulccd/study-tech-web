// Chuẩn bị đúng các file trình duyệt cần; không đưa Git, test hoặc tài liệu vào web.
const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(__dirname, '..');
const output = path.join(root, 'dist');
const files = ['index.html', 'styles.css', 'app.js', 'notes.js', 'interview-core.js', 'interview-ai.js', 'interview.js'];
const content = fs.readdirSync(path.join(root, 'content')).filter(name => name.endsWith('.js'));
fs.mkdirSync(path.join(output, 'content'), { recursive: true });
fs.mkdirSync(path.join(output, 'downloads'), { recursive: true });
fs.copyFileSync(path.join(root, 'scripts/gemini-bridge.cjs'), path.join(output, 'downloads/gemini-bridge.cjs'));
fs.writeFileSync(path.join(output, '.nojekyll'), '');
// A previous Sites archive can leave its manifest in this ignored build folder.
const oldManifest = path.join(output, '.openai', 'hosting.json');
if (fs.existsSync(oldManifest)) fs.unlinkSync(oldManifest);
for (const file of [...files, ...content.map(name => `content/${name}`)]) {
  fs.copyFileSync(path.join(root, file), path.join(output, file));
}
const html = fs.readFileSync(path.join(output, 'index.html'), 'utf8');
for (const match of html.matchAll(/(?:src|href)="([^"]+\.(?:js|css))"/g)) {
  const target = path.resolve(output, match[1]);
  if (!target.startsWith(output + path.sep) || !fs.statSync(target, { throwIfNoEntry: false })?.isFile()) {
    throw new Error(`Missing local asset: ${match[1]}`);
  }
}
console.log(`Static site ready: ${files.length + content.length} files in dist/`);
