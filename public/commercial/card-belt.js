export function mountCardBelt(root, motion, sound) {
  const track = root.querySelector('[data-belt-track]');
  const originals = [...track.children];
  const count = originals.length;
  const progress = root.querySelector('[data-belt-progress]');
  const offset = 2;
  let current = 0;
  let pending = false;
  let timer;
  let drag;
  let width = 0;

  function clone(card) {
    const copy = card.cloneNode(true);
    copy.setAttribute('aria-hidden', 'true');
    copy.inert = true;
    copy.removeAttribute('id');
    for (const element of copy.querySelectorAll('[id]')) element.removeAttribute('id');
    return copy;
  }

  track.prepend(...originals.slice(-offset).map(clone));
  track.append(...originals.slice(0,offset).map(clone));
  const cards = [...track.children];
  root.dataset.beltReady = '';
  track.tabIndex = 0;
  root.querySelector('.belt-controls').hidden = false;

  const position = card => card.offsetLeft + (card.offsetWidth - track.clientWidth) / 2;
  const originalIndex = index => (index - offset + count) % count;

  function nearest(left = track.scrollLeft) {
    let best = 0;
    for (let i = 1; i < cards.length; i++) {
      if (Math.abs(position(cards[i]) - left) < Math.abs(position(cards[best]) - left)) best = i;
    }
    return best;
  }

  function display(index) {
    for (let i = 0; i < cards.length; i++) {
      cards[i].classList.toggle('is-current',i === index);
    }
    const next = originalIndex(index);
    for (let i = 0; i < count; i++) {
      if (i === next) originals[i].setAttribute('aria-current','true');
      else originals[i].removeAttribute('aria-current');
    }
    progress.textContent = `${next + 1} / ${count}`;
  }

  function settle() {
    if (drag) return;
    clearTimeout(timer);
    const index = nearest();
    const next = originalIndex(index);
    const changed = next !== current;
    const notify = pending && changed;
    current = next;
    pending = false;
    if (index !== next + offset) {
      track.scrollLeft = position(originals[next]);
    }
    display(next + offset);
    if (notify) sound.selection();
  }

  function move(index) {
    const target = Math.max(0,Math.min(cards.length - 1,index));
    pending = true;
    track.scrollTo({left:position(cards[target]),behavior:motion.matches ? 'instant' : 'smooth'});
    if (motion.matches) settle();
    else {
      clearTimeout(timer);
      timer = setTimeout(settle,150);
    }
  }

  function reset() {
    const nextWidth = track.clientWidth;
    if (nextWidth === width) return;
    width = nextWidth;
    pending = false;
    track.scrollLeft = position(originals[current]);
    display(current + offset);
  }

  root.addEventListener('click', event => {
    const button = event.target.closest('[data-belt-step]');
    if (!button) return;
    if (event.isTrusted) sound.prime();
    move(nearest() + Number(button.dataset.beltStep));
  });
  root.addEventListener('keydown', event => {
    const index = nearest();
    const target = {ArrowLeft:index-1,ArrowRight:index+1,Home:offset,End:count+offset-1}[event.key];
    if (!Number.isInteger(target) || event.altKey || event.ctrlKey || event.metaKey) return;
    event.preventDefault();
    if (event.isTrusted) sound.prime();
    move(target);
  });

  track.addEventListener('pointerdown', event => {
    if (!event.isPrimary || event.target.closest('a,button,summary,input,select,textarea')) return;
    if (event.pointerType !== 'mouse') {
      pending = true;
      return;
    }
    if (event.button !== 0) return;
    if (event.isTrusted) sound.prime();
    clearTimeout(timer);
    drag = {id:event.pointerId,x:event.clientX,left:track.scrollLeft,last:event.clientX,time:event.timeStamp,speed:0,moved:false};
  });
  track.addEventListener('pointermove', event => {
    if (drag?.id !== event.pointerId) return;
    const distance = event.clientX - drag.x;
    if (!drag.moved && Math.abs(distance) < 6) return;
    if (!drag.moved) {
      drag.moved = true;
      track.classList.add('is-dragging');
      track.setPointerCapture(event.pointerId);
    }
    track.scrollLeft = drag.left - distance;
    drag.speed = (drag.last - event.clientX) / Math.max(12,event.timeStamp - drag.time);
    drag.last = event.clientX;
    drag.time = event.timeStamp;
  });
  function release(event) {
    if (event.pointerType !== 'mouse') {
      if (event.isPrimary && pending && event.isTrusted) sound.prime();
      return;
    }
    if (drag?.id !== event.pointerId) return;
    const {moved,time,speed} = drag;
    drag = undefined;
    track.classList.remove('is-dragging');
    if (moved) {
      const momentum = !motion.matches && event.timeStamp - time < 85
        ? Math.max(-track.clientWidth, Math.min(track.clientWidth,speed * 145)) : 0;
      move(nearest(track.scrollLeft + momentum));
    } else settle();
  }
  for (const type of ['pointerup','pointercancel','lostpointercapture']) track.addEventListener(type,release);
  track.addEventListener('pointerleave', event => {
    if (drag && !drag.moved) release(event);
  });
  track.addEventListener('touchend',event => {
    if (event.isTrusted && pending) sound.prime();
  },{passive:true});
  track.addEventListener('dragstart',event => event.preventDefault());
  track.addEventListener('scroll', () => {
    clearTimeout(timer);
    if (!drag) timer = setTimeout(settle,145);
  }, {passive:true});
  track.addEventListener('scrollend',settle);
  track.addEventListener('focusin',event => {
    const index = originals.indexOf(event.target.closest('article'));
    if (index !== -1 && index !== current) {
      track.scrollLeft = position(originals[index]);
      settle();
    }
  });
  for (const [index, card] of originals.entries()) {
    const disclosure = card.querySelector('details');
    if (!disclosure) continue;
    disclosure.addEventListener('toggle',() => {
      cards.forEach((copy, copyIndex) => {
        if (copy !== card && originalIndex(copyIndex) === index) copy.querySelector('details').open = disclosure.open;
      });
    });
  }
  reset();
  new ResizeObserver(reset).observe(track);
}
