import { createHash } from 'node:crypto';

const CSS = '*{box-sizing:border-box} :root{--ink:#2a2a2a;--mint:#28e99f;--lichen:#c5ffd6;--paper:#fefefe;--wash:#f6f8f5;--line:#c8d0c9;--dim:#545c55;--mono:ui-monospace,Consolas,"Liberation Mono",monospace;--display:Georgia,"Times New Roman",serif} [hidden]{display:none!important} html{scroll-behavior:smooth} body{margin:0;color:var(--ink);background:var(--paper);font:16px/1.55 system-ui,-apple-system,sans-serif} img{max-width:100%;height:auto;display:block} a{color:#164c36;text-decoration-thickness:1px;text-underline-offset:.19em} a:hover{text-decoration-thickness:2px} :focus-visible{outline:2px solid #17724b;outline-offset:4px} .skip{position:absolute;transform:translateY(-160%);padding:9px 13px;background:var(--lichen);z-index:4;left:12px}.skip:focus{transform:translateY(0)} .wrap{max-width:1192px;margin:0 auto;padding-inline:clamp(15px,4vw,44px)} .top{padding-top:21px}.intro{display:flex;justify-content:space-between;gap:13px;align-items:center;margin-bottom:14px}.tag{display:inline-flex;gap:8px;align-items:center;color:var(--ink);font:700 11px/1.3 var(--mono);letter-spacing:.06em;text-transform:uppercase}.dot{width:8px;height:8px;background:var(--mint);border:1px solid #165336;display:inline-block}.live{font-size:13px;font-weight:650}.mast{border:1px solid #9eada2}.mast img{width:100%}.navigation{display:flex;align-items:center;justify-content:space-between;gap:12px;border-bottom:1px solid var(--ink);padding:14px 0;margin-bottom:25px}.navigation nav{display:flex;gap:clamp(10px,2.2vw,28px);flex-wrap:wrap}.navigation nav a{text-decoration:none;font:700 12px/1.45 var(--mono);white-space:nowrap}.search{display:flex;align-items:center;gap:7px}.search label{font-size:13px}.search input{width:clamp(145px,23vw,237px);border:1px solid #91a194;background:var(--wash);font:inherit;font-size:14px;padding:7px 9px;min-width:0;border-radius:0}.search input::placeholder{color:#4d574f}.search button{font-size:12px;border:1px solid #91a194;background:var(--paper);padding:7px 9px}.search button:hover{background:var(--lichen)} .kicker{font:700 11px/1.45 var(--mono);letter-spacing:.055em;text-transform:uppercase;color:#21523d}.date{font:700 12px/1.4 var(--mono);letter-spacing:.05em;text-transform:uppercase;color:var(--dim)} h1,h2,h3,p{margin:0} h1{font:700 clamp(34px,5vw,55px)/1.02 var(--display);letter-spacing:-.045em} h2{font:700 clamp(26px,3.5vw,39px)/1.12 var(--display);letter-spacing:-.032em} h3{font:700 clamp(21px,2.15vw,29px)/1.15 var(--display);letter-spacing:-.023em}.section-head{display:flex;justify-content:space-between;align-items:baseline;gap:8px 20px;flex-wrap:wrap;margin:0 0 17px}.edition-main{display:grid;grid-template-columns:minmax(0,2.15fr) minmax(0,1fr);border:1px solid var(--ink);margin-bottom:18px}.lead{padding:clamp(20px,4vw,40px);background:var(--lichen);min-width:0;scroll-margin-top:16px;display:flex;flex-direction:column;gap:14px}.lead .kicker{display:flex;align-items:center;gap:7px}.lead p{max-width:52ch}.lead h2{font-size:clamp(31px,4.4vw,56px);line-height:1.01;letter-spacing:-.052em;max-width:16ch}.digest-index{padding:clamp(20px,3vw,31px);border-left:1px solid var(--ink);background:var(--wash)} .digest-index h2{font-size:28px;margin-bottom:9px}.digest-index ol{list-style:none;counter-reset:desk;padding:0;margin:0}.digest-index li{border-bottom:1px solid var(--line);padding:9px 0;display:flex;gap:9px}.digest-index li:last-child{border:none}.digest-index li::before{content:counter(desk,decimal-leading-zero);counter-increment:desk;font:700 11px/1.7 var(--mono);color:#275e47}.digest-index a{color:var(--ink);text-decoration:none;font-size:14px;font-weight:650;line-height:1.45}.digest-index a:hover{text-decoration:underline}.feed{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:13px;margin-bottom:41px}.story{padding:clamp(16px,2.6vw,25px);border:1px solid var(--line);background:var(--paper);display:flex;flex-direction:column;gap:9px;scroll-margin-top:16px;min-width:0}.story:target,.lead:target{box-shadow:inset 0 0 0 2px #1b7451}.card-meta{display:flex;gap:12px;justify-content:space-between;align-items:center}.story-number{font:700 11px/1.45 var(--mono);color:#536b5d}.story p,.earlier-story p{color:var(--dim)}.sources{display:flex;flex-wrap:wrap;gap:6px 11px;margin-top:4px;font-size:12px;line-height:1.4;align-items:center}.sources a{font-weight:650;overflow-wrap:anywhere;max-width:100%}.sources a.free{display:inline-block;background:var(--mint);border:1px solid #24754f;color:var(--ink);padding:2px 6px;text-decoration:none}.sources a.free:hover{text-decoration:underline}.story .sources{margin-top:auto;padding-top:3px}.archive,.sources-section{border-top:1px solid var(--ink);padding-top:17px;margin-bottom:35px}.edition{border-bottom:1px solid var(--line)}.edition summary{cursor:pointer;font:700 16px/1.4 var(--mono);padding:13px 3px;display:flex;gap:11px;align-items:center}.edition summary::before{content:"＋";font-size:17px;color:#156040}.edition[open] summary::before{content:"−"}.edition summary:hover{background:var(--wash)}.edition summary small{margin-left:auto;font-weight:400;color:var(--dim);font-size:11px;white-space:nowrap}.edition ul{padding:0 13px 4px 27px;margin:0;list-style:none}.earlier-story{padding:10px 0;border-top:1px dashed var(--line)}.earlier-story p{margin-top:3px}.archive-links{display:flex;flex-wrap:wrap;gap:8px 17px;margin:10px 0}.source-note{font-size:13px;color:var(--dim);margin-top:11px}.source-grid .sources{font-size:13px;gap:9px 14px}.footer{padding:17px 0 25px;border-top:1px solid var(--line);display:flex;gap:8px 25px;flex-wrap:wrap;justify-content:space-between;font-size:13px;color:var(--dim)} .notice{padding:8px 0 14px;color:var(--dim);font-size:13px}.sr-only{position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip:rect(0,0,0,0);white-space:nowrap;border:0} @media (max-width:720px){.edition-main{grid-template-columns:minmax(0,1fr)}.digest-index{border-left:0;border-top:1px solid var(--ink)}.lead h2{max-width:20ch}.navigation{align-items:stretch;flex-direction:column}.search input{width:min(260px,78vw)}} @media (max-width:490px){.feed{grid-template-columns:1fr}.edition summary{font-size:13px;padding-block:12px}.top{padding-top:12px}.intro{margin-bottom:9px}.navigation{margin-bottom:20px}.digest-index li{padding-block:6px}} @media (prefers-reduced-motion:reduce){html{scroll-behavior:auto}} @media print {.navigation,.intro,.digest-index,.footer,.notice{display:none}.edition{break-inside:avoid}.lead{background:white}.edition-main{display:block}.wrap{padding:0}}.edition-main.searching{grid-template-columns:minmax(0,1fr)}';
const EXTRA = '.mast{background:var(--lichen);display:grid;grid-template-columns:2.15fr 1fr;padding:clamp(8px,2.5vw,32px)}.mast-type,.mast-art{border-block:1px solid var(--ink)}.mast-type{padding:clamp(9px,2vw,20px) 0}.mast-type span{font:700 clamp(8px,1.6vw,17px)/1.25 var(--mono);letter-spacing:.13em}.mast-type b{display:block;font:700 clamp(29px,9vw,115px)/1.1 var(--display);letter-spacing:-.045em;white-space:nowrap}.mast-art{border-left:1px solid var(--ink);width:100%;height:100%;max-height:240px}.search{flex-wrap:wrap}.search select{max-width:100%;font:inherit;font-size:13px;background:var(--wash);color:var(--ink);border:1px solid #91a194;padding:7px 9px}.archive .earlier-story a{color:#164c36}.story h3,.lead h2,.story p,.lead p,.earlier-story p{overflow-wrap:anywhere}.edition-main.searching{grid-template-columns:minmax(0,1fr)}@media(max-width:450px){.mast-type b{font-size:clamp(24px,9vw,42px)}.mast-type span{letter-spacing:.035em}}';
const STYLE = CSS + EXTRA;

const SCRIPT = String.raw`(() => {
  const q = document.querySelector('#q'), category = document.querySelector('#category'),
    form = document.querySelector('#search'), clear = document.querySelector('#clear'),
    status = document.querySelector('#search-status'), lead = document.querySelector('.lead'),
    hero = document.querySelector('.edition-main'), index = document.querySelector('.digest-index'),
    feed = document.querySelector('.feed'), archive = document.querySelector('.archive'),
    editions = [...archive.querySelectorAll('details')], stories = [...document.querySelectorAll('[data-story]')];
  let active = false, previous = new Set();
  function apply() {
    const terms = q.value.trim().toLocaleLowerCase().split(/\s+/).filter(Boolean);
    const selected = category.value;
    const filtering = !!(terms.length || selected);
    if (filtering && !active) previous = new Set(editions.filter(e => e.open));
    let count = 0;
    for (const story of stories) {
      const match = (!selected || story.dataset.category === selected)
        && terms.every(word => story.textContent.toLocaleLowerCase().includes(word));
      story.hidden = !match;
      if (match) count++;
    }
    if (hero) {
      hero.hidden = lead.hidden;
      hero.classList.toggle('searching', filtering);
      index.hidden = filtering;
    }
    if (feed) feed.hidden = filtering && [...feed.children].every(node => node.hidden);
    for (const edition of editions) {
      edition.hidden = filtering && !edition.querySelector('[data-story]:not([hidden])');
      if (filtering) edition.open = !edition.hidden;
      else if (active) edition.open = previous.has(edition);
    }
    archive.hidden = filtering && editions.every(edition => edition.hidden);
    status.hidden = !filtering;
    status.textContent = count + (count === 1 ? ' story matches.' : ' stories match.');
    clear.hidden = !filtering;
    active = filtering;
  }
  form.addEventListener('submit', event => { event.preventDefault(); apply(); });
  q.addEventListener('input', apply);
  category.addEventListener('change', apply);
  clear.addEventListener('click', () => { q.value = ''; category.value = ''; apply(); q.focus(); });
})();`;

const cspHash = source => "'sha256-" + createHash('sha256').update(source).digest('base64') + "'";
export const secureHeaders = Object.freeze({
  'Cache-Control': 'private, no-store, max-age=0',
  'Vary': 'Authorization',
  'Content-Security-Policy': [
    "default-src 'none'", "script-src " + cspHash(SCRIPT), "style-src " + cspHash(STYLE),
    "base-uri 'none'", "frame-ancestors 'none'", "form-action 'none'",
  ].join('; '),
  'X-Content-Type-Options': 'nosniff',
  'X-Frame-Options': 'DENY',
  'X-Robots-Tag': 'noindex, nofollow, noarchive',
  'Referrer-Policy': 'no-referrer',
  'Permissions-Policy': 'camera=(), microphone=(), geolocation=()',
});

const pacific = new Intl.DateTimeFormat('en-US', {
  timeZone: 'America/Los_Angeles', dateStyle: 'medium', timeStyle: 'short',
});
const dayParts = new Intl.DateTimeFormat('en-US', {
  timeZone: 'America/Los_Angeles', year: 'numeric', month: '2-digit', day: '2-digit',
});
const dayLabel = new Intl.DateTimeFormat('en-US', { dateStyle: 'full', timeZone: 'UTC' });

export function escapeHtml(value) {
  const chars = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
  return String(value ?? '').replace(/[&<>"']/g, c => chars[c]);
}
const e = escapeHtml;

function dayKey(row) {
  const value = row.date || row.created;
  if (!value) return '';
  const instant = new Date(value);
  if (!Number.isFinite(+instant)) return '';
  if (/^\d{4}-\d{2}-\d{2}$/.test(value)) return value;
  const parts = Object.fromEntries(dayParts.formatToParts(instant).map(p => [p.type, p.value]));
  return parts.year + '-' + parts.month + '-' + parts.day;
}
const displayDay = key => key ? dayLabel.format(new Date(key + 'T12:00:00Z')) : 'Date not recorded';

function link(text, href) {
  return href ? '<a class="source" href="' + e(href) + '">' + e(text) + ' ↗</a>' : '';
}

function source(row) {
  if (!row.source) return '';
  const host = new URL(row.source).hostname.replace(/^www\./, '');
  return '<div class="sources" aria-label="Sources">' + link(host, row.source) + '</div>';
}

function meta(row) {
  return e([row.category || 'News', row.status].filter(Boolean).join(' · '));
}

function article(row, lead = false, number = 0) {
  const classes = lead ? 'lead' : 'story';
  const heading = lead ? 'h2' : 'h3';
  const byline = [row.organizations, row.people].filter(Boolean).join(' · ');
  return '<article class="' + classes + '" id="story-' + e(row.id) + '" data-story data-category="' + e(row.category) + '">'
    + '<div class="card-meta"><span class="kicker">' + (lead ? '<i class="dot" aria-hidden="true"></i> ' : '') + meta(row) + '</span>'
    + (number ? '<span class="story-number" aria-hidden="true">' + String(number).padStart(2, '0') + '</span>' : '') + '</div>'
    + '<' + heading + '>' + e(row.title) + '</' + heading + '>'
    + (row.summary ? '<p>' + e(row.summary) + '</p>' : '')
    + (byline ? '<span class="date">' + e(byline) + '</span>' : '')
    + source(row) + '</article>';
}

function archiveItem(row) {
  return '<li class="earlier-story" data-story data-category="' + e(row.category) + '"><span class="kicker">' + meta(row) + '</span>'
    + '<h3>' + e(row.title) + '</h3><p>' + e([row.summary, row.organizations, row.people].filter(Boolean).join(' · ')) + '</p>' + source(row) + '</li>';
}

const MAST = '<div class="mast"><div class="mast-type"><span>▪ AI INDUSTRY BRIEFING</span><b>AI RADAR</b></div>'
  + '<svg class="mast-art" viewBox="0 0 440 245" aria-hidden="true" focusable="false" xmlns="http://www.w3.org/2000/svg">'
  + '<defs><pattern id="p" width="56" height="35" patternUnits="userSpaceOnUse"><path d="M0 17.5 28 0l28 17.5L28 35Z" fill="#22543c" fill-opacity=".22" stroke="#315540" stroke-opacity=".65"/></pattern></defs>'
  + '<rect width="440" height="245" fill="url(#p)"/><g fill="none" stroke="#2e6348" stroke-opacity=".4"><circle cx="224" cy="122.5" r="75"/><circle cx="224" cy="122.5" r="112"/><circle cx="224" cy="122.5" r="148"/><path d="M12 122.5h413M224 4v237"/></g>'
  + '<g fill="#264d39"><path d="M140 70l28 17.5L140 105l-28-17.5Z"/><path d="M252 70l28 17.5L252 105l-28-17.5Z"/><path d="M196 140l28 17.5L196 175l-28-17.5Z"/><path d="M252 140l28 17.5L252 175l-28-17.5Z"/></g>'
  + '<path fill="#28e99f" d="M196 70l28 17.5L196 105l-28-17.5Z"/><path fill="#26362d" d="M224 105l28 17.5L224 140l-28-17.5Z"/><circle cx="224" cy="122.5" r="5.5" fill="#e9bfe1"/></svg></div>';

export function render({ rows, checked, more }, config) {
  const latest = rows.slice(0, 5);
  const earlier = Object.groupBy(rows.slice(5), dayKey);
  const categories = [...new Set(rows.map(row => row.category).filter(Boolean))].sort();
  const editions = Object.keys(earlier).sort().reverse().map(day =>
    '<details class="edition"><summary><span>' + e(displayDay(day)) + '</span><small>' + earlier[day].length + ' stories</small></summary><ul>'
    + earlier[day].map(archiveItem).join('') + '</ul></details>').join('');
  const index = latest.map(row => '<li><a href="#story-' + e(row.id) + '">' + e(row.title) + '</a></li>').join('');
  const highlight = latest.length
    ? '<div class="edition-main">' + article(latest[0], true)
      + '<aside class="digest-index" aria-label="Story index"><span class="kicker">Feed navigation</span><h2>Recently logged</h2><ol>' + index + '</ol></aside></div>'
      + '<div class="feed">' + latest.slice(1).map((row, i) => article(row, false, i + 2)).join('') + '</div>'
    : '<p class="notice">No stories have been logged yet.</p>';
  const options = categories.map(cat => '<option value="' + e(cat) + '">' + e(cat) + '</option>').join('');
  return '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">'
    + '<meta name="robots" content="noindex, nofollow, noarchive"><title>AI Radar</title><style>' + STYLE + '</style></head><body>'
    + '<a class="skip" href="#latest">Skip to latest stories</a><header class="wrap top"><div class="intro">'
    + '<span class="tag"><i class="dot" aria-hidden="true"></i> Private feed</span>' + link('Open curated brief', config.briefUrl) + '</div>'
    + MAST + '<div class="navigation"><nav aria-label="Sections"><a href="#latest">Latest stories</a><a href="#archive">Archive</a><a href="#sources">Sources</a></nav>'
    + '<form class="search" id="search" role="search"><label class="sr-only" for="q">Find stories</label><input id="q" type="search" autocomplete="off" placeholder="Search stories">'
    + '<label class="sr-only" for="category">Story category</label><select id="category"><option value="">All categories</option>' + options
    + '</select><button type="button" id="clear" hidden>Clear</button></form></div></header>'
    + '<main class="wrap"><section id="latest" aria-labelledby="latest-label"><div class="section-head"><h1 id="latest-label">Latest stories</h1><span class="date">Checked '
    + e(pacific.format(checked)) + ' PT</span></div><p id="search-status" class="notice" role="status" hidden></p>' + highlight + '</section>'
    + '<section class="archive" id="archive" aria-labelledby="archive-label"><div class="section-head"><h2 id="archive-label">Archive</h2><span class="date">' + rows.length + ' stories in this view</span></div>'
    + (editions || '<p class="notice">Earlier stories will appear here as the feed grows.</p>') + '</section>'
    + '<section class="sources-section" id="sources" aria-labelledby="source-label"><h2 id="source-label">Sources</h2><div class="archive-links">'
    + link('Open Notion archive', config.notionUrl) + link('Open curated brief', config.briefUrl) + '</div><p class="source-note">'
    + (more ? 'This view shows the latest 500 logged entries. Notion retains the full archive. ' : '')
    + 'Each entry links to its primary source when available. Reported stories are not confirmed news.</p></section>'
    + '<footer class="footer"><span>AI Radar · Live from Notion</span><span>Refresh to check for new entries.</span></footer></main>'
    + '<script>' + SCRIPT + '</script></body></html>';
}
