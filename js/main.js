import { setupSearch } from './search.js';

fetch('../posts.json', {cache:'no-store'}).then(response => {
  if (!response.ok) throw Error(response.status);
  return response.json();
}).then(setupSearch).catch(() => {
  document.querySelector('#status').textContent = '文章列表加载失败，请检查网络并刷新页面。';
});
