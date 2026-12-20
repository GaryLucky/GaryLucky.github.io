import { setupSearch } from './search.js';

function readJson(url) {
  return fetch(url, {cache:'no-store'}).then(response => {
    if (!response.ok) throw Error(response.status);
    return response.json();
  });
}

readJson('./manifest.json')
  .then(manifest => setupSearch(manifest, index => readJson(`./shards/${index}.json`)))
  .catch(() => {
    document.querySelector('#status').textContent = '文章列表加载失败，请检查网络并刷新页面。';
  });
