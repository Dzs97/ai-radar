import { createHash } from 'node:crypto';

const CSS = '*{box-sizing:border-box} :root{--ink:#2a2a2a;--mint:#28e99f;--lichen:#c5ffd6;--paper:#fefefe;--wash:#f6f8f5;--line:#c8d0c9;--dim:#545c55;--mono:ui-monospace,Consolas,"Liberation Mono",monospace;--display:Georgia,"Times New Roman",serif} [hidden]{display:none!important} html{scroll-behavior:smooth} body{margin:0;color:var(--ink);background:var(--paper);font:16px/1.55 system-ui,-apple-system,sans-serif} img{max-width:100%;height:auto;display:block} a{color:var(--link);text-decoration-thickness:1px;text-underline-offset:.19em} a:hover{text-decoration-thickness:2px} :focus-visible{outline:2px solid var(--focus);outline-offset:4px} .skip{position:absolute;transform:translateY(-160%);padding:9px 13px;background:var(--lichen);z-index:4;left:12px}.skip:focus{transform:translateY(0)} .wrap{max-width:1192px;margin:0 auto;padding-inline:clamp(15px,4vw,44px)} .top{padding-top:21px}.intro{display:flex;justify-content:space-between;gap:13px;align-items:center;margin-bottom:14px}.tag{display:inline-flex;gap:8px;align-items:center;color:var(--ink);font:700 11px/1.3 var(--mono);letter-spacing:.06em;text-transform:uppercase}.dot{width:8px;height:8px;background:var(--mint);border:1px solid #165336;display:inline-block}.live{font-size:13px;font-weight:650}.mast{border:1px solid var(--frame)}.mast img{width:100%}.navigation{display:flex;align-items:center;justify-content:space-between;gap:12px;border-bottom:1px solid var(--strong-rule,var(--ink));padding:14px 0;margin-bottom:25px}.navigation nav{display:flex;gap:clamp(10px,2.2vw,28px);flex-wrap:wrap}.navigation nav a{text-decoration:none;font:700 12px/1.45 var(--mono);white-space:nowrap}.search{display:flex;align-items:center;gap:7px}.search label{font-size:13px}.search input{width:clamp(145px,23vw,237px);border:1px solid var(--control);background:var(--wash);color:var(--ink);font:inherit;font-size:14px;padding:7px 9px;min-width:0;border-radius:0}.search input::placeholder{color:var(--dim)}.search button{font-size:12px;border:1px solid var(--control);background:var(--paper);color:var(--ink);padding:7px 9px}.search button:hover{background:var(--lichen)} .kicker{font:700 11px/1.45 var(--mono);letter-spacing:.055em;text-transform:uppercase;color:var(--accent-ink)}.date{font:700 12px/1.4 var(--mono);letter-spacing:.05em;text-transform:uppercase;color:var(--dim)} h1,h2,h3,p{margin:0} h1{font:700 clamp(34px,5vw,55px)/1.02 var(--display);letter-spacing:-.045em} h2{font:700 clamp(26px,3.5vw,39px)/1.12 var(--display);letter-spacing:-.032em} h3{font:700 clamp(21px,2.15vw,29px)/1.15 var(--display);letter-spacing:-.023em}.section-head{display:flex;justify-content:space-between;align-items:baseline;gap:8px 20px;flex-wrap:wrap;margin:0 0 17px}.edition-main{display:grid;grid-template-columns:minmax(0,2.15fr) minmax(0,1fr);border:1px solid var(--strong-rule,var(--ink));margin-bottom:18px}.lead{padding:clamp(20px,4vw,40px);background:var(--lichen);min-width:0;scroll-margin-top:16px;display:flex;flex-direction:column;gap:14px}.lead .kicker{display:flex;align-items:center;gap:7px}.lead p{max-width:52ch}.lead h2{font-size:clamp(31px,4.4vw,56px);line-height:1.01;letter-spacing:-.052em;max-width:16ch}.digest-index{padding:clamp(20px,3vw,31px);border-left:1px solid var(--strong-rule,var(--ink));background:var(--wash)} .digest-index h2{font-size:28px;margin-bottom:9px}.digest-index ol{list-style:none;counter-reset:desk;padding:0;margin:0}.digest-index li{border-bottom:1px solid var(--line);padding:9px 0;display:flex;gap:9px}.digest-index li:last-child{border:none}.digest-index li::before{content:counter(desk,decimal-leading-zero);counter-increment:desk;font:700 11px/1.7 var(--mono);color:var(--index-ink)}.digest-index a{color:var(--ink);text-decoration:none;font-size:14px;font-weight:650;line-height:1.45}.digest-index a:hover{text-decoration:underline}.feed{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:13px;margin-bottom:41px}.story{padding:clamp(16px,2.6vw,25px);border:1px solid var(--line);background:var(--paper);display:flex;flex-direction:column;gap:9px;scroll-margin-top:16px;min-width:0}.story:target,.lead:target{box-shadow:inset 0 0 0 2px var(--focus)}.card-meta{display:flex;gap:12px;justify-content:space-between;align-items:center}.story-number{font:700 11px/1.45 var(--mono);color:var(--number-ink)}.story p,.earlier-story p{color:var(--dim)}.sources{display:flex;flex-wrap:wrap;gap:6px 11px;margin-top:4px;font-size:12px;line-height:1.4;align-items:center}.sources a{font-weight:650;overflow-wrap:anywhere;max-width:100%}.sources a.free{display:inline-block;background:var(--mint);border:1px solid var(--control);color:var(--mint-ink);padding:2px 6px;text-decoration:none}.sources a.free:hover{text-decoration:underline}.story .sources{margin-top:auto;padding-top:3px}.archive,.sources-section{border-top:1px solid var(--strong-rule,var(--ink));padding-top:17px;margin-bottom:35px}.edition{border-bottom:1px solid var(--line)}.edition summary{cursor:pointer;font:700 16px/1.4 var(--mono);padding:13px 3px;display:flex;gap:11px;align-items:center}.edition summary::before{content:"＋";font-size:17px;color:var(--link)}.edition[open] summary::before{content:"−"}.edition summary:hover{background:var(--wash)}.edition summary small{margin-left:auto;font-weight:400;color:var(--dim);font-size:11px;white-space:nowrap}.edition ul{padding:0 13px 4px 27px;margin:0;list-style:none}.earlier-story{padding:10px 0;border-top:1px dashed var(--line)}.earlier-story p{margin-top:3px}.archive-links{display:flex;flex-wrap:wrap;gap:8px 17px;margin:10px 0}.source-note{font-size:13px;color:var(--dim);margin-top:11px}.source-grid .sources{font-size:13px;gap:9px 14px}.footer{padding:17px 0 25px;border-top:1px solid var(--line);display:flex;gap:8px 25px;flex-wrap:wrap;justify-content:space-between;font-size:13px;color:var(--dim)} .notice{padding:8px 0 14px;color:var(--dim);font-size:13px}.sr-only{position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip:rect(0,0,0,0);white-space:nowrap;border:0} @media (max-width:720px){.edition-main{grid-template-columns:minmax(0,1fr)}.digest-index{border-left:0;border-top:1px solid var(--strong-rule,var(--ink))}.lead h2{max-width:20ch}.navigation{align-items:stretch;flex-direction:column}.search input{width:min(260px,78vw)}} @media (max-width:490px){.feed{grid-template-columns:1fr}.edition summary{font-size:13px;padding-block:12px}.top{padding-top:12px}.intro{margin-bottom:9px}.navigation{margin-bottom:20px}.digest-index li{padding-block:6px}} @media (prefers-reduced-motion:reduce){html{scroll-behavior:auto}} @media print {.navigation,.intro,.digest-index,.footer,.notice{display:none}.edition{break-inside:avoid}.lead{background:white}.edition-main{display:block}.wrap{padding:0}}.edition-main.searching{grid-template-columns:minmax(0,1fr)}';
const EXTRA = '.mast{background:var(--lichen);display:grid;grid-template-columns:2.15fr 1fr;padding:clamp(8px,2.5vw,32px)}.mast-type,.mast-art{border-block:1px solid var(--strong-rule,var(--ink))}.mast-type{padding:clamp(9px,2vw,20px) 0}.mast-type span{font:700 clamp(8px,1.6vw,17px)/1.25 var(--mono);letter-spacing:.13em}.mast-type b{display:block;font:700 clamp(29px,9vw,115px)/1.1 var(--display);letter-spacing:-.045em;white-space:nowrap}.mast-art{border-left:1px solid var(--strong-rule,var(--ink));width:100%;height:100%;max-height:240px}.search{flex-wrap:wrap}.search select{max-width:100%;font:inherit;font-size:13px;background:var(--wash);color:var(--ink);border:1px solid var(--control);padding:7px 9px}.archive .earlier-story a{color:var(--link)}.story h3,.lead h2,.story p,.lead p,.earlier-story p{overflow-wrap:anywhere}.edition-main.searching{grid-template-columns:minmax(0,1fr)}@media(max-width:450px){.mast-type b{font-size:clamp(24px,9vw,42px)}.mast-type span{letter-spacing:.035em}}';
const LIGHT_PALETTE = 'color-scheme:light;--link:#164c36;--focus:#17724b;--frame:#9eada2;--control:#91a194;--accent-ink:#21523d;--index-ink:#275e47;--number-ink:#536b5d;--mint-ink:#162c22;--art-fill:#264d39;--art-stroke:#315540;--art-core:#26362d';
const DARK_PALETTE = 'color-scheme:dark;--ink:#eeeeee;--mint:#c5ffd6;--lichen:#3d3b4f;--paper:#292735;--wash:#333143;--line:#555368;--dim:#d1ccd9;--link:#c5ffd6;--focus:#c5ffd6;--frame:#67647b;--control:#8f8aa0;--strong-rule:#67647b;--accent-ink:#c5ffd6;--index-ink:#bfdec9;--number-ink:#c8c4d3;--art-fill:#77738a;--art-stroke:#827d95;--art-core:#b6cbbd';
const THEME_STYLE = ':root{' + LIGHT_PALETTE + '}'
  + '@media screen{:root[data-theme="dark"]{' + DARK_PALETTE + '}}'
  + '@media screen and (prefers-color-scheme:dark){:root:not([data-theme]){' + DARK_PALETTE + '}}'
  + '.theme-switch{cursor:pointer;flex:none;min-height:38px;color:var(--ink);background:var(--paper);border:1px solid var(--control);border-radius:3px;padding:6px 10px;line-height:1.2;font-family:var(--mono);font-size:12px;font-weight:700}'
  + '.theme-switch:hover,.theme-switch[aria-pressed="true"]{background:var(--lichen)}'
  + '@media(max-width:490px){.theme-switch{min-height:44px}.intro{gap:8px}}';
const CATEGORY_PALETTE = [
  ['Funding', '#11624b', '#83d8b2'],
  ['People', '#92366d', '#f0a9d5'],
  ['Deals', '#1f5798', '#9ac8ff'],
  ['Models & tools', '#69449c', '#cbb0fc'],
  ['Policy', '#765012', '#edc775'],
  ['Markets', '#126078', '#84d1ee'],
  ['Compute', '#4a4b9a', '#b4b7fb'],
  ['Hiring signal', '#536017', '#c4d87e'],
  ['Robotics', '#8c421f', '#f2b08b'],
  ['Security', '#9d3545', '#ffa6ad'],
  ['Startups', '#126360', '#83d9d3'],
];
const CATEGORY_STYLE = CATEGORY_PALETTE.map(([category, light, dark]) =>
  '[data-story][data-category="' + category + '"]{--category-light:' + light + ';--category-dark:' + dark + '}'
).join('')
  + '[data-story]{--category-color:var(--category-light,var(--accent-ink))}'
  + '.category-label{color:var(--category-color,var(--accent-ink))}.category-status{color:var(--dim)}'
  + '[data-story] .category-marker{background:var(--category-color);border-color:var(--category-color)}'
  + '@media screen{:root[data-theme="dark"] [data-story]{--category-color:var(--category-dark,var(--accent-ink))}}'
  + '@media screen and (prefers-color-scheme:dark){:root:not([data-theme]) [data-story]{--category-color:var(--category-dark,var(--accent-ink))}}';
const FILTER_LAYOUT = ' .navigation{gap:clamp(12px,2vw,24px)}.search{display:grid;grid-template-columns:148px 172px auto;align-items:center;gap:8px;flex:none}.search input,.search select{width:100%;min-width:0;height:38px;line-height:1.2;font-size:14px}.search input{grid-column:1}.search select{grid-column:2}.search button{grid-column:3;min-height:38px;white-space:nowrap}@media(max-width:720px){.search{grid-template-columns:minmax(0,1fr) minmax(0,1fr);width:100%;gap:8px}.search input,.search select{height:44px}.search button{grid-column:2;justify-self:end;min-height:44px}}';
const SWEEP_STYLE = '.radar-sweep{transform-origin:224px 122.5px;transform:rotate(-115deg);pointer-events:none}'
  + '@media screen and (prefers-reduced-motion:no-preference){.radar-running .radar-sweep{animation:radar-sweep-once 4.7s linear 1 both}}'
  + '@keyframes radar-sweep-once{from{transform:rotate(-115deg)}to{transform:rotate(245deg)}}';
const BLIP_POSITIONS = [[146, 63], [272, 59], [354, 132], [247, 207], [107, 164]];
const BLIP_DELAYS = BLIP_POSITIONS.map(([x, y], i) => {
  const angle = Math.atan2(y - 122.5, x - 224) * 180 / Math.PI;
  const delay = (((angle + 115 + 360) % 360) / 360 * 4.7).toFixed(2);
  return '.radar-running .radar-blip-' + (i + 1) + '{animation-delay:' + delay + 's}';
}).join('');
const BLIP_STYLE = '.radar-blip{cursor:pointer;visibility:hidden;opacity:0}'
  + '.blip-hit{fill:transparent;pointer-events:visibleFill}'
  + '.blip-dot{fill:var(--mint);stroke:var(--lichen);stroke-width:1;pointer-events:none}'
  + '.radar-blip:hover .blip-dot{stroke:var(--ink);stroke-width:2}'
  + '@media screen and (prefers-reduced-motion:no-preference){.radar-running .radar-blip{animation:blip-flash .65s ease-out 1 forwards}' + BLIP_DELAYS + '}'
  + '@keyframes blip-flash{0%{visibility:visible;opacity:0}14%{visibility:visible;opacity:1}95%{visibility:visible;opacity:0}100%{visibility:hidden;opacity:0}}';
const GTM_FILTER_STYLE = '.navigation nav .nav-filter{appearance:none;border:0;padding:0;background:transparent;color:var(--link);cursor:pointer;font:700 12px/1.45 var(--mono);white-space:nowrap;text-align:left}.navigation nav .nav-filter[aria-pressed="true"]{text-decoration:underline;text-underline-offset:.25em;text-decoration-thickness:2px;color:var(--accent-ink)}.navigation nav .nav-filter:hover{text-decoration:underline}@media(max-width:720px){.navigation nav .nav-filter{white-space:normal}}';
const STYLE = CSS + EXTRA + THEME_STYLE + FILTER_LAYOUT + CATEGORY_STYLE + SWEEP_STYLE + BLIP_STYLE + GTM_FILTER_STYLE + '.source-directory-groups{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(220px,100%),1fr));gap:16px 26px;padding:14px 22px}.source-directory-groups h3{margin:0 0 6px;font:600 14px/1.4 var(--mono)}.source-directory .source-note{margin:0;padding:0 22px 16px}.source-directory-groups ul{margin:0}.source-directory-groups li{padding:3px 0;font-size:14px}.source-directory-groups li a{display:inline-block;overflow-wrap:anywhere}';

const SCRIPT = String.raw`(() => {
  const themeSwitch = document.querySelector('#theme-switch');
  if (themeSwitch) {
    const root = document.documentElement;
    const system = globalThis.matchMedia?.('(prefers-color-scheme: dark)');
    const storageKey = 'ai-radar-theme';
    let choice;
    try {
      const saved = globalThis.localStorage.getItem(storageKey);
      if (saved === 'light' || saved === 'dark') choice = saved;
    } catch {}
    const selectedTheme = () => choice ?? (system?.matches ? 'dark' : 'light');
    const applyTheme = () => {
      if (choice) root.dataset.theme = choice;
      themeSwitch.setAttribute('aria-pressed', String(selectedTheme() === 'dark'));
    };
    applyTheme();
    themeSwitch.hidden = false;
    themeSwitch.addEventListener('click', () => {
      choice = selectedTheme() === 'dark' ? 'light' : 'dark';
      try { globalThis.localStorage.setItem(storageKey, choice); } catch {}
      applyTheme();
    });
    system?.addEventListener?.('change', applyTheme);
  }
  const q = document.querySelector('#q'), category = document.querySelector('#category'),
    form = document.querySelector('#search'), clear = document.querySelector('#clear'),
    status = document.querySelector('#search-status'), lead = document.querySelector('.lead'),
    hero = document.querySelector('.edition-main'), index = document.querySelector('.digest-index'),
    feed = document.querySelector('.feed'), archive = document.querySelector('.archive'),
    editions = [...archive.querySelectorAll('details')], stories = [...document.querySelectorAll('[data-story]')];
  const gtmMovements = document.querySelector('#gtm-movements');
  const gtmValue = 'gtm-movements';
  let active = false, previous = new Set();
  function apply() {
    const terms = q.value.trim().toLocaleLowerCase().split(/\s+/).filter(Boolean);
    const selected = category.value;
    gtmMovements?.setAttribute('aria-pressed', String(selected === gtmValue));
    const filtering = !!(terms.length || selected);
    if (filtering && !active) previous = new Set(editions.filter(e => e.open));
    let count = 0;
    for (const story of stories) {
      const match = (!selected || (selected === gtmValue ? story.dataset.gtmMovement === 'true' : story.dataset.category === selected))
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
  const talentNews = document.querySelector('#talent-news');
  if (talentNews) {
    talentNews.hidden = false;
    talentNews.addEventListener('click', () => {
      q.value = '';
      category.value = 'People';
      apply();
    });
  }
  if (gtmMovements) {
    gtmMovements.hidden = false;
    gtmMovements.addEventListener('click', () => {
      category.value = category.value === gtmValue ? '' : gtmValue;
      apply();
    });
  }
  const radar = document.querySelector('.mast-art');
  if (radar && typeof window !== 'undefined') {
    let leftTop = window.scrollY > 16;
    window.addEventListener('scroll', () => {
      if (window.scrollY > 16) leftTop = true;
      if (!leftTop || window.scrollY > 1) return;
      leftTop = false;
      if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;
      radar.classList.remove('radar-running');
      // Flush the removal so the beam and dots restart together.
      void radar.getBoundingClientRect();
      radar.classList.add('radar-running');
    }, { passive: true });
  }
  radar?.addEventListener('click', event => {
    if (!event.target.closest?.('a.radar-blip') || !active || event.defaultPrevented
        || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    q.value = '';
    category.value = '';
    apply();
  });
  form.addEventListener('submit', event => { event.preventDefault(); apply(); });
  q.addEventListener('input', apply);
  category.addEventListener('change', apply);
  clear.addEventListener('click', () => { q.value = ''; category.value = ''; apply(); q.focus(); });
})();`;

const cspHash = source => "'sha256-" + createHash('sha256').update(source).digest('base64') + "'";
export const secureHeaders = Object.freeze({
  'Cache-Control': 'private, no-store, max-age=0',
  'Vary': 'Cookie',
  'Content-Security-Policy': [
    "default-src 'none'", "script-src " + cspHash(SCRIPT), "style-src " + cspHash(STYLE),
    "base-uri 'none'", "frame-ancestors 'none'", "img-src 'self'", "form-action 'none'",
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
  return href ? '<a class="source" href="' + e(href) + '" target="_blank" rel="noopener noreferrer" title="Opens in a new tab">' + e(text) + ' ↗</a>' : '';
}

function source(row) {
  if (!row.source) return '';
  const host = new URL(row.source).hostname.replace(/^www\./, '');
  return '<div class="sources" aria-label="Sources">' + link(host, row.source) + '</div>';
}

function meta(row) {
  return '<span class="category-label">' + e(row.category || 'News') + '</span>'
    + (row.status ? '<span class="category-status"> · ' + e(row.status) + '</span>' : '');
}

// Cross-category view of explicitly described commercial talent movements, not product or funding news.
export function isGtmMovement(row) {
  const title = String(row.title ?? '');
  const text = (title + ' ' + (row.summary ?? '')).replace(/[‐‑‒–—]/g, '-');
  const commercial = /\b(?:GTM|go[- ]to[- ]market|sales|marketing|CMO|CRO|chief (?:revenue|commercial|marketing|growth|customer) officer|revenue operations|revops|commercial (?:team|organi[sz]ation|leadership|leader|director|executive|head|officer|roles?)|growth (?:lead|head|director|executive|team|roles?)|(?:head|VP|vice president|director) of growth|business development|customer success|account executives?|sales development|channel (?:sales|partners?)|partnerships? (?:lead|head|director|team|roles?))\b/i;
  const movement = /\b(?:join(?:s|ed|ing)?|hire(?:s|d)?|hiring|appoint(?:s|ed|ment|ments)?|promot(?:e|es|ed|ion|ions)|depart(?:s|ed|ure|ures)?|resign(?:s|ed|ation)?|steps? down|stepping down|left|leaves?|leaving|moves?|moving|takes? [^.!?]{0,80}?(?:role|position|job)|(?:posts?|lists?|opens?|advertises?) [^.!?]{0,60}?(?:roles?|jobs?|positions?)|new (?:role|position)|launch(?:es|ed)? (?:a |the )?(?:new )?(?:sales|GTM|commercial|marketing) team|named|names|job openings?|open roles?|openings?|recruit(?:s|ed|ing|ment)?|reorgani[sz](?:e|es|ed|ation)|restructur(?:e|es|ed|ing)|layoffs?|lays? off|laying off|laid off|job cuts?|headcount reduction|eliminat(?:e|es|ed|ion)|cut(?:s|ting)? (?:jobs|staff|positions|roles|headcount)|new (?:head|chief|VP|vice president|director|leader)|team (?:expansion|reductions?))\b/i;
  if (!commercial.test(text) || !movement.test(text)) return false;
  if (row.category === 'People' || row.category === 'Hiring signal') return true;
  // Non-people stories qualify only when the headline itself denotes a commercial personnel/team change.
  const teamChange = /\b(?:team|staff|leadership|headcount|organi[sz]ation|employees|jobs|roles?|VP|vice president|chief|head|director|officer|CRO|CMO|executive)\b/i;
  return commercial.test(title) && movement.test(title) && teamChange.test(title);
}
const gtmAttr = row => isGtmMovement(row) ? ' data-gtm-movement="true"' : '';

function article(row, lead = false, number = 0) {
  const classes = lead ? 'lead' : 'story';
  const heading = lead ? 'h2' : 'h3';
  const byline = [row.organizations, row.people].filter(Boolean).join(' · ');
  return '<article class="' + classes + '" id="story-' + e(row.id) + '" tabindex="-1" data-story data-category="' + e(row.category) + '"' + gtmAttr(row) + '>'
    + '<div class="card-meta"><span class="kicker">' + (lead ? '<i class="dot category-marker" aria-hidden="true"></i> ' : '') + meta(row) + '</span>'
    + (number ? '<span class="story-number" aria-hidden="true">' + String(number).padStart(2, '0') + '</span>' : '') + '</div>'
    + '<' + heading + '>' + e(row.title) + '</' + heading + '>'
    + (row.summary ? '<p>' + e(row.summary) + '</p>' : '')
    + (byline ? '<span class="date">' + e(byline) + '</span>' : '')
    + source(row) + '</article>';
}

function archiveItem(row) {
  return '<li class="earlier-story" data-story data-category="' + e(row.category) + '"' + gtmAttr(row) + '><span class="kicker">' + meta(row) + '</span>'
    + '<h3>' + e(row.title) + '</h3><p>' + e([row.summary, row.organizations, row.people].filter(Boolean).join(' · ')) + '</p>' + source(row) + '</li>';
}

function radarBlips(latest) {
  return latest.map((row, i) => {
    const [x, y] = BLIP_POSITIONS[i];
    const n = i + 1;
    const title = e(row.title);
    return '<a class="radar-blip radar-blip-' + n + '" href="#story-' + e(row.id) + '" tabindex="-1" aria-label="Story ' + n + ': ' + title + '">'
      + '<g aria-hidden="true" transform="translate(' + x + ' ' + y + ')">'
      + '<circle class="blip-hit" r="24"/><circle class="blip-dot" r="7"/></g></a>';
  }).join('');
}

function mast(latest) {
  const interactive = latest.length > 0;
  return '<div class="mast"><div class="mast-type"><span>▪ AI INDUSTRY BRIEFING</span><b>AI RADAR</b></div>'
  + '<svg class="mast-art radar-running" viewBox="0 0 440 245" ' + (interactive ? 'role="group" aria-label="Recent stories radar"' : 'aria-hidden="true" focusable="false"') + ' xmlns="http://www.w3.org/2000/svg">'
  + '<defs><pattern id="p" width="56" height="35" patternUnits="userSpaceOnUse"><path d="M0 17.5 28 0l28 17.5L28 35Z" fill="var(--art-fill)" fill-opacity=".22" stroke="var(--art-stroke)" stroke-opacity=".65"/></pattern><linearGradient id="radar-beam-fade" x1="0%" x2="0%" y1="0%" y2="100%"><stop stop-color="var(--mint)" stop-opacity="0"/><stop offset="100%" stop-color="var(--mint)" stop-opacity=".4"/></linearGradient></defs>'
  + '<rect width="440" height="245" fill="url(#p)"/><g fill="none" stroke="var(--art-stroke)" stroke-opacity=".4"><circle cx="224" cy="122.5" r="75"/><circle cx="224" cy="122.5" r="112"/><circle cx="224" cy="122.5" r="148"/><path d="M12 122.5h413M224 4v237"/></g>'
  + '<g class="radar-sweep"><path d="M224 122.5L354.7 53.02A148 148 0 0 1 372 122.5Z" fill="url(#radar-beam-fade)"/><path d="M224 122.5H372" stroke="var(--mint)" stroke-opacity=".75" stroke-width="1.2" fill="none"/></g>'
  + '<path d="M220 122.5h8m-4-4v8" fill="none" stroke="var(--art-core)" stroke-width="1.4"/>'
  + radarBlips(latest) + '</svg></div>';
}

const SOURCE_GROUPS = [
  [
    "Hacker News & YC",
    [
      [
        "HN front page",
        "https://news.ycombinator.com/"
      ],
      [
        "HN newest",
        "https://news.ycombinator.com/newest"
      ],
      [
        "Show HN",
        "https://news.ycombinator.com/show"
      ],
      [
        "YC launches on HN",
        "https://news.ycombinator.com/launches"
      ],
      [
        "YC’s launch page",
        "https://www.ycombinator.com/launches"
      ]
    ]
  ],
  [
    "Public trackers & newsletters",
    [
      [
        "DINQ AI Scout",
        "https://talent.dinq.me/"
      ],
      [
        "Exodus",
        "https://7min.ai/exodus/about/"
      ],
      [
        "Layoffs.fyi",
        "https://layoffs.fyi/2026-layoffs/"
      ],
      [
        "Techmeme",
        "https://www.techmeme.com/"
      ],
      [
        "LLMs Blog",
        "https://www.llms.blog/"
      ],
      [
        "TrueUp AI Talent Wars",
        "https://www.trueup.io/talent-wars/ai"
      ]
    ]
  ],
  [
    "Newsrooms, filings & original reporting",
    [
      [
        "OpenAI Newsroom",
        "https://openai.com/news/"
      ],
      [
        "Anthropic Newsroom",
        "https://www.anthropic.com/news"
      ],
      [
        "Google DeepMind Blog",
        "https://deepmind.google/blog/"
      ],
      [
        "Microsoft AI",
        "https://microsoft.ai/news/"
      ],
      [
        "AMD Newsroom",
        "https://newsroom.amd.com/"
      ],
      [
        "SEC EDGAR",
        "https://www.sec.gov/edgar/search/"
      ],
      [
        "NVIDIA Blog",
        "https://blogs.nvidia.com/"
      ],
      [
        "Google AI Blog",
        "https://blog.google/innovation-and-ai/"
      ],
      [
        "AWS What’s New",
        "https://aws.amazon.com/about-aws/whats-new/"
      ]
    ]
  ],
  [
    "X: reporters, builders, VCs & founders",
    [
      [
        "Nathan Benaich (@nathanbenaich)",
        "https://x.com/nathanbenaich"
      ],
      [
        "Roger Lee (@roger_lee)",
        "https://x.com/roger_lee"
      ],
      [
        "Natasha Mascarenhas (@nmasc_)",
        "https://x.com/nmasc_"
      ],
      [
        "Alex Konrad (@alexrkonrad)",
        "https://x.com/alexrkonrad"
      ],
      [
        "Rachel Metz (@rachelmetz)",
        "https://x.com/rachelmetz"
      ],
      [
        "Kate Clark (@KateClarkTweets)",
        "https://x.com/KateClarkTweets"
      ],
      [
        "Fundable (@fundable_ai)",
        "https://x.com/fundable_ai"
      ],
      [
        "Y Combinator (@ycombinator)",
        "https://x.com/ycombinator"
      ],
      [
        "Sifted (@Siftedeu)",
        "https://x.com/Siftedeu"
      ],
      [
        "Shawn Wang (@swyx)",
        "https://x.com/swyx"
      ],
      [
        "Simon Willison (@simonw)",
        "https://x.com/simonw"
      ],
      [
        "Thorsten Ball (@thorstenball)",
        "https://x.com/thorstenball"
      ],
      [
        "Artificial Analysis (@ArtificialAnlys)",
        "https://x.com/ArtificialAnlys"
      ],
      [
        "Jack Clark (@jackclarkSF)",
        "https://x.com/jackclarkSF"
      ],
      [
        "Jeffrey Ding (@jjding99)",
        "https://x.com/jjding99"
      ],
      [
        "Stephanie Palazzolo (@steph_palazzolo)",
        "https://x.com/steph_palazzolo"
      ],
      [
        "Techmeme (@Techmeme)",
        "https://x.com/Techmeme"
      ],
      [
        "Zeyi Yang (@ZeyiYang)",
        "https://x.com/ZeyiYang"
      ],
      [
        "Cory Weinberg (@coryweinberg)",
        "https://x.com/coryweinberg"
      ],
      [
        "Shirin Ghaffary (@shiringhaffary)",
        "https://x.com/shiringhaffary"
      ],
      [
        "Dealroom (@dealroomco)",
        "https://x.com/dealroomco"
      ],
      [
        "Ben Tossell (@bentossell)",
        "https://x.com/bentossell"
      ],
      [
        "Hayden Field (@haydenfield)",
        "https://x.com/haydenfield"
      ],
      [
        "Max Zeff (@ZeffMax)",
        "https://x.com/ZeffMax"
      ],
      [
        "Kylie Robison (@kyliebytes)",
        "https://x.com/kyliebytes"
      ],
      [
        "ArfurGrok (@ArfurGrok)",
        "https://x.com/ArfurGrok"
      ],
      [
        "Jake Handy (@jakehandy)",
        "https://x.com/jakehandy"
      ],
      [
        "Jon Victor (@jon_victor_)",
        "https://x.com/jon_victor_"
      ],
      [
        "Anissa Gardizy (@anissagardizy8)",
        "https://x.com/anissagardizy8"
      ],
      [
        "Juro Osawa (@JuroOsawa)",
        "https://x.com/JuroOsawa"
      ],
      [
        "Aaron Tilley (@aatilley)",
        "https://x.com/aatilley"
      ],
      [
        "Sarah Guo",
        "https://x.com/saranormous"
      ],
      [
        "Elad Gil",
        "https://x.com/eladgil"
      ],
      [
        "Deedy Das",
        "https://x.com/deedydas"
      ],
      [
        "Harrison Chase",
        "https://x.com/hwchase17"
      ],
      [
        "Scott Wu",
        "https://x.com/ScottWu46"
      ],
      [
        "Amjad Masad",
        "https://x.com/amasad"
      ]
    ]
  ],
  [
    "SF & Bay Area: builders, research & startups",
    [
      [
        "Cerebral Valley events",
        "https://events.cerebralvalley.ai/u/cv"
      ],
      [
        "@cerebral_valley",
        "https://x.com/cerebral_valley"
      ],
      [
        "AGI House SF",
        "https://agihouse.ai/"
      ],
      [
        "@AGIHouseSF",
        "https://x.com/AGIHouseSF"
      ],
      [
        "AI Engineer",
        "https://ai.engineer/"
      ],
      [
        "@aiDotEngineer",
        "https://x.com/aiDotEngineer"
      ],
      [
        "AI Tinkerers SF",
        "https://sf.aitinkerers.org/"
      ],
      [
        "Agents, Everywhere",
        "https://sf.aitinkerers.org/hackathons/h_XWWQL5eKfJM/showcase"
      ],
      [
        "Dec 3 agent infrastructure night",
        "https://sf.aitinkerers.org/p/ai-tinkerers-san-francisco-agent-infrastructure-night"
      ],
      [
        "LangChain Events",
        "https://www.langchain.com/events"
      ],
      [
        "Nov 5 agent evals meetup",
        "https://luma.com/iuc3ostf"
      ],
      [
        "Omnara’s event calendar",
        "https://luma.com/omnara?k=c"
      ],
      [
        "Nov 19 Agent Builders Demo Night",
        "https://luma.com/bbm6xopb"
      ],
      [
        "Party Build Nights",
        "https://luma.com/partybuild"
      ],
      [
        "public build recaps",
        "https://party.build/blog"
      ],
      [
        "SoMa, SF",
        "https://luma.com/71vr5hxc"
      ],
      [
        "SGLang releases and contributors",
        "https://github.com/sgl-project/sglang/releases"
      ],
      [
        "LMSYS/SGLang SF summit",
        "https://luma.com/sglang-summit"
      ],
      [
        "Berkeley AI Research blog",
        "https://bair.berkeley.edu/blog/"
      ],
      [
        "South Park Commons companies",
        "https://www.southparkcommons.com/companies/"
      ],
      [
        "blog",
        "https://blog.southparkcommons.com/"
      ],
      [
        "Conviction Embed",
        "https://embed.conviction.com/"
      ],
      [
        "HF0",
        "https://www.hf0.com/"
      ],
      [
        "Founders, Inc.",
        "https://f.inc/"
      ],
      [
        "YC Bay Area AI hiring",
        "https://www.ycombinator.com/companies/industry/ai/san-francisco-bay-area/hiring"
      ],
      [
        "Hyperscale",
        "https://jobs.ashbyhq.com/hyperscale/950c982f-5fb9-481b-a6ad-808feba76757"
      ],
      [
        "Baselayer",
        "https://job-boards.greenhouse.io/baselayer/jobs/5412407008"
      ],
      [
        "FDE of San Francisco",
        "https://www.fdeofsf.com/"
      ],
      [
        "public job index",
        "https://www.fdeofsf.com/jobs"
      ],
      [
        "customer-facing FDE",
        "https://reducto.ai/careers/b0c9caa5-6448-4b7c-8ee1-6e9630a60951"
      ],
      [
        "FDE infrastructure specialist",
        "https://reducto.ai/careers/cf1751ef-0b97-4bd3-af10-1f95514b8f8e"
      ],
      [
        "Hacker News Who Is Hiring",
        "https://news.ycombinator.com/submitted?id=whoishiring"
      ]
    ]
  ],
  [
    "GTM, growth & sales",
    [
      [
        "The CRO Report",
        "https://thecroreport.com/"
      ],
      [
        "GTMnow",
        "https://gtmnow.com/tag/newsletter/"
      ],
      [
        "SaaStr",
        "https://www.saastr.com/blog/"
      ],
      [
        "CRN",
        "https://www.crn.com/news"
      ],
      [
        "SiliconANGLE",
        "https://siliconangle.com/"
      ],
      [
        "The SaaS News",
        "https://www.thesaasnews.com/"
      ],
      [
        "Business Wire",
        "https://www.businesswire.com/newsroom"
      ],
      [
        "Growth Unhinged",
        "https://www.growthunhinged.com/"
      ],
      [
        "First Round Review",
        "https://review.firstround.com/"
      ],
      [
        "MKT1",
        "https://newsletter.mkt1.co/"
      ],
      [
        "Bessemer Atlas",
        "https://www.bvp.com/atlas/"
      ],
      [
        "Lenny’s Podcast",
        "https://www.lennysnewsletter.com/podcast"
      ],
      [
        "ICONIQ State of GTM",
        "https://www.iconiq.com/growth/reports/state-of-go-to-market-2026"
      ],
      [
        "The Bridge Group",
        "https://www.bridgegroupinc.com/research/2026-ae-models-motions-metrics"
      ],
      [
        "RepVue Cloud Sales Index",
        "https://www.repvue.com/cloud-index"
      ]
    ]
  ],
  [
    "Employee sentiment (discovery only)",
    [
      [
        "Blind – Layoffs",
        "https://www.teamblind.com/channels/Layoffs"
      ],
      [
        "Fishbowl",
        "https://www.fishbowlapp.com/directory/categories"
      ],
      [
        "Reddit – r/Layoffs",
        "https://www.reddit.com/r/Layoffs/"
      ],
      [
        "Reddit – r/cscareerquestions",
        "https://www.reddit.com/r/cscareerquestions/"
      ],
      [
        "Reddit – r/sales",
        "https://www.reddit.com/r/sales/"
      ],
      [
        "Glassdoor",
        "https://www.glassdoor.com/Reviews/index.htm"
      ]
    ]
  ],
  [
    "Workforce data (public research; licensed feeds not connected)",
    [
      [
        "Live Data Technologies",
        "https://www.livedatatechnologies.com/products"
      ],
      [
        "Pave",
        "https://www.pave.com/products/market-data-methodology"
      ],
      [
        "Harmonic",
        "https://harmonic.ai/"
      ]
    ]
  ]
];

function sourceDirectory() {
  const total = SOURCE_GROUPS.reduce((n, [, links]) => n + links.length, 0);
  const lists = SOURCE_GROUPS.map(([label, links]) =>
    '<section><h3>' + e(label) + '</h3><ul>' + links.map(([name, href]) =>
      '<li>' + link(name, href) + '</li>').join('') + '</ul></section>').join('');
  return '<details class="edition source-directory"><summary><span>Sources we scan</span><small>'
    + total + ' public links</small></summary><div class="source-directory-groups">' + lists + '</div>'
    + '<p class="source-note">We rotate sources by topic. Social posts and trackers are leads; each story links to the evidence behind it.</p></details>';
}

export function render({ rows, checked, more }, config) {
  const latestCount = 8;
  const latest = rows.slice(0, latestCount);
  const earlier = Object.groupBy(rows.slice(latestCount), dayKey);
  const counts = new Map();
  for (const { category } of rows) if (category) counts.set(category, (counts.get(category) ?? 0) + 1);
  const categories = [...counts.keys()].sort();
  const editions = Object.keys(earlier).sort().reverse().map(day =>
    '<details class="edition"><summary><span>' + e(displayDay(day)) + '</span><small>' + earlier[day].length + ' stories</small></summary><ul>'
    + earlier[day].map(archiveItem).join('') + '</ul></details>').join('');
  const index = latest.map(row => '<li><a href="#story-' + e(row.id) + '">' + e(row.title) + '</a></li>').join('');
  const highlight = latest.length
    ? '<div class="edition-main">' + article(latest[0], true)
      + '<aside class="digest-index" aria-label="Story index"><span class="kicker">Feed navigation</span><h2>Recently logged</h2><ol>' + index + '</ol></aside></div>'
      + '<div class="feed">' + latest.slice(1).map((row, i) => article(row, false, i + 2)).join('') + '</div>'
    : '<p class="notice">No stories have been logged yet.</p>';
  const gtmCount = rows.filter(isGtmMovement).length;
  const options = '<option value="gtm-movements">GTM/Sales movements (' + gtmCount + ')</option>'
    + categories.map(cat => '<option value="' + e(cat) + '">' + e(cat) + ' (' + counts.get(cat) + ')</option>').join('');
  return '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">'
    + '<meta name="robots" content="noindex, nofollow, noarchive"><title>AI Radar</title><link rel="icon" href="/favicon.svg" type="image/svg+xml"><style>' + STYLE + '</style></head><body id="top">'
    + '<a class="skip" href="#latest">Skip to latest stories</a><header class="wrap top"><div class="intro">'
    + '<span class="tag"><i class="dot" aria-hidden="true"></i> ' + (config.publicFeed ? 'Public-source feed' : 'Private feed') + '</span>'
    + '<button class="theme-switch" id="theme-switch" type="button" aria-pressed="false" hidden>Dark mode</button></div>'
    + mast(latest.slice(0, BLIP_POSITIONS.length)) + '<div class="navigation"><nav aria-label="Sections"><a href="#latest">Latest stories</a><a href="#archive">Archive</a>'
    + (categories.includes('People') ? '<a id="talent-news" href="#latest" hidden>Talent news</a>' : '')
    + '<button class="nav-filter" type="button" id="gtm-movements" aria-pressed="false" hidden>GTM/Sales movements</button><a href="#sources">Sources</a></nav>'
    + '<form class="search" id="search" role="search"><label class="sr-only" for="q">Find stories</label><input id="q" type="search" autocomplete="off" placeholder="Search stories">'
    + '<label class="sr-only" for="category">Story category</label><select id="category"><option value="">All categories (' + rows.length + ')</option>' + options
    + '</select><button type="button" id="clear" hidden>Clear</button></form></div></header>'
    + '<main class="wrap"><section id="latest" aria-labelledby="latest-label"><div class="section-head"><h1 id="latest-label">Latest stories</h1><span class="date">Feed updated '
    + e(pacific.format(checked)) + ' PT</span></div><p id="search-status" class="notice" role="status" hidden></p>' + highlight + '</section>'
    + '<section class="archive" id="archive" aria-labelledby="archive-label"><div class="section-head"><h2 id="archive-label">Archive</h2><span class="date">' + rows.length + ' stories in this view</span></div>'
    + (editions || '<p class="notice">Earlier stories will appear here as the feed grows.</p>') + '</section>'
    + '<section class="sources-section" id="sources" aria-labelledby="source-label"><h2 id="source-label">Sources</h2>'
    + sourceDirectory() + '</section>'
    + '<footer class="footer"><span>AI Radar · Public-source news</span><span>Feed refreshes as new editions are published.</span><a href="#top">Back to top ↑</a></footer></main>'
    + '<script>' + SCRIPT + '</script></body></html>';
}
