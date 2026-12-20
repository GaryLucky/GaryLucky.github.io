// The index and all archive URLs share the same date-sorted input.
export function archives(posts) {
  const groups = new Map([['archives/', []]]);
  for (const post of posts) {
    const [year, month] = post.date.split('-');
    for (const path of ['archives/', 'archives/'+year+'/', 'archives/'+year+'/'+month+'/']) {
      if (!groups.has(path)) groups.set(path, []);
      groups.get(path).push(post);
    }
  }
  return groups;
}

export function archivePage(path, posts, escape) {
  const [_,year,month] = path.split('/');
  const root = '../'.repeat(path.split('/').length-1);
  const title = year ? year+' 年'+(month ? ' '+month+' 月' : '') : '文章归档';
  const archive = root+'archives/';
  const categories = new Set(posts.flatMap(p=>p.categories));
  const tags = new Set(posts.flatMap(p=>p.tags));
  const groups = Object.groupBy(posts,p=>p.date.slice(0,4));
  const years = Object.keys(groups).sort().reverse().map(y=>{
    const months = Object.groupBy(groups[y],p=>p.date.slice(5,7));
    const sections = Object.keys(months).sort().reverse().map(m=>{
      const links = months[m].map(p=>`<a href="${root}${p.url}"><time datetime="${p.date}">${p.date.slice(5)}</time><strong>${escape(p.title)}</strong><span>↗</span></a>`).join('');
      return `<section><h3><a href="${archive}${y}/${m}/">${m} 月 · ${months[m].length} 篇</a></h3><div>${links}</div></section>`;
    });
    return `<h2><a href="${archive}${y}/">${y} <small>${groups[y].length} 篇</small></a></h2>${sections.join('')}`;
  });
  return `<!doctype html>
<html lang="zh-CN"><head><meta charset="utf-8">
<link rel="icon" href="${root}css/star.svg">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${title} · Gary</title>
<link rel="stylesheet" href="${root}css/style.css"><script defer src="${root}js/theme.js"></script></head>
<body><header><a class="logo" href="${root}">Gary<span>.</span></a>
<nav><a href="${root}#about">自我介绍</a><a href="${root}notes/">笔记</a><a href="${root}#projects">项目经历</a><a href="${root}archives/" aria-current="page">归档</a><a class="github" href="https://github.com/GaryLucky">GitHub ↗</a><button id="theme" aria-label="切换明暗主题"><svg class="icon moon" aria-hidden="true"><use href="${root}css/icons.svg#moon"/></svg><svg class="icon sun" aria-hidden="true"><use href="${root}css/icons.svg#sun"/></svg></button></nav></header>
<main class="archive">
<a class="meta" href="${year ? archive : root+'notes/'}">← ${year ? '全部归档' : '笔记列表'}</a>
<h1>${title}<span>.</span></h1>
<p>${posts.length} 篇文章　/　${categories.size} 个分类　/　${tags.size} 个标签</p>
${years.join('') || '暂无文章'}
</main><footer>© Gary Byd <a href="#top">回到顶部 ↑</a></footer></body></html>`;
}
