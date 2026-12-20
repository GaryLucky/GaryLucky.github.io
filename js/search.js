export const PAGE_SIZES = [3, 6, 9];

export function parseTerms(query = '') {
  return query.trim().toLowerCase().split(/\s+/).filter(Boolean);
}

export function buildSnippet(post, terms = []) {
  if (!terms.length || !post.content) return post.description;
  const descLower = post.description.toLowerCase();
  if (terms.every(term => descLower.includes(term))) return post.description;
  const contentLower = post.content.toLowerCase();
  const focus = terms.find(term => !descLower.includes(term) && contentLower.includes(term))
    || terms.find(term => contentLower.includes(term));
  if (!focus) return post.description;
  const pos = contentLower.indexOf(focus);
  const start = Math.max(0, pos - 26);
  const end = Math.min(post.content.length, pos + focus.length + 58);
  const slice = post.content.slice(start, end).replace(/^[\uDC00-\uDFFF]|[\uD800-\uDBFF]$/g, '').trim();
  return (start > 0 ? '…' : '') + slice + (end < post.content.length ? '…' : '');
}

function appendHighlighted(element, text, terms) {
  if (!terms.length || !text) {
    element.textContent = text;
    return;
  }
  const escaped = [...new Set(terms)].sort((a, b) => b.length - a.length)
    .map(term => term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
  const regex = new RegExp(`(${escaped.join('|')})`, 'gi');
  let last = 0;
  for (const match of text.matchAll(regex)) {
    if (match.index > last) element.append(text.slice(last, match.index));
    const mark = document.createElement('mark');
    mark.textContent = match[0];
    element.append(mark);
    last = match.index + match[0].length;
  }
  if (last < text.length) element.append(text.slice(last));
}

export function createCard(post, base = '', terms = []) {
  const li = document.createElement('li');
  const link = document.createElement('a');
  link.href = base + post.url;
  const topic = post.tags[0]?.toLowerCase();
  const symbol = topic === '机器学习' ? 'ml' : ['redis', 'mysql'].includes(topic) ? topic : 'book';
  link.dataset.icon = symbol;
  const badge = document.createElement('i');
  badge.innerHTML = '<svg class="icon" aria-hidden="true"><use href="' + base + 'css/icons.svg#' + symbol + '"/></svg>';
  link.append(badge);

  const time = document.createElement('time');
  time.textContent = post.date;
  const title = document.createElement('strong');
  appendHighlighted(title, post.title, terms);
  const summary = document.createElement('p');
  appendHighlighted(summary, buildSnippet(post, terms), terms);
  const meta = document.createElement('small');
  appendHighlighted(meta, post.tags.map(t => '#' + t).join('  ') || post.categories[0], terms);
  const more = document.createElement('span');
  more.textContent = '阅读全文 →';

  link.append(time, title, summary, meta, more);
  li.append(link);
  return li;
}

export function renderCards(posts, base = '') {
  const list = document.querySelector('#notes ul');
  for (const post of posts) list.append(createCard(post, base));
}

export function buildPageItems(page, totalPages) {
  if (totalPages <= 7) return Array.from({length: totalPages}, (_, i) => i + 1);
  if (page <= 4) return [1, 2, 3, 4, 5, '…', totalPages];
  if (page >= totalPages - 3) {
    return [1, '…', totalPages - 4, totalPages - 3, totalPages - 2, totalPages - 1, totalPages];
  }
  return [1, '…', page - 1, page, page + 1, '…', totalPages];
}

function indexMetaText(post) {
  return [post.title, post.description, ...post.categories, ...post.tags].join(' ').toLowerCase();
}

export function createNotesStore({manifest, loadShard, onUpdate, initialPageSize = 6, preloadCount = 6}) {
  const total = manifest.total || 0;
  const cards = Array.from({length: total}, (_, i) => manifest.initial?.[i] ?? null);
  const shards = Array(total).fill(null);
  const cardText = cards.map(card => card ? indexMetaText(card) : null);
  const fullText = Array(total).fill(null);
  const inFlight = new Set();
  const failed = new Set();
  const urgentSet = new Set();
  let queue = Array.from({length: total}, (_, i) => i);
  let loadedCount = 0;
  let pageSize = PAGE_SIZES.includes(initialPageSize) ? initialPageSize : 6;
  let page = 1;
  let tag = '';
  let category = '';
  let query = '';
  let started = false;

  function hasActiveFilter() {
    return Boolean(tag || category || parseTerms(query).length);
  }

  function pageRange(targetPage, size = pageSize) {
    const totalPages = Math.max(1, Math.ceil(total / size));
    const safePage = Math.min(Math.max(1, targetPage), totalPages);
    const start = (safePage - 1) * size;
    const end = Math.min(total, start + size);
    const indices = [];
    for (let i = start; i < end; i++) indices.push(i);
    return indices;
  }

  function prioritize(indices) {
    const missing = indices.filter(i => i >= 0 && i < total && !shards[i]);
    if (!missing.length) return false;
    // Indices without even card metadata go ahead of pre-rendered cards waiting only for body index.
    const withoutCard = missing.filter(i => !cards[i]);
    const ordered = [...withoutCard, ...missing.filter(i => Boolean(cards[i]))];
    urgentSet.clear();
    for (const i of ordered) failed.delete(i);
    for (const i of withoutCard) urgentSet.add(i);
    const front = ordered.filter(i => !inFlight.has(i));
    const frontSet = new Set(front);
    queue = [...front, ...queue.filter(i => !frontSet.has(i) && !shards[i] && !inFlight.has(i))];
    if (started) pump();
    return true;
  }

  function pump() {
    while (queue.length > 0) {
      const index = queue[0];
      if (shards[index] || inFlight.has(index)) {
        queue.shift();
        continue;
      }
      const nextIsUrgent = urgentSet.has(index);
      const limit = (nextIsUrgent || hasActiveFilter()) ? 3 : (loadedCount < preloadCount ? 2 : 1);
      if (inFlight.size >= limit) break;
      queue.shift();
      inFlight.add(index);
      Promise.resolve().then(() => loadShard(index)).then(data => {
        inFlight.delete(index);
        urgentSet.delete(index);
        failed.delete(index);
        if (!shards[index]) loadedCount++;
        shards[index] = data;
        cards[index] = data;
        const meta = indexMetaText(data);
        cardText[index] = meta;
        fullText[index] = data.content ? meta + ' ' + data.content.toLowerCase() : meta;
        onUpdate?.({type: 'shard', index});
        pump();
      }).catch(() => {
        inFlight.delete(index);
        urgentSet.delete(index);
        failed.add(index);
        onUpdate?.({type: 'error', index});
        pump();
      });
    }
  }

  function matches(index, terms) {
    const item = shards[index] || cards[index];
    if (!item) return false;
    if (tag && !item.tags.includes(tag)) return false;
    if (category && !item.categories.includes(category)) return false;
    if (!terms.length) return true;
    const text = fullText[index] ?? cardText[index] ?? '';
    return terms.every(term => text.includes(term));
  }

  function getView() {
    const terms = parseTerms(query);
    const isFiltering = Boolean(tag || category || terms.length);
    if (!isFiltering) {
      const totalPages = Math.max(1, Math.ceil(total / pageSize));
      page = Math.min(Math.max(1, page), totalPages);
      const indices = pageRange(page, pageSize);
      const slots = indices.map(i => ({
        index: i,
        post: shards[i] || cards[i],
        hasFullIndex: Boolean(shards[i]),
        failed: !cards[i] && failed.has(i)
      }));
      return {
        page, pageSize, total, totalItems: total, totalPages, slots,
        terms, tag, category, query, isFiltering, loadedCount,
        isComplete: loadedCount >= total
      };
    }

    const matched = [];
    for (let i = 0; i < total; i++) {
      if (matches(i, terms)) matched.push(i);
    }
    const totalItems = matched.length;
    const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));
    page = Math.min(Math.max(1, page), totalPages);
    const start = (page - 1) * pageSize;
    const slots = matched.slice(start, start + pageSize).map(i => ({
      index: i,
      post: shards[i] || cards[i],
      hasFullIndex: Boolean(shards[i]),
      failed: false
    }));
    return {
      page, pageSize, total, totalItems, totalPages, slots,
      terms, tag, category, query, isFiltering, loadedCount,
      isComplete: loadedCount >= total
    };
  }

  return {
    start() {
      if (started) return;
      started = true;
      onUpdate?.({type: 'init'});
      const initialIndices = Array.from({length: Math.min(total, Math.max(preloadCount, pageSize))}, (_, i) => i);
      if (!prioritize(initialIndices)) pump();
    },
    getView,
    setPage(target) {
      const num = Number(target);
      if (!Number.isFinite(num)) return getView();
      const view = getView();
      page = Math.min(Math.max(1, Math.trunc(num)), view.totalPages);
      if (!hasActiveFilter()) prioritize(pageRange(page, pageSize));
      onUpdate?.({type: 'page', page});
      return getView();
    },
    setPageSize(nextSize) {
      const size = Number(nextSize);
      if (!PAGE_SIZES.includes(size) || size === pageSize) return getView();
      const firstOffset = (page - 1) * pageSize;
      pageSize = size;
      page = Math.floor(firstOffset / pageSize) + 1;
      if (!hasActiveFilter()) prioritize(pageRange(page, pageSize));
      onUpdate?.({type: 'pageSize', pageSize});
      return getView();
    },
    setFilter({tag: nextTag, category: nextCategory, query: nextQuery} = {}) {
      if (nextTag !== undefined) tag = nextTag;
      if (nextCategory !== undefined) category = nextCategory;
      if (nextQuery !== undefined) query = nextQuery;
      page = 1;
      if (hasActiveFilter()) {
        if (started) pump();
      } else {
        prioritize(pageRange(1, pageSize));
      }
      onUpdate?.({type: 'filter'});
      return getView();
    },
    retry(index) {
      prioritize([index]);
      onUpdate?.({type: 'retry', index});
    }
  };
}

export function setupSearch(input, loadShard) {
  const manifest = Array.isArray(input) ? {
    total: input.length,
    categories: [...new Set(input.flatMap(p => p.categories))],
    tags: [...new Set(input.flatMap(p => p.tags))],
    initial: input.slice(0, 6)
  } : input;
  const fetchShard = loadShard || (i => Promise.resolve(input[i]));

  const topics = document.querySelector('#topics');
  const categorySelect = document.querySelector('#category') || document.querySelector('.filters select');
  const searchInput = document.querySelector('#search') || document.querySelector('.filters input');
  const status = document.querySelector('#status');
  const list = document.querySelector('#notes ul');
  const pagination = document.querySelector('#pagination');
  const pageSizesGroup = document.querySelector('#page-sizes');
  const prevBtn = document.querySelector('#prev-page');
  const nextBtn = document.querySelector('#next-page');
  const pageNumbers = document.querySelector('#page-numbers');
  const jumpForm = document.querySelector('#page-jump-form');
  const jumpInput = document.querySelector('#page-jump');
  const indexStatus = document.querySelector('#index-status');

  document.querySelector('#stats').textContent =
    manifest.total + ' 篇文章　/　' + manifest.categories.length + ' 个分类　/　' + manifest.tags.length + ' 个标签　→';

  for (const name of manifest.categories) categorySelect.add(new Option(name, name));

  let store;
  for (const name of ['', ...manifest.tags]) {
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = name === 'redis' ? 'Redis' : name === 'mysql' ? 'MySQL' : name || '全部';
    button.dataset.tag = name;
    button.onclick = () => store.setFilter({tag: name});
    topics.append(button);
  }

  function createPlaceholder(slot) {
    const li = document.createElement('li');
    li.className = 'card-loading';
    li.dataset.slot = String(slot.index);
    li.dataset.state = slot.failed ? 'failed' : 'loading';
    if (slot.failed) {
      const text = document.createElement('span');
      text.textContent = `第 ${slot.index + 1} 篇索引加载失败`;
      const retry = document.createElement('button');
      retry.type = 'button';
      retry.textContent = '重新加载';
      retry.onclick = () => store.retry(slot.index);
      li.append(text, retry);
    } else {
      li.setAttribute('aria-busy', 'true');
      const text = document.createElement('span');
      text.textContent = `正在加载第 ${slot.index + 1} 篇笔记索引…`;
      li.append(text);
    }
    return li;
  }

  function syncCards(view, eventType) {
    const queryKey = view.terms.join(' ');
    const existing = new Map();
    for (const child of list.children) {
      if (child.dataset.cardKey) existing.set(child.dataset.cardKey, child);
    }

    const desired = view.slots.map(slot => {
      if (!slot.post) {
        const state = slot.failed ? 'failed' : 'loading';
        const key = `placeholder:${slot.index}:${state}`;
        const reused = existing.get(key);
        if (reused) return reused;
        const node = createPlaceholder(slot);
        node.dataset.cardKey = key;
        return node;
      }
      // Re-render card only when query terms exist and full content just became available for body snippet.
      const bodyMark = view.terms.length && slot.hasFullIndex ? 'full' : 'meta';
      const key = `card:${slot.index}:${queryKey}:${bodyMark}`;
      const reused = existing.get(key);
      if (reused) return reused;
      const card = createCard(slot.post, '../', view.terms);
      card.dataset.cardKey = key;
      if (eventType === 'shard') card.classList.add('card-enter');
      return card;
    });

    let unchanged = desired.length === list.children.length;
    if (unchanged) {
      for (let i = 0; i < desired.length; i++) {
        if (list.children[i] !== desired[i]) {
          unchanged = false;
          break;
        }
      }
    }
    if (!unchanged) list.replaceChildren(...desired);
  }

  function syncPagination(view) {
    if (!pagination) return;
    pagination.hidden = view.total === 0 || (view.totalItems === 0 && view.isComplete);
    for (const btn of pageSizesGroup.querySelectorAll('button[data-size]')) {
      btn.setAttribute('aria-pressed', String(Number(btn.dataset.size) === view.pageSize));
    }

    if (indexStatus) {
      const parts = [];
      if (view.isFiltering) parts.push(`匹配 ${view.totalItems} 篇`);
      if (!view.isComplete) parts.push(`全文索引 ${view.loadedCount}/${view.total}`);
      indexStatus.textContent = parts.join(' · ');
    }

    prevBtn.disabled = view.page <= 1 || view.totalItems === 0;
    nextBtn.disabled = view.page >= view.totalPages || view.totalItems === 0;

    pageNumbers.replaceChildren();
    if (view.totalItems > 0) {
      for (const item of buildPageItems(view.page, view.totalPages)) {
        if (item === '…') {
          const span = document.createElement('span');
          span.className = 'page-ellipsis';
          span.textContent = '…';
          span.setAttribute('aria-hidden', 'true');
          pageNumbers.append(span);
        } else {
          const btn = document.createElement('button');
          btn.type = 'button';
          btn.textContent = String(item);
          btn.setAttribute('aria-label', `第 ${item} 页`);
          if (item === view.page) btn.setAttribute('aria-current', 'page');
          btn.onclick = () => jumpToPage(item);
          pageNumbers.append(btn);
        }
      }
    }

    const disableJump = view.totalPages <= 1 || view.totalItems === 0;
    jumpInput.disabled = disableJump;
    jumpInput.max = String(view.totalPages);
    jumpInput.placeholder = `${view.page}/${view.totalPages}`;
    jumpForm.querySelector('button[type="submit"]').disabled = disableJump;
  }

  function render(event = {}) {
    const view = store.getView();
    for (const b of topics.children) b.setAttribute('aria-pressed', String(b.dataset.tag === view.tag));
    syncCards(view, event.type);

    if (view.total === 0) {
      status.hidden = false;
      status.textContent = '暂无文章。';
    } else if (view.totalItems === 0) {
      status.hidden = false;
      status.textContent = view.isComplete
        ? '没有匹配的文章，请更换关键词或分类。'
        : `正在检索剩余文档索引（已加载 ${view.loadedCount} / ${view.total}）…`;
    } else {
      status.hidden = true;
    }

    syncPagination(view);
  }

  function jumpToPage(target) {
    const before = store.getView().page;
    const after = store.setPage(target).page;
    if (after !== before) {
      const top = document.querySelector('#notes').getBoundingClientRect().top;
      if (top < 0) document.querySelector('#notes').scrollIntoView({behavior: 'smooth'});
    }
  }

  store = createNotesStore({
    manifest,
    loadShard: fetchShard,
    initialPageSize: 6,
    preloadCount: 6,
    onUpdate: render
  });

  searchInput.oninput = () => store.setFilter({query: searchInput.value});
  categorySelect.onchange = () => store.setFilter({category: categorySelect.value});

  if (pagination) {
    for (const btn of pageSizesGroup.querySelectorAll('button[data-size]')) {
      btn.onclick = () => store.setPageSize(Number(btn.dataset.size));
    }
    prevBtn.onclick = () => jumpToPage(store.getView().page - 1);
    nextBtn.onclick = () => jumpToPage(store.getView().page + 1);
    jumpForm.onsubmit = event => {
      event.preventDefault();
      const raw = jumpInput.value.trim();
      if (!raw) {
        jumpInput.focus();
        return;
      }
      const num = Number(raw);
      if (Number.isFinite(num)) {
        jumpToPage(num);
        jumpInput.value = '';
      }
    };
  }

  window.addEventListener('pageshow', () => {
    const view = store.getView();
    if (searchInput.value !== view.query || categorySelect.value !== view.category) {
      store.setFilter({category: categorySelect.value, query: searchInput.value});
    }
  });

  store.start();
  return store;
}
