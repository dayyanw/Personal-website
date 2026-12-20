(() => {
  const passage = document.querySelector('.passage');
  const stage = passage.querySelector('.stage');
  const binding = stage.querySelector('.binding');
  const contents = stage.querySelector('.contents');
  const leaves = [...binding.querySelectorAll('.hinge')];
  const edition = stage.querySelector('.edition');
  const intro = stage.querySelector('.intro');
  const entry = stage.querySelector('.entry');
  const ribbon = binding.querySelector('.stock i');
  const stop = document.createElement('div');
  stop.className = 'contents-stop';
  stop.tabIndex = -1;
  const windows = [[0,.47],[.29,.64],[.42,.77],[.55,.92]];
  const phase = (progress,start,end) => Press.smooth((progress-start)/(end-start));
  let enabled = false;
  function unfold(progress) {
    if (!enabled) return;
    const mobile = Press.small.matches;
    const open = phase(progress,0,.49);
    const settle = phase(progress,0,.82);
    const clear = phase(progress,0,.25);
    const angle = 1-settle;
    const straighten = 1-phase(progress,0,.26);
    binding.style.transform = mobile
      ? `translate(-50%,calc(-50% - var(--lift)*${straighten})) rotateZ(${-4*straighten}deg) scale(${1-.23*straighten})`
      : `translate(${-50*(1-open)}%,${-50+2*settle}%) rotateZ(${-5*angle}deg) rotateX(${10*angle}deg) rotateY(${-13*angle}deg)`;
    for (const [index,leaf] of leaves.entries()) {
      const turn = phase(progress,...windows[index]);
      const depth = 5-index*1.25;
      leaf.style.transform = mobile
        ? `translateZ(${depth}px) rotateY(${-90*turn}deg) scaleX(${1-phase(turn,.96,1)})`
        : `rotateY(${-180*turn}deg) translateZ(${depth}px)`;
    }
    edition.style.transform = `translate(${-175*clear}%,-50%)`;
    intro.style.transform = mobile ? 'none' : `translate(${170*clear}%,-50%)`;
    entry.style.transform = mobile ? 'translateX(-50%)' : `translate(-50%,${300*clear}%)`;
    intro.style.opacity = entry.style.opacity = mobile ? 1-phase(progress,0,.12) : 1;
    ribbon.style.transform = `rotate(${angle*6+Math.sin(progress*14)*angle*13}deg)`;
    passage.classList.toggle('turning',progress>0 && progress<.92);
    contents.inert = progress < (mobile ? .92 : .8);
    entry.inert = progress > .1;
    if (!contents.inert && document.activeElement === stop) contents.focus({preventScroll:true});
  }
  function configure() {
    const bind = !Press.reduced.matches && (innerHeight > 610 || (Press.small.matches && innerHeight >= 350));
    if (bind !== enabled) {
      enabled = bind;
      passage.classList.toggle('bound',bind);
      if (bind) {
        contents.removeAttribute('id');
        stop.id = 'contents';
        passage.append(stop);
        binding.append(contents);
        contents.inert = true;
      } else {
        stop.remove();
        stage.append(contents);
        contents.id = 'contents';
        contents.inert = entry.inert = false;
        intro.style.opacity = entry.style.opacity = '';
        passage.classList.remove('turning');
        for (const part of [binding,edition,intro,entry,ribbon,...leaves]) part.style.transform = '';
      }
    }
    Press.invalidate();
  }
  stop.addEventListener('focus',() => { if (!contents.inert) contents.focus({preventScroll:true}); });
  Press.scrollScene(passage,stage,unfold);
  Press.reduced.addEventListener('change',configure);
  addEventListener('resize',configure);
  configure();
})();
