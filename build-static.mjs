import { mkdir, writeFile } from 'node:fs/promises';
import { loadFeed } from './feed.mjs';
import { render, secureHeaders, escapeHtml } from './view.mjs';

const feed = await loadFeed();
if (!feed.rows.length) throw new Error('No news to publish');
const out = new URL('./dist/', import.meta.url);
await mkdir(out, { recursive: true });
const csp = secureHeaders['Content-Security-Policy']
  .split('; ').filter(rule => !rule.startsWith('frame-ancestors ')).join('; ');
const head = '<meta charset="utf-8">';
const staticHTML = render(feed, { publicFeed: true })
  .replace(head, head + '<meta http-equiv="Content-Security-Policy" content="' + escapeHtml(csp) + '"><meta name="referrer" content="no-referrer">')
  .replace('href="/favicon.svg"', 'href="./favicon.svg"');
await writeFile(new URL('index.html', out), staticHTML, 'utf8');
await writeFile(new URL('favicon.svg', out), "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 64 64\"><rect x=\"1\" y=\"1\" width=\"62\" height=\"62\" rx=\"13\" fill=\"#102820\"/><circle cx=\"32\" cy=\"32\" r=\"23\" fill=\"none\" stroke=\"#8fffc1\" stroke-width=\"3\"/><circle cx=\"32\" cy=\"32\" r=\"13\" fill=\"none\" stroke=\"#8fffc1\" stroke-width=\"2.5\"/><path d=\"M32 32 48 16\" stroke=\"#8fffc1\" stroke-width=\"4\" stroke-linecap=\"round\"/><circle cx=\"32\" cy=\"32\" r=\"4.5\" fill=\"#8fffc1\"/><circle cx=\"48\" cy=\"41\" r=\"4\" fill=\"#d6aaff\"/></svg>", 'utf8');
await writeFile(new URL('.nojekyll', out), '');
console.log('Built ' + feed.rows.length + ' public-source stories for GitHub Pages.');
