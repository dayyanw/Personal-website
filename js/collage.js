Press.near('.portrait',() => {
  const mosaic = document.querySelector('.mosaic');
  const image = mosaic.querySelector('img');
  const logos = ['zenith.webp','assembly.svg','study.svg','vow.webp','pantrio.webp','scenedub.webp'];
  const logo = index => `url("/assets/logos/${logos[index]}") center / 76%`;
  const phone = (name,position) => `url("/assets/apps/${name}.webp") center ${position}% / 100% 200%`;
  const plate = (name,position) => `url("/assets/plates/${name}.webp") ${position}% center / 200% auto`;
  function fragment(source,index,aspect = 1) {
    const columns = 3*aspect;
    const across = .5+(index%5-2)/(columns-1);
    return `url("${source}") ${across*100}% ${Math.floor(index/5)*50}% / ${columns*100}% 300%`;
  }
  const prints = [
    logo(0), null, null, null, logo(2),
    phone('pantrio-shot2',0), null, null, null, phone('vow-shot3',0),
    phone('pantrio-shot2',100), null, null, logo(4), phone('vow-shot3',100),
    plate('sbs',0), plate('sbs',100), logo(1), plate('scenedub',0), plate('scenedub',100)
  ];
  const alternatives = [plate('study',0),logo(3),plate('sbs-guide',100),logo(5),phone('zenith-shot1',0),logo(0),logo(1)];
  let clock, cursor = 0;
  function flip(tile,reverse) {
    tile.element.style.transform = reverse ? `rotate${tile.axis}(180deg)` : '';
    clearTimeout(tile.timer);
    if (reverse) tile.timer = setTimeout(() => flip(tile,false),1750);
  }
  const tiles = prints.map((print,index) => {
    const element = document.createElement('span');
    const axis = index%4 ? 'Y' : 'X';
    const tile = {element,axis};
    const alternate = alternatives[index%alternatives.length];
    const front = document.createElement('i');
    const back = document.createElement('i');
    front.style.setProperty('--print',print ?? fragment('/assets/plates/sbs-guide.webp',index,1200/750));
    back.style.setProperty('--print',alternate);
    back.style.transform = `rotate${axis}(180deg)`;
    element.append(front,back);
    element.addEventListener('pointerenter',() => { if (clock) flip(tile,true); });
    mosaic.append(element);
    return tile;
  });
  mosaic.classList.add('assembled');
  function portrait() {
    if (!image.naturalWidth) return;
    prints.forEach((print,index) => {
      if (print) return;
      tiles[index].element.firstElementChild.style.setProperty('--print',fragment(image.src,index));
    });
  }
  if (image.complete) portrait();
  else image.addEventListener('load',portrait,{once:true});
  function cycle() {
    flip(tiles[cursor],true);
    cursor = (cursor+7)%tiles.length;
  }
  Press.observe(mosaic,() => {
    clock = setInterval(cycle,Press.small.matches ? 1050 : 850);
  },() => {
    clearInterval(clock);
    clock = null;
    for (const tile of tiles) flip(tile,false);
  });
});
