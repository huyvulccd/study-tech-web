// Chuẩn bị đúng các file trình duyệt cần; không đưa Git, test hoặc tài liệu vào web.
const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(__dirname, '..');
const output = path.join(root, 'dist');
const files = ['index.html', 'on-tap.html', 'styles.css', 'app.js', 'notes.js', 'debate.js'];
const content = fs.readdirSync(path.join(root, 'content')).filter(name => name.endsWith('.js'));
fs.mkdirSync(path.join(output, 'content'), { recursive: true });
// Remove only known obsolete generated files; keep the rest of the workspace.
for (const oldFile of ['interview-core.js', 'interview-ai.js', 'interview.js', 'downloads/gemini-bridge.cjs']) {
  const target = path.join(output, oldFile);
  if (fs.existsSync(target)) fs.unlinkSync(target);
}
fs.writeFileSync(path.join(output, '.nojekyll'), '');
// A previous Sites archive can leave its manifest in this ignored build folder.
const oldManifest = path.join(output, '.openai', 'hosting.json');
if (fs.existsSync(oldManifest)) fs.unlinkSync(oldManifest);
for (const file of [...files, ...content.map(name => `content/${name}`)]) {
  fs.copyFileSync(path.join(root, file), path.join(output, file));
}
// Standalone review pages: copy the whole folder as-is.
for (const dir of [
  'interview-java-spring/on-tap-08-12',
  'interview-java-spring/on-tap-concurrency',
  'interview-java-spring/on-tap-sql',
  'interview-java-spring/on-tap-jpa',
  'interview-java-spring/on-tap-jwt',
  'interview-java-spring/on-tap-redis-kafka',
]) {
  fs.cpSync(path.join(root, dir), path.join(output, path.basename(dir)), { recursive: true });
}
const html = fs.readFileSync(path.join(output, 'index.html'), 'utf8');
for (const match of html.matchAll(/(?:src|href)="([^"]+\.(?:js|css))"/g)) {
  const target = path.resolve(output, match[1]);
  if (!target.startsWith(output + path.sep) || !fs.statSync(target, { throwIfNoEntry: false })?.isFile()) {
    throw new Error(`Missing local asset: ${match[1]}`);
  }
}
console.log(`Static site ready: ${files.length + content.length} files in dist/`);
