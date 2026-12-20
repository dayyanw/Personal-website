(() => {
  const tear = document.querySelector('.ink-break');
  const edge = tear.firstElementChild;
  const roll = document.querySelector('.mail-run');
  const stage = roll.querySelector('.mail-stage');
  const sheet = stage.querySelector('.postcard');
  const envelope = stage.querySelector('.envelope');
  const seal = envelope.querySelector('.seal');
  const lid = envelope.querySelector('.lid');
  const closing = document.querySelector('.closing');
  const book = closing.querySelector('.last-book');
  const board = book.querySelector('.back-board');
  const page = book.querySelector('footer');
  const narrow = matchMedia('(max-width: 760px)');
  const phase = (value,start,end) => Press.smooth((value-start)/(end-start));
  const seam = [], fragments = [[],[],[]];
  for (let index=0;index<=240;index++) {
    const left = index*6;
    const top = Math.round((184-index*.62+Math.sin(index*.08)*12+Math.sin(index*1.9)*6)/5)*5;
    seam.push(`V${top}H${left+6}`);
    for (let layer=0;layer<3;layer++) {
      const size = 6-layer*1.5;
      const shift = Math.abs(Math.sin(index*16.43+layer*1.9));
      if (shift > .78-layer*.16) continue;
      fragments[layer].push(`M${left} ${top+2+Math.floor(shift*9)*6+layer*7}h${size}v${size}h-${size}Z`);
    }
  }
  edge.innerHTML = `<svg viewBox="0 0 1440 245" preserveAspectRatio="none"><path id="carbon" d="M0 0${seam.join('')}V0Z"/><use href="#carbon" fill="#ad9770" y="6"/><use href="#carbon" fill="#15130f"/>${fragments.map((paths,index) => `<path class="cinders" d="${paths.join('')}" fill="${index === 1 ? '#856f48' : '#15130f'}"/>`).join('')}</svg>`;
  const cinders = edge.querySelectorAll('.cinders');
  Press.scrollScene(tear,edge,value => {
    const lift = Press.smooth(value);
    edge.style.transform = `scaleY(${1-lift*.72})`;
    cinders.forEach((group,index) => {
      group.style.transform = `translate(${-lift*34*index}px,${lift*(index+1)*110}px)`;
    });
  },() => -stage.offsetHeight,() => stage.offsetHeight);

  function unfold(value) {
    const crack = phase(value,.035,.21);
    const open = phase(value,.17,.48);
    const slide = phase(value,.34,.81);
    const folded = 1-phase(value,.47,.86);
    seal.firstElementChild.style.transform = `translate(${-57*crack}%,${39*crack}%) rotate(${-44*crack}deg)`;
    seal.lastElementChild.style.transform = `translate(${49*crack}%,${78*crack}%) rotate(${29*crack}deg)`;
    seal.inert = value > .42;
    lid.style.transform = `rotateX(${open*177}deg)`;
    envelope.style.transform = `translateY(calc(${slide*115}svh + ${slide*100}%)) rotate(${5*slide}deg)`;
    const lift = Math.sin(Math.PI*slide);
    const offset = 25*folded;
    sheet.style.transform = `translate(${narrow.matches ? 0 : offset}%,${(narrow.matches ? offset : 0)-9*lift}%) rotate(${-2*lift}deg) scale(${1-.1*folded})`;
    sheet.lastElementChild.style.transform = narrow.matches ? `rotateX(${179*folded}deg)` : `rotateY(${-179*folded}deg)`;
    sheet.inert = value < .76;
  }
  function bind(value) {
    const shut = phase(value,.18,.79);
    const shift = innerWidth <= 760 ? 0 : Press.small.matches ? 15 : 25;
    book.style.transform = `translateX(${shift*shut}%) rotateZ(${3*shut}deg) rotateX(${6*shut}deg)`;
    board.style.transform = `rotateY(${-180*shut}deg)`;
    page.inert = shut > .56;
  }
  Press.scrollScene(roll,stage,unfold);
  Press.scrollScene(closing,closing.firstElementChild,bind);
  function configure() {
    stage.classList.toggle('unsealing',!Press.reduced.matches);
    if (Press.reduced.matches) {
      for (const element of [edge,...cinders,sheet,sheet.lastElementChild,board,book]) element.style.transform = '';
      sheet.inert = page.inert = false;
    }
    Press.invalidate();
  }
  Press.reduced.addEventListener('change',configure);
  narrow.addEventListener('change',configure);
  configure();

  const grid = stage.querySelector('.ledger');
  const mouse = matchMedia('(hover: hover) and (pointer: fine) and (min-width: 761px)');
  let layout, cursor, across = 0, down = 0, force = 0;
  function draw() {
    if (!mouse.matches || Press.small.matches) return false;
    layout ??= Press.canvasSize(grid,1.5);
    const {context,width,height} = layout;
    const delta = (cursor ? 1 : 0)-force;
    force += delta*.15;
    const horizontal = cursor ? cursor.left-across : 0, vertical = cursor ? cursor.top-down : 0;
    across += horizontal*.19;
    down += vertical*.19;
    context.clearRect(0,0,width,height);
    context.beginPath();
    function warp(left,top) {
      const offset = left-across, rise = top-down;
      const weight = .62*force*Math.exp(-(offset*offset+rise*rise)/32000);
      context.lineTo(left-offset*weight,top-rise*weight);
    }
    for (let row=0;row<height;row+=28) {
      context.moveTo(-50,row);
      for (let left=-40;left<width+50;left+=14) warp(left,row);
    }
    for (let column=0;column<width;column+=56) {
      context.moveTo(column,-50);
      for (let top=-40;top<height+50;top+=14) warp(column,top);
    }
    context.strokeStyle = '#56432738';
    context.lineWidth = .8;
    context.stroke();
    return Math.abs(delta) > .003 || Math.abs(horizontal)+Math.abs(vertical) > .25;
  }
  const redraw = Press.motion(stage,draw,() => { cursor = null; force = 0; });
  stage.addEventListener('pointermove',event => {
    if (event.pointerType !== 'mouse' || !mouse.matches) return;
    const bounds = grid.getBoundingClientRect();
    cursor = {left:event.clientX-bounds.left,top:event.clientY-bounds.top};
    redraw();
  });
  stage.addEventListener('pointerleave',() => { cursor = null; redraw(); });
  new ResizeObserver(() => { layout = null; redraw(); }).observe(grid);
})();
