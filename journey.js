'use strict';

function initJourney(route) {
  const steps = [...route.querySelectorAll('li')];
  const path = route.querySelector('.flight-path');
  const plane = route.querySelector('.paper-plane');
  const motion = matchMedia('(prefers-reduced-motion: no-preference)');
  let length, scale, vertical, frame;

  // Follow the actual step positions, including wrapped text and font changes.
  function layout() {
    const box = route.getBoundingClientRect();
    vertical = getComputedStyle(route.querySelector('ol')).display === 'flex';
    const points = steps.map(step => {
      const rect = step.getBoundingClientRect();
      const dot = getComputedStyle(step, '::before');
      return [rect.left - box.left + parseFloat(dot.left), rect.top - box.top + parseFloat(dot.top)];
    });
    if (vertical) {
      const edge = points[1][0];
      points.unshift([edge, 0]);
      points.push([edge, box.height]);
    } else {
      const edge = points[1][1] + (points[0][1] - points[1][1]) * .45;
      points.unshift([-box.left - 10, edge]);
      points.push([innerWidth - box.left + 10, edge]);
    }

    // Each curve has a horizontal (or vertical on mobile) tangent at its stops.
    let d = 'M' + points[0];
    for (let i = 1; i < points.length; i++) {
      const [x1, y1] = points[i - 1], [x2, y2] = points[i];
      const dx = vertical ? 0 : (x2 - x1) * .42;
      const dy = vertical ? (y2 - y1) * .42 : 0;
      d += ` C${x1 + dx} ${y1 + dy} ${x2 - dx} ${y2 - dy} ${x2} ${y2}`;
    }
    path.setAttribute('d', d);
    length = path.getTotalLength();
    scale = vertical ? .51 : Math.min(1.65, Math.max(.58, box.width / 1550));
    draw();
  }

  function draw() {
    frame = 0;
    const box = route.getBoundingClientRect();
    const progress = vertical
      ? (innerHeight * .54 - box.top) / box.height
      : (.96 * innerHeight - box.top - box.height / 2) / (.68 * innerHeight);
    const distance = length * (motion.matches ? Math.max(.04, Math.min(.96, progress)) : .78);
    const point = path.getPointAtLength(distance);
    const before = path.getPointAtLength(distance - 1);
    const after = path.getPointAtLength(distance + 1);
    const angle = Math.atan2(after.y - before.y, after.x - before.x) * 180 / Math.PI;
    plane.setAttribute('transform', `translate(${point.x} ${point.y}) rotate(${angle - 14}) scale(${scale})`);
  }

  function onScroll() {
    if (!frame && motion.matches) frame = requestAnimationFrame(draw);
  }
  new ResizeObserver(layout).observe(route);
  motion.addEventListener('change', draw);
  new IntersectionObserver(([entry]) => {
    if (entry.isIntersecting) {
      window.addEventListener('scroll', onScroll, {passive:true});
      onScroll();
    } else {
      window.removeEventListener('scroll', onScroll);
    }
  }).observe(route);
}
initJourney(document.querySelector('.journey-route'));
