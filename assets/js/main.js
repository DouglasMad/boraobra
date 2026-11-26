(function () {
  'use strict';

  var WHATSAPP = '351910072553';
  document.documentElement.classList.remove('no-js');

  // Ano no rodapé
  var ano = document.getElementById('ano');
  if (ano) ano.textContent = new Date().getFullYear();

  // Cabeçalho ao fazer scroll
  var header = document.querySelector('.header');
  function onScroll() { header.classList.toggle('is-scrolled', window.scrollY > 20); }
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  // Menu móvel
  var burger = document.getElementById('burger');
  var nav = document.getElementById('nav');
  function setMenu(open) {
    burger.setAttribute('aria-expanded', String(open));
    burger.setAttribute('aria-label', open ? 'Fechar menu' : 'Abrir menu');
    nav.classList.toggle('is-open', open);
    document.body.classList.toggle('menu-open', open);
  }
  burger.addEventListener('click', function () {
    setMenu(burger.getAttribute('aria-expanded') !== 'true');
  });
  nav.addEventListener('click', function (e) { if (e.target.closest('a')) setMenu(false); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') setMenu(false); });
  window.addEventListener('resize', function () { if (window.innerWidth > 920) setMenu(false); });

  // Animações de entrada
  var revealEls = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        var el = entry.target;
        var siblings = Array.prototype.filter.call(el.parentElement.children, function (c) { return c.classList.contains('reveal'); });
        el.style.transitionDelay = Math.min(siblings.indexOf(el), 6) * 80 + 'ms';
        el.classList.add('is-visible');
        io.unobserve(el);
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    revealEls.forEach(function (el) { io.observe(el); });
  } else {
    revealEls.forEach(function (el) { el.classList.add('is-visible'); });
  }

  // Link ativo no menu
  var links = nav.querySelectorAll('a[href^="#"]:not(.btn)');
  if ('IntersectionObserver' in window) {
    var spy = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        links.forEach(function (a) { a.classList.toggle('is-active', a.getAttribute('href') === '#' + entry.target.id); });
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    links.forEach(function (a) {
      var sec = document.querySelector(a.getAttribute('href'));
      if (sec) spy.observe(sec);
    });
  }

  // ---------- Aviso de cookies / consentimento ----------
  // A escolha fica guardada em localStorage ("bo-consent") durante 6 meses.
  // Para ativar estatísticas no futuro, coloque o código dentro de loadAnalytics():
  // só é executado depois de o visitante clicar em "Aceitar".
  var CONSENT_KEY = 'bo-consent';
  var CONSENT_DAYS = 180;

  function loadAnalytics() {
    // Ex.: inserir aqui o script de estatísticas (Google Analytics, etc.).
  }

  function readConsent() {
    try {
      var c = JSON.parse(localStorage.getItem(CONSENT_KEY));
      if (c && (Date.now() - c.date) / 864e5 < CONSENT_DAYS) return c;
    } catch (e) {}
    return null;
  }

  function saveConsent(analytics) {
    var c = { analytics: analytics, date: Date.now() };
    try { localStorage.setItem(CONSENT_KEY, JSON.stringify(c)); } catch (e) {}
    return c;
  }

  var banner;
  function hideBanner() {
    if (!banner) return;
    banner.classList.remove('is-visible');
    setTimeout(function () { banner.hidden = true; }, 400);
  }
  function showBanner() {
    if (!banner) {
      banner = document.createElement('div');
      banner.className = 'cookie';
      banner.setAttribute('role', 'dialog');
      banner.setAttribute('aria-live', 'polite');
      banner.setAttribute('aria-label', 'Aviso de cookies');
      banner.innerHTML =
        '<div class="cookie__icon" aria-hidden="true">🍪</div>' +
        '<div class="cookie__text">' +
          '<strong>A sua privacidade é importante</strong>' +
          '<p>Usamos apenas o armazenamento essencial para o site funcionar. Se aceitar, poderemos também usar estatísticas anónimas para melhorar o site. ' +
          '<a href="politica-privacidade.html#cookies">Saber mais</a></p>' +
        '</div>' +
        '<div class="cookie__actions">' +
          '<button type="button" class="btn btn--outline btn--sm" data-consent="reject">Recusar</button>' +
          '<button type="button" class="btn btn--primary btn--sm" data-consent="accept">Aceitar</button>' +
        '</div>';
      banner.addEventListener('click', function (e) {
        var b = e.target.closest('[data-consent]');
        if (!b) return;
        var accepted = b.getAttribute('data-consent') === 'accept';
        saveConsent(accepted);
        if (accepted) loadAnalytics();
        hideBanner();
      });
      document.body.appendChild(banner);
    }
    banner.hidden = false;
    requestAnimationFrame(function () { requestAnimationFrame(function () { banner.classList.add('is-visible'); }); });
  }

  var consent = readConsent();
  if (consent) { if (consent.analytics) loadAnalytics(); }
  else setTimeout(showBanner, 800);

  document.addEventListener('click', function (e) {
    if (e.target.closest('[data-cookie-settings]')) { e.preventDefault(); showBanner(); }
  });

  // Formulário → WhatsApp
  var form = document.getElementById('form-orcamento');
  if (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var ok = true;
      form.querySelectorAll('[required]').forEach(function (field) {
        var invalid = !field.value.trim();
        field.classList.toggle('is-invalid', invalid);
        if (invalid && ok) { field.focus(); ok = false; }
      });
      if (!ok) return;

      var d = new FormData(form);
      var msg = 'Olá, Bora D\'Obra! Gostaria de pedir um orçamento.\n\n' +
        '*Nome:* ' + d.get('nome').trim() + '\n' +
        (d.get('local').trim() ? '*Localidade:* ' + d.get('local').trim() + '\n' : '') +
        '*Serviço:* ' + d.get('servico') + '\n' +
        '*Descrição:* ' + d.get('mensagem').trim();

      window.open('https://wa.me/' + WHATSAPP + '?text=' + encodeURIComponent(msg), '_blank', 'noopener');
    });
    form.addEventListener('input', function (e) {
      if (e.target.classList.contains('is-invalid') && e.target.value.trim()) e.target.classList.remove('is-invalid');
    });
  }
})();
