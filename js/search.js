export function renderCards(posts,base='') {
  const list = document.querySelector('#notes ul');
  for (const post of posts) {
    const li = document.createElement('li');
    const link = document.createElement('a');
    link.href = base+post.url;
    const topic = post.tags[0]?.toLowerCase();
    const symbol = topic==='机器学习' ? 'ml' : ['redis','mysql'].includes(topic) ? topic : 'book';
    link.dataset.icon = symbol;
    const badge = document.createElement('i');
    badge.innerHTML = '<svg class="icon" aria-hidden="true"><use href="'+base+'css/icons.svg#'+symbol+'"/></svg>';
    link.append(badge);
    for (const [element,value] of [['time',post.date],['strong',post.title],
        ['p',post.description],['small',post.tags.map(t=>'#'+t).join('  ') || post.categories[0]],['span','阅读全文 →']]) {
      const field = document.createElement(element);
      field.textContent = value;
      link.append(field);
    }
    li.append(link);
    list.append(li);
  }
}

export function setupSearch(posts) {
  const topics = document.querySelector('#topics');
  const category = document.querySelector('select');
  const search = document.querySelector('input');
  const status = document.querySelector('#status');
  const list = document.querySelector('#notes ul');
  const categories = new Set(posts.flatMap(p => p.categories));
  const tags = new Set(posts.flatMap(p => p.tags));
  document.querySelector('#stats').textContent = posts.length+' 篇文章　/　'+categories.size+' 个分类　/　'+tags.size+' 个标签　→';
  let tag = '';
  for (const name of categories) category.add(new Option(name,name));
  for (const name of ['', ...tags]) {
    const button = document.createElement('button');
    button.textContent = name === 'redis' ? 'Redis' : name === 'mysql' ? 'MySQL' : name || '全部';
    button.onclick = () => { tag = name; filter(); };
    button.dataset.tag = name;
    topics.append(button);
  }
  renderCards(posts,'../');
  function filter() {
    for (const b of topics.children) b.setAttribute('aria-pressed',b.dataset.tag===tag);
    const q = search.value.trim().toLowerCase();
    let count = 0;
    posts.forEach((p,i) => {
      const text = [p.title,p.description,...p.categories,...p.tags].join(' ').toLowerCase();
      const match = (!tag || p.tags.includes(tag)) && (!category.value || p.categories.includes(category.value)) && text.includes(q);
      list.children[i].hidden = !match;
      if (match) count++;
    });
    status.hidden = count>0;
    status.textContent = posts.length ? '没有匹配的文章，请更换关键词或分类。' : '暂无文章。';
  }
  search.oninput = category.onchange = filter;
  window.addEventListener('pageshow',filter);
  filter();
}
