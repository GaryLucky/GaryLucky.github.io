export function setupToc(article) {
  const headings = [...article.querySelectorAll('h1,h2,h3,h4,h5,h6')];
  if (!headings.length) return;
  const sidebar = document.querySelector('#sidebar');
  const toggle = document.querySelector('#toc-toggle');
  const close = document.querySelector('#toc-close');
  const veil = document.querySelector('#veil');
  const toc = document.querySelector('#toc');
  const narrow = matchMedia('(max-width: 760px)');
  const level = Math.min(...headings.map(h=>Number(h.tagName[1])));
  const links = headings.map(h=>{
    const base = h.textContent.trim().replace(/\s+/g,'-') || 'section';
    let id = base;
    for (let i=2;document.getElementById(id);i++) id = base+'-'+i;
    h.id = id;
    const link = document.createElement('a');
    link.href = '#'+encodeURIComponent(id);
    link.textContent = h.textContent;
    link.style.setProperty('--level',Number(h.tagName[1])-level);
    toc.append(link);
    return link;
  });
  sidebar.hidden = toggle.hidden = false;
  const paper = document.querySelector('.paper');
  const header = document.querySelector('header');
  function drawer(open) {
    sidebar.classList.toggle('open',open);
    toggle.setAttribute('aria-expanded',open);
    veil.hidden = !open;
    document.body.classList.toggle('drawer-open',open);
    header.inert = paper.inert = open;
    sidebar.inert = narrow.matches && !open;
    if (open) close.focus();
    else if (narrow.matches) toggle.focus({preventScroll:true});
  }
  sidebar.inert = narrow.matches;
  toggle.onclick = ()=>drawer(veil.hidden);
  close.onclick = veil.onclick = ()=>drawer(false);
  toc.addEventListener('click',event=>{
    if (!veil.hidden && event.target.closest('a')) drawer(false);
  });
  narrow.addEventListener('change',()=>drawer(false));
  document.addEventListener('keydown',event=>{
    if (event.key==='Escape' && !veil.hidden) drawer(false);
  });

  let current;
  function update() {
    const top = header.offsetHeight+40;
    const bottom = scrollY>0 && scrollY+innerHeight>=document.documentElement.scrollHeight-2;
    const index = bottom ? links.length-1 : headings.findLastIndex(h=>h.getBoundingClientRect().top<=top);
    const next = links[Math.max(0,index)];
    if (current===next) return;
    current?.removeAttribute('aria-current');
    next.setAttribute('aria-current','location');
    current = next;
    const y = current.offsetTop-toc.scrollTop;
    if (y<0 || y+current.offsetHeight>toc.clientHeight) {
      toc.scrollTop = current.offsetTop-toc.clientHeight/2;
    }
  }
  window.addEventListener('scroll',update,{passive:true});
  window.addEventListener('resize',update);
  const hash = location.hash.slice(1);
  const target = links.findIndex(link=>link.hash.slice(1)===hash);
  if (target>=0) {
    const jump = ()=>headings[target].scrollIntoView();
    jump();
    // Images above a deep link can change the target's final position.
    const start = scrollY;
    Promise.allSettled([...article.querySelectorAll('img')].map(img=>img.decode())).then(()=>{
      if (scrollY===start && location.hash.slice(1)===hash) jump();
    });
  }
  update();
}
