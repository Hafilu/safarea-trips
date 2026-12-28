'use strict';

const form = document.querySelector('#trip-form');
const fields = form.elements;
const enquiryTitle = document.getElementById('plan-title');
const defaultTitle = enquiryTitle.textContent;
const enquiry = document.getElementById('enquiry');
const confirmation = document.getElementById('enquiry-success');
const submitError = document.getElementById('enquiry-error');
const sendButton = form.querySelector('button[type="submit"]');
const sendLabel = sendButton.querySelector('span');
const otherHint = document.getElementById('other-hint');
const dismiss = document.querySelector('#dismiss');

for (const dialog of document.querySelectorAll('dialog')) {
  dialog.prepend(dismiss.content.cloneNode(true));
  dialog.addEventListener('click', event => {
    if (event.target !== dialog) return;
    const { left, right, top, bottom } = dialog.getBoundingClientRect();
    if (event.clientX < left || event.clientX > right || event.clientY < top || event.clientY > bottom) {
      dialog.close();
    }
  });
}

function setEarliestDate() {
  const now = new Date();
  fields.date.min = new Date(now - now.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
}

function openPanel(id) {
  const panel = document.getElementById(id);
  document.querySelector('dialog[open]')?.close();
  if (id === 'enquiry') {
    setEarliestDate();
    syncPackageField();
    syncOtherHint();
  }
  panel.showModal();
  panel.scrollTop = 0;
  if (panel.classList.contains('legal')) panel.querySelector('article').scrollTop = 0;
}

document.addEventListener('click', event => {
  const action = event.target.closest('[data-open], [data-close]');
  if (!action) return;
  if (action.hasAttribute('data-close')) {
    action.closest('dialog').close();
    return;
  }
  if (action.dataset.open === 'enquiry' && sendButton.disabled) {
    openPanel('enquiry');
    return;
  }
  if (action.dataset.country) {
    fields.country.value = action.dataset.country;
    fields.tour.value = action.dataset.tour || '';
  }
  if (action.dataset.style) {
    fields.travelStyle.value = action.dataset.style;
    setTravelParty();
  }
  if (action.dataset.open === 'enquiry') {
    const service = action.closest('.service-cell')?.querySelector('h3').textContent;
    form.dataset.service = service || '';
    enquiryTitle.textContent = service || defaultTitle;
  }
  openPanel(action.dataset.open);
});

function syncPackageField() {
  const available = fields.country.value === 'Kazakhstan';
  document.getElementById('package-field').hidden = !available;
  if (!available) fields.tour.value = '';
}
fields.country.addEventListener('change', syncPackageField);

function syncOtherHint() {
  otherHint.hidden = fields.country.value !== 'Other' && fields.travelStyle.value !== 'Other';
}
fields.country.addEventListener('change', syncOtherHint);
fields.travelStyle.addEventListener('change', syncOtherHint);

// Leave a visitor's own party size alone when switching styles.
function setTravelParty() {
  if (fields.group.dataset.edited) return;
  fields.group.value = fields.travelStyle.value === 'Solo travel' ? 1 : 2;
}
fields.group.addEventListener('input', () => { fields.group.dataset.edited = 'true'; });
fields.travelStyle.addEventListener('change', setTravelParty);

function enquiryDetails() {
  const date = new Intl.DateTimeFormat('en-GB', {dateStyle:'long', timeZone:'UTC'}).format(fields.date.valueAsDate);
  return {
    name: fields.guest.value.trim(),
    'WhatsApp number': fields.phone.value.trim(),
    Destination: fields.country.value,
    ...(form.dataset.service && {Service: form.dataset.service}),
    ...(fields.tour.value && {Package: fields.tour.value}),
    ...(fields.travelStyle.value && {'Travel style': fields.travelStyle.value}),
    Travellers: fields.group.value,
    'Preferred date': date,
    message: fields.note.value.trim()
  };
}

const accessKey = fields.access_key.value.trim();
const draftLink = submitError.querySelector('a');
if (!accessKey) sendLabel.textContent = 'Open email draft';

function openDraft() {
  if (!form.reportValidity()) return;
  const body = Object.entries(enquiryDetails()).map(([key, value]) => key + ': ' + value).join('\r\n');
  location.href = draftLink.href + '?subject=' + encodeURIComponent(fields.subject.value) +
    '&body=' + encodeURIComponent(body);
}

draftLink.addEventListener('click', event => {
  event.preventDefault();
  openDraft();
});

fields.phone.addEventListener('input', () => fields.phone.setCustomValidity(''));
form.addEventListener('submit', async event => {
  event.preventDefault();
  if (sendButton.disabled || form.hidden) return;
  setEarliestDate();
  const phone = fields.phone.value.trim();
  if (!/^\+?[\d ().-]+$/.test(phone) || !/^\d{7,15}$/.test(phone.replace(/\D/g, ''))) {
    fields.phone.setCustomValidity('Enter a WhatsApp number with 7 to 15 digits, including the country code.');
  }
  if (!form.reportValidity()) return;
  if (!accessKey) return openDraft();
  const payload = new FormData();
  payload.set('access_key', accessKey);
  payload.set('subject', fields.subject.value);
  if (fields.botcheck.checked) payload.set('botcheck', '1');
  for (const [name, value] of Object.entries(enquiryDetails())) payload.set(name, value);

  submitError.hidden = true;
  for (const control of form.elements) control.disabled = true;
  sendLabel.textContent = 'Sending…';
  form.setAttribute('aria-busy', 'true');
  const controller = new AbortController();
  const slow = setTimeout(() => { sendLabel.textContent = 'Still sending…'; }, 9000);
  const timer = setTimeout(() => controller.abort(), 30000);
  try {
    const response = await fetch(form.action, {
      method: 'POST',
      headers: {Accept:'application/json'},
      body: payload,
      signal: controller.signal
    });
    const result = await response.json();
    if (!response.ok || result.success !== true) {
      throw new Error('Enquiry not confirmed');
    }
    form.reset();
    delete fields.group.dataset.edited;
    delete form.dataset.service;
    syncPackageField();
    syncOtherHint();
    if (enquiry.open) {
      form.hidden = enquiryTitle.hidden = true;
      confirmation.hidden = false;
      enquiry.setAttribute('aria-labelledby', 'thanks-title');
      enquiry.scrollTop = 0;
      document.getElementById('thanks-title').focus({preventScroll:true});
    }
  } catch {
    submitError.hidden = false;
    if (enquiry.open) submitError.scrollIntoView({block:'nearest'});
  } finally {
    clearTimeout(slow);
    clearTimeout(timer);
    form.removeAttribute('aria-busy');
    for (const control of form.elements) control.disabled = false;
    sendLabel.textContent = 'Send enquiry';
  }
});

enquiry.addEventListener('close', () => {
  submitError.hidden = true;
  confirmation.hidden = true;
  form.hidden = enquiryTitle.hidden = false;
  enquiry.setAttribute('aria-labelledby', 'plan-title');
});

const hero = document.querySelector('.hero');
const story = document.querySelector('#story');

// Keep the original header in the sticky hero and show its compact version
// outside the hero's stacking context when the visitor scrolls back up.
function initReturningHeader() {
  const mast = hero.querySelector('.mast');
  const bar = mast.cloneNode(true);
  bar.classList.add('returning');
  bar.inert = true;
  document.body.append(bar);
  let last = window.scrollY;

  function onScroll() {
    const y = Math.max(0, Math.min(window.scrollY, document.documentElement.scrollHeight - innerHeight));
    if (document.querySelector('dialog[open]')) {
      last = y;
      return;
    }
    // Leave a little tolerance for touch jitter and smooth scrolling.
    if (story.getBoundingClientRect().top >= mast.offsetHeight || y === 0) {
      bar.inert = true;
    } else if (bar.inert && y < last) {
      if (last - y < 24) return;
      bar.inert = false;
    } else if (!bar.inert && y > last) {
      if (y - last < 14) return;
      bar.inert = true;
    }
    last = y;
  }
  window.addEventListener('scroll', onScroll, {passive:true});
  window.addEventListener('resize', onScroll);
  bar.querySelector('.brand').addEventListener('click', () => { bar.inert = true; });
}
initReturningHeader();

// Let an oversized hero scroll normally so its controls remain reachable at high zoom.
function fitHero() {
  hero.classList.toggle('over-height', hero.offsetHeight > window.innerHeight + 1);
}
fitHero();
window.addEventListener('resize', fitHero);
if ('ResizeObserver' in window) new ResizeObserver(fitHero).observe(hero);

// Match the CSS scroll animation in browsers without scroll timelines.
if (!CSS.supports('(animation-timeline:scroll(root block)) and (animation-range:0px 100svh)')) {
  const collage = hero.querySelector('.collage');
  const motion = matchMedia('(prefers-reduced-motion: no-preference)');
  let distance = 0;
  let zoom = 0;

  function updateZoom() {
    const progress = Math.max(0, Math.min(1, window.scrollY / distance));
    collage.style.transform = `scale(${1 + zoom * progress})`;
  }

  function syncZoom() {
    window.removeEventListener('scroll', updateZoom);
    if (!motion.matches || hero.classList.contains('over-height')) {
      collage.style.removeProperty('transform');
      return;
    }
    distance = hero.offsetHeight;
    zoom = Number(getComputedStyle(collage).getPropertyValue('--hero-zoom')) - 1;
    window.addEventListener('scroll', updateZoom, {passive:true});
    updateZoom();
  }

  motion.addEventListener('change', syncZoom);
  window.addEventListener('resize', syncZoom);
  if ('ResizeObserver' in window) new ResizeObserver(syncZoom).observe(hero);
  syncZoom();
}

// A sticky control may be in the viewport but covered when tabbing backwards.
hero.addEventListener('focusin', event => {
  if (getComputedStyle(hero).position === 'sticky' &&
      event.target.matches(':focus-visible') &&
      event.target.getBoundingClientRect().bottom > story.getBoundingClientRect().top) {
    window.scrollTo({top:0, behavior:'instant'});
  }
});

// The section stays accessible even if animation support is unavailable.
if ('IntersectionObserver' in window && matchMedia('(prefers-reduced-motion: no-preference)').matches) {
  const reveal = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      entry.target.classList.add('revealed');
      reveal.unobserve(entry.target);
    }
  });
  document.querySelectorAll('.story-intro, .story-gallery').forEach(part => reveal.observe(part));
}

// A horizontal gallery needs its own keyboard stop only on small screens.
const gallery = document.querySelector('.story-gallery');
const smallGallery = matchMedia('(width < 576px)');
function syncGalleryFocus() {
  gallery.tabIndex = smallGallery.matches ? 0 : -1;
}
smallGallery.addEventListener('change', syncGalleryFocus);
syncGalleryFocus();

const numbers = document.querySelector('#numbers');
const allowMotion = matchMedia('(prefers-reduced-motion: no-preference)');

// Keep the final values in the HTML and animate a visual copy only once.
if (allowMotion.matches && 'IntersectionObserver' in window) {
  const counters = new IntersectionObserver(entries => {
    for (const {target, isIntersecting} of entries) {
      if (!isIntersecting) continue;
      counters.unobserve(target);
      const value = target.querySelector('[data-count]');
      const end = Number(value.textContent);
      const display = document.createElement('span');
      display.setAttribute('aria-hidden', 'true');
      value.classList.add('sr-only');
      value.after(display);
      const start = performance.now();
      function count(now) {
        const progress = Math.min(1, (now - start) / 1500);
        if (progress === 1 || !allowMotion.matches) {
          display.remove();
          value.classList.remove('sr-only');
          return;
        }
        const next = String(Math.round(end * (1 - (1 - progress) ** 2)));
        if (display.textContent !== next) display.textContent = next;
        requestAnimationFrame(count);
      }
      count(start);
    }
  });
  numbers.querySelectorAll('dd').forEach(figure => counters.observe(figure));
  allowMotion.addEventListener('change', () => counters.disconnect(), {once:true});
}

// Keep the last photograph in place on wide screens if all rows are closed.
const styleItems = document.querySelectorAll('.style-item');
for (const item of styleItems) {
  const toggle = item.querySelector('.style-toggle');
  toggle.addEventListener('click', () => {
    const opening = toggle.getAttribute('aria-expanded') !== 'true';
    for (const row of styleItems) {
      const show = opening && row === item;
      row.querySelector('.style-toggle').setAttribute('aria-expanded', String(show));
      row.querySelector('.style-panel').inert = !show;
      if (opening) row.classList.toggle('current', show);
    }
  });
}

// The services stack uses normal page scrolling. Let tall panels pass through at high zoom.
const services = document.querySelector('#services');
if ('ResizeObserver' in window) {
  const fitServices = new ResizeObserver(entries => {
    for (const {target} of entries) {
      target.classList.toggle('over-height', target.offsetHeight > innerHeight + 1);
    }
  });
  services.querySelectorAll('.service-panel').forEach(panel => fitServices.observe(panel));
}
