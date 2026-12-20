const Press = (() => {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const small = matchMedia('(max-width: 760px), (max-height: 480px) and (max-width: 960px)');
  const root = document.documentElement;
  root.classList.add('scripted');
  const paper = getComputedStyle(root).getPropertyValue('--paper').trim();
  const mast = document.querySelector('.mast');
  const ribbon = document.querySelector('.ribbon');
  const reader = document.querySelector('dialog');
  const links = [...mast.querySelectorAll('nav a')];
  const clamp = value => Math.max(0,Math.min(1,value));
  const smooth = value => clamp(value) ** 2 * (3 - 2 * clamp(value));
  const speed = 1800;
  const decay = 92;
  const scenes = [];
  const tasks = new Set();
  const margins = [...document.querySelectorAll('.about,.records')].map(page => {
    const ornament = document.createElement('span');
    ornament.className = 'marginal';
    ornament.setAttribute('aria-hidden','true');
    ornament.innerHTML = '<img src="assets/press.svg" alt="" width="80" height="80">';
    page.append(ornament);
    return {page,ornament};
  });
  let pending = false, dirty = true, lastTime = 0;
  let position = scrollY, previous = -1, destination = null, focusTarget;
  let limit, header, chapters, chapter;
  for (const number of [1,2]) {
    document.fonts?.load?.(`1em "IM Fell Flowers ${number}"`, 'A').then(faces => {
      if (faces.length) root.classList.add(`flowers-${number}`);
    }).catch(() => {});
  }

  function request(task) {
    if (task) tasks.add(task);
    if (!pending && !document.hidden) {
      pending = true;
      requestAnimationFrame(frame);
    }
  }
  function invalidate() {
    dirty = true;
    request();
  }
  const bounds = element => element.getBoundingClientRect().top + scrollY - header;
  function measure() {
    header = mast.offsetHeight;
    limit = Math.max(0,root.scrollHeight-innerHeight);
    chapters = [...document.querySelectorAll('main > section,#contents')].map(element => ({id:element.id,top:bounds(element)}));
    for (const margin of margins) {
      margin.start = bounds(margin.page)-innerHeight;
      margin.range = innerHeight+margin.page.offsetHeight;
    }
    for (const scene of scenes) {
      scene.start = bounds(scene.element) + scene.offset();
      scene.range = Math.max(1,scene.travel ? scene.travel() : scene.element.offsetHeight - scene.stage.offsetHeight);
      scene.value = null;
    }
    if (focusTarget) destination = bounds(focusTarget);
    dirty = false;
    previous = -1;
  }
  function stop() {
    destination = focusTarget = null;
    position = scrollY;
  }
  function frame(now) {
    pending = false;
    if (document.hidden) return;
    const elapsed = Math.max(0,Math.min(34,now-lastTime));
    lastTime = now;
    if (dirty) measure();
    const native = scrollY;
    if (Math.abs(native-position) > 1 || reduced.matches || reader.open) stop();
    if (destination !== null) {
      destination = Math.max(0,Math.min(limit,destination));
      const gap = destination-position;
      const stride = Math.min(speed*elapsed/1000,Math.abs(gap)*(1-Math.exp(-elapsed/decay)));
      position = Math.abs(gap) < .6 ? destination : position + Math.sign(gap)*stride;
      window.scrollTo({top:position,behavior:'instant'});
      if (position !== destination) request();
      else destination = null;
    } else position = native;
    const reading = scrollY;
    if (previous !== reading) {
      previous = reading;
      ribbon.style.transform = `scaleX(${reading/Math.max(1,limit)})`;
      const current = chapters.findLast(item => item.top <= reading+innerHeight*.27)?.id;
      if (current !== chapter) {
        chapter = current;
        for (const link of links) {
          if (link.hash === `#${chapter}`) link.setAttribute('aria-current','location');
          else link.removeAttribute('aria-current');
        }
      }
      if (!reduced.matches) for (const scene of scenes) {
        const fraction = clamp((reading-scene.start)/scene.range);
        if (fraction !== scene.value) {
          scene.value = fraction;
          scene.draw(fraction);
        }
      }
      if (!small.matches && !reduced.matches) for (const {ornament,start,range} of margins) {
        const progress = (reading-start)/range;
        if (progress > 0 && progress < 1) ornament.style.transform = `translateY(${-100*progress}%) rotate(${(progress-.5)*12}deg)`;
      }
    }
    if (destination === null && focusTarget) {
      if (!focusTarget.matches('[tabindex]')) focusTarget.tabIndex = -1;
      focusTarget.focus({preventScroll:true});
      focusTarget = null;
    }
    const batch = [...tasks];
    tasks.clear();
    for (const task of batch) task(now,elapsed);
    if (!pending) lastTime = 0;
  }
  function scrollScene(element,stage,draw,offset = () => 0,travel) {
    scenes.push({element,stage,draw,offset,travel});
    const observer = new ResizeObserver(invalidate);
    observer.observe(element);
    observer.observe(stage);
    invalidate();
    return invalidate;
  }
  function travel(delta) {
    focusTarget = null;
    const remaining = (destination ?? scrollY) - scrollY;
    const base = remaining*delta > 0 ? destination : scrollY;
    destination = base + delta;
    if (!lastTime) lastTime = performance.now();
    request();
  }
  const bypass = event => reduced.matches || reader.open || event.defaultPrevented || event.metaKey || event.altKey || event.ctrlKey;
  addEventListener('wheel',event => {
    if (bypass(event) || event.shiftKey || !event.cancelable || !event.deltaY || Math.abs(event.deltaX)>Math.abs(event.deltaY)) return;
    event.preventDefault();
    const delta = event.deltaY * [1,18,innerHeight][event.deltaMode];
    travel(Math.sign(delta)*Math.min(Math.abs(delta),innerHeight*.9));
    destination = scrollY + Math.sign(delta)*Math.min(Math.abs(destination-scrollY),innerHeight*1.35);
  },{passive:false});
  addEventListener('keydown',event => {
    if (bypass(event) || event.target.closest?.('input,textarea,select,[contenteditable]')) return;
    if (event.key === ' ' && event.target.closest?.('button')) return;
    const page = (innerHeight-mast.offsetHeight)*.9;
    const delta = {ArrowDown:68,ArrowUp:-68,PageDown:page,PageUp:-page,' ':event.shiftKey ? -page : page,Home:-Infinity,End:Infinity}[event.key];
    if (typeof delta !== 'number') return;
    event.preventDefault();
    travel(delta);
  });
  document.addEventListener('click',event => {
    const link = event.target.closest('a[href^="#"]');
    if (!link || bypass(event) || event.shiftKey || event.button) return;
    const target = document.getElementById(link.hash.slice(1));
    if (!target) return;
    event.preventDefault();
    if (dirty) measure();
    stop();
    if (location.hash !== link.hash) history.pushState(null,'',link.hash);
    focusTarget = target;
    destination = bounds(target);
    if (!lastTime) lastTime = performance.now();
    request();
  });
  addEventListener('scroll',() => request(),{passive:true});
  for (const type of ['touchstart','pointerdown','popstate']) addEventListener(type,stop,{passive:true});
  for (const type of ['resize','pageshow']) addEventListener(type,invalidate);
  new ResizeObserver(invalidate).observe(document.body);
  reduced.addEventListener('change',() => { stop(); invalidate(); });
  document.addEventListener('visibilitychange',() => { stop(); invalidate(); });

  function observe(element,start,end = () => {}) {
    let visible = false, running = false;
    function update() {
      const active = visible && !document.hidden && !reduced.matches;
      if (running === active) return;
      running = active;
      if (active) start();
      else end();
    }
    new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; update(); }).observe(element);
    document.addEventListener('visibilitychange',update);
    reduced.addEventListener('change',update);
  }
  function motion(element,draw,reset) {
    let active = false;
    function tick(now,elapsed) {
      if (active && draw(now,elapsed)) request(tick);
    }
    observe(element,() => { active = true; request(tick); },() => { active = false; reset?.(); });
    return () => { if (active) request(tick); };
  }
  function canvasSize(canvas,density) {
    const width = canvas.clientWidth, height = canvas.clientHeight;
    const ratio = Math.min(devicePixelRatio,density);
    canvas.width = Math.round(width*ratio);
    canvas.height = Math.round(height*ratio);
    const context = canvas.getContext('2d');
    context.scale(ratio,ratio);
    return {context,width,height};
  }
  function near(selector,start) {
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      observer.disconnect();
      start();
    },{rootMargin:'120% 0px'});
    observer.observe(document.querySelector(selector));
  }
  for (const [section,script] of [['.records','records'],['.craft','particles'],['.correspondence','letter'],['.closing','hand']]) {
    near(section,() => {
      const source = document.createElement('script');
      source.src = `/js/${script}.js`;
      document.head.append(source);
    });
  }
  return {reduced,small,paper,clamp,smooth,observe,motion,scrollScene,canvasSize,invalidate,stop,request,near};
})();
