'use strict';

function initDestinations(section) {
  const stage = section.querySelector('.destination-stage');
  const track = section.querySelector('.destination-track');
  const cards = [...track.children];
  const bar = section.querySelector('.destination-progress div');
  const motion = matchMedia('(prefers-reduced-motion: no-preference)');
  const phone = matchMedia('(width < 576px)');
  const last = cards.length - 1;
  let active = -1, travel = 0, overflow = 0, step = 0, wide = 0, edge = 0;
  let progress = -1, manuallyOpened = false;

  function expand(index) {
    if (index === active) return;
    cards[active]?.classList.remove('expanded');
    cards[index].classList.add('expanded');
    active = index;
  }

  // Stop the gesture that brought the visitor here, not the next one.
  let approaching = false, holding = false, capped = false, wheelEnd;

  function release() {
    approaching = holding = capped = false;
    clearTimeout(wheelEnd);
  }

  function arrive(top) {
    approaching = false;
    holding = true;
    manuallyOpened = false;
    expand(0);
    if (Math.abs(top) > .5) scrollTo({top:scrollY + top, behavior:'instant'});
  }

  function onWheel(event, glide, target) {
    if (!travel || event.ctrlKey || event.shiftKey || event.deltaY <= 0 || document.querySelector('dialog[open]')) {
      release();
      return;
    }
    // Allow for the easing time between ticks of a fast wheel gesture.
    clearTimeout(wheelEnd);
    wheelEnd = setTimeout(release, glide ? 340 : 160);
    if (holding || capped) {
      if (event.cancelable) event.preventDefault();
      return;
    }
    const top = section.getBoundingClientRect().top;
    if (glide) {
      // Cap the accumulated wheel distance so inertia settles on Kazakhstan.
      // Once this gesture ends, the next wheel input moves through the cards.
      const remaining = Math.round(scrollY + top) - target;
      if (remaining > 0 && glide.deltaY >= remaining) {
        glide.deltaY = remaining;
        capped = true;
      }
      return;
    }
    if (top <= .5) return;
    approaching = true;
    if (event.deltaMode === WheelEvent.DOM_DELTA_PIXEL && event.deltaY >= top && event.cancelable) {
      event.preventDefault();
      arrive(top);
    }
  }

  // Touch flings and non-cancelable wheel events can cross the boundary in one frame.
  function draw() {
    if (!travel) return;
    const top = section.getBoundingClientRect().top;
    if (holding && top > .5) release();
    if ((approaching || holding) && top <= .5) {
      arrive(top);
      return;
    }
    const next = Math.max(0, Math.min(1, -top / travel));
    if (top >= innerHeight && manuallyOpened) {
      manuallyOpened = false;
      expand(0);
    }
    if (next === progress) return;
    progress = next;
    const offset = progress * overflow;
    track.style.transform = `translate3d(${-offset}px,0,0)`;
    bar.style.transform = `scaleX(${(1 + last * progress) / cards.length})`;
    if (top >= -.5 || phone.matches) {
      manuallyOpened = false;
      expand(Math.round(progress * last));
      return;
    }
    const left = edge + active * step - offset;
    if (manuallyOpened && left >= 0 && left + wide <= stage.clientWidth) return;
    manuallyOpened = false;
    const nearest = Math.round((offset + (stage.clientWidth - wide) / 2 - edge) / step);
    expand(progress > .97 ? last : Math.min(last, Math.max(0,nearest)));
  }

  function measure() {
    const pinned = motion.matches && innerHeight >= 520 && innerWidth >= 300;
    section.classList.toggle('pinned', pinned);
    travel = 0;
    progress = -1;
    manuallyOpened = false;
    track.style.removeProperty('transform');
    if (!pinned) return;
    expand(0);
    const style = getComputedStyle(track);
    edge = parseFloat(style.paddingLeft);
    const gap = parseFloat(style.columnGap);
    // Read the target widths, even during an accordion transition.
    wide = parseFloat(style.getPropertyValue('--wide')) * innerWidth / 100;
    const narrow = phone.matches ? wide : parseFloat(style.getPropertyValue('--narrow')) * innerWidth / 100;
    step = narrow + gap;
    overflow = step * last + wide + edge * 2 - stage.clientWidth;
    travel = Math.round(Math.max(overflow, innerHeight * 1.6));
    section.style.setProperty('--travel', travel + 'px');
    draw();
  }

  function centerCard(index, behavior) {
    release();
    const center = edge + index * step - (stage.clientWidth - wide) / 2;
    const start = scrollY + section.getBoundingClientRect().top;
    const distance = index === 0 ? 0 : Math.max(2, travel * Math.min(1, center / overflow));
    scrollTo({top:start + distance, behavior});
  }

  function select(index, reveal) {
    if (!travel) return;
    const left = edge + index * step - progress * overflow;
    const clipped = left < -1 || left + wide > stage.clientWidth + 1;
    if (clipped && !reveal) return;
    if (clipped) {
      centerCard(index, 'instant');
      draw();
    }
    manuallyOpened = true;
    expand(index);
  }

  cards.forEach((card, index) => {
    card.addEventListener('pointermove', event => {
      if (event.pointerType === 'mouse' && !phone.matches && (event.movementX || event.movementY)) {
        select(index, false);
      }
    });
    card.addEventListener('click', event => {
      if (!event.target.closest('button')) select(index, true);
    });
    card.addEventListener('focusin', () => select(index, true));
  });

  // Allow an intentional horizontal swipe as well as ordinary page scrolling.
  let touch;
  track.addEventListener('touchstart', event => {
    touch = event.touches.length === 1 ? event.touches[0] : null;
  }, {passive:true});
  track.addEventListener('touchend', event => {
    if (!touch || !travel) return;
    const dx = touch.clientX - event.changedTouches[0].clientX;
    const dy = touch.clientY - event.changedTouches[0].clientY;
    if (Math.abs(dx) > Math.max(38, Math.abs(dy) * 1.5)) {
      const target = Math.min(last, Math.max(0, active + Math.sign(dx)));
      centerCard(target, 'smooth');
      if (!phone.matches) expand(target);
    }
    touch = null;
  }, {passive:true});

  initWheelScroll(onWheel);
  window.addEventListener('pointerdown', release, {passive:true});
  window.addEventListener('keydown', release);
  // A tap can start a long anchor scroll. Only pause a real vertical swipe.
  let startTouch;
  window.addEventListener('touchstart', event => {
    release();
    startTouch = travel && event.touches.length === 1 &&
      !document.querySelector('dialog[open]') && section.getBoundingClientRect().top > .5
      ? event.touches[0] : null;
  }, {passive:true});
  window.addEventListener('touchmove', event => {
    if (!startTouch || event.touches.length !== 1) return;
    const dx = startTouch.clientX - event.touches[0].clientX;
    const dy = startTouch.clientY - event.touches[0].clientY;
    if (Math.max(Math.abs(dx), Math.abs(dy)) < 8) return;
    approaching = dy > Math.abs(dx);
    startTouch = null;
  }, {passive:true});
  document.addEventListener('click', event => {
    if (event.target.closest('a[href^="#"]')) release();
  }, true);
  window.addEventListener('scroll', draw, {passive:true});
  window.addEventListener('resize', measure);
  motion.addEventListener('change', measure);
  measure();
}
initDestinations(document.querySelector('#destinations'));
