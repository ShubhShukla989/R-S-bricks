(function () {
  'use strict';

  var $ = function (sel, ctx) { return (ctx || document).querySelector(sel); };
  var $$ = function (sel, ctx) { return Array.prototype.slice.call((ctx || document).querySelectorAll(sel)); };

  /* ---------------- header state ---------------- */
  var header = $('#site-header');
  function onScroll() {
    if (!header) return;
    header.classList.toggle('is-scrolled', window.scrollY > 24);
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ---------------- motion & effects ---------------- */
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------------- hero background slideshow ---------------- */
  var heroSlides = $$('.home-hero-slide');
  if (heroSlides.length > 1 && !reduceMotion) {
    var heroSlideIndex = 0;
    window.setInterval(function () {
      if (document.hidden) return;
      heroSlides[heroSlideIndex].classList.remove('is-active');
      heroSlideIndex = (heroSlideIndex + 1) % heroSlides.length;
      heroSlides[heroSlideIndex].classList.add('is-active');
    }, 5500);
  }

  if (!reduceMotion) {
    document.documentElement.classList.add('motion-ready');

    var progress = document.createElement('div');
    progress.className = 'scroll-progress';
    progress.setAttribute('aria-hidden', 'true');
    progress.appendChild(document.createElement('span'));
    document.body.appendChild(progress);
    var progressBar = progress.firstChild;

    var scrollTicking = false;
    function updateScrollEffects() {
      var doc = document.documentElement;
      var max = doc.scrollHeight - window.innerHeight;
      var y = window.scrollY || doc.scrollTop || 0;
      var ratio = max > 0 ? Math.min(y / max, 1) : 0;
      progressBar.style.transform = 'scaleX(' + ratio.toFixed(4) + ')';
      if (document.body.classList.contains('home')) {
        doc.style.setProperty('--hero-shift', Math.min(y * 0.14, 80).toFixed(1) + 'px');
        doc.style.setProperty('--hero-bg-shift', Math.min(y * 0.09, 60).toFixed(1) + 'px');
        doc.style.setProperty('--hero-fade', Math.max(1 - y / 760, 0.12).toFixed(3));
      }
      scrollTicking = false;
    }
    function onMotionScroll() {
      if (scrollTicking) return;
      scrollTicking = true;
      window.requestAnimationFrame(updateScrollEffects);
    }
    window.addEventListener('scroll', onMotionScroll, { passive: true });
    window.addEventListener('resize', onMotionScroll, { passive: true });
    updateScrollEffects();

    var motionItems = [];
    [
      ['.stats li', 90],
      ['.contact-list li', 60],
      ['.direct-list li', 60]
    ].forEach(function (group) {
      $$(group[0]).forEach(function (el, i) {
        el.classList.add('motion-item');
        el.style.setProperty('--md', (Math.min(i, 6) * group[1]) + 'ms');
        motionItems.push(el);
      });
    });

    $$('.footer-brand, .footer-cols .footer-col, .footer-bottom').forEach(function (el, i) {
      el.classList.add('motion-item');
      el.style.setProperty('--md', (i * 80) + 'ms');
      motionItems.push(el);
    });

    function countUp(el) {
      var node = null;
      for (var i = 0; i < el.childNodes.length; i++) {
        if (el.childNodes[i].nodeType === 3 && el.childNodes[i].nodeValue.trim()) {
          node = el.childNodes[i];
          break;
        }
      }
      if (!node) return;
      var raw = node.nodeValue.trim();
      if (!/^\d{1,2}$/.test(raw)) return;
      var target = parseInt(raw, 10);
      var padded = raw.length > 1 && raw.charAt(0) === '0';
      var started = null;
      var duration = 1100;
      function step(now) {
        if (started === null) started = now;
        var p = Math.min((now - started) / duration, 1);
        var eased = 1 - Math.pow(1 - p, 3);
        var value = Math.round(target * eased);
        node.nodeValue = padded ? ('0' + value).slice(-2) : String(value);
        if (p < 1) window.requestAnimationFrame(step);
      }
      window.requestAnimationFrame(step);
    }

    var observed = $$('.reveal, .section-head, .footer-giant').concat(motionItems);
    if ('IntersectionObserver' in window) {
      var revealObserver = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          entry.target.classList.add('is-visible');
          revealObserver.unobserve(entry.target);
        });
      }, { threshold: 0.12, rootMargin: '0px 0px -8% 0px' });
      observed.forEach(function (el) { revealObserver.observe(el); });
    } else {
      observed.forEach(function (el) { el.classList.add('is-visible'); });
    }

    var stats = $('.stats');
    if (stats && 'IntersectionObserver' in window) {
      var counted = false;
      var statsObserver = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting || counted) return;
          counted = true;
          $$('.stat-num', stats).forEach(function (num) { countUp(num); });
          statsObserver.disconnect();
        });
      }, { threshold: 0.45 });
      statsObserver.observe(stats);
    }

    $$('.section--dark, .cta-band, .site-footer').forEach(function (section) {
      section.addEventListener('pointermove', function (e) {
        var rect = section.getBoundingClientRect();
        section.style.setProperty('--mx', ((e.clientX - rect.left) / rect.width * 100).toFixed(1) + '%');
        section.style.setProperty('--my', ((e.clientY - rect.top) / rect.height * 100).toFixed(1) + '%');
      }, { passive: true });
    });
  }

  /* ---------------- mobile menu ---------------- */
  var menuBtn = $('#menu-btn');
  var mobileMenu = $('#mobile-menu');

  function setMenu(open) {
    if (!menuBtn || !mobileMenu) return;
    menuBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
    menuBtn.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    mobileMenu.classList.toggle('is-open', open);
    mobileMenu.setAttribute('aria-hidden', open ? 'false' : 'true');
    document.body.classList.toggle('menu-open', open);
  }

  if (menuBtn && mobileMenu) {
    menuBtn.addEventListener('click', function () {
      setMenu(menuBtn.getAttribute('aria-expanded') !== 'true');
    });
    $$('a', mobileMenu).forEach(function (link) {
      link.addEventListener('click', function () { setMenu(false); });
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && menuBtn.getAttribute('aria-expanded') === 'true') {
        setMenu(false);
        menuBtn.focus();
      }
    });
    window.addEventListener('resize', function () {
      if (window.innerWidth > 960) setMenu(false);
    });
  }

  /* ---------------- "More" nav dropdown ---------------- */
  var more = $('.nav-more');
  var moreBtn = $('#nav-more-btn');

  function setMore(open) {
    if (!more || !moreBtn) return;
    more.classList.toggle('is-open', open);
    moreBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
  }

  if (more && moreBtn) {
    moreBtn.addEventListener('click', function (e) {
      e.stopPropagation();
      setMore(moreBtn.getAttribute('aria-expanded') !== 'true');
    });
    document.addEventListener('click', function (e) {
      if (!more.contains(e.target)) setMore(false);
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && more.classList.contains('is-open')) {
        setMore(false);
        moreBtn.focus();
      }
    });
    $$('a', more).forEach(function (link) {
      link.addEventListener('click', function () { setMore(false); });
    });
  }

  /* ---------------- product category tabs ---------------- */
  var catTabs = $$('.cat-btn');
  var catPanels = $$('.cat-panel');

  function selectCategory(key) {
    catTabs.forEach(function (tab) {
      var on = tab.dataset.cat === key;
      tab.classList.toggle('is-active', on);
      tab.setAttribute('aria-selected', on ? 'true' : 'false');
      tab.tabIndex = on ? 0 : -1;
    });
    catPanels.forEach(function (panel) {
      var on = panel.dataset.cat === key;
      panel.hidden = !on;
      panel.classList.toggle('is-active', on);
    });
  }

  if (catTabs.length) {
    catTabs.forEach(function (tab, i) {
      tab.addEventListener('click', function () { selectCategory(tab.dataset.cat); });
      tab.addEventListener('pointerenter', function (e) {
        if (e.pointerType === 'touch') return;
        selectCategory(tab.dataset.cat);
      });
      tab.addEventListener('keydown', function (e) {
        var next = null;
        if (e.key === 'ArrowDown' || e.key === 'ArrowRight') next = (i + 1) % catTabs.length;
        else if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') next = (i - 1 + catTabs.length) % catTabs.length;
        else if (e.key === 'Home') next = 0;
        else if (e.key === 'End') next = catTabs.length - 1;
        if (next === null) return;
        e.preventDefault();
        catTabs[next].focus();
        selectCategory(catTabs[next].dataset.cat);
      });
    });
  }

  /* ---------------- pavement build-up layers ---------------- */
  var layerData = {
    a: {
      eyebrow: 'Layer A — Surface',
      title: 'Paver Block',
      desc: 'The visible, load-bearing layer — vibro-compacted paver blocks chosen in shape, colour and thickness.'
    },
    b: {
      eyebrow: 'Layer B — Setting',
      title: 'Bedding Sand',
      desc: 'A screeded sand bed that levels the surface and lets every block seat evenly — no rocking, no uneven joints.'
    },
    c: {
      eyebrow: 'Layer C — Load',
      title: 'Base Course',
      desc: 'Crushed aggregate compacted beneath the bed to spread traffic loads and keep the pavement stable over time.'
    },
    d: {
      eyebrow: 'Layer D — Ground',
      title: 'Subgrade',
      desc: 'Prepared, compacted soil that drains and carries the whole build-up without settling.'
    }
  };
  var layerTabs = $$('.layer-tab');
  var layerGroups = $$('.schematic-svg .layer');
  var layerEyebrow = $('#layer-eyebrow');
  var layerTitle = $('#layer-title');
  var layerDesc = $('#layer-desc');

  function selectLayer(key) {
    var data = layerData[key];
    if (!data) return;
    layerTabs.forEach(function (tab) {
      var on = tab.dataset.layer === key;
      tab.classList.toggle('is-active', on);
      tab.setAttribute('aria-selected', on ? 'true' : 'false');
      tab.tabIndex = on ? 0 : -1;
    });
    layerGroups.forEach(function (group) {
      group.classList.toggle('is-active', group.dataset.layer === key);
    });
    if (layerEyebrow) layerEyebrow.textContent = data.eyebrow;
    if (layerTitle) layerTitle.textContent = data.title;
    if (layerDesc) layerDesc.textContent = data.desc;
  }

  function hoverSelect(el, key) {
    el.addEventListener('pointerenter', function (e) {
      if (e.pointerType === 'touch') return;
      selectLayer(key);
    });
  }

  if (layerTabs.length) {
    layerTabs.forEach(function (tab, i) {
      tab.addEventListener('click', function () { selectLayer(tab.dataset.layer); });
      tab.addEventListener('keydown', function (e) {
        var next = null;
        if (e.key === 'ArrowDown' || e.key === 'ArrowRight') next = (i + 1) % layerTabs.length;
        else if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') next = (i - 1 + layerTabs.length) % layerTabs.length;
        else if (e.key === 'Home') next = 0;
        else if (e.key === 'End') next = layerTabs.length - 1;
        if (next === null) return;
        e.preventDefault();
        layerTabs[next].focus();
        selectLayer(layerTabs[next].dataset.layer);
      });
      hoverSelect(tab, tab.dataset.layer);
    });
  }

  layerGroups.forEach(function (group) {
    group.addEventListener('click', function () { selectLayer(group.dataset.layer); });
    hoverSelect(group, group.dataset.layer);
  });

  /* ---------------- "Watch Video" film modal ---------------- */
  var filmOpen = $('#film-open');
  var filmDialog = $('#film-dialog');
  var filmClose = $('#film-close');

  function closeFilm() {
    if (!filmDialog) return;
    if (typeof filmDialog.close === 'function') filmDialog.close();
    else filmDialog.removeAttribute('open');
  }

  if (filmOpen && filmDialog) {
    filmOpen.addEventListener('click', function () {
      if (typeof filmDialog.showModal === 'function') {
        filmDialog.showModal();
        document.body.classList.add('film-open');
      } else {
        filmDialog.setAttribute('open', '');
      }
    });
    if (filmClose) filmClose.addEventListener('click', closeFilm);
    filmDialog.addEventListener('click', function (e) {
      if (e.target === filmDialog) closeFilm();
    });
    filmDialog.addEventListener('close', function () {
      document.body.classList.remove('film-open');
      filmOpen.focus();
    });
  }

  /* ---------------- enquiry form -> WhatsApp ---------------- */
  var form = $('#enquiry-form');
  var statusEl = $('#form-status');
  var WA_NUMBER = '918452876623';

  function fieldWrap(input) { return input.closest('.field'); }

  function setError(input, message) {
    var wrap = fieldWrap(input);
    if (!wrap) return;
    var err = $('.field-err', wrap);
    wrap.classList.toggle('is-invalid', Boolean(message));
    input.setAttribute('aria-invalid', message ? 'true' : 'false');
    if (err) err.textContent = message || '';
  }

  function validate() {
    var errors = [];
    var name = $('#f-name');
    var phone = $('#f-phone');
    var email = $('#f-email');
    var requirement = $('#f-requirement');
    var details = $('#f-details');

    if (!name.value.trim() || name.value.trim().length < 2) {
      setError(name, 'Please enter your name.');
      errors.push(name);
    } else setError(name, '');

    var digits = phone.value.replace(/\D/g, '');
    if (digits.length < 10 || digits.length > 13) {
      setError(phone, 'Enter a valid phone number (10 digits).');
      errors.push(phone);
    } else setError(phone, '');

    if (email.value.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value.trim())) {
      setError(email, 'Enter a valid email address.');
      errors.push(email);
    } else setError(email, '');

    if (!requirement.value) {
      setError(requirement, 'Please select a requirement.');
      errors.push(requirement);
    } else setError(requirement, '');

    if (details.value.trim().length < 5) {
      setError(details, 'Tell us a little about the requirement.');
      errors.push(details);
    } else setError(details, '');

    return errors;
  }

  if (form) {
    ['f-name', 'f-phone', 'f-email', 'f-company', 'f-requirement', 'f-details'].forEach(function (id) {
      var input = document.getElementById(id);
      if (!input) return;
      var clear = function () {
        if (fieldWrap(input) && fieldWrap(input).classList.contains('is-invalid')) setError(input, '');
        if (statusEl && statusEl.classList.contains('is-error')) {
          statusEl.textContent = '';
          statusEl.classList.remove('is-error');
        }
      };
      input.addEventListener('input', clear);
      input.addEventListener('change', clear);
    });

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var invalid = validate();
      if (invalid.length) {
        invalid[0].focus();
        if (statusEl) {
          statusEl.textContent = 'Please fix the highlighted fields above.';
          statusEl.classList.add('is-error');
        }
        return;
      }

      var lines = [
        'Hello R&S Bricks Manufacturing,',
        '',
        'I have an enquiry from the website:',
        '',
        'Name: ' + $('#f-name').value.trim(),
        'Phone: ' + $('#f-phone').value.trim()
      ];
      var emailVal = $('#f-email').value.trim();
      var companyVal = $('#f-company').value.trim();
      if (emailVal) lines.push('Email: ' + emailVal);
      if (companyVal) lines.push('Company / project: ' + companyVal);
      lines.push('Requirement: ' + $('#f-requirement').value);
      lines.push('Details: ' + $('#f-details').value.trim());

      var url = 'https://wa.me/' + WA_NUMBER + '?text=' + encodeURIComponent(lines.join('\n'));
      var win = window.open(url, '_blank', 'noopener');
      if (statusEl) {
        statusEl.classList.remove('is-error');
        statusEl.textContent = 'Opening WhatsApp with your enquiry… If nothing opens, call +91 84528 76623.';
      }
      if (!win) window.location.href = url;
    });
  }

  /* ---------------- hide SociableKIT widget branding ---------------- */
  function hideSkBranding() {
    $$('.sk-instagram-feed').forEach(function (feed) {
      var roots = [feed];
      if (feed.shadowRoot) roots.push(feed.shadowRoot);
      roots.forEach(function (root) {
        $$('.sk_branding', root).forEach(function (el) {
          if (el.style.getPropertyValue('display') !== 'none' || el.style.getPropertyPriority('display') !== 'important') {
            el.style.setProperty('display', 'none', 'important');
          }
          if (el.getAttribute('aria-hidden') !== 'true') el.setAttribute('aria-hidden', 'true');
        });
      });
      if (feed.shadowRoot && !feed.shadowRoot.__rsBrandWatch) {
        feed.shadowRoot.__rsBrandWatch = true;
        new MutationObserver(hideSkBranding).observe(feed.shadowRoot, {
          childList: true,
          subtree: true,
          attributes: true,
          attributeFilter: ['style', 'class']
        });
      }
    });
  }
  hideSkBranding();
  window.addEventListener('load', hideSkBranding);
  var brandTries = 0;
  var brandTimer = window.setInterval(function () {
    hideSkBranding();
    if (++brandTries > 40) window.clearInterval(brandTimer);
  }, 500);
})();
