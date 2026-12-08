(() => {
  /* Número de WhatsApp que recebe os leads (somente dígitos, com DDI+DDD). Vazio = desativado no protótipo. */
  const LEAD_WHATSAPP = '5544991594021';

  /* Cookies (LGPD): mapa do Google só carrega após aceite */
  const bar = document.getElementById('cookieBar');
  const applyConsent = ok => document.querySelectorAll('[data-consent-src]').forEach(f => {
    if (ok && !f.src) f.src = f.dataset.consentSrc;
    f.closest('.map') && f.closest('.map').classList.toggle('no-consent', !ok);
  });
  const choice = localStorage.getItem('cookies');
  applyConsent(choice === 'aceitar');
  if (!choice) bar.hidden = false;
  bar.addEventListener('click', e => {
    const b = e.target.closest('[data-cookie]'); if (!b) return;
    localStorage.setItem('cookies', b.dataset.cookie); bar.hidden = true; applyConsent(b.dataset.cookie === 'aceitar');
  });
  document.querySelectorAll('[data-open-cookies]').forEach(a => a.addEventListener('click', e => { e.preventDefault(); bar.hidden = false; }));

  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  document.getElementById('yr').textContent = new Date().getFullYear();

  /* B pattern for hero */
  const pat = document.getElementById('pattern');
  for (let i = 0; i < 60; i++) pat.insertAdjacentHTML('beforeend','<span class="bshape"><span></span><span></span></span>');

  /* Tabs (accessible) */
  document.querySelectorAll('[data-tabs]').forEach(list => {
    const tabs = [...list.querySelectorAll('[role=tab]')];
    const select = t => {
      tabs.forEach(x => {
        const on = x === t;
        x.setAttribute('aria-selected', on); x.tabIndex = on ? 0 : -1;
        document.getElementById(x.getAttribute('aria-controls')).hidden = !on;
      });
      window.ScrollTrigger && ScrollTrigger.refresh();
    };
    tabs.forEach((t, i) => {
      t.addEventListener('click', () => select(t));
      t.addEventListener('keydown', e => {
        const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
        if (d) { const n = tabs[(i + d + tabs.length) % tabs.length]; n.focus(); select(n); }
      });
    });
  });

  /* Door colour picker */
  const sec = document.getElementById('porta'), name = document.querySelector('.door-name');
  document.querySelectorAll('.sw').forEach(b => b.addEventListener('click', () => {
    document.querySelectorAll('.sw').forEach(x => x.setAttribute('aria-pressed', x === b));
    document.documentElement.style.setProperty('--door', b.dataset.color);
    sec.style.background = b.dataset.bg;
    name.textContent = 'Porta ' + b.dataset.name.toLowerCase();
  }));

  /* Mobile menu */
  const nav = document.getElementById('nav'), burger = nav.querySelector('.burger');
  burger.addEventListener('click', () => {
    const o = nav.classList.toggle('open'); burger.setAttribute('aria-expanded', o);
    document.body.style.overflow = o ? 'hidden' : '';
  });

  /* WhatsApp: links diretos e formulários de lead */
  const wa = txt => `https://wa.me/${LEAD_WHATSAPP}?text=` + encodeURIComponent(txt);
  if (LEAD_WHATSAPP) document.querySelectorAll('[data-wa]').forEach(a => {
    a.href = wa(a.dataset.wa); a.target = '_blank'; a.rel = 'noopener';
  });
  /* Formulários de lead → e-mail de contato (via FormSubmit) */
  const LEAD_EMAIL = 'contato@construtorajust.com.br';
  document.querySelectorAll('.js-lead').forEach(f => f.addEventListener('submit', async e => {
    e.preventDefault();
    const note = f.querySelector('.form-note'), btn = f.querySelector('[type=submit]');
    if (!f.nome.value.trim() || !f.tel.value.trim() || !f.email.checkValidity() || !f.email.value.trim()) { note.textContent = 'Preencha nome, WhatsApp e um e-mail válido para continuar.'; return; }
    const data = { _subject: 'Novo lead — Blank', _template: 'table', _captcha: 'false', Empreendimento: 'Blank', Nome: f.nome.value.trim(), WhatsApp: f.tel.value.trim() };
    data['E-mail'] = f.email.value.trim();
    if (f.int) data.Interesse = f.int.value;
    btn.disabled = true; note.textContent = 'Enviando…';
    try {
      const r = await fetch('https://formsubmit.co/ajax/' + LEAD_EMAIL, { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify(data) });
      if (!r.ok) throw 0;
      f.reset(); note.textContent = 'Recebemos seu contato! Um consultor fala com você em breve.';
    } catch {
      note.textContent = 'Não foi possível enviar agora. Fale com a gente pelo WhatsApp.';
    } finally { btn.disabled = false; }
  }));

  /* Depoimentos: carrega o vídeo do YouTube só ao clicar */
  document.querySelectorAll('[data-yt]').forEach(b => b.addEventListener('click', () => {
    const f = document.createElement('iframe');
    f.src = `https://www.youtube-nocookie.com/embed/${b.dataset.yt}?autoplay=1&rel=0`;
    f.title = b.getAttribute('aria-label'); f.allow = 'autoplay; encrypted-media; picture-in-picture'; f.allowFullscreen = true;
    b.replaceWith(f);
  }));

  /* Word splitting for scrub reveals */
  document.querySelectorAll('[data-words]').forEach(p => {
    p.innerHTML = p.textContent.trim().split(/\s+/).map(w => `<span class="w">${w}</span>`).join(' ');
  });

  const countFmt = (v, dec) => v.toLocaleString('pt-BR', { minimumFractionDigits: dec, maximumFractionDigits: dec });

  if (!window.gsap || reduce) {
    document.querySelectorAll('.w').forEach(w => w.style.opacity = 1);
    document.querySelector('.hero').style.height = 'auto';
    const m = document.getElementById('heroMask');
    Object.assign(m.style, { width: '100vw', height: '100svh', borderRadius: 0 });
    m.querySelectorAll('img').forEach(i => i.style.cssText = 'opacity:1;transform:none');
    m.querySelectorAll('.cover-b span').forEach(s => s.style.borderRadius = 0);
    m.querySelector('.cover-word').style.display = 'none';
    document.getElementById('heroShade').style.opacity = 1;
    return;
  }

  gsap.registerPlugin(ScrollTrigger);

  /* Smooth scroll */
  let lenis;
  if (window.Lenis) {
    lenis = new Lenis({ lerp: .09 });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add(t => lenis.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);
  }
  document.querySelectorAll('a[href^="#"]').forEach(a => a.addEventListener('click', e => {
    const id = a.getAttribute('href'); if (id.length < 2) return;
    const el = document.querySelector(id); if (!el) return;
    e.preventDefault();
    if (nav.classList.contains('open')) burger.click();
    lenis ? lenis.scrollTo(el, { offset: -60, duration: 1.4 }) : el.scrollIntoView({ behavior: 'smooth' });
  }));

  /* Nav state */
  let lastY = 0;
  ScrollTrigger.create({ start: 0, end: 'max', onUpdate: s => {
    const y = s.scroll();
    nav.classList.toggle('is-solid', y > innerHeight * 2.2);
    nav.classList.toggle('is-hidden', y > lastY && y > innerHeight * 2.4 && !nav.classList.contains('open'));
    lastY = y;
  }});
  ['empreendimento','lazer','apartamento','localizacao'].forEach(id => {
    const link = nav.querySelector(`a[href="#${id}"]`);
    ScrollTrigger.create({ trigger: '#' + id, start: 'top 50%', end: 'bottom 50%', onToggle: s => link.classList.toggle('active', s.isActive) });
  });

  /* HERO: pattern stagger in, then B-mask opens to full bleed */
  const mask = document.getElementById('heroMask');
  const tl0 = gsap.timeline({ defaults: { ease: 'expo.out' } });
  tl0.from('#pattern .bshape', { opacity: 0, y: 20, duration: 1.2, stagger: { each: .015, from: 'center', grid: 'auto' } })
     .from(mask, { scaleY: 0, transformOrigin: 'bottom', duration: 1.3 }, .2)
     .from('.cover-word', { opacity: 0, y: 10, duration: 1 }, .9)
     .from('#scrollHint', { opacity: 0, duration: 1 }, 1.2);
  gsap.set('.hero-copy .line > span', { yPercent: 110 });
  gsap.set('#heroCta', { opacity: 0, y: 24 });

  /* B lobes: explicit pixel radius so they flatten smoothly into a full-bleed rectangle */
  const lobes = mask.querySelectorAll('.cover-b span'), heroImgs = mask.querySelectorAll('.cover-b img');
  gsap.set(lobes, { borderRadius: (i, el) => { const r = el.offsetHeight / 2; return `0px ${r}px ${r}px 0px`; } });

  const heroTl = gsap.timeline({ scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom bottom', scrub: 1 } });
  heroTl.to('#scrollHint', { opacity: 0, duration: .1 }, 0)
        .to('.cover-word', { opacity: 0, duration: .15 }, 0)
        .to('#pattern', { scale: 1.15, opacity: 0, duration: .6 }, 0)
        .to(heroImgs, { opacity: 1, duration: .2 }, .02)
        .to(mask, { width: '100vw', height: '100vh', ease: 'power2.inOut', duration: .6 }, 0)
        .to(lobes, { borderRadius: '0px 0px 0px 0px', ease: 'power2.in', duration: .55 }, .05)
        .to(heroImgs, { scale: 1, ease: 'power2.inOut', duration: .8 }, 0)
        .to('#heroShade', { opacity: 1, duration: .3 }, .4)
        .to('.hero-copy .line > span', { yPercent: 0, stagger: .08, ease: 'power3.out', duration: .3 }, .55)
        .to('#heroCta', { opacity: 1, y: 0, ease: 'power3.out', duration: .25 }, .68)
        .to('#heroMeta', { opacity: 1, duration: .2 }, .7);

  /* Generic reveals */
  gsap.utils.toArray('[data-reveal]:not([data-reveal="clip"])').forEach(el => {
    gsap.from(el, { y: 50, opacity: 0, duration: 1.2, ease: 'expo.out', scrollTrigger: { trigger: el, start: 'top 88%' } });
  });
  gsap.utils.toArray('[data-reveal="clip"]').forEach(el => {
    gsap.fromTo(el, { clipPath: 'inset(100% 0% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.6, ease: 'expo.inOut', scrollTrigger: { trigger: el, start: 'top 85%' } });
    const img = el.querySelector('img, iframe');
    if (img && !img.dataset.parallax) gsap.from(img, { scale: 1.25, duration: 2, ease: 'expo.out', scrollTrigger: { trigger: el, start: 'top 85%' } });
  });
  gsap.utils.toArray('[data-reveal-list]').forEach(list => {
    gsap.from(list.children, { y: 30, opacity: 0, duration: 1, stagger: .07, ease: 'expo.out', scrollTrigger: { trigger: list, start: 'top 85%' } });
  });

  /* Parallax */
  gsap.utils.toArray('[data-parallax]').forEach(img => {
    gsap.fromTo(img, { yPercent: 0 }, { yPercent: +img.dataset.parallax, ease: 'none', scrollTrigger: { trigger: img.parentElement, start: 'top bottom', end: 'bottom top', scrub: true } });
  });

  /* Counters */
  gsap.utils.toArray('[data-count]').forEach(el => {
    const end = +el.dataset.count, dec = +(el.dataset.dec || 0), o = { v: 0 };
    el.textContent = countFmt(0, dec);
    gsap.to(o, { v: end, duration: 2.2, ease: 'power3.out', scrollTrigger: { trigger: el, start: 'top 90%' }, onUpdate: () => el.textContent = countFmt(o.v, dec) });
  });
  gsap.from('.stat', { y: 40, opacity: 0, stagger: .08, duration: 1.1, ease: 'expo.out', scrollTrigger: { trigger: '.stats-grid', start: 'top 80%' } });

  /* Word-by-word scrub */
  gsap.utils.toArray('[data-words]').forEach(p => {
    gsap.to(p.querySelectorAll('.w'), { opacity: 1, stagger: .1, ease: 'none', scrollTrigger: { trigger: p, start: 'top 80%', end: 'bottom 45%', scrub: true } });
  });

  /* Distance bars */

  /* Door entrance: halves slide in */
  gsap.from('.door .top', { x: -60, opacity: 0, duration: 1.4, ease: 'expo.out', scrollTrigger: { trigger: '.door', start: 'top 80%' } });

  /* Manifesto slide words */
  gsap.utils.toArray('[data-slide]').forEach(s => {
    gsap.fromTo(s, { xPercent: 12 * s.dataset.slide }, { xPercent: -6 * s.dataset.slide, ease: 'none', scrollTrigger: { trigger: '.alem', start: 'top bottom', end: 'bottom top', scrub: true } });
  });

  /* Horizontal gallery (desktop pinned, mobile swipe) */
  const mm = gsap.matchMedia();
  mm.add('(min-width: 801px)', () => {
    const track = document.getElementById('htrack');
    const dist = () => track.scrollWidth - innerWidth;
    gsap.to(track, { x: () => -dist(), ease: 'none', scrollTrigger: { trigger: '#hscroll', start: 'top top', end: () => '+=' + dist(), pin: true, scrub: 1, invalidateOnRefresh: true,
      onUpdate: s => gsap.set('#hbar', { scaleX: s.progress }) } });
  });
  mm.add('(max-width: 800px)', () => {
    const hs = document.getElementById('hscroll');
    hs.style.overflowX = 'auto'; hs.style.scrollSnapType = 'x mandatory';
    document.querySelectorAll('.hcard').forEach(c => c.style.scrollSnapAlign = 'center');
    const fn = () => gsap.set('#hbar', { scaleX: hs.scrollLeft / (hs.scrollWidth - hs.clientWidth) });
    hs.addEventListener('scroll', fn, { passive: true });
    return () => hs.removeEventListener('scroll', fn);
  });

  addEventListener('load', () => ScrollTrigger.refresh());
})();
