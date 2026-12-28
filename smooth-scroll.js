'use strict';

// Keep touch, fragment navigation, keyboard input and nested dialogs native.
function initWheelScroll(onWheel) {
  const enabled = matchMedia('(any-pointer: fine) and (prefers-reduced-motion: no-preference)');
  let lenis;

  function configure() {
    window.removeEventListener('wheel', onWheel);
    lenis?.destroy();
    lenis = null;
    if (!enabled.matches || !window.Lenis) {
      window.addEventListener('wheel', onWheel, {passive:false});
      return;
    }

    lenis = new Lenis({
      autoRaf:true,
      lerp:0.09,
      wheelMultiplier:0.9,
      virtualScroll(data) {
        const {event} = data;
        if (event.type !== 'wheel' || event.defaultPrevented || event.ctrlKey ||
            event.shiftKey || document.querySelector('dialog[open]')) return false;

        onWheel(event, data, lenis.targetScroll);
        return !event.defaultPrevented;
      }
    });
  }

  // A new interaction must not inherit momentum from the preceding wheel gesture.
  function cancelGlide() {
    if (lenis?.isScrolling === 'smooth') lenis.reset();
  }
  window.addEventListener('pointerdown', cancelGlide, {capture:true, passive:true});
  window.addEventListener('keydown', cancelGlide, true);
  document.addEventListener('beforetoggle', event => {
    if (event.target instanceof HTMLDialogElement && event.newState === 'open') cancelGlide();
  }, true);
  window.addEventListener('hashchange', cancelGlide);
  window.addEventListener('popstate', cancelGlide);
  enabled.addEventListener('change', configure);
  configure();
}
