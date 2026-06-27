/**
 * Hospedaje Casa Rueda — main.js
 */

let openWaPopup = null; // set by initWaPopup, used by initContactForm

document.addEventListener('DOMContentLoaded', () => {
  initMobileNav();
  initStickyHeader();
  initActiveNavLinks();
  initScrollReveal();
  initLightbox();
  initWaPopup();
  initContactForm();
  initFaqAccordion();
  initStickyMobileBar();
  initMapTabs();
  initSmoothScroll();
  document.getElementById('yr').textContent = new Date().getFullYear();
});

/* ── MOBILE NAV ─────────────────────────────────────────────── */
function initMobileNav() {
  const burger   = document.getElementById('burger');
  const menu     = document.getElementById('menu-mobile');
  const closeBtn = document.getElementById('menu-close');
  if (!burger || !menu) return;

  // Backdrop overlay
  const backdrop = document.createElement('div');
  backdrop.className = 'menu-backdrop';
  document.body.appendChild(backdrop);

  const links = menu.querySelectorAll('a');

  function open() {
    menu.hidden = false;
    requestAnimationFrame(() => {
      menu.classList.add('is-open');
      backdrop.classList.add('is-open');
    });
    burger.setAttribute('aria-expanded', 'true');
    document.body.style.overflow = 'hidden';
    links[0]?.focus();
  }

  function close() {
    menu.classList.remove('is-open');
    backdrop.classList.remove('is-open');
    burger.setAttribute('aria-expanded', 'false');
    document.body.style.overflow = '';
    burger.focus();
    menu.addEventListener('transitionend', () => {
      menu.hidden = true;
    }, { once: true });
  }

  burger.addEventListener('click', () => {
    burger.getAttribute('aria-expanded') === 'true' ? close() : open();
  });

  closeBtn?.addEventListener('click', close);
  backdrop.addEventListener('click', close);
  links.forEach(l => l.addEventListener('click', close));

  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && burger.getAttribute('aria-expanded') === 'true') close();
  });

  menu.addEventListener('keydown', e => {
    if (e.key !== 'Tab') return;
    const focusable = [...menu.querySelectorAll('a')];
    const first = focusable[0], last = focusable.at(-1);
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  });
}

/* ── STICKY HEADER ──────────────────────────────────────────── */
function initStickyHeader() {
  const header = document.getElementById('header');
  const hero   = document.getElementById('inicio');
  if (!header || !hero) return;

  new IntersectionObserver(([e]) => header.classList.toggle('scrolled', !e.isIntersecting), {
    threshold: 0.05
  }).observe(hero);
}

/* ── ACTIVE NAV ─────────────────────────────────────────────── */
function initActiveNavLinks() {
  const sections = document.querySelectorAll('section[id]');
  const links    = document.querySelectorAll('.nav-link');
  if (!sections.length || !links.length) return;

  new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      const id = entry.target.id;
      links.forEach(l => l.setAttribute('aria-current', l.getAttribute('href') === `#${id}` ? 'true' : 'false'));
    });
  }, { threshold: 0.4, rootMargin: '0px 0px -30% 0px' }).observe(
    ...sections
  );

  // Fix: observe each section separately
  const obs = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      const id = entry.target.id;
      links.forEach(l => l.setAttribute('aria-current', l.getAttribute('href') === `#${id}` ? 'true' : 'false'));
    });
  }, { threshold: 0.4, rootMargin: '0px 0px -30% 0px' });
  sections.forEach(s => obs.observe(s));
}

/* ── SCROLL REVEAL ──────────────────────────────────────────── */
function initScrollReveal() {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    document.querySelectorAll('[data-reveal]').forEach(el => el.classList.add('visible'));
    return;
  }
  const obs = new IntersectionObserver(entries => {
    entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add('visible'); obs.unobserve(e.target); } });
  }, { threshold: 0.1 });
  document.querySelectorAll('[data-reveal]').forEach(el => obs.observe(el));
}

/* ── LIGHTBOX ───────────────────────────────────────────────── */
function initLightbox() {
  const dialog  = document.getElementById('lightbox');
  const imgEl   = document.getElementById('lb-img');
  const closeBtn = document.getElementById('lb-close');
  const prevBtn  = document.getElementById('lb-prev');
  const nextBtn  = document.getElementById('lb-next');
  const counter  = document.getElementById('lb-counter');
  const items    = [...document.querySelectorAll('.gal-btn[data-src]')];
  if (!dialog || !items.length) return;

  let cur = 0, trigger = null;

  function show(i) {
    cur = i;
    const item = items[i];
    imgEl.src = item.dataset.src;
    imgEl.alt = item.querySelector('img')?.alt || '';
    if (counter) counter.textContent = `${i + 1} / ${items.length}`;
  }
  function openLightbox(i, el) {
    trigger = el; show(i);
    dialog.showModal();
    closeBtn.focus();
    document.body.style.overflow = 'hidden';
  }
  function closeLightbox() {
    dialog.close();
    document.body.style.overflow = '';
    trigger?.focus();
  }

  items.forEach((item, i) => item.addEventListener('click', () => openLightbox(parseInt(item.dataset.index ?? i), item)));
  closeBtn.addEventListener('click', closeLightbox);
  prevBtn.addEventListener('click', () => show((cur - 1 + items.length) % items.length));
  nextBtn.addEventListener('click', () => show((cur + 1) % items.length));

  dialog.addEventListener('keydown', e => {
    if (e.key === 'ArrowLeft') prevBtn.click();
    if (e.key === 'ArrowRight') nextBtn.click();
    if (e.key === 'Escape') closeLightbox();
  });
  dialog.addEventListener('click', e => { if (e.target === dialog) closeLightbox(); });
}

/* ── CONTACT FORM → WHATSAPP ────────────────────────────────── */
function initContactForm() {
  const form = document.getElementById('contact-form');
  if (!form) return;

  function errFor(id, msg) {
    const el = form.querySelector(`#err-${id}`);
    const inp = form.querySelector(`#c${id}`);
    if (el) el.textContent = msg;
    inp?.classList.toggle('invalid', !!msg);
  }

  function clearErrors() {
    form.querySelectorAll('.cform-err').forEach(e => (e.textContent = ''));
    form.querySelectorAll('input, textarea').forEach(e => e.classList.remove('invalid'));
  }

  form.addEventListener('submit', e => {
    e.preventDefault();
    clearErrors();
    const name = form.querySelector('#cn')?.value.trim();
    const msg  = form.querySelector('#cm')?.value.trim();
    let ok = true;
    if (!name) { errFor('n', 'Por favor ingresa tu nombre.'); ok = false; }
    if (!msg)  { errFor('m', 'Por favor escribe tu mensaje.'); ok = false; }
    if (!ok) { form.querySelector('.invalid')?.focus(); return; }

    const phone   = form.querySelector('#cp')?.value.trim() || '';
    const subject = form.querySelector('#cs')?.value || '';
    let text = `Hola, soy *${name}*.`;
    if (subject) text += ` ${subject}.`;
    text += ` ${msg}`;
    if (phone) text += ` Mi contacto: ${phone}.`;

    // Mostrar popup para elegir sede
    if (openWaPopup) {
      openWaPopup(text);
      setTimeout(() => form.reset(), 300);
    }
  });

  // Validación en tiempo real al salir del campo
  form.querySelector('#cn')?.addEventListener('blur', function() {
    errFor('n', this.value.trim() ? '' : 'Por favor ingresa tu nombre.');
  });
  form.querySelector('#cm')?.addEventListener('blur', function() {
    errFor('m', this.value.trim() ? '' : 'Por favor escribe tu mensaje.');
  });
}

/* ── WHATSAPP POPUP (SELECTOR DE SEDE) ──────────────────────── */
function initWaPopup() {
  const popup    = document.getElementById('wa-popup');
  const closeBtn = document.getElementById('wa-popup-close');
  if (!popup) return;

  const options = [...popup.querySelectorAll('.wa-popup-option')];
  let pendingText = 'Hola, me interesa el hospedaje. ¿Me pueden ayudar?';

  function show(text) {
    if (text) pendingText = text;
    options.forEach(opt => {
      opt.href = `${opt.dataset.waBase}?text=${encodeURIComponent(pendingText)}`;
    });
    popup.hidden = false;
    closeBtn.focus();
  }

  function hide() {
    popup.hidden = true;
  }

  // Expose so initContactForm can call it
  openWaPopup = show;

  // All [data-wa-popup] triggers
  document.querySelectorAll('[data-wa-popup]').forEach(trigger => {
    trigger.addEventListener('click', e => {
      e.preventDefault();
      // If popup is already open and same trigger, close it (toggle)
      if (!popup.hidden) { hide(); return; }
      show(trigger.dataset.waText || pendingText);
    });
  });

  closeBtn.addEventListener('click', hide);

  // Close on Escape
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && !popup.hidden) hide();
  });

  // Close when clicking outside
  document.addEventListener('click', e => {
    if (popup.hidden) return;
    if (!popup.contains(e.target) && !e.target.closest('[data-wa-popup]')) hide();
  });

  // Close popup after option click (after WA opens)
  options.forEach(opt => opt.addEventListener('click', () => setTimeout(hide, 150)));
}

/* ── FAQ ACCORDION con animación suave ──────────────────────── */
function initFaqAccordion() {
  const items = [...document.querySelectorAll('.faq-item')];
  if (!items.length) return;

  function closeItem(item) {
    const body = item.querySelector('.faq-a');
    body.style.maxHeight     = body.scrollHeight + 'px';
    body.style.paddingBottom = '0';
    requestAnimationFrame(() => {
      body.style.maxHeight = '0';
      body.addEventListener('transitionend', () => {
        item.removeAttribute('open');
        body.style.maxHeight     = '';
        body.style.paddingBottom = '';
      }, { once: true });
    });
  }

  function openItem(item) {
    items.forEach(other => { if (other !== item && other.open) closeItem(other); });
    item.setAttribute('open', '');
    const body = item.querySelector('.faq-a');
    body.style.maxHeight     = '0';
    body.style.paddingBottom = '0';
    requestAnimationFrame(() => {
      body.style.maxHeight     = body.scrollHeight + 'px';
      body.style.paddingBottom = '1.25rem';
      body.addEventListener('transitionend', () => {
        body.style.maxHeight     = '';
        body.style.paddingBottom = '';
      }, { once: true });
    });
  }

  items.forEach(item => {
    item.querySelector('.faq-q').addEventListener('click', e => {
      e.preventDefault();
      item.open ? closeItem(item) : openItem(item);
    });
  });
}

/* ── STICKY MOBILE BAR (aparece en #nosotros, se oculta al subir) */
function initStickyMobileBar() {
  const bar     = document.querySelector('.mobile-sticky-bar');
  const trigger = document.getElementById('nosotros');
  if (!bar || !trigger) return;

  let unlocked = false;
  let lastY    = window.scrollY;
  let ticking  = false;

  const obs = new IntersectionObserver(([entry]) => {
    if (entry.isIntersecting) {
      unlocked = true;
      lastY    = window.scrollY;
      bar.classList.add('mobile-sticky-bar--visible');
      obs.disconnect();
    }
  }, { threshold: 0.1 });
  obs.observe(trigger);

  window.addEventListener('scroll', () => {
    if (!unlocked || ticking) return;
    ticking = true;
    requestAnimationFrame(() => {
      const y = window.scrollY;
      if (Math.abs(y - lastY) > 5) {
        bar.classList.toggle('mobile-sticky-bar--hidden', y < lastY);
        lastY = y;
      }
      ticking = false;
    });
  }, { passive: true });
}

/* ── MAP TABS (selector de sede en contacto) ────────────────── */
function initMapTabs() {
  const tabs   = [...document.querySelectorAll('.map-tab')];
  const panels = [...document.querySelectorAll('.map-panels [role="tabpanel"]')];
  if (!tabs.length) return;

  tabs.forEach((tab, i) => {
    tab.addEventListener('click', () => {
      tabs.forEach(t => { t.classList.remove('map-tab--active'); t.setAttribute('aria-selected', 'false'); });
      panels.forEach(p => { p.hidden = true; });
      tab.classList.add('map-tab--active');
      tab.setAttribute('aria-selected', 'true');
      panels[i].hidden = false;
    });
  });
}

/* ── SMOOTH SCROLL ──────────────────────────────────────────── */
function initSmoothScroll() {
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const header  = document.getElementById('header');

  document.querySelectorAll('a[href^="#"]').forEach(a => {
    a.addEventListener('click', e => {
      const href = a.getAttribute('href');
      if (!href || href === '#') return;
      const target = document.querySelector(href);
      if (!target) return;
      e.preventDefault();
      const offset = target.getBoundingClientRect().top + window.scrollY - (header?.offsetHeight || 72);
      window.scrollTo({ top: offset, behavior: reduced ? 'instant' : 'smooth' });
      history.replaceState(null, '', href);
    });
  });
}
