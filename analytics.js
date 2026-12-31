'use strict';

(() => {
  const id = document.currentScript.dataset.measurementId.trim();
  if (!/^G-[A-Z0-9]+$/.test(id) || location.protocol !== 'https:' ||
      !['www.safareatrips.com', 'safareatrips.com'].includes(location.hostname)) return;

  const key = 'safarea.analytics.v1';
  const button = document.getElementById('analytics-toggle');
  const status = document.getElementById('analytics-status');
  const blocked = navigator.globalPrivacyControl || navigator.doNotTrack === '1';
  const disable = 'ga-disable-' + id;
  let started = false;

  function preference() {
    try { return localStorage.getItem(key); } catch { return 'declined'; }
  }

  function gtag() { window.dataLayer.push(arguments); }

  function start() {
    window[disable] = false;
    if (started) return;
    started = true;
    window.dataLayer = window.dataLayer || [];

    // Keep the standard GA4 storage default elsewhere. Never mark a visit as an opt-in.
    gtag('consent', 'default', {
      analytics_storage: 'denied',
      // EEA, United Kingdom and Switzerland
      region: [
        'AT', 'BE', 'BG', 'HR', 'CY', 'CZ', 'DK', 'EE', 'FI', 'FR',
        'DE', 'GR', 'HU', 'IS', 'IE', 'IT', 'LV', 'LI', 'LT', 'LU',
        'MT', 'NL', 'NO', 'PL', 'PT', 'RO', 'SK', 'SI', 'ES', 'SE',
        'GB', 'CH'
      ]
    });
    gtag('consent', 'default', {
      ad_storage: 'denied',
      ad_user_data: 'denied',
      ad_personalization: 'denied'
    });
    gtag('set', 'ads_data_redaction', true);
    gtag('js', new Date());
    gtag('config', id, {
      page_location: location.origin + location.pathname,
      page_referrer: document.referrer ? new URL(document.referrer).origin : '',
      cookie_domain: 'safareatrips.com',
      cookie_expires: 90 * 86400,
      cookie_update: false,
      allow_google_signals: false,
      allow_ad_personalization_signals: false
    });

    const tag = document.createElement('script');
    tag.async = true;
    tag.referrerPolicy = 'origin';
    tag.src = 'https://www.googletagmanager.com/gtag/js?id=' + id;
    document.head.append(tag);
  }

  function stop() {
    window[disable] = true;
    for (const name of ['_ga', '_ga_' + id.slice(2)]) {
      document.cookie = name + '=; Max-Age=0; Path=/; Domain=safareatrips.com; Secure';
      document.cookie = name + '=; Max-Age=0; Path=/; Secure';
    }
  }

  function apply(choice) {
    if (blocked || choice === 'declined') stop();
    else start();
    if (button) {
      button.hidden = Boolean(blocked);
      button.textContent = window[disable] ? 'Restore default analytics settings' : 'Turn off Google Analytics';
    }
    if (status) status.textContent = blocked ? 'Analytics is off to respect your browser settings.' :
      window[disable] ? 'Analytics is off in this browser.' : '';
  }

  button?.addEventListener('click', () => {
    try {
      if (window[disable]) localStorage.removeItem(key);
      else localStorage.setItem(key, 'declined');
      apply(preference());
    } catch {
      apply('declined');
      if (status) status.textContent = 'Analytics is off for this page. This browser could not save your choice.';
    }
  });
  window.addEventListener('storage', event => {
    if (event.key === key || event.key === null) apply(preference());
  });
  apply(preference());
})();
