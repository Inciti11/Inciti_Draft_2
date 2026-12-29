{
  const $ = (s, d = document) => d.querySelector(s), $$ = (s, d = document) => [...d.querySelectorAll(s)];
  const suave = matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth';

  // Encabezado transparente: logo claro u oscuro según la sección que queda debajo
  const cab = $('#cabecera'), abrir = $('#abrir'), panel = $('#menu');
  const oscuras = $$('[data-tono=oscuro]');
  let antes = scrollY;
  const tono = () => {
    cab.classList.remove('oculta');
    cab.classList.toggle('bajando', scrollY > 80);
    cab.classList.toggle('sobre-claro', !oscuras.some(s => { const r = s.getBoundingClientRect(); return r.top <= 45 && r.bottom > 45; }));
    antes = scrollY;
  };
  addEventListener('scroll', tono, { passive: true }); addEventListener('resize', tono); tono();
  const cerrarAcordeon = () => {
    $$('#menu > ul > li.menu-seccion, #menu .menu-grupo').forEach(x => x.classList.remove('abierto'));
  };
  const menu = si => {
    cab.classList.remove('oculta');
    cab.classList.toggle('abierto', si);
    panel.classList.toggle('ve', si);
    document.body.classList.toggle('menu-abierto', si);
    abrir.setAttribute('aria-expanded', si);
    abrir.setAttribute('aria-label', si ? 'Cerrar menú' : 'Abrir menú');
    document.body.style.overflow = si ? 'hidden' : '';
    if (!si) cerrarAcordeon();
  };
  abrir.addEventListener('click', e => { e.stopPropagation(); menu(!cab.classList.contains('abierto')); });
  document.addEventListener('click', e => {
    if (!cab.classList.contains('abierto')) return;
    if (panel.contains(e.target) || abrir.contains(e.target) || cab.querySelector('.logo')?.contains(e.target)) return;
    menu(false);
  });
  $$('#menu > ul > li').forEach(li => {
    const sub = li.querySelector(':scope > ul');
    const link = li.querySelector(':scope > a');
    if (!sub || !link) return;
    li.classList.add('menu-seccion');
    link.setAttribute('aria-expanded', 'false');
    link.addEventListener('click', e => {
      e.preventDefault();
      const abierto = li.classList.contains('abierto');
      $$('#menu > ul > li.menu-seccion').forEach(x => {
        x.classList.remove('abierto');
        x.querySelector(':scope > a')?.setAttribute('aria-expanded', 'false');
      });
      if (!abierto) {
        li.classList.add('abierto');
        link.setAttribute('aria-expanded', 'true');
      }
    });
  });
  $$('#menu .menu-grupo').forEach(grupo => {
    const sub = grupo.querySelector(':scope > ul');
    const link = grupo.querySelector(':scope > a');
    if (!sub || !link) return;
    link.setAttribute('aria-expanded', 'false');
    link.addEventListener('click', e => {
      e.preventDefault();
      e.stopPropagation();
      const abierto = grupo.classList.contains('abierto');
      $$('#menu .menu-grupo').forEach(x => {
        x.classList.remove('abierto');
        x.querySelector(':scope > a')?.setAttribute('aria-expanded', 'false');
      });
      if (!abierto) {
        grupo.classList.add('abierto');
        link.setAttribute('aria-expanded', 'true');
      }
    });
  });
  $$('#menu a').forEach(a => {
    a.addEventListener('click', e => {
      const li = a.closest('li');
      if (li?.classList.contains('menu-seccion') && a === li.querySelector(':scope > a')) return;
      if (li?.classList.contains('menu-grupo') && a === li.querySelector(':scope > a')) return;
      menu(false);
    });
  });
  addEventListener('keydown', e => e.key === 'Escape' && menu(false));

  // Carruseles: flechas, teclado y puntos
  const mover = (r, d) => {
    const v = [...r.children].filter(x => !x.hidden), x0 = r.getBoundingClientRect().left + parseFloat(getComputedStyle(r).scrollPaddingLeft);
    const pos = v.map(x => x.getBoundingClientRect().left - x0);
    const fin = r.scrollLeft + r.clientWidth >= r.scrollWidth - 4;
    if (d > 0 && fin) return r.scrollTo({ left: 0, behavior: suave });
    if (d < 0 && r.scrollLeft < 4) return r.scrollTo({ left: r.scrollWidth, behavior: suave });
    const p = d > 0 ? pos.find(x => x > 8) : pos.filter(x => x < -8).pop();
    r.scrollBy({ left: p ?? d * r.clientWidth, behavior: suave });
  };
  $$('[data-mover]').forEach(b => b.addEventListener('click', () => mover($('#' + b.dataset.mover), +b.dataset.dir)));
  $$('.riel').forEach(r => r.addEventListener('keydown', e => {
    if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { e.preventDefault(); mover(r, e.key === 'ArrowRight' ? 1 : -1); }
  }));
  $$('.puntos').forEach(c => {
    const r = $('#' + c.dataset.de), hs = [...r.children];
    hs.forEach((h, i) => {
      const b = document.createElement('button'); b.type = 'button'; b.setAttribute('aria-label', 'Banner ' + (i + 1));
      b.addEventListener('click', () => r.scrollTo({ left: h.offsetLeft - hs[0].offsetLeft, behavior: suave })); c.append(b);
    });
    const marca = () => { const i = Math.round(r.scrollLeft / (hs[1].offsetLeft - hs[0].offsetLeft)); [...c.children].forEach((b, n) => b.setAttribute('aria-current', n === i)); };
    r.addEventListener('scroll', marca, { passive: true }); marca();
  });

  // Banners de la portada: arrastrar con el mouse y avance automático cada 6 segundos (igual que en inciti.co)
  const ban = $('#r-banners');
  if (ban) {
    let x0 = 0, s0 = 0, arrastra = false, movio = false, quieto = false;
    const ir = i => ban.scrollTo({ left: i * ban.clientWidth, behavior: suave });
    ban.addEventListener('pointerdown', e => { quieto = true; if (e.pointerType === 'mouse' && e.button === 0) { arrastra = true; movio = false; x0 = e.clientX; s0 = ban.scrollLeft; } });
    addEventListener('pointermove', e => { if (!arrastra) return; const d = e.clientX - x0; if (Math.abs(d) > 6) movio = true; if (movio) { ban.style.scrollSnapType = 'none'; ban.scrollLeft = s0 - d; } });
    addEventListener('pointerup', e => {
      if (!arrastra) return; arrastra = false; if (!movio) return;
      const d = e.clientX - x0, i = Math.round(s0 / ban.clientWidth) + (d < -50 ? 1 : d > 50 ? -1 : 0);
      ir(Math.max(0, Math.min(ban.children.length - 1, i))); setTimeout(() => ban.style.scrollSnapType = '', 600);
    });
    ban.addEventListener('dragstart', e => e.preventDefault());
    ban.addEventListener('click', e => { if (movio) { e.preventDefault(); movio = false; } }, true);
    const zona = ban.parentElement; let encima = false;
    zona.addEventListener('pointerenter', e => encima = e.pointerType === 'mouse'); zona.addEventListener('pointerleave', () => encima = false);
    $('.puntos', zona).addEventListener('click', () => quieto = true); ban.addEventListener('keydown', () => quieto = true);
    if (suave === 'smooth') setInterval(() => { if (!quieto && !encima && !document.hidden && !zona.contains(document.activeElement) && scrollY < innerHeight / 2) mover(ban, 1); }, 6000);
  }

  // Filtros de la galería
  const gal = $('#r-galeria');
  $$('[data-filtro]').forEach(b => b.addEventListener('click', () => {
    $$('[data-filtro]').forEach(x => x.setAttribute('aria-pressed', x === b));
    $$('figure', gal).forEach(f => f.hidden = b.dataset.filtro !== 'todo' && f.dataset.cat !== b.dataset.filtro);
    gal.scrollTo({ left: 0, behavior: 'auto' });
  }));

  // Visor de fotos
  const visor = $('#visor'); let lista = [], n = 0;
  const pintar = () => { const o = $('img', lista[n]), i = $('img', visor); i.src = o.getAttribute('src'); i.alt = o.alt; $('figcaption', visor).textContent = o.alt + ' (' + (n + 1) + ' de ' + lista.length + ')'; };
  const paso = d => { n = (n + d + lista.length) % lista.length; pintar(); };
  $$('.ver').forEach(b => b.addEventListener('click', () => { const f = b.parentElement; lista = [...f.parentElement.children].filter(x => !x.hidden); n = lista.indexOf(f); pintar(); visor.showModal(); }));
  $('.cerrar').addEventListener('click', () => visor.close());
  $('.ant').addEventListener('click', () => paso(-1)); $('.sig').addEventListener('click', () => paso(1));
  visor.addEventListener('keydown', e => { if (e.key === 'ArrowRight') paso(1); if (e.key === 'ArrowLeft') paso(-1); });
  visor.addEventListener('click', e => e.target === visor && visor.close());
}
