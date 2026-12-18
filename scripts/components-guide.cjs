// The Pages branch contains a prebuilt Docusaurus site. Keep its static article
// and client-side navigation in sync with the same local Markdown source.
const { readFileSync } = require('node:fs');
const { join } = require('node:path');
const markdown = readFileSync(
  join(__dirname, '../docs/04-guides/07-components.md'),
  'utf8',
);
const blocks = markdown
  .split('# Components\n')[1]
  .trim()
  .match(/^```tsx\n[\s\S]*?^```$|^.+$/gm);
const toc = [];
const html = [];
const children = [];
const escape = text =>
  text.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
const json = JSON.stringify;
for (const block of blocks) {
  if (block.startsWith('## ')) {
    const value = block.slice(3);
    const id = value
      .toLowerCase()
      .replace(/[^a-z0-9 ]/g, '')
      .replaceAll(' ', '-');
    toc.push({ value, id, level: 2 });
    html.push(`<h2 class="anchor" id="${id}">${escape(value)}</h2>`);
    children.push(`t.jsx(n.h2,{id:${json(id)},children:${json(value)}})`);
  } else if (block.startsWith('```tsx')) {
    const code = block.slice(7, -3);
    html.push(`<pre><code>${escape(code)}</code></pre>`);
    children.push(
      `t.jsx(n.pre,{children:t.jsx(n.code,{className:"language-tsx",children:${json(
        code,
      )}})})`,
    );
  } else {
    const parts = block.split('`');
    html.push(
      '<p>' +
        parts
          .map((text, i) =>
            i % 2 ? `<code>${escape(text)}</code>` : escape(text),
          )
          .join('') +
        '</p>',
    );
    const content = parts.map((text, i) =>
      i % 2 ? `t.jsx(n.code,{children:${json(text)}})` : json(text),
    );
    children.push(`t.jsxs(n.p,{children:[${content.join(',')}]})`);
  }
}
function renderArticle(page) {
  const links = toc
    .map(
      ({ value, id }) =>
        `<li><a href="#${id}" class="table-of-contents__link toc-highlight">${escape(
          value,
        )}</a></li>`,
    )
    .join('');
  return page
    .replace(
      /(<h1>Components<\/h1><\/header>)[\s\S]*?(?=<\/div><\/article>)/,
      (_, header) => header + html.join('\n'),
    )
    .replace(
      /(<ul class="table-of-contents table-of-contents__left-border">).*?<\/ul>/,
      (_, ul) => ul + links + '</ul>',
    );
}
function renderModule(source) {
  const start = source.indexOf('c={},o=[');
  const end = source.indexOf('function h(e={})');
  if (start < 0 || end < start)
    throw Error('Components MDX runtime changed. Review the Pages adapter.');
  return (
    source.slice(0, start) +
    `c={},o=${json(toc)};
 function a(e){
 const n={code:"code",h1:"h1",h2:"h2",header:"header",p:"p",pre:"pre",...d.R(),...e.components};
 return t.jsxs(t.Fragment,{children:[
 t.jsx(n.header,{children:t.jsx(n.h1,{id:"components",children:"Components"})}),
 ${children.join(',\n')}
 ]})}` +
    source.slice(end)
  );
}
module.exports = { renderModule, renderArticle };
