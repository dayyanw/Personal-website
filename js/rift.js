(() => {
  const tear = document.querySelector('.tear');
  const stage = tear.querySelector('.rip');
  const edge = [], fibres = [], flecks = [];
  for (let index=0;index<=480;index++) {
    const left = index*3;
    const top = 67-index*.078 + Math.sin(index*.052)*6 + Math.sin(index*.19)*2.7 + Math.sin(index*1.43)*1.7 + Math.random()*4;
    edge.push(`${left},${top}`);
    fibres.push(`M${left} ${top-1}l${Math.random()*10-5} ${2+Math.random()*6}`);
    if (index%5 === 0) flecks.push(`<circle cx="${left}" cy="${top+5+Math.random()*9}" r="${.4+Math.random()*1.3}"/>`);
  }
  stage.innerHTML = `<svg viewBox="0 0 1440 110" preserveAspectRatio="none">
    <defs><path id="deckle" d="M${edge.join(' ')}"/></defs>
    <use href="#deckle" stroke="#0009" stroke-width="14" fill="none" transform="translate(0 3)"/>
    <polygon points="0,-1 ${edge.join(' ')} 1440,-1" fill="${Press.paper}"/>
    <use href="#deckle" stroke="#a3947744" stroke-width="6" fill="none"/>
    <use href="#deckle" stroke="#fff9e7" stroke-width="2.5" fill="none"/>
    <path d="${fibres.join('')}" stroke="#eee6cf" stroke-width=".9"/>
    <g fill="#ded4bf">${flecks.join('')}</g></svg>`;
  const sheet = stage.firstElementChild;
  const dots = sheet.querySelector('g');
  function split(progress) {
    const lift = Press.smooth(progress);
    sheet.style.transform = `scaleY(${1-lift*.38})`;
    dots.style.transform = `translate(${lift*9}px,${lift*38}px)`;
  }
  tear.hidden = false;
  Press.scrollScene(tear,stage,split);
})();
