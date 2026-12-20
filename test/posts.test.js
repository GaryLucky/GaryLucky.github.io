import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtempSync, writeFileSync, mkdirSync, rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {collect, metadata} from '../scripts/posts.js';

const parse = (s)=>metadata(s,'文件名',['2025-01-01','2026-01-02']);
test('无元数据时使用首个一级标题或文件名及首次提交日',()=>{
  const item = parse('# 一篇 **笔记**\n\n正文');
  assert.equal(item.title,'一篇 笔记');
  assert.deepEqual(item.categories,['未分类']);
  assert.equal(item.date,'2025-01-01');
  assert.equal(parse('正文').title,'文件名');
});
test('YAML、中文、换行与正文边界',()=>{
  const raw='---\r\ntitle: 测试\r\ntags: [数据库, SQL]\r\ndate: 2024-02-29\r\n---\r\n# 示例';
  const item=parse(raw);
  assert.deepEqual(item.tags,['数据库','SQL']);
  assert.equal(raw.replaceAll('\r','').slice(item.offset),'# 示例');
  assert.equal(item.date,'2024-02-29');
});
test('拒绝错误的日期、字段类型、缺少结束行、重复键和空文章',()=>{
  for(const yaml of ['date: 2025-02-29','date: abc','title: []','tags: [1]','title: a\ntitle: b','updated: null'])
    assert.throws(()=>parse('---\n'+yaml+'\n---\n正文'));
  assert.throws(()=>parse('---\ntitle: Test'));
  assert.throws(()=>parse('  '));
});
test('新增、修改、冲突、删除及带空格的中文路径',t=>{
  const dir=mkdtempSync(tmpdir()+'/blog-');
  t.after(()=>rmSync(dir,{recursive:true,force:true}));
  const file=dir+'/内容 A.md';
  writeFileSync(file,'# 标题');
  assert.equal(decodeURIComponent(collect(dir)[0].url),'posts/内容 A/');
  writeFileSync(file,'# 第二版');
  assert.equal(collect(dir)[0].title,'第二版');
  mkdirSync(dir+'/内容 A');
  writeFileSync(dir+'/内容 A/index.md','# 文件夹');
  assert.throws(()=>collect(dir),/重复文章路径/);
  rmSync(file);
  assert.equal(collect(dir)[0].title,'文件夹');
  rmSync(dir+'/内容 A/index.md');
  assert.deepEqual(collect(dir),[]);
});

import { archives } from '../scripts/archives.js';
test('摘要优先使用描述，否则提取正文，忽略图片、代码块和标题',()=>{
  assert.equal(parse('---\ndescription: 指定摘要\n---\n正文').description,'指定摘要');
  assert.equal(parse('# 标题\n\n![图](x.png)\n\n```js\ncode\n```\n\n这是**摘要**。').description,'这是摘要。');
  assert.equal(parse('好'.repeat(100)).description,'好'.repeat(89)+'…');
});
test('全文索引提取章节、正文、表格、代码与图片说明并排除资源地址',()=>{
  const doc = parse('# 主标题\n\n## 二级章节\n\n正文包含 `SETNX` 指令与 ![架构示意图](assets/01_Singleton.jpg) 以及 [外链](https://example.com/secret-path)。\n\n| 模式 | 作用 |\n| --- | --- |\n| 责任链 | 解耦请求发送与处理 |\n\n```java\npublic class VisitorPattern {}\n```');
  assert.match(doc.content,/二级章节/);
  assert.match(doc.content,/SETNX/);
  assert.match(doc.content,/架构示意图/);
  assert.match(doc.content,/责任链/);
  assert.match(doc.content,/VisitorPattern/);
  assert.doesNotMatch(doc.content,/01_Singleton\.jpg/);
  assert.doesNotMatch(doc.content,/secret-path/);
});
test('归档按发布日期统计，删掉最后一篇后移除对应月份',()=>{
  const posts=['2026-01-01','2025-12-30','2025-12-24','2025-01-02'].map(date=>({date}));
  const groups=archives(posts);
  assert.equal(groups.get('archives/').length,4);
  assert.equal(groups.get('archives/2025/').length,3);
  assert.equal(groups.get('archives/2025/12/').length,2);
  assert.equal(archives(posts.slice(1)).has('archives/2026/01/'),false);
  assert.deepEqual(archives([]).get('archives/'),[]);
});
