Press.near('.about',() => {
  const garden = document.querySelector('.garden');
  function engraving(seed) {
    const leaf = `<path fill="${Press.paper}" d="M0 0Q-28-31 0-73Q23-31 0 0Z"/><path d="M0 0Q-4-32 0-73"/>` +
      Array.from({length:15},(_,index) => {
        const level = index*3.8+3;
        const reach = Math.sin((level+5)/73*Math.PI)*11;
        return `<path stroke-width="${index%3===0 ? 1.2 : .72}" d="M-1 -${level}l${-reach} -10M-1 -${level}l${reach} -12"/>`;
      }).join('');
    const blossom = Array.from({length:10},(_,index) => `<g transform="rotate(${index*36})"><path fill="${Press.paper}" d="M0-2C-23-30 -4-39 1-32C12-35 14-17 0-2Z"/><path d="M0-7L-5-25M0-7L0-28M0-9L5-23"/></g>`).join('');
    const stem = Array.from({length:7},(_,index) => {
      const sign = index%2 ? -1 : 1;
      const position = index*23+18;
      const across = 70 + 20*Math.sin(position/65);
      return `<g transform="translate(${across} ${195-position}) rotate(${sign*(47+index%3*14)}) scale(${.88-index*.055})">${leaf}</g>`;
    }).join('');
    return `<svg viewBox="0 0 176 216" fill="none" stroke="#111" stroke-width="1.45" stroke-linecap="round"><path d="M68 208Q111 85 78 30M71 208Q112 85 78 30"/>${stem}<g transform="translate(78 34) rotate(${seed*13}) scale(.94)">${seed%3 ? blossom+'<circle r="7" fill="#111"/><circle r="4" stroke="'+Press.paper+'"/>' : leaf}</g></svg>`;
  }
  const arrangements = [
    [2.5,46,10.5,-26],[6,5,6,28],[4.5,91,7.5,-55],
    [97,12,7,32],[98,55,9,-18],[96,95,6,54]
  ];
  const plants = arrangements.map(([left,top,length,angle],index) => {
    const plant = document.createElement('div');
    plant.className = `sprig ${[0,4].includes(index) ? 'fore' : ''}`;
    plant.setAttribute('aria-hidden','true');
    plant.style.cssText = `--length:${length}%;--left:${left}%;--top:${top}%;--angle:${angle}deg`;
    plant.innerHTML = engraving(index);
    garden.append(plant);
    return {plant,across:0,down:0,horizontal:0,vertical:0};
  });
  let pointer, distance;
  function measure() {
    distance = garden.clientWidth*.25;
    for (const state of plants) {
      state.left = state.plant.offsetLeft;
      state.top = state.plant.offsetTop;
    }
  }
  new ResizeObserver(measure).observe(garden);
  measure();
  function scatter() {
    let moving = false;
    for (const state of plants) {
      const {plant} = state;
      const left = state.left - (pointer?.left ?? 0);
      const top = state.top - (pointer?.top ?? 0);
      const radius = Math.max(1,Math.hypot(left,top));
      const force = pointer ? Press.smooth(1-radius/distance) * distance * .46 / radius : 0;
      state.horizontal = (state.horizontal+(left*force-state.across)*.065)*.78;
      state.vertical = (state.vertical+(top*force-state.down)*.065)*.78;
      state.across += state.horizontal;
      state.down += state.vertical;
      plant.style.transform = `translate(${state.across}px,${state.down}px) rotate(${state.across*.28}deg)`;
      moving ||= Math.hypot(state.horizontal,state.vertical,left*force-state.across,top*force-state.down) > .1;
    }
    return moving;
  }
  const request = Press.motion(garden,scatter,() => {
    pointer = null;
    for (const state of plants) {
      state.across = state.down = state.horizontal = state.vertical = 0;
      state.plant.style.transform = '';
    }
  });
  const area = garden.closest('section');
  for (const type of ['pointerdown','pointermove']) area.addEventListener(type,event => {
    if (event.pointerType !== 'mouse' || Press.small.matches) return;
    const bounds = garden.getBoundingClientRect();
    pointer = {left:event.clientX-bounds.left,top:event.clientY-bounds.top};
    request();
  });
  for (const type of ['pointerup','pointerleave','pointercancel']) area.addEventListener(type,() => { pointer = null; request(); });
});
