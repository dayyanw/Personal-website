const Editions = (() => {
  const metal = 'url(#brass)', stock = '#eee3c8', ink = '#25231f';
  const repeat = (count,draw) => Array.from({length:count},(_,index) => draw(index)).join('');
  const use = (name,left,top,scale = 1) => `<use href="#bind-${name}" transform="translate(${left} ${top}) scale(${scale})"/>`;
  const path = (shape,fill = 'none',stroke = ink,width = 1) => `<path d="${shape}" fill="${fill}" stroke="${stroke}" stroke-width="${width}" fill-rule="evenodd"/>`;
  const line = (shape,stroke,width) => path(shape,'none',stroke,width);
  const label = (text,left,top,size,spacing = 1,fill = 'currentColor') => `<text x="${left}" y="${top}" fill="${fill}" font-size="${size}" letter-spacing="${spacing}" text-anchor="middle">${text}</text>`;
  const plane = (depth,content,kind = '') => `<svg class="binding-layer ${kind}" style="--depth:${depth}" viewBox="0 0 200 290" preserveAspectRatio="none">${content}</svg>`;
  const studs = (left,top,right,bottom) => [left,right].map(across => use('stud',across,top)+use('stud',across,bottom)).join('');
  const chain = repeat(18,index => `<ellipse cx="${15+index*2.7}" cy="${12+index*5-index*index*.21}" rx="${index%2 ? 2 : 3.3}" ry="5" transform="rotate(${-24-index*5} ${15+index*2.7} ${12+index*5-index*index*.21})" fill="none" stroke="url(#brass)" stroke-width="2"/>`);
  const rope = shape => line(shape,'#171714',7)+line(shape,'#cbb98e',5)+`<g stroke-dasharray="1 3">${line(shape,'#61533d',5)}</g>`;
  const definitions = document.createElementNS('http://www.w3.org/2000/svg','svg');
  definitions.setAttribute('width',0);
  definitions.setAttribute('height',0);
  definitions.setAttribute('aria-hidden','true');
  definitions.style.position = 'absolute';
  definitions.innerHTML = `<defs>
    <linearGradient id="brass" x2=".92" y2=".34"><stop stop-color="#6d5836"/><stop offset=".23" stop-color="#b8a074"/><stop offset=".43" stop-color="#ebd9ae"/><stop offset=".8" stop-color="#977a48"/><stop offset="1" stop-color="#c3ab79"/></linearGradient>
    <linearGradient id="curl"><stop stop-color="#6a5c45"/><stop offset=".24" stop-color="#d3c2a0"/><stop offset=".55" stop-color="#fff7df"/><stop offset="1" stop-color="#b6a481"/></linearGradient>
    <pattern id="buckram" width="3" height="3" patternUnits="userSpaceOnUse"><path d="M0 1H3" stroke="white" stroke-opacity=".07"/><path d="M1 0V3" stroke="black" stroke-opacity=".08"/></pattern>
    <pattern id="ruled" width="100" height="12" patternUnits="userSpaceOnUse"><path d="M0 11H100" stroke="#817660" stroke-width=".55"/></pattern>
    <symbol id="bind-stud" overflow="visible"><circle r="5" fill="url(#brass)" stroke="#463b27"/><path d="M-3 0H3M0 -3V3" transform="rotate(34)" stroke="#322c24" stroke-width="1.5"/></symbol>
    <symbol id="bind-corner" overflow="visible">${path('M0 0H33L26 7H16L7 16V26L0 33Z',metal)}<circle cx="5" cy="5" r="1.7" fill="#57472f"/></symbol>
    <symbol id="bind-clip" overflow="visible"><g transform="rotate(24)">${line('M-10 14V-12C-10 -32 16 -31 14 -11L9 15C7 28 -10 27 -10 14Z','#302a1e',8)}${line('M-10 14V-12C-10 -32 16 -31 14 -11L9 15C7 28 -10 27 -10 14Z','#ccb27a',5)}${path('M-14 -10H-6V10H-14Z',metal)}</g></symbol>
    <symbol id="bind-lock" overflow="visible">${line('M-12 0V-14A12 12 0 0 1 12 -14V0','#211b15',9)}${line('M-12 0V-14A12 12 0 0 1 12 -14V0','#cdb885',6)}<rect x="-20" y="-5" width="40" height="33" rx="5" fill="url(#brass)" stroke="#3a3226"/><circle cy="9" r="4"/>${path('M0 8L-3 20H3Z',ink)}</symbol>
    <symbol id="bind-pencil" overflow="visible">${path('M0 0H11V188L5 207L0 188Z','#c3aa72')}${path('M0 7H11V18H0Z',metal)}${path('M0 18H4V188H0ZM4 200H7L5 208Z',ink)}${line('M8 19V188',stock)}</symbol>
    <symbol id="bind-kite" overflow="visible">${line('M8 88C-15 62 24 62 0 31','#665537',1.6)}${path('M0 -25L26 -6L0 32L-22 -6Z',stock)}${path('M0 -25V-6H-22ZM0 -6V32L26 -6Z',ink)}${path('M1 44L16 50L3 56Z M-6 65L9 66L-4 74Z',metal)}</symbol>
    <symbol id="bind-strip" overflow="visible">${path('M0 0H32V65H0Z',ink)}<path d="M4 1V65M28 1V65" stroke="${stock}" stroke-width="4" stroke-dasharray="4 3"/>${repeat(3,index => path(`M8 ${index*21+2}h16v17H8Z`,'#777163'))}</symbol>
    <symbol id="bind-jar" overflow="visible">${path('M-10 0H10V6Q16 9 16 15V39Q16 44 11 44H-11Q-16 44 -16 39V15Q-16 9 -10 6Z',stock)}${path('M-15 17H15V41H-15ZM-13 -3H13V3H-13Z',ink)}${path('M-11 21H11V35H-11Z',stock)}${line('M-7 26H7M-5 30H5M-11 11V16','#786448',1.5)}</symbol>
  </defs>`;
  document.body.prepend(definitions);

  const slab = 'M1 1H199V289H1Z';
  const peak = 'M1 44L34 12L51 25L92 -14L123 20L147 3L199 46V289H1Z';
  const dial = 'M104 71A70 70 0 1 1 103.99 71Z';
  const pantry = 'M43 77H163Q177 77 177 91V200Q177 214 163 214H43Q29 214 29 200V91Q29 77 43 77Z';
  const glass = 'M40 79H147C147 131 113 134 104 152C113 170 147 173 147 225H40C40 173 74 170 83 152C74 134 40 131 40 79Z';
  const arch = 'M30 220V107A74 74 0 0 1 178 107V220Z';
  const corners = use('corner',1,1)+`<g transform="translate(199 1) scale(-1 1)">${use('corner',0,0)}</g><g transform="translate(0 290) scale(1 -1)">${use('corner',1,1)}<g transform="translate(199 1) scale(-1 1)">${use('corner',0,0)}</g></g>`;
  const band = path('M0 0H55V10H0Z',metal)+line('M0 3H55M0 8H55','#58482f',.7);
  const key = line('M0 0H18V142','#30281c',10)+line('M0 0H18V142','#ba9f68',7)+line('M0 -2H20V142',stock,1.5);
  const loops = path('M5 20H30V35H5ZM5 111H30V126H5Z',ink)+line('M6 23H29M6 123H29','#a79774');
  const bow = path('M0 0C-72 -44 -55 27 0 0C45 -36 66 17 0 0L30 43L15 39L0 6L-19 48L-28 44Z','#494038')+line('M-34 -10Q-48 8 -5 0M8 -3Q42 -19 33 -2M-2 6L-23 43M5 5L23 38','#baa67c',1.6)+use('stud',0,0);
  const crown = {
    zenith: rope('M10 -8Q26 22 44 -6')+use('clip',29,20,.78),
    pantrio: repeat(3,index => path(`M${5+index*15} 25v${-31+index*5}h12v32Z`,[stock,'#96866b',ink][index]))+`<g transform="translate(28 29) scale(.56)">${bow}</g>`,
    vow: use('lock',28,24,.81),
    assembly: `<g transform="translate(4 -6) scale(.83 .32)">${key}${loops}</g>`+use('stud',41,22),
    study: path('M6 39L3 -6L40 -10L44 36Z',stock)+line('M7 2L38 -1M9 9L40 6M10 16L40 13','#796e58')+use('pencil',39,-18,.48),
    scene: `<g transform="translate(16 -9) rotate(-8)">${use('strip',0,0,.8)}</g>`,
    mg: `<g transform="translate(-3 -6) scale(.86 1.2)">${chain}</g>`+use('stud',10,8)+use('stud',48,24),
    info: path('M11 36V-5H44V36Z','url(#curl)')+path('M8 9H47V21H8Z',ink)+use('stud',28,15),
    kite: `<g transform="translate(27 -11) rotate(12)">${use('kite',0,0,.86)}</g>`
  };
  function bind(name,title) {
    const silhouette = {zenith:peak,assembly:'M1 1H178L199 22V289H1Z',pantrio:'M1 1H181Q199 1 199 19V271Q199 289 181 289H1Z',scene:'M1 36Q99 -35 199 36V289H1Z'}[name] ?? slab;
    const cut = {mg:dial,pantrio:pantry,vow:glass,scene:arch}[name] ?? '';
    const edge = silhouette+cut;
    const jacket = path(edge,'var(--cloth)')+path(edge,'url(#buckram)','currentColor',1.3)+line('M9 43V284M12 44V284','#0005',1.4);
    let inside = '', face = '', fittings = '';
    switch (name) {
      case 'zenith':
        face = line('M9 45L34 20L51 33L92 -5L123 28L147 11L191 49M22 54V267H181V54M26 247H178','#bfab80',1.3)+label('ZENITH',107,114,29,2.5)+label('A S C E N T',107,136,9,2)+label('MMXXVI',107,237,11,3);
        fittings = plane(10,rope('M33 10V262Q33 293 21 302')+repeat(9,index => line(`M21 301l${index*1.6-10} ${6+index%4}`,'#b69b6d',1.4))) + plane(13,path('M205 158H159L135 174L159 189H205Z','#706655')+line('M201 162H162L143 174L162 185H201','#d1c29e')+use('stud',189,174))+plane(20,use('clip',148,174,1.32));
        break;
      case 'pantrio':
        inside = plane(2,repeat(3,index => path(`M191 ${49+index*64}h20q7 0 7 7v32q0 7 -7 7h-20Z`,[stock,'#ab9d80','#554e43'][index])+label(['I','II','III'][index],208,76+index*64,12,0,index===2?stock:ink)))+plane(4,repeat(6,index => use('jar',60+43*(index%3),index<3?90:151,index%2 ? .94 : 1.1))+path('M26 138H179V144H26ZM26 200H179V206H26Z',metal));
        face = label(title,103,54,30,0)+line(pantry,'#867452',4)+line(pantry,stock,1.5);
        fittings = plane(12,repeat(5,index => path(`M-5 ${30+index*55}h25v8H-5Z`,metal))+path('M-4 236H201V252H-4Z','#484039'))+plane(18,`<g transform="translate(119 242) rotate(-8)">${bow}</g>`);
        break;
      case 'vow':
        inside = plane(3,path('M43 104H144L96 155L95 198Q119 201 146 225H40Q67 204 93 198V155Z',metal)+repeat(36,index => `<circle cx="${54+index*31%78}" cy="${106+index*7%9}" r=".8" fill="#88734e"/>`));
        face = label(title,95,55,43,2)+line(glass,'#bb9e64',3)+line('M37 73H150M37 231H150','#c5a873',5)+label('•  I  •',94,266,13);
        fittings = plane(11,corners+path('M204 134H145L119 153L145 172H204Z','#655041')+line('M200 139H147L127 153L147 167H200','#c9ad7b'))+plane(16,'<circle cx="146" cy="152" r="17" fill="#372a23" stroke="#af9160"/><circle cx="146" cy="152" r="13" fill="none" stroke="#917455"/>'+label('V',146,159,18))+plane(22,use('lock',181,157,1.16));
        break;
      case 'assembly':
        face = path('M1 1H36V289H1Z',ink);
        fittings = ['M39 4H174L196 26V107H39Z','M39 110H113V286H39Z','M116 110H196V286H116Z'].map((shape,index) => plane(10+index,path(shape,['#e9e1ce','#b8b2a4','#d6cdb9'][index])+path(shape,'url(#buckram)')+[label('Step by Step',115,44,21,0)+label('Assembly',115,72,23,1)+studs(49,14,162,96),line('M51 123H101V272H51Z','#776f60')+label('01',76,205,37,0)+studs(49,120,103,275),label('02',156,205,37,0)+studs(126,120,186,275)][index],`panel cut-${index}`)).join('')+plane(18,`<g transform="translate(1 72)">${key}${loops}</g>`);
        break;
      case 'study':
        inside = plane(3,repeat(3,index => `<g transform="rotate(${index*5-6} 102 116)">${path(`M28 ${-10-index*3}H178V92H28Z`,stock)}${path('M28 -12H178V85H28Z','url(#ruled)')}</g>`));
        face = path('M41 25H181V263H41Z',stock)+path('M50 36H172V249H50Z','url(#ruled)','none')+line('M62 34V250','#998568')+label('100x.study',114,69,23,0,ink)+`<g transform="rotate(-13 112 152)"><ellipse cx="112" cy="152" rx="58" ry="42" fill="none" stroke="#766247" stroke-width="3"/>${label('100×',113,166,45,-2,'#fff9e9')}${label('100×',112,164,45,-2,'#514331')}</g>`;
        fittings = plane(14,use('pencil',15,-9,1.28)+path('M2 108H37V137H2Z','#766952')+line('M4 112H36M4 133H36',stock));
        break;
      case 'scene':
        inside = repeat(3,index => [false,true].map(right => plane(2+index*2,`<g transform="${right?'translate(208 0) scale(-1 1)':''} translate(${-index*16} 0)">${path('M23 32H110Q104 132 54 156Q81 181 84 226H23Z',['#49433b','#746859','#aca087'][index])}${repeat(7,fold => line(`M${50+fold*9} 43Q${51+fold*8} 126 42 156L${44+fold*6} 224`,'#201e1b',1.4))}</g>`,right?'drape right':'drape left')).join(''))+plane(3,`<g transform="translate(128 248) rotate(13)">${use('strip',0,0)}</g>`);
        face = line(arch,'#786343',5)+line(arch,stock,1)+label(title,106,261,29,0);
        fittings = plane(13,`<g transform="translate(104 157)"><rect x="-14" y="-30" width="28" height="54" rx="13" fill="url(#brass)" stroke="#161512"/>${repeat(7,index => line(`M-10 ${index*6-21}h20`,ink,3))}${line('M-20 -3V7A20 20 0 0 0 20 7V-3M0 27V55M-18 55H18','#d9c399',4)}</g>`);
        break;
      case 'mg':
        inside = plane(2,`<circle cx="104" cy="141" r="73" fill="${stock}"/>${repeat(60,index => `<g transform="rotate(${index*6} 104 141)">${line(`M104 77v${index%5 ? 4 : 10}`,ink,index%5 ? .8 : 2)}</g>`)}${[12,3,6,9].map((hour,index) => label(hour,[104,149,104,59][index],[103,147,192,147][index],18,0,ink)).join('')}${line('M104 141L77 122',ink,5)}`)+plane(5,path('M101 149L104 85L107 149Z',ink)+use('stud',104,141),'minute');
        face = line(dial,'#b49963',7)+line(dial,stock,1)+label(title,104,48,31,4)+label('H A B I T S',104,252,12,2);
        fittings = plane(12,corners+`<g transform="translate(-21 4) rotate(40) scale(1.8)">${chain}</g>`);
        break;
      case 'info':
        face = line('M29 27V265M37 27V265','#675a41')+repeat(7,index => `<circle cx="33" cy="${40+35*index}" r="4" fill="${stock}" stroke="#62543d"/>`)+label(title,96,113,30,0)+label('CHRONICLE',96,137,10,2);
        fittings = plane(10,path('M157 5Q183 12 205 0V288Q182 278 157 285Z',stock))+plane(16,path('M174 0Q193 -10 211 0V289Q193 279 174 289Z','url(#curl)')+'<ellipse cx="192" cy="0" rx="18" ry="5" fill="#8d7a59" stroke="#e9d9b7"/>')+plane(20,path('M0 170H212V190H0Z','#52493a')+`<g transform="translate(147 180) scale(.8)">${bow}</g>`);
        break;
      case 'kite':
        face = line('M20 18H182V272H20Z','#8e8066')+line('M21 19H183V273H21Z','#dfd1b4');
        fittings = plane(11,`<g transform="translate(134 -16) rotate(15)">${use('kite',0,0,1.35)}</g>`+line('M113 96Q59 133 95 191T63 292','#766950',1.6));
    }
    const spine = `<svg viewBox="0 0 55 290" preserveAspectRatio="none">${path(name==='zenith'?'M0 14L16 -7L27 4L39 -12L55 8V290H0Z':'M0 0H55V290H0Z','var(--cloth)')}${path('M1 12H54V289H1Z','url(#buckram)','none')}<g transform="translate(0 52)">${band}</g><g transform="translate(0 227)">${band}</g>${crown[name]}${name==='assembly'?studs(10,250,45,277):''}</svg>`;
    const front = `<span class="fore-edge"></span>`+plane(0,path(silhouette,cut ? '#201f1b' : '#625b4d'),'block')+inside+plane(8,jacket+face,'board-skin')+fittings;
    return {spine,front};
  }
  return bind;
})();
