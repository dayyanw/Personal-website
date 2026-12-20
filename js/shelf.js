(() => {
  const library = document.querySelector('.library');
  const catalog = library.querySelector('.catalog');
  const works = [...catalog.querySelectorAll('article')];
  const shelf = library.querySelector('.shelf');
  const scroller = shelf.parentNode;
  const years = [...library.querySelectorAll('.years button')];
  const [previous,selection,next] = library.querySelectorAll('.catalog-nav button');
  const note = library.querySelector('.year-note');
  const reader = document.querySelector('dialog');
  const bay = reader.querySelector('.bay');
  const curtain = reader.querySelector('.curtain');
  const controls = reader.querySelector('.reader-bar');
  const [close,back,forward] = reader.querySelectorAll('button');
  if (!reader.showModal) return;
  const duration = 1260, slideTime = 560;
  const logos = {zenith:'zenith.webp',pantrio:'pantrio.webp',vow:'vow.webp',assembly:'assembly.svg',study:'study.svg',scene:'scenedub.webp'};
  const serial = index => String(index+1).padStart(2,'0');
  const wrap = index => (index+works.length)%works.length;
  const phase = (value,start,end) => Press.smooth((value-start)/(end-start));
  let selected = 2, opener, current, animation, queuedClose = false;
  let state = 'shelf';
  const edition = {
    info: [.89,.62,.18], mg: [.96,.63,.206], zenith: [1.028,.724,.249], pantrio: [.92,.665,.233],
    vow: [1,.65,.203], assembly: [1.03,.736,.256], study: [.951,.651,.215], scene: [1,.7,.226]
  };

  function makeBook(work,index) {
    const {year,title,binding} = work.dataset;
    const logo = logos[work.id];
    const {spine,front} = Editions(work.id,title);
    const [height,width,thickness] = edition[work.id];
    const long = title.length > 9 ? 'long' : '';
    const book = document.createElement('button');
    book.className = `book ${binding}`;
    book.dataset.book = work.id;
    book.style.setProperty('--thickness',`max(44px,calc(var(--height)*${thickness}))`);
    book.style.setProperty('--cover',`calc(var(--height)*${width})`);
    book.style.height = `calc(var(--height)*${height})`;
    book.setAttribute('aria-haspopup','dialog');
    book.setAttribute('aria-label',`Open ${work.querySelector('h3').textContent}, ${year}`);
    book.innerHTML = `<span class="socket" aria-hidden="true"></span><span class="volume ${binding}" data-book="${work.id}">
      <span class="spine ${long}">${spine}<strong>${work.id === 'assembly' ? 'Step by Step' : title}</strong><small>${year}</small></span>
      <span class="case" aria-hidden="true"><span class="cover">${front}</span><span class="verso endpaper"></span></span></span>`;
    if (logo) {
      const plate = new Image(96,96);
      plate.alt = `${title} logo`;
      plate.className = 'colour-plate';
      plate.loading = 'lazy';
      plate.src = `assets/logos/${logo}`;
      work.querySelector('.leaf').prepend(plate);
    }
    book.addEventListener('pointerenter',event => {
      if (event.pointerType === 'mouse' && !Press.small.matches && state === 'shelf') preview(index,false);
    });
    book.addEventListener('focus',() => {
      if (state === 'shelf' && book.matches(':focus-visible')) preview(index);
    });
    book.addEventListener('click',event => {
      if (Press.small.matches && selected !== index) preview(index);
      else openBook(index,book);
    });
    shelf.append(book);
    return book;
  }
  const books = works.map(makeBook);
  const slots = books.map((book,index) => ({book,socket:book.querySelector('.socket'),progress:Number(index === selected)}));
  let pitch, targetLeft, lastPull, onReady;
  function place(now) {
    const small = Press.small.matches;
    const step = Press.reduced.matches || document.hidden ? 1 : Math.max(0,Math.min(34,now-lastPull))/(onReady ? 200 : 540);
    lastPull = now;
    let offset = 0, moving = false;
    for (const [index,slot] of slots.entries()) {
      const target = Number(index === selected);
      slot.progress = Press.clamp(slot.progress+(target ? step : -step));
      moving ||= slot.progress !== target;
    }
    for (const [index,slot] of slots.entries()) {
      const {book,width,thickness,progress} = slot;
      const lift = phase(progress,0,.26);
      const turn = phase(progress,.26,1);
      const yaw = 90.5-(small ? 91.5 : 95.5)*turn;
      const radians = yaw*Math.PI/180;
      const spine = Math.max(0,Math.sin(radians))*thickness;
      const face = Math.max(0,Math.cos(radians))*width;
      const gap = (small ? 0 : 14)*turn;
      const aside = Press.smooth(slots[index-1]?.progress ?? 0)-Press.smooth(slots[index+1]?.progress ?? 0);
      const hinge = small ? (spine-face)/2+4*aside*(1-turn) : spine+gap;
      const depth = lift*(width+thickness+18);
      if (!small) book.style.transform = `translateX(${offset}px)`;
      const pose = `translate3d(${hinge}px,${-7*lift}%,${depth}px) rotateY(${yaw}deg)`;
      if (slot.pose !== pose) {
        slot.pose = pose;
        book.style.setProperty('--pose',pose);
      }
      offset += face+spine+2*gap-thickness;
    }
    if (moving) Press.request(place);
    else if (onReady) {
      const finish = onReady;
      onReady = null;
      finish();
    }
  }
  function measureShelf() {
    pitch = (books.at(-1).offsetLeft-books[0].offsetLeft)/(books.length-1);
    for (const slot of slots) {
      slot.width = slot.socket.offsetWidth;
      slot.thickness = parseFloat(getComputedStyle(slot.socket).paddingLeft) || slot.book.offsetWidth;
      if (Press.small.matches) slot.book.style.transform = '';
    }
    place(performance.now());
    center(true);
  }
  function center(instant = false) {
    const book = books[selected];
    const left = Press.small.matches ? book.offsetLeft-books[0].offsetLeft : shelf.offsetLeft + book.offsetLeft + slots[selected].width/2 - scroller.clientWidth/2;
    targetLeft = !instant && Math.abs(left-scroller.scrollLeft)>1 ? left : null;
    scroller.scrollTo({left,behavior:instant || Press.reduced.matches ? 'instant' : 'smooth'});
  }
  function followSnap() {
    if (!Press.small.matches || !pitch || state !== 'shelf') return;
    if (targetLeft != null && Math.abs(scroller.scrollLeft-targetLeft)>1) return;
    targetLeft = null;
    const nearest = Math.max(0,Math.min(books.length-1,Math.round(scroller.scrollLeft/pitch)));
    if (nearest !== selected) preview(nearest,false);
  }
  scroller.addEventListener('scroll',() => Press.request(followSnap),{passive:true});
  for (const type of ['pointerdown','touchstart','wheel']) scroller.addEventListener(type,() => { targetLeft = null; },{passive:true});
  function preview(index,scroll = true) {
    selected = wrap(index);
    const work = works[selected];
    books.forEach((book,position) => book.classList.toggle('exposed',position === selected));
    years.forEach(tab => tab.setAttribute('aria-pressed',tab.textContent === work.dataset.year));
    selection.innerHTML = `${work.dataset.title}<span class="caps">${Press.small.matches ? 'Tap to open' : 'Open book'} · ${work.dataset.year}</span>`;
    note.textContent = '';
    lastPull = performance.now();
    Press.request(place);
    if (scroll) center();
  }
  function fit(book) {
    const {socket,volume,leaf,work,verso,cover} = book;
    const focused = leaf.contains(document.activeElement) && document.activeElement;
    if (Press.small.matches && leaf.parentNode !== work) work.prepend(leaf);
    if (!Press.small.matches && leaf.parentNode !== verso) verso.append(leaf);
    if (focused && document.activeElement !== focused) focused.focus({preventScroll:true});
    const origin = socket.getBoundingClientRect();
    const end = bay.getBoundingClientRect();
    const slotStyle = getComputedStyle(socket);
    const width = parseFloat(slotStyle.width) || origin.width;
    const height = parseFloat(slotStyle.height) || origin.height;
    const pageWidth = end.width/(Press.small.matches ? 1 : 2);
    const centerX = origin.left+origin.width/2;
    const centerY = origin.top+origin.height/2;
    book.geometry = {left:centerX-end.right+pageWidth/2,top:centerY-end.top-end.height/2,scaleX:width/pageWidth,scaleY:height/end.height,shift:(end.width-pageWidth)/2};
    volume.style.setProperty('--source-height',`${height}px`);
    volume.style.setProperty('--cover',`${width}px`);
    cover.style.transform = `scale(${pageWidth/width},${end.height/height})`;
  }
  function mount(index) {
    const work = works[index], slot = books[index];
    const volume = slot.querySelector('.volume');
    const socket = slot.querySelector('.socket');
    const board = volume.querySelector('.case');
    const cover = board.querySelector('.cover');
    const leaf = work.querySelector('.leaf');
    const paper = document.createElement('div');
    paper.className = 'spread paper';
    paper.append(work);
    const sheet = document.createElement('div');
    sheet.className = 'turn-page';
    sheet.innerHTML = `<div class="recto paper" aria-hidden="true"><span class="caps">Nº ${serial(index)} · ${work.dataset.year}</span><strong>${work.dataset.title}</strong><span class="flower second"></span></div><div class="verso paper"></div>`;
    const verso = sheet.lastElementChild;
    volume.append(paper,sheet);
    bay.append(volume);
    volume.inert = true;
    const book = {volume,slot,socket,board,cover,work,leaf,paper,sheet,verso};
    fit(book);
    return book;
  }
  function shelve({slot,volume,work,leaf,paper,sheet,cover,board}) {
    work.prepend(leaf);
    catalog.append(work);
    sheet.remove();
    paper.remove();
    volume.classList.remove('settled','in-flight');
    volume.inert = false;
    for (const part of [volume,cover,board]) part.removeAttribute('style');
    slot.append(volume);
  }
  function pose(book,progress) {
    const {volume,board,sheet,geometry} = book;
    const {left,top,scaleX,scaleY,shift} = geometry;
    const lift = phase(progress,0,.21);
    const flight = phase(progress,.115,.515);
    const hinge = phase(progress,.44,.81);
    const turn = phase(progress,.65,1);
    const pull = Math.sin(Math.PI*lift);
    const arc = Math.sin(Math.PI*flight);
    const travel = 1-flight;
    const across = left*travel-shift*flight*(1-hinge);
    const down = top*travel + 6*pull - 44*lift*travel - 22*arc;
    const scale = 1 + .08*lift*travel - .02*pull;
    volume.classList.toggle('in-flight',progress < .45);
    if (Press.small.matches) {
      const clearance = 1-.085*flight*(1-phase(progress,.52,.81));
      volume.style.transform = `translate(${across}px,${top*travel}px) scale(${(scaleX*travel+flight)*clearance},${(scaleY*travel+flight)*clearance})`;
      board.style.transform = `translateZ(4px) rotateY(${-90*hinge}deg) scaleX(${1-phase(hinge,.96,1)})`;
      sheet.style.transform = `translateZ(2px) rotateY(${-90*turn}deg) scaleX(${1-phase(turn,.96,1)})`;
    } else {
      volume.style.transform = `translate(${across}px,${down}px) rotateZ(${-2*pull}deg) rotateY(${-5*travel-19*arc}deg) rotateX(${8*arc}deg) scale(${(scaleX*travel+flight)*scale},${(scaleY*travel+flight)*scale})`;
      board.style.transform = `rotateY(${-180*hinge}deg) translateZ(4px)`;
      sheet.style.transform = `rotateY(${-180*turn}deg) translateZ(2px)`;
    }
    curtain.style.transform = `translateY(${100*(1-phase(progress,.08,.48))}%)`;
    controls.style.transform = `translate(-50%,${-35*(1-phase(progress,.68,.97))}vh)`;
  }
  function tick(now) {
    if (!animation) return;
    const {start,length,draw,finish} = animation;
    const progress = Press.reduced.matches || document.hidden ? 1 : Press.clamp((now-start)/length);
    draw(progress);
    if (progress < 1) Press.request(tick);
    else {
      animation = null;
      finish();
    }
  }
  function run(length,draw,finish) {
    const start = performance.now();
    animation = {start,length,draw,finish};
    tick(start);
  }
  function settle() {
    current.volume.classList.add('settled');
    current.volume.inert = false;
    reader.querySelector('.reader-bar .caps').textContent = `Book ${serial(selected)} / ${serial(works.length-1)}`;
    reader.setAttribute('aria-label',current.leaf.querySelector('h3').textContent);
    state = 'reading';
    if (queuedClose) shut();
  }
  function openBook(index,button) {
    if (state !== 'shelf') return;
    Press.stop();
    state = 'opening';
    opener = button;
    preview(index,false);
    reader.setAttribute('aria-label',works[index].querySelector('h3').textContent);
    controls.querySelector('.caps').textContent = `Book ${serial(index)} / ${serial(works.length-1)}`;
    scroller.scrollTo({left:scroller.scrollLeft,behavior:'instant'});
    reader.showModal();
    close.focus({preventScroll:true});
    const slot = books[index];
    function lift() {
      if (state !== 'opening' || current) return;
      const position = slot.querySelector('.socket').getBoundingClientRect();
      if (Press.small.matches || position.left < 0 || position.right > innerWidth) center(true);
      current = mount(index);
      run(duration,progress => pose(current,progress),settle);
    }
    onReady = lift;
    place(performance.now());
  }
  function restore() {
    const destination = opener === selection ? selection : books[selected];
    if (current) shelve(current);
    current = opener = null;
    queuedClose = false;
    if (reader.open) reader.close();
    curtain.style.transform = controls.style.transform = '';
    destination.focus({preventScroll:true});
    state = 'shelf';
  }
  function shut() {
    if (state === 'opening' || state === 'sliding') { queuedClose = true; return; }
    if (state !== 'reading') return;
    state = 'closing';
    close.focus({preventScroll:true});
    current.volume.inert = true;
    current.volume.classList.remove('settled');
    fit(current);
    run(duration,progress => pose(current,1-progress),restore);
  }
  function move(step) {
    if (state !== 'reading') return;
    state = 'sliding';
    if (current.volume.contains(document.activeElement)) close.focus({preventScroll:true});
    const outgoing = current;
    outgoing.volume.inert = true;
    preview(wrap(selected+step),false);
    center(true);
    current = mount(selected);
    pose(current,1);
    run(slideTime,progress => {
      const shift = Press.smooth(progress);
      if (Press.small.matches) {
        const angle = step*180*shift;
        const scale = 1-.16*Math.sin(Math.PI*shift);
        outgoing.volume.style.transform = `rotateY(${-angle}deg) scale(${scale})`;
        current.volume.style.transform = `rotateY(${step*180-angle}deg) scale(${scale})`;
        return;
      }
      outgoing.volume.style.transform = `translateX(${-step*shift*110}vw) rotateZ(${-step*shift*4}deg)`;
      current.volume.style.transform = `translateX(${step*(1-shift)*110}vw) rotateZ(${step*(1-shift)*4}deg)`;
    },() => { shelve(outgoing); settle(); });
  }
  function resize() {
    measureShelf();
    if (!current) return;
    fit(current);
  }
  addEventListener('resize',resize);
  Press.small.addEventListener('change',() => preview(selected,false));
  let swipe;
  bay.addEventListener('touchstart',event => {
    swipe = state === 'reading' && Press.small.matches && event.touches.length === 1 ? event.touches[0] : null;
  },{passive:true});
  bay.addEventListener('touchcancel',() => { swipe = null; });
  bay.addEventListener('touchend',event => {
    if (!swipe) return;
    const across = event.changedTouches[0].clientX-swipe.clientX;
    const down = event.changedTouches[0].clientY-swipe.clientY;
    swipe = null;
    if (Math.abs(across) > Math.max(48,Math.abs(down)*1.6)) move(across < 0 ? 1 : -1);
  },{passive:true});
  reader.addEventListener('close',() => {
    if (reader.open || state === 'shelf') return;
    queuedClose = false;
    if (animation) tick(Infinity);
    if (state !== 'shelf') restore();
  });
  reader.addEventListener('cancel',event => { event.preventDefault(); shut(); });
  reader.addEventListener('click',event => {
    if (state === 'reading' && (event.target === reader || event.target === bay)) shut();
  });
  reader.addEventListener('keydown',event => {
    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      event.preventDefault();
      if (!event.repeat) move(event.key === 'ArrowLeft' ? -1 : 1);
    }
    if (event.key !== 'Tab') return;
    const last = state === 'reading' ? current.leaf.querySelector('a') : forward;
    if (event.shiftKey && document.activeElement === close) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      close.focus();
    }
  });
  document.addEventListener('visibilitychange',() => { if (document.hidden) tick(performance.now()); });
  Press.reduced.addEventListener('change',() => tick(performance.now()));
  close.addEventListener('click',shut);
  back.addEventListener('click',() => move(-1));
  forward.addEventListener('click',() => move(1));
  years.forEach(tab => tab.addEventListener('click',() => {
    const index = works.findIndex(work => work.dataset.year >= tab.textContent);
    preview(index);
    if (works[index].dataset.year !== tab.textContent) {
      years.forEach(button => button.setAttribute('aria-pressed',button === tab));
      note.textContent = 'No books dated 2025. The next one is from 2026.';
    }
  }));
  previous.addEventListener('click',() => preview(selected-1));
  next.addEventListener('click',() => preview(selected+1));
  selection.addEventListener('click',() => openBook(selected,selection));
  catalog.hidden = true;
  preview(selected,false);
  library.querySelector('.shelf-ui').hidden = false;
  measureShelf();
})();
