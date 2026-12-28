'use strict';

function initFlags(root) {
  const strip = root.querySelector('.swiper');
  const list = strip.querySelector('ul');
  const button = root.querySelector('button');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  // A whole sequence per slide makes the first and last join identical.
  for (let i = 0; i < 3; i++) {
    const copy = list.cloneNode(true);
    copy.setAttribute('aria-hidden','true');
    list.parentElement.append(copy);
  }
  const slider = new Swiper(strip, {
    initialSlide:1, slidesPerView:'auto', speed:0,
    freeMode:{enabled:true, momentum:false}, a11y:false,
    touchStartPreventDefault:false
  });
  let visible = false, hovered = false, dragging = false;
  let paused = reduced.matches;
  let frame, last;

  function shift(delta) {
    const length = slider.slidesGrid[1];
    if (!length) return;
    const offset = ((-slider.translate + delta) % length + length) % length;
    slider.setTranslate(-length - offset);
  }
  function advance(now) {
    shift(Math.max(0, Math.min(now - last, 64)) * .034);
    last = now;
    frame = requestAnimationFrame(advance);
  }
  function sync() {
    cancelAnimationFrame(frame);
    if (visible && !paused && !hovered && !dragging && !document.hidden) {
      last = performance.now();
      frame = requestAnimationFrame(advance);
    }
    button.classList.toggle('paused', paused);
    button.setAttribute('aria-label', paused ? 'Play flags' : 'Pause flags');
  }

  button.hidden = false;
  button.addEventListener('click', () => {paused = !paused; sync()});
  reduced.addEventListener('change', () => {paused = reduced.matches; sync()});
  strip.addEventListener('pointerenter', e => {hovered = e.pointerType === 'mouse'; sync()});
  strip.addEventListener('pointerleave', () => {hovered = false; sync()});
  slider.on('touchStart', () => {dragging = true; sync()});
  slider.on('touchEnd', () => {
    dragging = false;
    requestAnimationFrame(() => {shift(0); sync()});
  });
  strip.addEventListener('keydown', e => {
    if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
    e.preventDefault();
    paused = true;
    sync();
    shift(list.firstElementChild.offsetWidth * (e.key === 'ArrowRight' ? 1 : -1));
  });
  document.addEventListener('visibilitychange', sync);
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    sync();
  }).observe(root);
  document.fonts.ready.then(() => slider.update());
  sync();
}

if (window.Swiper && window.IntersectionObserver) initFlags(document.querySelector('#flags'));
