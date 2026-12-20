import { setupProjects } from './projects.js';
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

const projects = setupProjects();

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
