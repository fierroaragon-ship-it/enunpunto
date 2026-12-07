// Perspective, circular distance and drag projection adapted from Katri's BeautyBelt.
const clamp = (min,max,value) => Math.min(max,Math.max(min,value));
const wrap = (value,count) => ((value % count) + count) % count;

// Katri's detent rule: report the integer center crossed in the direction of travel.
function crossedDetent(previous, next) {
  if (next > previous) {
    const center = Math.floor(next);
    if (center > previous) return center;
  } else if (next < previous) {
    const center = Math.ceil(next);
    if (center < previous) return center;
  }
}

export function mountCardBelt(root, motion, sound) {
  const viewport = root.querySelector('[data-belt-viewport]');
  const track = root.querySelector('[data-belt-track]');
  const cards = [...track.children];
  const progress = root.querySelector('[data-belt-progress]');
  const count = cards.length;
  const distance = value => wrap(value + count / 2,count) - count / 2;
  let position = 0;
  let step = 1;
  let centered = 0;
  let nearest = 0;
  let destination;
  let frame = 0;
  let gesture;
  let suppressClick = false;

  root.dataset.beltReady = '';
  viewport.tabIndex = 0;
  progress.textContent = `1 / ${count}`;
  root.querySelector('.belt-controls').hidden = false;

  function render(value, audible = false) {
    const previous = position;
    position = value;
    const current = wrap(Math.round(value),count);
    for (const [index,card] of cards.entries()) {
      const offset = distance(index-value);
      const depth = Math.abs(offset);
      const reduced = motion.matches;
      const y = reduced ? 0 : Math.min(depth * depth * 10,73);
      const z = reduced ? 0 : -Math.min(depth * 125,375);
      const bend = reduced ? 0 : -offset * 24;
      const tilt = reduced ? 0 : offset * 2.1;
      const scale = reduced ? 1 : 1 - Math.min(depth * .065,.2);
      card.style.transform = `translate3d(${offset * step}px,${y}px,${z}px) rotateY(${bend}deg) rotateZ(${tilt}deg) scale(${scale})`;
      card.style.opacity = String(clamp(0,1,1.64-depth*.52));
      card.style.visibility = depth > 2.65 ? 'hidden' : 'visible';
      card.style.zIndex = String(1000 - Math.round(depth*100));
      card.classList.toggle('is-current',index === current);
      card.toggleAttribute('data-belt-side',index !== current);
      if (index === current) card.setAttribute('aria-current','true');
      else card.removeAttribute('aria-current');
      const disclosure = card.querySelector('summary');
      if (disclosure) disclosure.tabIndex = index === current ? 0 : -1;
    }
    if (current !== nearest) {
      nearest = current;
      centered = undefined;
      progress.textContent = `${current+1} / ${count}`;
    }
    const center = crossedDetent(previous,value);
    if (center !== undefined && center !== centered) {
      centered = center;
      if (audible) sound.selection();
    }
  }

  function finish(target,audible) {
    render(target,audible);
    destination = undefined;
  }

  function stop() {
    cancelAnimationFrame(frame);
    frame = 0;
    destination = undefined;
  }

  function snap(target,audible,immediate = false) {
    stop();
    const from = position;
    if (immediate || motion.matches || Math.abs(target-from)<.001) {
      finish(target,audible);
      return;
    }
    destination = target;
    const start = performance.now();
    const duration = clamp(.28,.85,.36 + Math.abs(target-from)*.18)*1000;
    const animate = now => {
      const t = clamp(0,1,(now-start)/duration);
      if (t === 1) {
        frame = 0;
        finish(target,audible);
      } else {
        render(from + (target-from)*(1-(1-t)**4),audible);
        frame = requestAnimationFrame(animate);
      }
    };
    frame = requestAnimationFrame(animate);
  }

  function measure() {
    const width = viewport.clientWidth;
    if (!width) return;
    step = Math.min(width*(width<800?.59:.29),420);
    track.style.height = `${Math.max(...cards.map(card=>card.offsetHeight))+85}px`;
    render(position);
  }

  function navigate(key) {
    const base = Math.round(destination ?? position);
    if (key === 'Home' || key === 'End') {
      const index = key === 'Home' ? 0 : count-1;
      snap(Math.round(position+distance(index-position)),true);
    } else {
      snap(base+(key==='ArrowRight'?1:-1),true);
    }
  }

  root.addEventListener('click', event => {
    const command = event.target.closest('[data-belt-step]');
    if (command) {
      if (event.isTrusted) sound.prime();
      navigate(command.dataset.beltStep === '1' ? 'ArrowRight' : 'ArrowLeft');
      return;
    }
    const index = cards.indexOf(event.target.closest('article[data-belt-side]'));
    if (index !== -1) {
      if (event.isTrusted) sound.prime();
      snap(Math.round(position+distance(index-position)),true,true);
    }
  });
  root.addEventListener('keydown', event => {
    if (!['ArrowLeft','ArrowRight','Home','End'].includes(event.key) || event.altKey || event.ctrlKey || event.metaKey) return;
    if (event.isTrusted) sound.prime();
    event.preventDefault();
    navigate(event.key);
  });

  // Keep Beauty Belt's axis lock, velocity samples and magnetic snap for both input paths.
  function begin(id,x,y) {
    suppressClick = false;
    gesture = {id,x,y,samples:[{x,time:performance.now()}]};
  }

  function dragTo(id,clientX,clientY) {
    const drag = gesture;
    if (drag?.id !== id) return false;
    const x = clientX-drag.x;
    const y = clientY-drag.y;
    if (!drag.dragging) {
      if (Math.abs(y)>8 && Math.abs(y)>Math.abs(x)) {
        gesture = undefined;
        return false;
      }
      if (Math.abs(x)<8 || Math.abs(x)<=Math.abs(y)) return false;
      stop();
      drag.start = position;
      drag.dragging = true;
      suppressClick = true;
      viewport.classList.add('is-dragging');
    }
    const time = performance.now();
    drag.samples = drag.samples.filter(sample=>time-sample.time<=160);
    drag.samples.push({x:clientX,time});
    render(drag.start-x/step,true);
    return true;
  }

  function release(id,cancelled) {
    const drag = gesture;
    if (drag?.id !== id) return;
    gesture = undefined;
    if (!drag.dragging) return;
    viewport.classList.remove('is-dragging');
    const latest = drag.samples.at(-1);
    const first = drag.samples.find(sample=>latest.time-sample.time<=105);
    const elapsed = latest.time-first.time;
    const velocity = motion.matches || cancelled || elapsed<12 || performance.now()-latest.time>130
      ? 0 : clamp(-2,2,(first.x-latest.x)/(elapsed*step)*185);
    snap(Math.round(position+velocity),!cancelled);
  }

  viewport.addEventListener('pointerdown', event => {
    if (event.pointerType === 'touch' || !event.isPrimary || event.button !== 0) return;
    if (event.isTrusted && event.pointerType === 'mouse') sound.prime();
    begin(event.pointerId,event.clientX,event.clientY);
  });
  viewport.addEventListener('pointermove', event => {
    if (event.pointerType === 'touch') return;
    if (dragTo(event.pointerId,event.clientX,event.clientY) && !viewport.hasPointerCapture(event.pointerId)) {
      viewport.setPointerCapture(event.pointerId);
    }
  });
  for (const type of ['pointerup','pointercancel','lostpointercapture']) {
    viewport.addEventListener(type,event => {
      if (event.pointerType !== 'touch') release(event.pointerId,type !== 'pointerup');
    });
  }

  // Handle Safari's native touch stream before it cancels pointer events for scrolling.
  viewport.addEventListener('touchstart',event => {
    if (event.touches.length !== 1) {
      if (gesture) release(gesture.id,true);
      return;
    }
    const touch = event.changedTouches[0];
    begin(`touch:${touch.identifier}`,touch.clientX,touch.clientY);
  },{passive:true});
  viewport.addEventListener('touchmove',event => {
    if (event.touches.length !== 1) {
      if (gesture) release(gesture.id,true);
      return;
    }
    const touch = event.touches[0];
    const id = `touch:${touch.identifier}`;
    if (dragTo(id,touch.clientX,touch.clientY) && event.cancelable) event.preventDefault();
  },{passive:false});
  for (const type of ['touchend','touchcancel']) {
    viewport.addEventListener(type,event => {
      for (const touch of event.changedTouches) release(`touch:${touch.identifier}`,type === 'touchcancel');
    },{passive:true});
  }

  viewport.addEventListener('pointerleave',event => {
    if (event.pointerType==='mouse' && !gesture?.dragging) gesture=undefined;
  });
  viewport.addEventListener('click',event => {
    if (event.detail && suppressClick) {
      event.preventDefault();
      event.stopPropagation();
      suppressClick = false;
    }
  },true);
  viewport.addEventListener('dragstart',event=>event.preventDefault());

  motion.addEventListener('change',() => {
    const target = Math.round(destination ?? position);
    stop();
    finish(target,false);
  });
  // Like Beauty Belt, add scroll travel as a delta without restoring a stale drag position.
  const scrollMotion = matchMedia('(prefers-reduced-motion: no-preference) and (min-height: 520px)');
  const scrollProgress = () => {
    const {top,height} = root.getBoundingClientRect();
    return clamp(0,1,(innerHeight-top)/(innerHeight+height));
  };
  let previousScroll = scrollProgress();
  let measureScroll;
  function resetScroll() {
    previousScroll = scrollProgress();
  }
  addEventListener('resize',resetScroll,{passive:true});
  addEventListener('scroll',() => {
    if (measureScroll) return;
    measureScroll = requestAnimationFrame(() => {
      measureScroll = 0;
      const next = scrollProgress();
      const delta = (next-previousScroll)*1.2;
      previousScroll = next;
      if (!scrollMotion.matches || !delta || gesture || destination !== undefined ||
        viewport.contains(document.activeElement)) return;
      render(position+delta,true);
    });
  },{passive:true});
  const resize = new ResizeObserver(() => {
    measure();
    resetScroll();
  });
  resize.observe(root);
  for (const card of cards) resize.observe(card);
  measure();
  finish(0,false);
}
