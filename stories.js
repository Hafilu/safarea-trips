'use strict';

function initStories(section) {
  const track = section.querySelector('.story-reel');
  const cards = [...track.children];
  const caption = section.querySelector('.story-foot > div');
  const original = [...caption.children];
  const modal = document.getElementById('story-viewer');
  const media = modal.querySelector('.reel-media');
  const link = modal.querySelector('a');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let current = 0, position = 0, target = 0, frame, stride, width, drag, swiped = false;

  const indexAt = n => (Math.round(n) % cards.length + cards.length) % cards.length;

  // Stack all captions in one grid cell so the longest sets the row height.
  const entries = cards.map((card, i) => {
    const entry = document.createElement('div');
    if (i === 0) {
      entry.append(...original);
    } else {
      const line = document.createElement('p');
      line.textContent = card.dataset.note;
      const title = document.createElement('span');
      title.className = 'tag credit';
      title.textContent = card.dataset.title + (card.href ? ' · Video' : ' · Photo');
      entry.append(line, title);
      entry.style.visibility = 'hidden';
    }
    return entry;
  });
  caption.replaceChildren(...entries);

  function updateCaption(index) {
    if (index === current) return;
    entries[current].style.visibility = 'hidden';
    entries[index].style.visibility = 'visible';
    current = index;
  }

  // Wrap the cards offscreen and tilt the outer cards towards the centre.
  function draw() {
    const selected = indexAt(position);
    cards.forEach((card, i) => {
      const distance = i - position;
      const offset = distance - cards.length * Math.round(distance / cards.length);
      const bend = offset * stride / width;
      const depth = Math.min(1, Math.abs(bend) * 2);
      const scale = 1 + .15 * depth ** 2;
      const tilt = Math.max(-34, Math.min(34, -bend * 64));
      const x = offset * stride * (1 + .022 * depth);
      card.style.transform = `translate3d(${x}px,0,0) perspective(${stride * 3.3}px) rotateY(${tilt}deg) scale(${scale})`;
      card.style.visibility = Math.abs(bend) > .66 ? 'hidden' : 'visible';
      card.tabIndex = selected === i ? 0 : -1;
    });
    updateCaption(selected);
  }

  function resize() {
    width = track.clientWidth;
    stride = cards[0].offsetWidth + parseFloat(getComputedStyle(track).columnGap);
    draw();
  }

  function animate() {
    if (reduced.matches || Math.abs(position - target) < .002) {
      position = target;
    } else {
      position += (target - position) * .14;
      frame = requestAnimationFrame(animate);
    }
    draw();
  }

  function move(n) {
    target = n;
    cancelAnimationFrame(frame);
    animate();
  }

  section.querySelector('.next').addEventListener('click', () => move(target + 1));
  section.querySelector('.prev').addEventListener('click', () => move(target - 1));
  track.addEventListener('keydown', event => {
    if (!['ArrowRight', 'ArrowLeft'].includes(event.key)) return;
    event.preventDefault();
    move(target + (event.key === 'ArrowRight' ? 1 : -1));
    cards[indexAt(target)].focus({preventScroll:true});
  });

  track.addEventListener('dragstart', event => event.preventDefault());
  track.addEventListener('pointerdown', event => {
    if (!event.isPrimary || event.button !== 0) return;
    swiped = false;
    drag = {start:event.clientX, origin:position, id:event.pointerId};
    cancelAnimationFrame(frame);
  });
  track.addEventListener('pointermove', event => {
    if (!drag || event.pointerId !== drag.id) return;
    const delta = event.clientX - drag.start;
    if (!swiped && Math.abs(delta) < 6) return;
    if (!swiped) {
      swiped = true;
      track.classList.add('dragging');
      track.setPointerCapture(event.pointerId);
    }
    position = drag.origin - delta / stride;
    draw();
  });
  function release(event) {
    if (!drag || drag.id !== event.pointerId) return;
    const delta = position - drag.origin;
    if (swiped) target = Math.round(position + Math.sign(delta) * .24);
    drag = null;
    track.classList.remove('dragging');
    move(target);
  }
  for (const type of ['pointerup', 'pointercancel', 'lostpointercapture']) {
    track.addEventListener(type, release);
  }

  // The official reel embeds share a 267 × 476 viewport. Only load one on demand.
  function fitPlayer() {
    const player = media.querySelector('iframe');
    if (player) player.style.transform = `scale(${media.clientWidth / player.width})`;
  }

  function showStory(card) {
    modal.querySelector('h3').textContent = card.dataset.title;
    modal.querySelector('p').textContent = card.dataset.story || card.dataset.note;
    link.hidden = !card.href;
    if (card.href) {
      link.href = card.href;
      const player = document.createElement('iframe');
      player.title = card.dataset.title + ' — Safaréa Stories';
      player.allow = 'fullscreen; encrypted-media; picture-in-picture';
      player.allowFullscreen = true;
      player.width = 267;
      player.height = 476;
      player.src = 'https://www.facebook.com/plugins/video.php?height=476&href=' +
        encodeURIComponent(card.href) + '&show_text=false&width=267&t=0';
      media.replaceChildren(player);
    } else {
      media.replaceChildren(card.querySelector('img').cloneNode());
    }
    openPanel('story-viewer');
    fitPlayer();
  }

  cards.forEach(card => {
    card.setAttribute('aria-haspopup', 'dialog');
    card.setAttribute('aria-label', (card.href ? 'Watch ' : 'View ') + card.dataset.title);
    if (card.href) {
      const label = document.createElement('span');
      label.className = 'story-label';
      label.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4 20 12 7 20Z"/></svg>';
      label.append(card.dataset.title);
      card.append(label);
    }
    card.addEventListener('click', event => {
      if (card.href && (event.metaKey || event.ctrlKey || event.shiftKey)) return;
      event.preventDefault();
      if (!swiped || !event.detail) showStory(card);
    });
  });
  modal.addEventListener('close', () => {
    // A new story may have opened before the last close event was delivered.
    if (!modal.open) media.replaceChildren();
  });
  // Include cards beyond the clipped edges before the visitor starts swiping.
  const preload = new IntersectionObserver(([entry]) => {
    if (!entry.isIntersecting) return;
    track.querySelectorAll('img').forEach(image => { image.loading = 'eager'; });
    preload.disconnect();
  }, {rootMargin:'500px'});
  preload.observe(section);
  new ResizeObserver(fitPlayer).observe(media);
  new ResizeObserver(resize).observe(track);
  resize();
}

initStories(document.getElementById('reviews'));
