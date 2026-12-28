'use strict';

document.getElementById('copyright-year').textContent = new Date().getFullYear();

// Only the decorative wordmark follows the pointer. Touch still scrolls the page.
function initFooterSignature(signature) {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let hideTimer;

  function reveal(event) {
    if (reduced.matches) return;
    clearTimeout(hideTimer);
    const box = signature.getBoundingClientRect();
    signature.style.setProperty('--x', (event.clientX - box.left) + 'px');
    signature.style.setProperty('--y', (event.clientY - box.top) + 'px');
    signature.classList.add('active');
  }

  function hide() {
    clearTimeout(hideTimer);
    signature.classList.remove('active');
  }

  signature.addEventListener('pointermove', reveal);
  signature.addEventListener('pointerdown', reveal);
  signature.addEventListener('pointerleave', event => {
    if (event.pointerType !== 'touch') hide();
  });
  signature.addEventListener('pointerup', event => {
    if (event.pointerType === 'touch') hideTimer = setTimeout(hide, 850);
  });
  signature.addEventListener('pointercancel', hide);
  reduced.addEventListener('change', hide);
}

initFooterSignature(document.querySelector('.footer-signature'));
