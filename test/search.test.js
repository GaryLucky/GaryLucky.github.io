import test from 'node:test';
import assert from 'node:assert/strict';
import { buildPageItems, buildSnippet, createNotesStore, parseTerms } from '../js/search.js';

function makePosts(count) {
  return Array.from({length: count}, (_, i) => ({
    title: `笔记 ${i + 1}`,
    date: `2026-01-${String(31 - (i % 28)).padStart(2, '0')}`,
    updated: '2026-01-31',
    categories: [i % 2 === 0 ? '后端' : '数据库'],
    tags: [i % 3 === 0 ? 'redis' : 'Java'],
    description: `第 ${i + 1} 篇摘要描述`,
    content: `这是第 ${i + 1} 篇文档正文，包含关键字 token_${i} 与专属段落内容。`,
    url: `posts/note-${i + 1}/`
  }));
}

function deferred() {
  let resolve, reject;
  const promise = new Promise((res, rej) => { resolve = res; reject = rej; });
  return {promise, resolve, reject};
}

test('开局默认每页 6 篇并立即可渲染前 6 篇，支持 3 / 6 / 9 每页条数切换', async () => {
  const posts = makePosts(14);
  const manifest = {
    total: posts.length,
    categories: ['后端', '数据库'],
    tags: ['redis', 'Java'],
    initial: posts.slice(0, 6).map(({content, ...card}) => card)
  };
  const requested = [];
  const pending = new Map();
  const store = createNotesStore({
    manifest,
    loadShard(index) {
      requested.push(index);
      const d = deferred();
      pending.set(index, d);
      return d.promise;
    }
  });

  store.start();
  let view = store.getView();
  assert.equal(view.pageSize, 6);
  assert.equal(view.page, 1);
  assert.equal(view.totalPages, 3);
  assert.equal(view.slots.length, 6);
  assert.ok(view.slots.every(slot => slot.post !== null));

  // 切换为每页 3 篇：第 1 页和第 2 页均已由首屏预加载覆盖
  view = store.setPageSize(3);
  assert.equal(view.pageSize, 3);
  assert.equal(view.totalPages, 5);
  assert.deepEqual(view.slots.map(s => s.index), [0, 1, 2]);

  view = store.setPage(2);
  assert.deepEqual(view.slots.map(s => s.index), [3, 4, 5]);
  assert.ok(view.slots.every(slot => slot.post !== null));

  // 切换为每页 9 篇：锚定阅读位置并优先加载第 7..9 篇索引
  store.setPage(1);
  view = store.setPageSize(9);
  assert.equal(view.pageSize, 9);
  assert.equal(view.totalPages, 2);
  assert.equal(view.slots.length, 9);
  await Promise.resolve();
  assert.ok(requested.includes(6));
});

test('跳转到未加载页码时优先加载对应索引并逐个渲染，已加载完的页不再重复请求', async () => {
  const posts = makePosts(18);
  const manifest = {
    total: posts.length,
    categories: ['后端', '数据库'],
    tags: ['redis', 'Java'],
    initial: posts.slice(0, 6).map(({content, ...card}) => card)
  };
  const callOrder = [];
  const pending = new Map();
  const shardEvents = [];

  const store = createNotesStore({
    manifest,
    onUpdate(event) {
      if (event.type === 'shard') shardEvents.push(event.index);
    },
    loadShard(index) {
      callOrder.push(index);
      const d = deferred();
      pending.set(index, d);
      return d.promise;
    }
  });

  store.start();
  await Promise.resolve();
  // 首屏先后台预加载索引 0、1（并发度 2，保留紧急槽位）
  assert.deepEqual(callOrder, [0, 1]);

  // 用户直接跳转到第 3 页（每页 6 篇 -> 索引 12..17），应立即抢占优先加载 12
  let view = store.setPage(3);
  assert.deepEqual(view.slots.map(s => s.index), [12, 13, 14, 15, 16, 17]);
  assert.ok(view.slots.every(s => s.post === null));
  await Promise.resolve();
  assert.equal(callOrder[2], 12);

  // 第 12 篇分片到达后立即单篇就绪，不等 13..17 全部完成
  pending.get(12).resolve(posts[12]);
  await new Promise(r => setTimeout(r, 0));
  view = store.getView();
  assert.equal(view.slots[0].post.title, '笔记 13');
  assert.equal(view.slots[1].post, null);
  assert.ok(shardEvents.includes(12));
  assert.equal(callOrder[3], 13);

  // 依次完成第 3 页剩余分片 13..17，随后后台自动恢复加载其余未加载分片
  for (const idx of [0, 1, 13, 14, 15, 16, 17]) {
    if (pending.has(idx)) {
      pending.get(idx).resolve(posts[idx]);
      await new Promise(r => setTimeout(r, 0));
    }
  }
  view = store.getView();
  assert.ok(view.slots.every(s => s.post !== null));

  // 把剩余后台队列全部加载完
  while (pending.size < posts.length) {
    for (const [idx, d] of pending) {
      d.resolve(posts[idx]);
    }
    await new Promise(r => setTimeout(r, 0));
  }
  for (const [idx, d] of pending) d.resolve(posts[idx]);
  await new Promise(r => setTimeout(r, 0));

  assert.equal(store.getView().isComplete, true);
  const countBeforeJump = callOrder.length;
  assert.equal(countBeforeJump, posts.length);

  // 所有分片已加载完成后再跳转页码，不再发起任何请求
  store.setPage(2);
  store.setPage(3);
  await new Promise(r => setTimeout(r, 0));
  assert.equal(callOrder.length, countBeforeJump);
});

test('后台分片加载过程中支持站内全文多关键词检索与正文命中片段提取', async () => {
  const posts = makePosts(10);
  posts[8].content = '深入剖析 InnoDB 中 MVCC 多版本并发控制与间隙锁解决幻读的原理。';
  const manifest = {
    total: posts.length,
    categories: ['后端', '数据库'],
    tags: ['redis', 'Java'],
    initial: posts.slice(0, 6).map(({content, ...card}) => card)
  };
  const pending = new Map();
  const store = createNotesStore({
    manifest,
    loadShard(index) {
      const d = deferred();
      pending.set(index, d);
      return d.promise;
    }
  });

  store.start();
  // 在后台分片尚未加载完成前直接搜索仅存在于第 9 篇正文中的关键词
  let view = store.setFilter({query: 'MVCC 幻读'});
  assert.equal(view.totalItems, 0);
  assert.equal(view.isComplete, false);

  // 推进后台加载直至第 9 篇（index=8）分片完成
  for (let round = 0; round < 12; round++) {
    for (const [idx, d] of pending) d.resolve(posts[idx]);
    await new Promise(r => setTimeout(r, 0));
    if (store.getView().totalItems > 0) break;
  }

  view = store.getView();
  assert.equal(view.totalItems, 1);
  assert.equal(view.slots[0].index, 8);
  const snippet = buildSnippet(view.slots[0].post, parseTerms('MVCC 幻读'));
  assert.match(snippet, /MVCC/);
  assert.match(snippet, /幻读/);
  assert.deepEqual(buildPageItems(5, 10), [1, '…', 4, 5, 6, '…', 10]);
});
