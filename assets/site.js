{
/* ---------- mobile nav ---------- */
const burger = document.querySelector('.burger');
const nav = document.querySelector('.nav');
if (burger && nav) {
  burger.addEventListener('click', () => {
    const open = nav.classList.toggle('open');
    burger.setAttribute('aria-expanded', open);
    burger.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    document.body.classList.toggle('menu-open', open);
  });
}

/* ---------- header turns solid once you scroll past the top ---------- */
const top = document.querySelector('.top');
const onScroll = () => top && top.classList.toggle('solid', scrollY > 40 || (nav && nav.classList.contains('open')));
addEventListener('scroll', onScroll, { passive: true }); onScroll();
burger && burger.addEventListener('click', onScroll);

/* ---------- front page slideshow (the photos from the old slider) ---------- */
const slides = [...document.querySelectorAll('.hero .slides img')];
if (slides.length > 1) {
  const dots = document.querySelector('.dots');
  let i = 0, timer;
  const go = n => {
    slides[i].classList.remove('on'); dots?.children[i]?.setAttribute('aria-pressed', 'false');
    i = (n + slides.length) % slides.length;
    slides[i].loading = 'eager'; slides[i].classList.add('on'); dots?.children[i]?.setAttribute('aria-pressed', 'true');
  };
  if (dots) slides.forEach((_, n) => {
    const b = document.createElement('button');
    b.setAttribute('aria-label', 'Show photo ' + (n + 1)); b.setAttribute('aria-pressed', n === 0);
    b.addEventListener('click', () => { go(n); clearInterval(timer); timer = setInterval(() => go(i + 1), 7000); });
    dots.appendChild(b);
  });
  if (!matchMedia('(prefers-reduced-motion: reduce)').matches) timer = setInterval(() => go(i + 1), 7000);
  window.stopHeroSlides = () => { clearInterval(timer); dots?.remove(); };
}

/* ---------- front page cover film: Scotsport's own film, muted and looping behind the cover.
   The photos stay underneath as poster/fallback; the film only fades in once it is really playing,
   and is skipped for reduced motion, data saver and if YouTube can't load. ---------- */
const bgv = document.querySelector('.hero .bgvideo');
if (bgv && !matchMedia('(prefers-reduced-motion: reduce)').matches && !navigator.connection?.saveData) {
  const id = bgv.dataset.yt;
  const prev = window.onYouTubeIframeAPIReady;
  window.onYouTubeIframeAPIReady = () => {
    prev?.();
    new YT.Player('hero-yt', {
      host: 'https://www.youtube-nocookie.com', videoId: id,
      playerVars: { autoplay: 1, mute: 1, controls: 0, loop: 1, playlist: id, playsinline: 1, rel: 0, modestbranding: 1, disablekb: 1, fs: 0, iv_load_policy: 3 },
      events: {
        onReady: e => { e.target.mute(); e.target.playVideo(); },
        onStateChange: e => {
          if (e.data === YT.PlayerState.PLAYING && !bgv.classList.contains('on')) { bgv.classList.add('on'); window.stopHeroSlides?.(); }
          if (e.data === YT.PlayerState.ENDED) { e.target.seekTo(0); e.target.playVideo(); }
        }
      }
    });
  };
  const s = document.createElement('script'); s.src = 'https://www.youtube.com/iframe_api'; s.async = true;
  document.head.appendChild(s);
}

/* ---------- films: muted autoplay, click restarts from the beginning with sound ---------- */
document.querySelectorAll('.panel.video').forEach(box => {
  const frame = box.querySelector('iframe'), btn = box.querySelector('.sound');
  if (!frame || !btn) return;
  btn.addEventListener('click', () => {
    const u = new URL(frame.src);
    u.searchParams.set('mute', '0'); u.searchParams.set('autoplay', '1'); u.searchParams.set('start', '0');
    frame.src = u.toString();
    btn.remove();
  });
});

/* ---------- gallery filter + lightbox ---------- */
const gal = document.querySelector('.gallery');
if (gal) {
  const filters = document.querySelectorAll('[data-filter]');
  filters.forEach(b => b.addEventListener('click', () => {
    filters.forEach(x => x.setAttribute('aria-pressed', x === b));
    const f = b.dataset.filter;
    gal.querySelectorAll('figure').forEach(fig => { fig.hidden = f !== 'all' && fig.dataset.cat !== f; });
  }));
  let lb = null, idx = 0;
  const visible = () => [...gal.querySelectorAll('figure:not([hidden])')];
  const show = () => {
    const figs = visible(); idx = (idx + figs.length) % figs.length;
    const src = figs[idx];
    const fig = lb.querySelector('figure');
    fig.innerHTML = '';
    const media = src.querySelector('img').cloneNode(true); media.removeAttribute('loading');
    fig.appendChild(media);
    lb.querySelector('.cap').textContent = [src.querySelector('figcaption')?.textContent, (idx + 1) + ' / ' + figs.length].filter(Boolean).join('  ·  ');
  };
  const close = () => { lb?.remove(); lb = null; };
  gal.addEventListener('click', e => {
    const fig = e.target.closest('figure'); if (!fig) return;
    idx = visible().indexOf(fig);
    lb = document.createElement('div');
    lb.className = 'lightbox';
    lb.innerHTML = '<div style="width:100%;max-width:1100px"><figure></figure><div class="lb-bar"><button data-a="-1">Previous</button><span class="cap"></span><button data-a="1">Next</button><button data-a="x">Close</button></div></div>';
    lb.addEventListener('click', ev => {
      const a = ev.target.dataset.a;
      if (a === 'x' || ev.target === lb) close(); else if (a) { idx += +a; show(); }
    });
    document.body.appendChild(lb); show();
  });
  addEventListener('keydown', e => {
    if (!lb) return;
    if (e.key === 'Escape') close();
    if (e.key === 'ArrowRight') { idx++; show(); }
    if (e.key === 'ArrowLeft') { idx--; show(); }
  });
}

/* ---------- enquiry form ---------- */
const form = document.querySelector('#enquiry');
if (form) {
  const pkg = new URLSearchParams(location.search).get('package');
  if (pkg) { const sel = form.querySelector('#f-package'); [...sel.options].forEach(o => { if (o.value === pkg) sel.value = pkg; }); }
  form.addEventListener('submit', e => {
    e.preventDefault();
    const d = Object.fromEntries(new FormData(form));
    const out = form.querySelector('.result');
    if (!d.name || !d.email) { out.hidden = false; out.className = 'note result'; out.textContent = 'Please add your name and e-mail so we can reply.'; return; }
    const body = `Name: ${d.name}\nE-mail: ${d.email}\nPhone: ${d.phone || '-'}\nCountry: ${d.country || '-'}\nPackage: ${d.package}\nNumber of hunters: ${d.hunters || '-'}\nPreferred dates: ${d.dates || '-'}\n\n${d.message || ''}`;
    const href = 'mailto:info@scotsportuk.co.uk?subject=' + encodeURIComponent('Enquiry: ' + d.package) + '&body=' + encodeURIComponent(body);
    const a = document.createElement('a'); a.href = href; a.click();
    out.hidden = false; out.className = 'note result ok';
    out.textContent = 'Your e-mail program should now open with the enquiry filled in. If nothing happens, write to info@scotsportuk.co.uk or call +44 (0) 77 12 89 24 56.';
  });
}
document.querySelectorAll('[data-year]').forEach(el => el.textContent = new Date().getFullYear());
}
