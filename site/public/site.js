// Builds the sections below the opening from content.js.
{
const C = CONTENT, q = s => document.querySelector(s);
const el = (tag, attrs = {}, ...kids) => { const e = document.createElement(tag); for (const [k, v] of Object.entries(attrs)) k === 'text' ? e.textContent = v : e.setAttribute(k, v); e.append(...kids.filter(Boolean)); return e; };
document.querySelectorAll('[data-c]').forEach(e => e.textContent = C[e.dataset.c]);
const out = (t, u) => el('a', { href: u, target: '_blank', rel: 'noopener', text: t });
const big = q('#big'), bigBody = q('#big div');
const src = n => IMAGE_URLS[n] || `img/${n}.jpg`;
const pic = (n, label, cls = '') => {
  const b = el('button', { class: 'pic ' + cls, type: 'button', 'aria-label': 'Open picture: ' + label }, el('img', { src: src(n), alt: label, loading: 'lazy' }));
  b.onclick = () => { bigBody.replaceChildren(el('img', { src: src(n), alt: label })); big.className = n.startsWith('butler') || n === 'rentnest-phone' ? 'narrow' : ''; big.showModal(); big.scrollTop = 0; };
  return b;
};
big.querySelector('button').onclick = () => big.close();
big.addEventListener('click', e => e.target === big && big.close());

// A project with several pictures shows them as a slideshow, moving right to left.
const shows = []; let stopped = false;
function show(p) {
  const track = el('div', { class: 'track2' }, ...p.images.map((n, i) => pic(n, `${p.name}, screen ${i + 1}`, /butler|phone/.test(n) ? 'fit' : '')));
  const box = el('div', { class: 'media show' + (p.phones ? ' phones' : '') }, el('div', { class: 'window' }, track));
  if (p.images.length < 2) return box;
  let i = 0, seen = false;
  const dots = p.images.map((_, n) => el('button', { type: 'button', 'aria-label': `${p.name}: picture ${n + 1}` }));
  const go = n => { i = (n + dots.length) % dots.length; track.style.transform = `translateX(${-100 * i}%)`; dots.forEach((d, k) => d.setAttribute('aria-current', k === i)); [...track.children].forEach((c, k) => c.inert = k !== i); };
  dots.forEach((d, n) => d.onclick = () => go(n));
  const arrow = (t, label, step) => { const b = el('button', { type: 'button', class: 'arrow', 'aria-label': label, text: t }); b.onclick = () => go(i + step); return b; };
  box.append(el('div', { class: 'dots' }, arrow('\u2039', 'Previous picture', -1), ...dots, arrow('\u203a', 'Next picture', 1)));
  go(0);
  new IntersectionObserver(e => seen = e[0].isIntersecting).observe(box);
  shows.push(() => { if (seen && !stopped && !big.open && !box.matches(':hover, :focus-within')) go(i + 1); });
  return box;
}
if (!matchMedia('(prefers-reduced-motion: reduce)').matches) setInterval(() => shows.forEach(f => f()), 3200);

for (const p of C.projects) {
  let media;
  if (!p.images.length) media = el('div', { class: 'media voice', 'aria-hidden': 'true' }, ...Array.from({ length: 36 }, (_, i) => el('i', { style: `height:${10 + Math.abs(Math.sin(i * .7) * Math.sin(i * .23)) * 60}%` })));
  else media = show(p);
  const how = el('details', {}, el('summary', { text: 'What I did' }), el('ul', {}, ...p.points.map(t => el('li', { text: t }))));
  q('#list').append(el('article', { id: 'p-' + p.id }, media, el('div', { class: 'info' },
    el('h3', { text: p.name }), el('p', { class: 'kind', text: p.kind }), el('p', { text: p.text }), el('p', { class: 'tools' }, ...p.tools.split(', ').map(t => el('span', { text: t }))), how,
    el('p', { class: 'go' }, ...p.links.map(([t, u]) => out(t, u))), p.note ? el('p', { class: 'small', text: p.note }) : null)));
}
const rows = (id, list) => q(id).append(...list.map(([t, d, when]) => el('li', {}, el('h3', { text: t }), el('p', { text: d }), el('span', { text: when }))));
rows('#certs', C.certificates); rows('#exp', C.experience);
for (const d of C.designs)
  q('#designs').append(el('div', { class: 'set' }, el('h3', { text: d.name }), el('p', { text: d.text }),
    el('div', { class: 'shelf' + (d.phones ? ' phones' : d.mix ? ' mix' : '') }, ...d.images.map((n, i) => pic(n, `${d.name}, ${i + 1}`)))));

q('#write').href = 'mailto:' + C.email; q('#write').textContent = C.email;
q('#socials').append(out('GitHub', C.github), out('LinkedIn', C.linkedin), el('a', { href: '#top', text: 'Back to top' }));
q('#copy').onclick = async () => { try { await navigator.clipboard.writeText(C.email); q('#copy').textContent = 'Copied'; } catch { q('#copy').textContent = C.email; } };

const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
window.stopShows = v => stopped = v;
const openProject = id => { const a = q('#p-' + id); a.querySelector('details').open = true; a.scrollIntoView({ behavior: still ? 'auto' : 'smooth', block: 'start' }); a.querySelector('summary').focus({ preventScroll: true }); };
const ribbon = startRibbon(q('#ribbon'), C.projects, still, openProject);
const paint = startPaint(q('#paint2'), q('.band2'), still);
// subtle paint waves marking the seams between sections, alternating sides
const seams = [['#paintA', '#seamA', 'left'], ['#paintB', '#seamB', 'right'], ['#paintC', '#seamC', 'left']]
  .map(([canvasSel, bandSel, side]) => { const el = q(canvasSel), band = q(bandSel); if (!el || !band) return null; const p = startPaint(el, band, still); p.side(side); return p; })
  .filter(Boolean);
q('#pause').addEventListener('click', () => { const stopped = q('#pause').textContent.startsWith('Play'); ribbon.pause(stopped); paint.pause(stopped); seams.forEach(p => p.pause(stopped)); window.stopShows(stopped); });
// blocks rise into place as they are scrolled to
if (!still) {
  const rise = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('here'); rise.unobserve(e.target); setTimeout(() => e.target.classList.remove('arrive', 'here'), 900); } }), { rootMargin: '0px 0px -8% 0px' });
  document.querySelectorAll('article, .set, .rows li').forEach(e => { e.classList.add('arrive'); rise.observe(e); });
}
}
