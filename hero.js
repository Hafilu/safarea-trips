'use strict';

const form = document.querySelector('#trip-form');
const fields = form.elements;
const enquiryTitle = document.getElementById('plan-title');
const defaultTitle = enquiryTitle.textContent;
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

// Leave a visitor's own party size alone when switching styles.
function setTravelParty() {
  if (fields.group.dataset.edited) return;
  fields.group.value = fields.travelStyle.value === 'Solo travel' ? 1 : 2;
}
fields.group.addEventListener('input', () => { fields.group.dataset.edited = 'true'; });
fields.travelStyle.addEventListener('change', setTravelParty);

fields.phone.addEventListener('input', () => fields.phone.setCustomValidity(''));
form.addEventListener('submit', event => {
  event.preventDefault();
  setEarliestDate();
  const phone = fields.phone.value.trim();
  if (!/^\+?[\d ().-]+$/.test(phone) || !/^\d{7,15}$/.test(phone.replace(/\D/g, ''))) {
    fields.phone.setCustomValidity('Enter a WhatsApp number with 7 to 15 digits, including the country code.');
  }
  if (!form.reportValidity()) return;
  const date = new Intl.DateTimeFormat('en-GB', { dateStyle: 'long', timeZone: 'UTC' }).format(fields.date.valueAsDate);
  const message = [
    form.dataset.service
      ? 'Hello Safaréa Trips! I’m interested in ' + form.dataset.service.toLowerCase() + '.'
      : 'Hello Safaréa Trips! I’d like to plan a private trip.',
    '',
    'Name: ' + fields.guest.value.trim(),
    'WhatsApp: ' + phone,
    'Destination: ' + fields.country.value,
    ...(fields.tour.value ? ['Package: ' + fields.tour.value] : []),
    ...(fields.travelStyle.value ? ['Travel style: ' + fields.travelStyle.value] : []),
    'Travellers: ' + fields.group.value,
    'Preferred date: ' + date,
    fields.note.value.trim()
  ].join('\n').trim();
  const url = new URL('https://wa.me/77066545969');
  url.searchParams.set('text', message);
  window.open(url.href, '_blank', 'noopener,noreferrer');
});

// Let an oversized hero scroll normally so its controls remain reachable at high zoom.
const hero = document.querySelector('.hero');
const story = document.querySelector('#story');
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
