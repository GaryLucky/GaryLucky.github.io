import { renderCards } from './search.js';

async function read(name) {
  const response = await fetch(name,{cache:'no-store'});
  if (!response.ok) throw Error(response.status);
  return response.json();
}

const status = document.querySelector('#status');
const notes = read('posts.json').then(posts=>{
  renderCards(posts.slice(0,3));
  status.hidden = posts.length>0;
  status.textContent = '暂无笔记。';
}).catch(()=>{ status.textContent = '笔记加载失败，请刷新重试。'; });

const projectStatus = document.querySelector('#project-status');
const projects = read('projects.json').then(items=>{
  if (!Array.isArray(items)) throw Error('No snapshot');
  const grid = document.querySelector('.project-grid');
  for (const {path,language,description} of items) {
    if (!/^\/[\w-]+\/[\w.-]+$/.test(path)) continue;
    const link = document.createElement('a');
    link.href = 'https://github.com'+path;
    link.innerHTML = '<svg class="icon" aria-hidden="true"><use href="css/icons.svg#repo"/></svg><strong></strong><span aria-hidden="true">↗</span><p></p><small></small>';
    const name = path.slice(1);
    const repo = name.replace(/^GaryLucky\//i,'');
    link.querySelector('strong').textContent = repo;
    link.querySelector('p').textContent = description && description!==repo ? description : name;
    const lang = link.querySelector('small');
    lang.textContent = language || 'GitHub';
    lang.dataset.language = language;
    grid.append(link);
  }
  projectStatus.hidden = grid.childElementCount>0;
  projectStatus.textContent = '暂时没有置顶项目。';
}).catch(()=>{projectStatus.textContent='项目列表暂时无法加载，可通过上方链接访问 GitHub。';});

const about = document.querySelector('a[href="#about"]');
const projectLink = document.querySelector('a[href="#projects"]');
function highlight() {
  const active = location.hash==='#projects';
  (active ? about : projectLink).removeAttribute('aria-current');
  (active ? projectLink : about).setAttribute('aria-current','location');
}
window.addEventListener('hashchange',highlight);
highlight();
Promise.all([notes,projects]).then(()=>{
  if (['#projects','#notes'].includes(location.hash)) document.querySelector(location.hash).scrollIntoView();
});

let timeout;
document.querySelector('#qq').onclick = async ()=>{
  const message = document.querySelector('#copy-status');
  try {
    await navigator.clipboard.writeText('2240774934');
    message.textContent='QQ 号已复制';
  } catch {
    message.textContent='请手动复制 QQ 号';
  }
  clearTimeout(timeout);
  timeout=setTimeout(()=>{message.textContent='';},2400);
};

const scenes = document.querySelectorAll('.scenes button');
function selectScene(scene) {
  document.querySelector('.hero').dataset.scene = scene;
  scenes.forEach(button=>button.setAttribute('aria-pressed',button.dataset.view===scene));
}
for (const button of scenes) {
  button.onclick = ()=>{
    selectScene(button.dataset.view);
    try { localStorage.setItem('sky',button.dataset.view); } catch {}
  };
}
try { if (localStorage.getItem('sky')==='clouds') selectScene('clouds'); } catch {}
