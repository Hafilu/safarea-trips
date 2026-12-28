'use strict';

function initPackages(section) {
  const drawer = document.getElementById('itinerary');
  const scroller = drawer.querySelector('.tour-scroll');
  const tabs = [...drawer.querySelectorAll('[role="tab"]')];
  const days = document.getElementById('tour-days');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const carousel = section.querySelector('.package-carousel');
  const track = carousel.querySelector('.swiper-wrapper');
  const [previous, next] = section.querySelectorAll('.package-arrows button');

  // Keep one extra cycle for dragging when both tours are visible side by side.
  if (window.Swiper) {
    for (const card of [...track.children]) track.append(card.cloneNode(true));
    function markVisible(swiper) {
      const start = swiper.activeIndex;
      swiper.slides.forEach((card, index) => {
        card.inert = index < start || index >= start + swiper.params.slidesPerView;
      });
      section.querySelector('.package-status').textContent = swiper.slides[start].querySelector('h3').textContent;
    }
    const slider = new Swiper(carousel, {
      loop:true, speed:reduced.matches ? 0 : 580, grabCursor:true,
      slidesPerView:1, spaceBetween:16, breakpoints:{768:{slidesPerView:2,spaceBetween:'1.6%'}},
      a11y:false, touchStartPreventDefault:false, threshold:6,
      on:{init:markVisible, slideChange:markVisible, resize:markVisible, loopFix:markVisible}
    });
    previous.addEventListener('click', () => slider.slidePrev());
    next.addEventListener('click', () => slider.slideNext());
    reduced.addEventListener('change', () => {slider.params.speed = reduced.matches ? 0 : 580;});
  } else {
    section.querySelector('.package-arrows').hidden = true;
  }

  function showTab(selected) {
    for (const tab of tabs) {
      const active = tab === selected;
      tab.tabIndex = active ? 0 : -1;
      tab.setAttribute('aria-selected', String(active));
      document.getElementById(tab.getAttribute('aria-controls')).hidden = !active;
    }
    scroller.scrollTop = 0;
  }
  tabs.forEach((tab, i) => {
    tab.addEventListener('click', () => showTab(tab));
    tab.addEventListener('keydown', event => {
      const indices = {ArrowRight:i + 1, ArrowLeft:i - 1, Home:0, End:tabs.length - 1};
      if (!(event.key in indices)) return;
      event.preventDefault();
      const target = tabs[(indices[event.key] + tabs.length) % tabs.length];
      showTab(target);
      target.focus();
    });
  });

  function itinerary(signature) {
    return [
      ['Shymbulak & Kok Tobe', 'Meet your driver at the airport for the transfer to your Almaty apartment. At 10 am, ride the Shymbulak cable car and take the bus up Kok Tobe Hill for views over the city.', 'cable-car'],
      ['Alma Arasan & Ayusai', 'Set out at 10 am to explore Alma Arasan Gorge and Ayusai Valley. Spend the evening walking along Arbat Street in Almaty.', 'bridge'],
      ['Charyn Canyon & Kolsai Lake', signature
        ? 'Leave Almaty at 8 am. Visit Charyn Canyon and Kolsai Lake, then stay overnight in an A-frame cabin in Saty.'
        : 'Leave Almaty at 7 am. Explore Charyn Canyon and Kolsai Lake, then stop at Black Canyon on the drive back to Almaty.',
        signature ? 'saty-cabin' : 'services/charyn-canyon'],
      ...(signature ? [['Kaindy Lake & Black Canyon', 'After breakfast, leave at 10 am by UAZ to see the submerged spruce trees of Kaindy Lake. Stop at Black Canyon on the way back to Almaty.', 'alpine-lake']] : []),
      ['Almaty & departure', 'Start at ' + (signature ? '10' : '9') + ' am with Green Bazaar and the Rakhat chocolate outlet. Visit Ascension Cathedral and 28 Guardsmen Park before your airport transfer.', 'cathedral']
    ];
  }

  function dayRow([title, description, image], index) {
    const row = document.createElement('details');
    row.name = 'package-days';
    row.open = index === 2;
    row.innerHTML = `
      <summary><span class="tag">Day 0${index + 1}</span><span>${title}</span></summary>
      <div class="day-detail"><p>${description}</p>
        <div class="photo${image === 'saty-cabin' ? ' cabin' : ''}"><img src="assets/images/${image}.webp" loading="lazy" alt=""></div>
      </div>`;
    row.addEventListener('toggle', () => {
      if (!row.open || !drawer.open || days.hidden) return;
      const bounds = scroller.getBoundingClientRect();
      const rect = row.getBoundingClientRect();
      if (rect.bottom > bounds.bottom || rect.top < bounds.top) {
        scroller.scrollBy({top:Math.min(rect.top - bounds.top, Math.max(0, rect.bottom - bounds.bottom)),
          behavior:reduced.matches ? 'instant' : 'smooth'});
      }
    });
    return row;
  }

  track.addEventListener('click', event => {
    const card = event.target.closest('.package-card');
    if (!card || card.inert) return;
    // The carousel can show either tour on either side after a swipe.
    const bounds = card.getBoundingClientRect();
    drawer.classList.toggle('from-left', bounds.left + bounds.width / 2 > document.documentElement.clientWidth / 2);
    const name = card.dataset.tour;
    const signature = name === 'Signature';
    drawer.querySelector('h2 em').textContent = name;
    drawer.querySelector('.package-duration').textContent = card.querySelector('.package-duration').textContent;
    drawer.querySelector('.package-price span').textContent = card.querySelector('.package-price span').textContent;
    drawer.querySelector('[data-open]').dataset.tour = 'Kazakhstan ' + name;
    drawer.querySelectorAll('[data-signature]').forEach(item => {item.hidden = !signature;});
    days.replaceChildren(...itinerary(signature).map(dayRow));
    showTab(tabs[0]);
    card.querySelector('button').focus({preventScroll:true});
    openPanel('itinerary');
    scroller.scrollTop = 0;
  });
}
initPackages(document.querySelector('#packages'));
