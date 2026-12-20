(() => {
  const wall = document.querySelector('.record-wall');
  const artwork = [
    '<path d="M23 22H177V94H23ZM45 22V94M67 22V94M89 22V94M111 22V94M133 22V94M155 22V94"/><path stroke-width="12" d="M45 22V66M67 22V66M111 22V66M133 22V66M155 22V66"/>',
    '<path d="M43 35H157V92H43ZM37 43H29V78H37M163 43H171V78H163M100 35V15M77 80H123M85 76V84M100 76V84M115 76V84"/><circle cx="100" cy="11" r="5"/><circle cx="74" cy="56" r="11"/><circle cx="126" cy="56" r="11"/>',
    '<path d="M8 15H192V97H8ZM8 27H192M8 85H192M51 27V85M149 27V85M89 40L117 56L89 72Z"/><path stroke-width="5" stroke-dasharray="8 6" d="M12 21H192M12 91H192"/>'
  ];
  wall.querySelectorAll('img').forEach((image,index) => {
    function substitute() {
      const print = document.createElementNS('http://www.w3.org/2000/svg','svg');
      print.setAttribute('viewBox','0 0 200 112');
      print.setAttribute('aria-hidden','true');
      print.innerHTML = `<g stroke="currentColor" stroke-width="2" fill="none">${artwork[index]}</g>`;
      image.replaceWith(print);
    }
    if (image.complete && !image.naturalWidth) substitute();
    else image.addEventListener('error',substitute,{once:true});
  });
  const rack = wall.parentElement;
  const tracks = [...wall.querySelectorAll('a')];
  const controls = document.querySelector('.track-controls');
  const notice = document.querySelector('.play-notice');
  const numerals = ['I','II','III'];
  const station = rack.parentElement;
  const deck = station.querySelector('.turntable');
  const landing = deck.querySelector('.landing');
  const speed = deck.querySelector('.rpm');
  const title = deck.querySelector('.now-playing');
  const flyer = document.createElement('div');
  flyer.className = 'transfer';
  flyer.setAttribute('aria-hidden','true');
  station.append(flyer);
  deck.hidden = false;
  station.classList.add('equipped');
  let pending, loaded, side = 0;
  controls.hidden = false;
  const discs = tracks.map((link,index) => {
    const disc = document.createElement('span');
    disc.className = 'disc';
    disc.innerHTML = `<b>DW<br>${numerals[index]}</b><i></i><svg viewBox="0 0 200 200"><path id="label-${index}" d="M100 143A43 43 0 1 1 100.01 143" fill="none"/><text text-anchor="middle" fill="#e7d9b7"><textPath href="#label-${index}" startOffset="50%"></textPath></text></svg>`;
    disc.querySelector('textPath').textContent = link.querySelector('h3').textContent;
    link.querySelector('.album > i').replaceChildren(disc);
    return disc;
  });
  function setSpeed() {
    const fast = deck.classList.contains('fast');
    for (const animation of deck.getAnimations?.({subtree:true}) ?? []) {
      if (animation.animationName === 'revolve') animation.updatePlaybackRate(fast ? 1.35 : 1);
    }
  }
  speed.addEventListener('click',() => {
    const fast = deck.classList.toggle('fast');
    speed.setAttribute('aria-pressed',fast);
    station.querySelector('.record-index span:nth-child(2)').textContent = `${fast ? '45' : '33 ⅓'} RPM`;
    setSpeed();
  });
  function readSide() {
    const pitch = tracks[1].offsetLeft-tracks[0].offsetLeft;
    if (!pitch) return;
    side = Math.max(0,Math.min(2,Math.round(rack.scrollLeft/pitch)));
    controls.querySelector('span').textContent = `Side ${numerals[side]} / III`;
  }
  rack.addEventListener('scroll',() => Press.request(readSide),{passive:true});
  new ResizeObserver(() => Press.request(readSide)).observe(rack);
  controls.querySelectorAll('button').forEach((button,index) => button.addEventListener('click',() => {
    const track = tracks[(side+(index ? 1 : 2))%3];
    rack.scrollTo({left:track.offsetLeft-tracks[0].offsetLeft,behavior:Press.reduced.matches ? 'instant' : 'smooth'});
  }));
  function store(index) {
    if (index == null) return;
    const link = tracks[index];
    link.classList.remove('playing');
    discs[index].style.transform = '';
    link.querySelector('.album > i').append(discs[index]);
  }
  function reset() {
    if (!pending) return;
    clearTimeout(pending.timer);
    store(loaded);
    store(pending.index);
    loaded = pending = null;
    deck.classList.remove('spinning','cue','down');
    title.textContent = 'Choose a recording';
  }
  function route(index) {
    const origin = station.getBoundingClientRect();
    const start = tracks[index].querySelector('.album').getBoundingClientRect();
    const end = landing.getBoundingClientRect();
    return {left:start.left-origin.left,top:start.top-origin.top,width:start.width,
      across:end.left-start.left,down:end.top-start.top,scale:end.width/start.width,tilt:end.height/start.width};
  }
  function transfer(index,path,value) {
    if (discs[index].parentNode !== flyer) flyer.replaceChildren(discs[index]);
    const {left,top,width,across,down,scale,tilt} = path;
    const slide = Press.smooth(value/.44);
    const travel = Press.smooth((value-.33)/.67);
    const rise = Math.sin(Math.PI*travel);
    const lift = width*.83*slide*(1-travel);
    if (flyer.style.width !== `${width}px`) flyer.style.width = `${width}px`;
    const vertical = 1+(tilt-1)*travel;
    const inside = 1-slide;
    discs[index].style.transform = `translateY(${inside*100}%)`;
    flyer.style.transform = `translate(${left+across*travel}px,${top+down*travel-lift-rise*24-inside*width*vertical}px) scale(${1+(scale-1)*travel},${vertical})`;
  }
  function playFrame(now) {
    if (!pending) return;
    const {index,start,from,to} = pending;
    const elapsed = now-start;
    const progress = elapsed-(from ? 294 : 0);
    if (progress < 0) {
      if (elapsed > 94) {
        deck.classList.remove('spinning');
        transfer(loaded,from,1-(elapsed-94)/200);
      }
    } else if (loaded !== index) {
      store(loaded);
      loaded = null;
      if (progress < 535) transfer(index,to,progress/535);
      else {
        loaded = index;
        discs[index].style.transform = '';
        landing.append(discs[index]);
        deck.classList.add('spinning');
        if (deck.classList.contains('fast')) setSpeed();
      }
    }
    if (progress >= 560) deck.classList.add('cue');
    if (progress >= 800) {
      deck.classList.add('down');
      title.textContent = tracks[index].querySelector('h3').textContent;
    } else Press.request(playFrame);
  }
  function openVideo(link) {
    playFrame(pending.start+1250);
    pending = null;
    const tab = window.open('about:blank','_blank');
    if (tab) {
      tab.opener = null;
      tab.location.replace(link.href);
    } else {
      const retry = link.cloneNode(false);
      retry.className = 'link';
      retry.textContent = 'Open this recording on YouTube ↗';
      notice.append(retry);
      retry.focus({preventScroll:true});
    }
  }
  tracks.forEach((link,index) => link.addEventListener('click',event => {
    if (event.button || event.metaKey || event.ctrlKey || event.altKey || event.shiftKey || Press.reduced.matches) return;
    if (!pending && loaded === index) return;
    event.preventDefault();
    if (pending?.index === index) return;
    reset();
    notice.replaceChildren();
    deck.classList.remove('down','cue');
    link.classList.add('playing');
    const to = route(index);
    const from = loaded == null ? null : route(loaded);
    if (from && Press.small.matches) {
      from.across += from.left-to.left;
      from.left = to.left;
    }
    pending = {index,from,to,start:performance.now(),timer:setTimeout(() => openVideo(link),1230)};
    Press.request(playFrame);
  }));
  Press.observe(station,() => {},reset);
  Press.reduced.addEventListener('change',reset);
})();
