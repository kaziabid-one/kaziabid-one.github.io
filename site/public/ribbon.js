// The row of projects under the opening: glass cards sliding smoothly from right to left.
function startRibbon(box, projects, still, openProject) {
  const track = box.querySelector('.track');
  const card = (p, copy) => {
    const d = document.createElement('div'); d.className = 'slide';
    const b = document.createElement('button'); b.type = 'button'; b.setAttribute('aria-label', 'About ' + p.name);
    if (p.images[0]) { const im = new Image(); im.src = IMAGE_URLS[p.images[0]] || ('img/' + p.images[0] + '.jpg'); im.alt = ''; if (p.phones) im.className = 'tall'; b.append(im); }
    else { const s = document.createElement('span'); s.className = 'sound'; for (let i = 0; i < 24; i++) { const bar = document.createElement('i'); bar.style.height = 10 + Math.abs(Math.sin(i * .7) * Math.sin(i * .23)) * 70 + '%'; s.append(bar); } b.append(s); }
    b.onclick = () => openProject(p.id);
    const foot = document.createElement('p'), name = document.createElement('b'); name.textContent = p.name; foot.append(name);
    for (const [t, u] of p.links) foot.append(Object.assign(document.createElement('a'), { href: u, textContent: t, target: '_blank', rel: 'noopener' }));
    d.append(b, foot);
    if (copy) { d.setAttribute('aria-hidden', 'true'); d.inert = true; }
    return d;
  };
  track.append(...projects.map(p => card(p, false)));
  if (!still) track.append(...projects.map(p => card(p, true)));
  box.classList.toggle('still', still);
  return { pause(v) { box.classList.toggle('stop', v); } };
}
