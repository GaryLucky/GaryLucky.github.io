function addBranch(item, onToggle) {
  const row = item.firstElementChild;
  const children = document.createElement('ul');
  const button = document.createElement('button');
  button.type = 'button';
  children.id = 'toc-children-' + row.querySelector('a').hash.slice(1);
  button.setAttribute('aria-controls',children.id);
  button.setAttribute('aria-label','切换子目录：'+row.textContent);
  button.setAttribute('aria-expanded','true');
  button.onclick = () => {
    children.hidden = !children.hidden;
    button.setAttribute('aria-expanded',String(!children.hidden));
    onToggle();
  };
  row.prepend(button);
  item.append(children);
  return children;
}

export function setupToc(article) {
  const headings = [...article.querySelectorAll('h1,h2,h3,h4,h5,h6')];
  if (!headings.length) return;
  const sidebar = document.querySelector('#sidebar');
  const toggle = document.querySelector('#toc-toggle');
  const close = document.querySelector('#toc-close');
  const veil = document.querySelector('#veil');
  const toc = document.querySelector('#toc');
  const narrow = matchMedia('(max-width: 760px)');
  const root = document.createElement('ul');
  const stack = [];
  let active, current;
  const links = headings.map(h=>{
    const base = h.textContent.trim().replace(/\s+/g,'-') || 'section';
    let id = base;
    for (let i=2;document.getElementById(id);i++) id = base+'-'+i;
    h.id = id;
    const link = document.createElement('a');
    link.href = '#'+encodeURIComponent(id);
    link.textContent = h.textContent;
    // Attach to the nearest preceding higher heading, even if a level is skipped.
    const level = Number(h.tagName[1]);
    while (stack.length && stack.at(-1).level>=level) stack.pop();
    const parent = stack.at(-1);
    if (parent && !parent.children) parent.children = addBranch(parent.item,()=>highlight(false));
    const item = document.createElement('li');
    const row = document.createElement('div');
    row.append(link);
    item.append(row);
    (parent?.children ?? root).append(item);
    stack.push({level,item});
    return link;
  });
  toc.append(root);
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

  function highlight(follow) {
    // Keep manually collapsed sections closed while reading their descendants.
    let next = active;
    let hidden;
    while ((hidden = next.closest('ul[hidden]'))) {
      next = hidden.previousElementSibling.querySelector('a');
    }
    if (current===next) return;
    current?.removeAttribute('aria-current');
    next.setAttribute('aria-current','location');
    current = next;
    if (!follow) return;
    const y = current.offsetTop-toc.scrollTop;
    if (y<0 || y+current.offsetHeight>toc.clientHeight) {
      toc.scrollTop = current.offsetTop-toc.clientHeight/2;
    }
  }
  function update() {
    const top = header.offsetHeight+40;
    const bottom = scrollY>0 && scrollY+innerHeight>=document.documentElement.scrollHeight-2;
    const index = bottom ? links.length-1 : headings.findLastIndex(h=>h.getBoundingClientRect().top<=top);
    active = links[Math.max(0,index)];
    highlight(true);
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
