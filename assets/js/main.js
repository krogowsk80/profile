/* Krzysztof Rogowski — personal site interactions.
   No dependencies. Progressive enhancement only. */
(function () {
  'use strict';

  var docEl = document.documentElement;

  /* ---------- Mobile navigation ---------- */
  var toggle = document.querySelector('[data-nav-toggle]');
  var nav = document.querySelector('[data-nav]');
  var header = document.querySelector('[data-header]');

  function closeNav() {
    if (!toggle || !nav) return;
    toggle.setAttribute('aria-expanded', 'false');
    toggle.setAttribute('aria-label', 'Open menu');
    nav.classList.remove('is-open');
    if (header) header.classList.remove('nav-open');
  }

  if (toggle && nav) {
    toggle.addEventListener('click', function () {
      var isOpen = toggle.getAttribute('aria-expanded') === 'true';
      if (isOpen) {
        closeNav();
      } else {
        toggle.setAttribute('aria-expanded', 'true');
        toggle.setAttribute('aria-label', 'Close menu');
        nav.classList.add('is-open');
        if (header) header.classList.add('nav-open');
      }
    });

    nav.addEventListener('click', function (event) {
      if (event.target.closest('a')) closeNav();
    });

    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') {
        closeNav();
        toggle.focus();
      }
    });

    window.addEventListener('resize', function () {
      if (window.innerWidth > 960) closeNav();
    });
  }

  /* ---------- Header state on scroll ---------- */
  if (header) {
    var onScroll = function () {
      header.classList.toggle('is-scrolled', window.scrollY > 8);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
  }

  /* ---------- Subtle reveal on scroll (respects reduced motion) ---------- */
  var prefersReducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!prefersReducedMotion && 'IntersectionObserver' in window) {
    var revealSelector = [
      '.section-head',
      '.pillar',
      '.pattern-card',
      '.work-card',
      '.post-card',
      '.principle',
      '.timeline-item',
      '.currently-card',
      '.conversation-card',
      '.leadership-card',
      '.contact-card',
      '.contact-panel'
    ].join(',');

    var revealEls = Array.prototype.slice.call(document.querySelectorAll(revealSelector));
    if (revealEls.length) {
      docEl.classList.add('has-reveal');
      var observer = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      }, { rootMargin: '0px 0px -6% 0px', threshold: 0.05 });

      revealEls.forEach(function (el, i) {
        el.classList.add('reveal');
        el.style.setProperty('--reveal-delay', (Math.min(i % 4, 3) * 60) + 'ms');
        observer.observe(el);
      });
    }
  }

  /* ---------- Analytics consent (GA4 loads only after Accept) ---------- */
  var consentBanner = document.querySelector('[data-consent-banner]');
  var consentCurrent = consentBanner ? consentBanner.querySelector('[data-consent-current]') : null;
  var gaScriptTag = document.querySelector('script[data-ga4-id]');
  var gaId = gaScriptTag ? gaScriptTag.getAttribute('data-ga4-id') : '';
  var CONSENT_KEY = 'kr-consent';
  var lastConsentTrigger = null;

  function readConsent() {
    try { return window.localStorage.getItem(CONSENT_KEY); } catch (e) { return null; }
  }

  function writeConsent(value) {
    try { window.localStorage.setItem(CONSENT_KEY, value); } catch (e) {}
  }

  function loadAnalytics() {
    if (!gaId) return;
    window['ga-disable-' + gaId] = false;
    if (window.__krAnalyticsLoaded) return;
    window.__krAnalyticsLoaded = true;
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () { window.dataLayer.push(arguments); };
    window.gtag('js', new Date());
    window.gtag('config', gaId);
    var s = document.createElement('script');
    s.async = true;
    s.src = 'https://www.googletagmanager.com/gtag/js?id=' + encodeURIComponent(gaId);
    document.head.appendChild(s);
  }

  function disableAnalytics() {
    if (!gaId) return;
    window['ga-disable-' + gaId] = true;
    var host = window.location.hostname;
    var domains = ['', '; domain=' + host, '; domain=.' + host];
    document.cookie.split(';').forEach(function (cookie) {
      var name = cookie.split('=')[0].trim();
      if (name.indexOf('_ga') === 0) {
        domains.forEach(function (domain) {
          document.cookie = name + '=; Max-Age=0; path=/' + domain;
        });
      }
    });
  }

  function hideConsentBanner() {
    if (!consentBanner) return;
    consentBanner.hidden = true;
    if (lastConsentTrigger && typeof lastConsentTrigger.focus === 'function') {
      lastConsentTrigger.focus();
    }
    lastConsentTrigger = null;
  }

  function showConsentBanner(trigger) {
    if (!consentBanner) return;
    lastConsentTrigger = trigger || null;
    var current = readConsent();
    if (consentCurrent) {
      consentCurrent.hidden = !current;
      consentCurrent.textContent = current === 'granted'
        ? 'Current setting: accepted.'
        : (current === 'denied' ? 'Current setting: rejected.' : '');
    }
    consentBanner.hidden = false;
  }

  if (consentBanner && gaId) {
    Array.prototype.forEach.call(document.querySelectorAll('[data-consent-choice]'), function (btn) {
      btn.addEventListener('click', function () {
        var choice = btn.getAttribute('data-consent-choice');
        writeConsent(choice);
        if (choice === 'granted') {
          loadAnalytics();
        } else {
          disableAnalytics();
        }
        hideConsentBanner();
      });
    });

    Array.prototype.forEach.call(document.querySelectorAll('[data-consent-open]'), function (btn) {
      btn.addEventListener('click', function () { showConsentBanner(btn); });
    });

    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape' && !consentBanner.hidden && lastConsentTrigger) hideConsentBanner();
    });

    var savedConsent = readConsent();
    if (savedConsent === 'granted') {
      loadAnalytics();
    } else if (savedConsent !== 'denied') {
      showConsentBanner(null);
    }
  }

  /* ---------- Analytics events (GA4) ---------- */
  function sectionOf(el) {
    var section = el.closest('section, header, footer, article');
    if (!section) return 'page';
    return section.id || section.className.split(' ')[0] || section.tagName.toLowerCase();
  }

  function linkText(el) {
    return (el.getAttribute('aria-label') || el.textContent || '').replace(/\s+/g, ' ').trim().slice(0, 80);
  }

  document.addEventListener('click', function (event) {
    var el = event.target.closest('[data-cta], [data-analytics], [data-social]');
    if (!el || typeof window.gtag !== 'function') return;

    var params = {
      link_url: el.getAttribute('href') || '',
      link_text: linkText(el),
      link_location: sectionOf(el)
    };

    if (el.hasAttribute('data-cta')) {
      params.cta_id = el.getAttribute('data-cta');
      window.gtag('event', 'cta_click', params);
      return;
    }

    if (el.hasAttribute('data-analytics')) {
      var name = el.getAttribute('data-analytics');
      if (el.hasAttribute('data-enquiry-type')) params.enquiry_type = el.getAttribute('data-enquiry-type');
      if (el.hasAttribute('data-case-study')) params.case_study = el.getAttribute('data-case-study');
      if (el.hasAttribute('data-insight')) params.insight = el.getAttribute('data-insight');
      window.gtag('event', name, params);
      return;
    }

    if (el.hasAttribute('data-social')) {
      var network = el.getAttribute('data-social');
      if (network === 'linkedin') {
        window.gtag('event', 'linkedin_click', params);
      } else {
        params.network = network;
        window.gtag('event', 'social_click', params);
      }
    }
  });
})();
