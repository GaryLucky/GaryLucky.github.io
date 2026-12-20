const profile = 'https://github.com/GaryLucky';
const key = 'gary:pins:v1';
export const ttl = 5 * 60 * 1000;

function validate(items) {
  if (!Array.isArray(items) || items.length>6 || !items.every(item=>
    typeof item?.path==='string' && /^\/[\w-]+\/(?!\.{1,2}$)[\w.-]+$/.test(item.path) &&
    typeof item.description==='string' && typeof item.language==='string'
  )) throw Error('置顶数据格式异常');
  return items;
}

async function fetchPins(manual) {
  // GitHub profile HTML isn't CORS-readable. Request only its public pin section.
  const response = await fetch('https://r.jina.ai/'+profile,{
    credentials:'omit', referrerPolicy:'no-referrer', cache:'no-store',
    signal:AbortSignal.timeout(10000),
    headers:{
      'X-Engine':'curl', 'X-Respond-With':'html',
      'X-Target-Selector':'.js-pinned-items-reorder-container',
      'X-Cache-Tolerance':manual ? '0' : '60'
    }
  });
  if (!response.ok) throw Error('HTTP '+response.status);
  // Parse in an inert template. Never insert remote markup into the page.
  const template = document.createElement('template');
  template.innerHTML = await response.text();
  const pins = template.content.querySelector('.js-pinned-items-reorder-container');
  const title = pins?.querySelector('h2')?.textContent.trim() || '';
  if (/^Popular repositories\b/i.test(title)) return [];
  const cards = pins?.querySelectorAll('.pinned-item-list-item');
  if (!/^Pinned\b/i.test(title) || !cards?.length) throw Error('未识别置顶区');
  const items = [];
  for (const card of cards) {
    const href = card.querySelector('.repo')?.closest('a')?.getAttribute('href');
    if (!href && card.querySelector('a[href*="gist.github.com/"]')) continue;
    if (!href) throw Error('缺少仓库地址');
    const url = new URL(href,profile);
    if (url.origin!=='https://github.com') throw Error('非 GitHub 仓库');
    items.push({
      path:url.pathname,
      description:card.querySelector('.pinned-item-desc')?.textContent.trim().replace(/\s+/g,' ') || '',
      language:card.querySelector('[itemprop="programmingLanguage"]')?.textContent.trim() || ''
    });
  }
  return items;
}

function readCache() {
  try {
    const data = JSON.parse(localStorage.getItem(key));
    if (data && Number.isFinite(data.time) && data.time<=Date.now()) {
      validate(data.items);
      return data;
    }
  } catch { /* A damaged or blocked cache is a miss. */ }
}

// Only successful reads from the live source can renew the cache.
export function projectCache(load=fetchPins) {
  let entry = readCache();
  let pending;
  function refresh(manual=false) {
    if (pending) return pending;
    const stored = readCache();
    if (stored && (!entry || stored.time>entry.time)) entry = stored;
    if (!manual && entry && Date.now()-entry.time<ttl) return Promise.resolve(entry);
    pending = load(manual).then(items=>{
      entry = {time:Date.now(),items:validate(items)};
      try { localStorage.setItem(key,JSON.stringify(entry)); } catch { /* In-memory only. */ }
      return entry;
    }).finally(()=>{pending = null;});
    return pending;
  }
  return {refresh, get current(){return entry;}};
}

export function setupProjects() {
  const cache = projectCache();
  const grid = document.querySelector('.project-grid');
  const status = document.querySelector('#project-status');
  const button = document.querySelector('#refresh-projects');
  let displayed, timer, feedback, nextCheck = 0;
  function render(items) {
    status.hidden = items.length>0;
    status.textContent = '暂时没有置顶项目。';
    if (JSON.stringify(displayed)===JSON.stringify(items)) return;
    displayed = items;
    const fragment = document.createDocumentFragment();
    for (const {path,language,description} of items) {
      const link = document.createElement('a');
      link.href = 'https://github.com'+path;
      link.innerHTML = '<svg class="icon" aria-hidden="true"><use href="css/icons.svg#repo"/></svg><strong></strong><span aria-hidden="true">↗</span><p></p><small></small>';
      const name = path.slice(1);
      link.querySelector('strong').textContent = name.replace(/^GaryLucky\//i,'');
      link.querySelector('p').textContent = description || name;
      const lang = link.querySelector('small');
      lang.textContent = language || 'GitHub';
      lang.dataset.language = language;
      fragment.append(link);
    }
    grid.replaceChildren(fragment);
  }

  // A deployment can be newer than an expired browser entry.
  async function snapshot() {
    const response = await fetch('projects.json',{cache:'no-store',signal:AbortSignal.timeout(5000)});
    if (!response.ok) throw Error('快照加载失败');
    const items = validate(await response.json());
    if (cache.current && Date.now()-cache.current.time<ttl) return;
    const modified = Date.parse(response.headers.get('Last-Modified'));
    if (!cache.current || modified>cache.current.time) render(items);
  }

  async function sync(manual=false, fallback) {
    if (button.disabled) return;
    clearTimeout(timer);
    clearTimeout(feedback);
    button.disabled = true;
    button.textContent = '刷新中…';
    let success = false;
    try {
      const {items,time} = await cache.refresh(manual);
      render(items);
      success = true;
      button.title = '上次同步 '+new Date(time).toLocaleTimeString('zh-CN');
      nextCheck = time+ttl;
    } catch {
      await (fallback || snapshot().catch(()=>{}));
      nextCheck = Date.now()+60000;
      status.hidden = false;
      status.textContent = displayed ? '同步暂不可用，正在显示上次的项目。' : '项目加载失败，请稍后重试。';
    } finally {
      button.disabled = false;
      button.textContent = manual && success ? '已刷新' : '刷新置顶';
      if (manual && success) feedback = setTimeout(()=>{button.textContent='刷新置顶';},1800);
      timer = setTimeout(()=>{ if (!document.hidden) sync(); },Math.max(0,nextCheck-Date.now()));
    }
  }

  button.onclick = ()=>sync(true);
  document.addEventListener('visibilitychange',()=>{
    if (!document.hidden && Date.now()>=nextCheck) sync();
  });

  if (cache.current) render(cache.current.items);
  // Render the deployment snapshot while the first live request is pending.
  const fallback = cache.current ? null : snapshot().catch(()=>{});
  const update = sync(false,fallback);
  return fallback ? Promise.race([fallback,update]) : Promise.resolve();
}
