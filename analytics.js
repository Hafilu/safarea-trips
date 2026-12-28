'use strict';

(() => {
  const id = document.currentScript.dataset.measurementId.trim();
  if (!/^G-[A-Z0-9]+$/.test(id) || location.protocol !== 'https:' ||
      ['localhost', '127.0.0.1', '[::1]'].includes(location.hostname) ||
      navigator.globalPrivacyControl || navigator.doNotTrack === '1') return;

  // Respect a previous refusal if the earlier consent prompt was deployed.
  try {
    if (localStorage.getItem('safarea.analytics.v1') === 'declined') return;
  } catch { return; }

  window.dataLayer = window.dataLayer || [];
  function gtag() { window.dataLayer.push(arguments); }

  // Configure storage before loading Google. Never assume a visitor opted in.
  gtag('consent', 'default', {
    analytics_storage: 'denied',
    ad_storage: 'denied',
    ad_user_data: 'denied',
    ad_personalization: 'denied'
  });
  gtag('set', 'ads_data_redaction', true);
  gtag('js', new Date());
  gtag('config', id, {
    page_location: location.origin + location.pathname,
    page_referrer: document.referrer ? new URL(document.referrer).origin : '',
    allow_google_signals: false,
    allow_ad_personalization_signals: false
  });

  const tag = document.createElement('script');
  tag.async = true;
  tag.referrerPolicy = 'origin';
  tag.src = 'https://www.googletagmanager.com/gtag/js?id=' + id;
  document.head.append(tag);
})();
