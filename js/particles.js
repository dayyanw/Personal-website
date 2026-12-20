(() => {
  const craft = document.querySelector('.craft');
  const stage = craft.querySelector('.page');
  const flow = stage.querySelector('.craft-flow');
  const canvas = craft.querySelector('.particle-print canvas');
  const caption = craft.querySelector('.plate-caption');
  const register = craft.querySelector('.register');
  const present = craft.querySelector('.present');
  const rows = [...present.querySelectorAll('li')];
  const levels = [...register.querySelectorAll('li')];
  const drawer = register.querySelector('.drawer');
  const stick = register.querySelector('.stick');
  const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ&';
  const words = levels.map(level => {
    const name = document.createElement('b');
    name.textContent = level.firstChild.textContent.trim();
    level.firstChild.replaceWith(name);
    return name.textContent;
  });
  drawer.innerHTML = [...alphabet+'✳'].map(letter => `<i>${letter}</i>`).join('');
  const sorts = Array.from({length:Math.max(...words.map(word => word.length))},() => stick.appendChild(document.createElement('i')));
  const notes = rows.map(row => {
    const pieces = row.textContent.split(' ').map(word => {
      const piece = document.createElement('span');
      piece.textContent = word+' ';
      return piece;
    });
    row.replaceChildren(...pieces);
    return pieces;
  });
  const names = ['I · The quill','II · The app','III · The summit','IV · The kite','V · The book'];
  const repeat = (count,draw) => Array.from({length:count},(_,index) => draw(index)).join('');
  const drawings = [
    ['M55 179Q50 95 129 44L130 64L143 36Q178 19 219 13Q216 52 183 94L155 99L175 104Q137 153 71 170Z',
      'M22 226Q82 128 208 22M30 224Q96 119 203 31M37 223H194M48 216H129',
      'M49 194Q122 88 212 17'+repeat(12,index => `M${64+index*10} ${164-index*11}l${8+index} -46M${69+index*10} ${167-index*11}l51 -19`)],
    ['M81 12H159Q185 12 185 38V202Q185 228 159 228H81Q55 228 55 202V38Q55 12 81 12Z M81 23Q66 23 66 38V202Q66 217 81 217H159Q174 217 174 202V38Q174 23 159 23Z M100 80H140Q158 80 158 98V140Q158 158 140 158H100Q82 158 82 140V98Q82 80 100 80Z',
      'M100 35H140M97 206H143M48 63V86M48 94V117M191 69V103',
      'M89 136L111 101L124 120L132 108L151 136M102 134H139'],
    ['M10 175L65 100L79 114L123 48L161 103L175 88L232 175L120 201Z M122 50L86 148L116 130L128 143L140 122L159 129Z M88 80A38 38 0 1 1 153 72L123 29Z',
      'M10 175L65 100L79 114L123 48L161 103L175 88L232 175M23 186L98 211H145L212 188M96 222H150',
      'M15 175L81 142L65 163L103 147M123 51L147 127L160 110M174 89L161 148L181 129L186 160M91 196Q172 183 117 176T120 155'+repeat(10,index => `M${15+index*6} 170l39 -52M${147+index*6} 176l28 -39`)],
    ['M105 15L197 59L126 168L41 74ZM105 15L112 47L197 59ZM112 47L41 74L126 168Z M121 184L95 169L101 193ZM81 184L59 167L61 193ZM53 196L35 211L58 216Z',
      'M105 15L197 59L126 168L41 74ZM105 15L126 168M41 74Q104 28 197 59M126 168C128 212 39 153 48 207Q53 231 98 221M24 62L71 23M169 146L214 76',
      'M105 15L126 168M41 74Q104 28 197 59'+repeat(6,index => `M${134+index*8} 48l-12 ${94-index*12}`)],
    ['M120 72Q66 33 21 50V172Q69 161 120 194Q171 161 219 172V50Q174 33 120 72Z',
      'M21 63L10 69V189Q72 177 120 207Q168 177 230 189V69L219 63M28 181Q74 175 120 202Q166 175 212 181',
      'M120 72V194M115 71V191'+repeat(9,index => `M33 ${64+index*11}q36 -3 70 17M137 ${81+index*11}q34 -20 70 -17`)]
  ];
  let active = false, paper, shapes, motes, previous, current, metrics;
  function sample([solid,outline,carve]) {
    const block = document.createElement('canvas');
    block.width = block.height = 240;
    const pen = block.getContext('2d');
    pen.fill(new Path2D(solid),'evenodd');
    pen.lineWidth = 5;
    pen.stroke(new Path2D(outline));
    pen.globalCompositeOperation = 'destination-out';
    pen.lineWidth = 3.5;
    pen.stroke(new Path2D(carve));
    const pixels = pen.getImageData(0,0,240,240).data;
    const points = [];
    for (let index = 0;index < pixels.length;index += 4) {
      if (pixels[index+3] < 100) continue;
      const across = index/4%240-120, down = Math.floor(index/960)-120;
      points.push({across,down,angle:Math.atan2(down,across)});
    }
    points.sort((first,second) => first.angle-second.angle);
    return motes.map((_,index) => points[Math.floor(index*points.length/motes.length)]);
  }
  const proofs = craft.querySelector('.proofs');
  proofs.innerHTML = drawings.map(([solid,outline,carve]) => `<svg viewBox="0 0 240 240"><path fill="currentColor" fill-rule="evenodd" d="${solid}"/><path fill="none" stroke="currentColor" stroke-width="5" d="${outline}"/><path fill="none" stroke="#eee3c8" stroke-width="4" d="${carve}"/></svg>`).join('');
  const prints = [...proofs.children];
  const strokes = drawings.map(parts => parts.map(shape => new Path2D(shape)));
  function print(value) {
    if (previous === value) return;
    previous = value;
    const figure = Math.min(4,Math.floor(value));
    const phase = value-figure;
    const release = figure ? 1-Press.smooth(phase/.22) : 0;
    const set = Press.smooth(figure ? (phase-.18)/.32 : phase/.48);
    const kiss = Press.smooth((phase-.52)/.24);
    if (figure !== current) {
      current = figure;
      caption.textContent = `Fig. ${names[figure]}`;
    }
    prints.forEach((proof,index) => proof.classList.toggle('printed',index < figure || (index === figure && kiss === 1)));
    paper ??= Press.canvasSize(canvas,Press.small.matches ? 1.5 : 2);
    if (!shapes) {
      motes = Array.from({length:Press.small.matches ? 1250 : 2600},(_,index) => {
        const angle = index*2.399963, reach = 12+(index*73%136);
        return {across:Math.cos(angle)*reach,down:Math.sin(angle)*reach,radius:.74+(index*13%17)/20};
      });
      shapes = drawings.map(sample);
    }
    const {context,width,height} = paper;
    const scale = Math.min(width,height)/268;
    context.clearRect(0,0,width,height);
    context.save();
    context.translate(width/2,height/2);
    context.scale(scale,scale);
    context.fillStyle = context.strokeStyle = '#27241e';
    if (kiss < 1) {
      const burst = 1-set-release;
      context.save();
      context.beginPath();
      context.rect(-140,-140+280*kiss,280,280);
      context.clip();
      context.beginPath();
      motes.forEach(({across,down,radius},index) => {
        const point = shapes[figure][index];
        const prior = shapes[Math.max(0,figure-1)][index];
        const left = prior.across*release+point.across*set+across*burst;
        const top = prior.down*release+point.down*set+down*burst-7*(1-kiss)*(1-release);
        const size = radius*(Press.small.matches ? 1.55 : 1.12);
        context.moveTo(left+size,top);
        context.arc(left,top,size,0,Math.PI*2);
      });
      context.fill();
      context.restore();
    }
    if (kiss > 0) {
      const [solid,outline,carve] = strokes[figure];
      context.beginPath();
      context.rect(-140,-140,280,280*kiss);
      context.clip();
      context.translate(-120,-120);
      context.fill(solid,'evenodd');
      context.lineWidth = 5;
      context.stroke(outline);
      context.globalCompositeOperation = 'destination-out';
      context.lineWidth = 3.5;
      context.stroke(carve);
    }
    context.restore();
  }
  function measure() {
    const rail = stick.getBoundingClientRect();
    const cells = [...drawer.children].map(cell => cell.getBoundingClientRect());
    const sort = sorts[0].getBoundingClientRect();
    const available = stage.clientHeight;
    const end = Math.max(0,flow.offsetHeight-available);
    const start = Math.min(end,Math.max(0,register.offsetTop-22));
    const rows = Math.max(0,register.offsetHeight+35-available);
    return {start,end,rows,pitch:stick.clientWidth/16,origins:cells.map(cell => [cell.left-rail.left,cell.top-rail.top]),height:sorts[0].offsetHeight || sort.height};
  }
  function compose(value) {
    metrics ??= measure();
    const {pitch,origins,height} = metrics;
    const row = Math.min(7,Math.floor(value));
    const step = value-row;
    const word = words[row];
    const strike = Math.sin(Math.PI*Press.clamp((step-.64)/.22));
    sorts.forEach((sort,index) => {
      const letter = word[index];
      sort.hidden = !letter || letter === ' ';
      if (sort.hidden) return;
      if (sort.textContent !== letter) sort.textContent = letter;
      const travel = Press.smooth((step-.29*index/word.length)/.41)*(row === 7 ? 1 : 1-Press.smooth((step-.86)/.14));
      const [left,top] = origins[alphabet.indexOf(letter.toUpperCase())];
      const lift = Math.sin(travel*Math.PI);
      const offset = pitch*(index+(16-word.length)/2);
      sort.style.opacity = Press.smooth(travel*4);
      sort.style.transform = `translate(${left+(offset-left)*travel}px,${top*(1-travel)-lift*height+strike*3}px) rotate(${lift*(index%2 ? 11 : -11)}deg) scale(${1+lift*.2-strike*.08})`;
    });
    levels.forEach((level,index) => {
      const press = Press.smooth((value-index-.64)/.18);
      const dots = Press.smooth((value-index-.69)/.17);
      level.firstChild.style.opacity = press;
      level.lastElementChild.style.opacity = dots;
      level.style.transform = `scaleY(${1-(index === row ? strike*.14 : 0)})`;
    });
  }
  let scrubbed, settleAt, settling, impression, composition;
  function settle(now) {
    if (!settling) return;
    if (!active || now < settleAt) {
      if (active) Press.request(settle);
      return;
    }
    const amount = Press.smooth((now-settleAt)/270);
    const rest = Math.floor(scrubbed)+.81;
    impression = scrubbed+(rest-scrubbed)*amount;
    print(impression);
    if (Press.small.matches && composition < 8) {
      const word = Math.floor(composition)+.84;
      compose(composition+(word-composition)*amount);
    }
    settling = amount < 1;
    if (settling) Press.request(settle);
  }
  function morph(fraction) {
    if (!active || !canvas.clientWidth) return;
    const small = Press.small.matches;
    const target = Math.min(4.81,fraction*5/(small ? .38 : 1));
    if (Math.floor(impression) !== Math.floor(target)) impression = Math.floor(target);
    scrubbed = Math.max(impression,target);
    print(scrubbed);
    settleAt = performance.now()+90;
    const typeset = small ? Press.clamp((fraction-.46)/.34) : Press.clamp(fraction/.94);
    composition = .86+7.14*typeset;
    compose(composition);
    settling = scrubbed%1 < .76 || (small && typeset > 0 && typeset < 1);
    if (settling) Press.request(settle);
    if (small) {
      const {start,end,rows} = metrics;
      const position = start*Press.smooth((fraction-.37)/.12)+rows*typeset;
      flow.style.transform = `translateY(${-position-(end-position)*Press.smooth((fraction-.79)/.19)}px)`;
    }
    const writing = small ? 5*Press.clamp((fraction-.80)/.19) : 1+4*Press.clamp(fraction/.95);
    notes.forEach((pieces,row) => pieces.forEach((piece,index) => {
      const written = Press.clamp((writing-row)*pieces.length-index);
      piece.style.opacity = written;
    }));
  }
  const refresh = Press.scrollScene(craft,stage,morph);
  function arrange() {
    paper = shapes = previous = current = metrics = null;
    flow.style.transform = '';
    craft.classList.toggle('morphing',!Press.reduced.matches);
    if (Press.reduced.matches) {
      for (const item of craft.querySelectorAll('li,li > *')) item.removeAttribute('style');
      caption.textContent = 'Fig. V · The book';
    }
    refresh();
  }
  Press.observe(stage,() => { active = true; refresh(); },() => { active = false; });
  new ResizeObserver(arrange).observe(canvas);
  new ResizeObserver(arrange).observe(drawer);
  new ResizeObserver(arrange).observe(flow);
  document.fonts?.ready.then(arrange);
  Press.reduced.addEventListener('change',arrange);
  Press.small.addEventListener('change',arrange);
  arrange();
})();
