// Overlay the editable home page on the existing GitHub Pages documentation.
const { execFileSync } = require('node:child_process');
const {
  copyFileSync,
  mkdirSync,
  readFileSync,
  writeFileSync,
} = require('node:fs');
const { join, dirname } = require('node:path');
const guide = require('./components-guide.cjs');
const root = join(__dirname, '..');
const out = join(root, 'dist', 'pages', 'React_Native_Boilerplate');
const ref = 'origin/gh-pages';
function write(file, content) {
  const destination = join(out, file);
  mkdirSync(dirname(destination), { recursive: true });
  writeFileSync(destination, content);
}
const files = execFileSync('git', ['ls-tree', '-r', '--name-only', '-z', ref], {
  cwd: root,
  encoding: 'utf8',
})
  .split('\0')
  .filter(Boolean);
if (!files.includes('docs/getting-started/index.html'))
  throw Error('Missing GitHub Pages docs');
let updatedComponents = false;
for (const file of files) {
  if (file === 'index.html') continue;
  const data = execFileSync('git', ['show', ref + ':' + file], {
    cwd: root,
    maxBuffer: 8 * 1024 * 1024,
  });
  // Make Docusaurus use a full page load when returning to the standalone home page.
  if (file.endsWith('.html') && file.startsWith('docs/')) {
    const back = `<script>document.addEventListener('click',function(e){var a=e.target.closest('a');if(a&&a.getAttribute('href')==='/React_Native_Boilerplate/')e.stopPropagation()},true)</script>`;
    const theme = `<link rel="stylesheet" href="/React_Native_Boilerplate/palette.css">
<link rel="stylesheet" href="/React_Native_Boilerplate/docs-theme.css">
<script src="/React_Native_Boilerplate/theme.js"></script>`;
    const html = data.toString();
    const page = html.includes('docs-theme.css')
      ? html
      : html.replace('</head>', theme + back + '</head>');
    write(
      file,
      file === 'docs/guides/components/index.html'
        ? guide.renderArticle(page)
        : page,
    );
  } else if (
    file.endsWith('.js') &&
    data.includes('@site/docs/04-guides/07-components.md') &&
    data.includes('c={},o=[') &&
    data.includes('function h(e={})')
  ) {
    write(file, guide.renderModule(data.toString()));
    updatedComponents = true;
  } else write(file, data);
}
if (!updatedComponents) throw Error('Components guide module missing');
const home = readFileSync(join(root, 'website/index.html'), 'utf8')
  .replaceAll('../src/assets/images/', 'img/')
  .replaceAll(
    'https://shahmeerrabbani.github.io/React_Native_Boilerplate/docs/',
    'docs/',
  );
write('index.html', home);
for (const file of [
  'home.css',
  'home.js',
  'palette.css',
  'docs-theme.css',
  'theme.js',
])
  copyFileSync(join(root, 'website', file), join(out, file));
for (const name of ['discover', 'terraces', 'orbit'])
  copyFileSync(
    join(root, 'src/assets/images', name + '.jpg'),
    join(out, 'img', name + '.jpg'),
  );
console.log('Staged in ' + out);
