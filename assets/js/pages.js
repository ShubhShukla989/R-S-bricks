(function () {
  'use strict';

  var root = document.documentElement;
  var reduceQuery = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : null;

  function prefersReduced() {
    return Boolean(reduceQuery && reduceQuery.matches);
  }

  function all(selector, scope) {
    return Array.prototype.slice.call((scope || document).querySelectorAll(selector));
  }

  if (!prefersReduced()) root.classList.add('pg-motion');

  var reveals = all('.pg-reveal');
  if (reveals.length) {
    if (prefersReduced() || !('IntersectionObserver' in window)) {
      reveals.forEach(function (el) { el.classList.add('is-in'); });
    } else {
      var revealObserver = new IntersectionObserver(function (entries, observer) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          entry.target.classList.add('is-in');
          observer.unobserve(entry.target);
        });
      }, { rootMargin: '0px 0px -8% 0px', threshold: 0.06 });
      reveals.forEach(function (el) { revealObserver.observe(el); });
    }
  }

  var productTabs = all('.pl-tab');
  var productPanels = all('.pl-panel');

  function selectProduct(key) {
    productTabs.forEach(function (tab) {
      var on = tab.dataset.pl === key;
      tab.classList.toggle('is-active', on);
      tab.setAttribute('aria-selected', on ? 'true' : 'false');
      tab.tabIndex = on ? 0 : -1;
    });
    productPanels.forEach(function (panel) {
      var on = panel.dataset.pl === key;
      panel.classList.toggle('is-active', on);
      panel.hidden = !on;
    });
  }

  if (productTabs.length && productPanels.length) {
    productTabs.forEach(function (tab, i) {
      tab.addEventListener('click', function () { selectProduct(tab.dataset.pl); });
      tab.addEventListener('pointerenter', function (e) {
        if (e.pointerType === 'touch') return;
        selectProduct(tab.dataset.pl);
      });
      tab.addEventListener('keydown', function (e) {
        var next = null;
        if (e.key === 'ArrowDown' || e.key === 'ArrowRight') next = (i + 1) % productTabs.length;
        else if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') next = (i - 1 + productTabs.length) % productTabs.length;
        else if (e.key === 'Home') next = 0;
        else if (e.key === 'End') next = productTabs.length - 1;
        if (next === null) return;
        e.preventDefault();
        productTabs[next].focus();
        selectProduct(productTabs[next].dataset.pl);
      });
    });
  }

  var productJumps = all('[data-pl-jump]');
  if (productTabs.length && productJumps.length) {
    productJumps.forEach(function (link) {
      link.addEventListener('click', function (e) {
        var key = link.dataset.plJump;
        if (!key) return;
        e.preventDefault();
        selectProduct(key);
        var library = document.getElementById('catalogue');
        if (library) {
          library.scrollIntoView({
            behavior: prefersReduced() ? 'auto' : 'smooth',
            block: 'start'
          });
        }
      });
    });
  }

  var appTabs = all('.ap-tab');
  var appPanels = all('.ap-panel');

  function selectApp(key) {
    appTabs.forEach(function (tab) {
      var on = tab.dataset.ap === key;
      tab.classList.toggle('is-active', on);
      tab.setAttribute('aria-selected', on ? 'true' : 'false');
      tab.tabIndex = on ? 0 : -1;
    });
    appPanels.forEach(function (panel) {
      var on = panel.dataset.ap === key;
      panel.classList.toggle('is-active', on);
      panel.hidden = !on;
    });
  }

  if (appTabs.length && appPanels.length) {
    appTabs.forEach(function (tab, i) {
      tab.addEventListener('click', function () { selectApp(tab.dataset.ap); });
      tab.addEventListener('keydown', function (e) {
        var next = null;
        if (e.key === 'ArrowDown' || e.key === 'ArrowRight') next = (i + 1) % appTabs.length;
        else if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') next = (i - 1 + appTabs.length) % appTabs.length;
        else if (e.key === 'Home') next = 0;
        else if (e.key === 'End') next = appTabs.length - 1;
        if (next === null) return;
        e.preventDefault();
        appTabs[next].focus();
        selectApp(appTabs[next].dataset.ap);
      });
    });
  }

  var prTabs = all('.pr-tab');
  var prSlabs = all('.pr-slab');
  var prReadout = document.getElementById('pr-readout');
  var prKicker = document.getElementById('pr-readout-kicker');
  var prThickness = document.getElementById('pr-readout-thickness');
  var prUnit = document.getElementById('pr-readout-unit');
  var prTitle = document.getElementById('pr-readout-title');
  var prDesc = document.getElementById('pr-readout-desc');
  var prRole = document.getElementById('pr-readout-role');

  function selectLayer(key) {
    var activeTab = null;
    prTabs.forEach(function (tab) {
      var on = tab.dataset.prLayer === key;
      tab.classList.toggle('is-active', on);
      tab.setAttribute('aria-selected', on ? 'true' : 'false');
      tab.tabIndex = on ? 0 : -1;
      if (on) activeTab = tab;
    });
    prSlabs.forEach(function (slab) {
      var on = slab.dataset.prLayer === key;
      slab.classList.toggle('is-active', on);
      slab.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
    if (!activeTab) return;
    if (prReadout && activeTab.id) prReadout.setAttribute('aria-labelledby', activeTab.id);
    if (prKicker) prKicker.textContent = activeTab.dataset.prKicker || '';
    if (prThickness) prThickness.textContent = activeTab.dataset.prThickness || '';
    if (prUnit) {
      var unit = activeTab.dataset.prUnit || '';
      prUnit.textContent = unit;
      if (prUnit.parentElement) prUnit.parentElement.hidden = !unit;
    }
    if (prTitle) prTitle.textContent = activeTab.dataset.prTitle || '';
    if (prDesc) prDesc.textContent = activeTab.dataset.prDesc || '';
    if (prRole) prRole.textContent = activeTab.dataset.prRole || '';
  }

  if (prTabs.length) {
    prTabs.forEach(function (tab, i) {
      tab.addEventListener('click', function () { selectLayer(tab.dataset.prLayer); });
      tab.addEventListener('keydown', function (e) {
        var next = null;
        if (e.key === 'ArrowDown' || e.key === 'ArrowRight') next = (i + 1) % prTabs.length;
        else if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') next = (i - 1 + prTabs.length) % prTabs.length;
        else if (e.key === 'Home') next = 0;
        else if (e.key === 'End') next = prTabs.length - 1;
        if (next === null) return;
        e.preventDefault();
        prTabs[next].focus();
        selectLayer(prTabs[next].dataset.prLayer);
      });
    });
    prSlabs.forEach(function (slab) {
      slab.addEventListener('click', function () { selectLayer(slab.dataset.prLayer); });
    });
  }

  var capLinks = all('.cp-rail-link');
  var capChapters = all('.cp-chapter');
  var capCurrent = '';

  function setCapCurrent(id) {
    if (!id || id === capCurrent) return;
    capCurrent = id;
    capLinks.forEach(function (link) {
      var on = link.getAttribute('href') === '#' + id;
      link.classList.toggle('is-active', on);
      if (on) link.setAttribute('aria-current', 'true');
      else link.removeAttribute('aria-current');
    });
  }

  function updateCapSpy() {
    if (!capChapters.length) return;
    var marker = window.innerHeight * 0.46;
    var current = capChapters[0];
    capChapters.forEach(function (chapter) {
      if (chapter.getBoundingClientRect().top <= marker) current = chapter;
    });
    setCapCurrent(current.id);
  }

  var valueRows = all('.vl-row');
  var valueNum = document.getElementById('vl-current-num');
  var valueLabel = document.getElementById('vl-current-label');
  var valueDots = all('.vl-dot');
  var valueCurrent = -1;

  function setValueCurrent(index) {
    if (index === valueCurrent || !valueRows[index]) return;
    valueCurrent = index;
    valueRows.forEach(function (row, i) {
      row.classList.toggle('is-current', i === index);
    });
    valueDots.forEach(function (dot, i) {
      dot.classList.toggle('is-on', i === index);
    });
    if (valueNum) valueNum.textContent = valueRows[index].dataset.vlIndex || ('0' + (index + 1));
    if (valueLabel) valueLabel.textContent = valueRows[index].dataset.vlTitle || '';
  }

  function updateValues() {
    if (!valueRows.length) return;
    var marker = window.innerHeight * 0.46;
    var current = 0;
    valueRows.forEach(function (row, i) {
      if (row.getBoundingClientRect().top <= marker) current = i;
    });
    setValueCurrent(current);
  }

  var parallaxItems = all('[data-pg-parallax]');

  function updateParallax() {
    if (!parallaxItems.length) return;
    if (prefersReduced()) {
      parallaxItems.forEach(function (el) { el.style.removeProperty('--pg-parallax'); });
      return;
    }
    var vh = window.innerHeight || 1;
    parallaxItems.forEach(function (el) {
      var rect = el.getBoundingClientRect();
      if (rect.bottom < -140 || rect.top > vh + 140) return;
      var speed = parseFloat(el.dataset.pgParallax) || 0.08;
      var offset = ((rect.top + rect.height / 2) - vh / 2) * speed * -1;
      var max = Math.min(70, Math.abs(speed) * 360);
      offset = Math.max(-max, Math.min(max, offset));
      el.style.setProperty('--pg-parallax', offset.toFixed(1) + 'px');
    });
  }

  var wyItems = all('.wy-item');

  function syncAccordion(item, open) {
    var trigger = item.querySelector('.wy-trigger');
    var panel = item.querySelector('.wy-panel');
    if (!trigger || !panel) return;
    item.classList.toggle('is-open', open);
    trigger.setAttribute('aria-expanded', open ? 'true' : 'false');
    panel.inert = !open;
    if (open) panel.removeAttribute('aria-hidden');
    else panel.setAttribute('aria-hidden', 'true');
  }

  wyItems.forEach(function (item) {
    var trigger = item.querySelector('.wy-trigger');
    if (!trigger) return;
    syncAccordion(item, item.classList.contains('is-open'));
    trigger.addEventListener('click', function () {
      var shouldOpen = !item.classList.contains('is-open');
      wyItems.forEach(function (other) {
        syncAccordion(other, other === item && shouldOpen);
      });
    });
  });

  var pickButtons = all('.ct-pick');
  var requirementSelect = document.getElementById('f-requirement');

  function syncPicks(value) {
    pickButtons.forEach(function (button) {
      var on = button.dataset.ctPick === value;
      button.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
  }

  if (pickButtons.length && requirementSelect) {
    pickButtons.forEach(function (button) {
      button.addEventListener('click', function () {
        requirementSelect.value = button.dataset.ctPick || '';
        syncPicks(requirementSelect.value);
        requirementSelect.dispatchEvent(new Event('change', { bubbles: true }));
      });
    });
    requirementSelect.addEventListener('change', function () {
      syncPicks(requirementSelect.value);
    });
    syncPicks(requirementSelect.value);
  }

  var ticking = false;

  function runScrollTasks() {
    ticking = false;
    updateParallax();
    updateCapSpy();
    updateValues();
  }

  function requestScrollTasks() {
    if (ticking) return;
    ticking = true;
    window.requestAnimationFrame(runScrollTasks);
  }

  window.addEventListener('scroll', requestScrollTasks, { passive: true });
  window.addEventListener('resize', requestScrollTasks);
  window.addEventListener('load', requestScrollTasks);
  runScrollTasks();
})();
