import test from 'node:test';
import assert from 'node:assert/strict';
import {parsePins} from '../scripts/pins.js';

const page = (names, heading='Pinned') => `<div class="js-pinned-items-reorder-container">
  <h2>${heading}</h2>
  ${names.map(name=>`<li class="pinned-item-list-item">
    <a href="/GaryLucky/${name}"><span class="repo">${name}</span></a>
    <p class="pinned-item-desc">A &amp; B</p><span itemprop="programmingLanguage">Java</span>
  </li>`).join('')}</div>`;
test('仅展示当前置顶的仓库，顺序和描述跟随 GitHub',()=>{
  assert.deepEqual(parsePins(page(['B','A'])).map(p=>p.path),['/GaryLucky/B','/GaryLucky/A']);
  assert.deepEqual(parsePins(page(['A'])),[{path:'/GaryLucky/A',description:'A & B',language:'Java'}]);
});
test('取消全部置顶后不以热门仓库替代',()=>{
  assert.deepEqual(parsePins(page(['A'],'Popular repositories')),[]);
});
test('页面结构不明或仓库地址异常时触发回退',()=>{
  assert.throws(()=>parsePins('<h1>temporarily unavailable</h1>'));
  assert.throws(()=>parsePins(page(['foo/bar'])));
});
