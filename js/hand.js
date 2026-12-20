(() => {
  const closing = document.querySelector('.closing');
  const stage = closing.querySelector('.last-stage');
  const finishLine = closing.querySelector('#finis');
  const hand = stage.querySelector('.hand');
  const prompt = stage.querySelector('.deal-link');
  const credit = stage.querySelector('footer p');
  const portrait = matchMedia('(max-aspect-ratio: 4/5)');
  const phase = (value,start,end) => Press.smooth((value-start)/(end-start));
  const arc = value => value === 1 ? 0 : Math.sin(Math.PI*value);
  const print = (id,detail = '') => `<svg aria-hidden="true" viewBox="0 0 240 340" class="${id}"><use href="/assets/clubs.svg#${id}"/>${detail}</svg>`;
  const cards = [
    ['ten','10',-2],['king','K',2,'The Shipper'],['jack','J',-1,'The Builder'],
    ['queen','Q',1,'The Filmmaker'],['ace','A',0,'Dayyan Wani']
  ];
  const pile = document.createElement('div');
  pile.className = 'pile';
  const carton = document.createElement('div');
  carton.className = 'carton';
  carton.innerHTML = print('tool','<text x="118" y="279">DW</text>')+'<span class="flap"></span>';
  const flap = carton.lastElementChild;
  hand.append(pile,carton);

  let progress = 0, pointed, focused;
  const deck = cards.map(([name,rank,slot,role]) => {
    const button = document.createElement('button');
    button.className = 'playing-card';
    button.setAttribute('aria-label',`Flip ${name} of clubs${role ? ' — '+role : ''}`);
    button.setAttribute('aria-pressed','false');
    const corner = `<g transform="translate(${slot > 0 ? 220 : 20} 0)"><text class="${rank === '10' ? 'double' : ''}" y="39">${rank}</text><use href="/assets/clubs.svg#pip" transform="translate(0 56) scale(.21)"/></g>`;
    const signature = slot === 0 ? '<text class="signature" x="120" y="52">Dayyan Wani</text><text class="date" x="120" y="285">MMXXVI</text>' : '';
    const face = print(name,`${corner}<g transform="rotate(180 120 170)">${corner}</g>${signature}`);
    button.innerHTML = `<span class="float"><span class="turn">${face}${print('reverse')}</span></span>`;
    pile.append(button);
    const float = button.firstElementChild;
    const card = {button,slot,float,turn:float.firstElementChild,lift:0,flip:0,back:false};
    button.addEventListener('pointerenter',event => {
      if (event.pointerType === 'touch') return;
      pointed = card;
      wake();
    });
    button.addEventListener('pointerleave',() => { pointed = null; wake(); });
    button.addEventListener('focus',() => {
      if (button.matches(':focus-visible')) { focused = card; wake(); }
    });
    button.addEventListener('blur',() => { focused = null; wake(); });
    button.addEventListener('click',() => {
      if (pile.inert) return;
      card.back = !card.back;
      button.setAttribute('aria-pressed',String(card.back));
      if (Press.reduced.matches) {
        card.flip = Number(card.back);
        pose();
      } else wake();
    });
    return card;
  });

  function pose() {
    const compact = portrait.matches;
    const arrive = phase(progress,0,.17);
    const extract = phase(progress,.24,.43);
    const clear = phase(progress,.40,.52);
    const cut = phase(progress,.45,.56);
    const deal = phase(progress,.56,.87);
    const finish = phase(progress,.84,.96);
    const idle = (1-arrive)*(Press.small.matches ? .22 : 1);
    const size = 1+((compact ? .58 : .02)-extract*.18)*(1-clear);
    hand.style.transform = `translate(${-32*idle}%,${68*idle}%) rotate(${-7-11*idle+7*clear}deg) scale(${size})`;
    carton.style.transform = `translateY(${extract*(Press.small.matches ? 59 : 93)+clear*38}%) rotate(${clear*9}deg)`;
    carton.style.opacity = Press.small.matches ? 1-phase(progress,.31,.415) : 1-phase(progress,.385,.485);
    flap.style.transform = `rotateX(${phase(progress,.14,.26)*173}deg)`;
    flap.style.opacity = 1-phase(progress,.245,.292);
    prompt.style.opacity = 1-phase(progress,.24,.32);
    prompt.inert = progress > .43;
    credit.style.opacity = finish;
    credit.inert = progress < .92;
    pile.inert = progress < .94;
    const spacing = compact ? 36 : 72;
    const angle = compact ? 14 : 10;
    for (const [index,card] of deck.entries()) {
      const {button,slot,lift,flip} = card;
      const side = slot < 0 ? -1 : 1;
      const riffle = phase(progress,.54+index*.015,.61+index*.015);
      const split = cut*(1-riffle);
      const spring = arc(riffle);
      const start = .615+index*.044;
      const land = phase(progress,start,start+.148);
      const flight = arc(land);
      const reach = land*slot;
      const across = side*split*49 + reach*spacing;
      const rise = (1-clear)*extract*-23 + split*side*6 - spring*11 - flight*(slot ? 13 : 19);
      const row = compact ? [35,-33,9][Math.abs(slot)] : slot*slot*5.1-10;
      const pickup = Math.max(lift,arc(flip)*.85);
      const depth = index + pickup*15 + flight*6 + spring*7;
      const twist = reach*angle + side*(spring*7+split*5+flight*6);
      const scale = 1+(slot ? 0 : compact ? .14 : .055)*land;
      button.style.transform = `translate3d(${across}%,${rise+row*land-(1-deal)*index*.68}%,${depth}px) rotate(${twist}deg) scale(${scale})`;
      const spread = deck.reduce((sum,other) => sum + Math.sign(slot-other.slot)*other.lift,0);
      card.float.style.transform = `translate(${spread*(compact ? 1 : 6)}%,${-pickup*10}%) rotate(${pickup*(slot ? -slot*2 : -2)}deg)`;
      const reveal = phase(land,.06,.93)*(1-Press.smooth(flip));
      card.turn.style.transform = `rotateX(${spring*24+flight*10+lift*6}deg) rotateY(${side*180*(1-reveal)+lift*side*5}deg)`;
    }
  }

  function interact(now,elapsed) {
    let moving = false;
    for (const card of deck) {
      const target = Number(card === (pointed || focused) && !pile.inert);
      const gap = target-card.lift;
      card.lift = Math.abs(gap) < .002 ? target : card.lift+gap*(1-Math.exp(-elapsed/68));
      card.flip = Press.clamp(card.flip+(card.back ? 1 : -1)*elapsed/420);
      if (card.lift !== target || card.flip !== Number(card.back)) moving = true;
    }
    pose();
    return moving;
  }
  function reset() {
    pointed = focused = null;
    for (const card of deck) {
      card.lift = card.flip = 0;
      card.back = false;
      card.button.setAttribute('aria-pressed','false');
    }
  }
  function scrub(value) {
    if (value < .94 && progress >= .94) {
      pointed = focused = null;
      for (const card of deck) card.lift = 0;
    }
    if (value < .61 && progress >= .61) reset();
    progress = value;
    pose();
  }
  const wake = Press.motion(hand,interact,reset);
  const lead = () => stage.offsetHeight*.42;
  Press.scrollScene(closing,stage,scrub,() => -lead(),() => closing.offsetHeight-finishLine.offsetHeight+lead());
  function configure() {
    if (Press.reduced.matches) {
      reset();
      scrub(1);
    }
    Press.invalidate();
  }
  portrait.addEventListener('change',configure);
  Press.reduced.addEventListener('change',configure);
  configure();
})();
