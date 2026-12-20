import { spawnSync } from 'node:child_process';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { parse } from 'yaml';
import MarkdownIt from 'markdown-it';

const parser = new MarkdownIt();
const day = new Intl.DateTimeFormat('sv-SE', {timeZone:'Asia/Shanghai'});

function dates(file) {
  const history = spawnSync('git', ['log','--follow','--format=%at','--',file],
    {encoding:'utf8'}).stdout?.trim().split('\n').filter(Boolean) || [];
  const stat = statSync(file);
  return [history.length ? day.format(Number(history.at(-1))*1000) : day.format(stat.birthtime),
          history.length ? day.format(Number(history[0])*1000) : day.format(stat.mtime)];
}

function text(value, key) {
  if (typeof value !== 'string' || !value.trim()) throw Error(key+' 应为非空文本');
  return value.trim();
}

function list(value, key) {
  if (value === undefined) return [];
  return [...new Set([value].flat().map(item => text(item,key)))];
}

function date(value,key) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value) ||
      !Number.isFinite(Date.parse(value)) || new Date(value).toISOString().slice(0,10)!==value)
    throw Error(key+' 应为有效日期 YYYY-MM-DD');
  return value;
}

function excerpt(tokens, description) {
  const paragraphs = [];
  for (const [i,token] of tokens.entries()) {
    if (token.type!=='inline' || tokens[i-1]?.type!=='paragraph_open') continue;
    const value = token.children.filter(t=>t.type==='text'||t.type==='code_inline')
      .map(t=>t.content).join('').trim();
    if (!value || value.includes('$$') || value.startsWith('<')) continue;
    paragraphs.push(value);
    if (paragraphs.join(' ').length>90) break;
  }
  const chars = Array.from((description || paragraphs.join(' ')).replace(/\s+/g,' ').trim());
  return chars.length>90 ? chars.slice(0,89).join('')+'…' : chars.join('');
}

function searchContent(tokens, mainTitle, firstH1Index) {
  const parts = [];
  function walkInline(children) {
    for (const child of children || []) {
      if (child.type==='text' || child.type==='code_inline') parts.push(child.content);
      else if (child.type==='softbreak' || child.type==='hardbreak') parts.push(' ');
      else if (child.children?.length) walkInline(child.children);
    }
  }
  for (const [i,token] of tokens.entries()) {
    if (token.type==='inline') {
      if (i===firstH1Index+1) {
        const heading = token.children.map(t=>t.content).join('').trim();
        if (heading===mainTitle) continue;
      }
      walkInline(token.children);
    } else if (token.type==='fence' || token.type==='code_block') {
      const lang = token.info?.trim().split(/\s+/)[0];
      if (lang) parts.push(lang);
      parts.push(token.content);
    }
  }
  return parts.join(' ').replace(/\s+/g,' ').trim();
}

export function metadata(source, slug, fallback) {
  const raw = source.replace(/^\uFEFF/,'').replace(/\r\n?/g,'\n');
  const header = raw.match(/^---[ \t]*\n((?:[\s\S]*?\n)?)---[ \t]*(?:\n|$)/);
  if (/^---[ \t]*\n/.test(raw) && !header) throw Error('缺少 YAML 结束标记');
  const front = header?.[0] ?? '';
  const data = front && header[1].trim() ? parse(header[1], {maxAliasCount: 20}) : {};
  if (!data || typeof data!=='object' || Array.isArray(data)) throw Error('YAML 应为键值对');
  const body = raw.slice(front.length);
  if (!body.trim()) throw Error('文章正文为空');
  const tokens = parser.parse(body,{});
  const h = tokens.findIndex(t => t.type==='heading_open' && t.tag==='h1');
  const title = h < 0 ? slug : tokens[h+1].children.map(t=>t.content).join('').trim() || slug;
  const resolvedTitle = text(data.title === undefined ? title : data.title,'title');
  const categories = list(data.categories,'categories');
  return {
    title:resolvedTitle,
    date:date(data.date === undefined ? fallback[0] : data.date,'date'),
    updated:date(data.updated === undefined ? fallback[1] : data.updated,'updated'),
    categories:categories.length ? categories : ['未分类'], tags:list(data.tags,'tags'),
    description:excerpt(tokens, data.description === undefined ? '' : text(data.description,'description')),
    content:searchContent(tokens, resolvedTitle, h),
    author:text(data.author === undefined ? 'Gary' : data.author,'author'),
    license:text(data.license === undefined ? 'CC BY-NC 4.0' : data.license,'license'),
    offset:front.length
  };
}

export function collect(dir='posts') {
  const seen = new Set();
  const posts = [];
  for (const entry of readdirSync(dir,{recursive:true,withFileTypes:true})) {
    if (!entry.isFile() || !/\.md$/i.test(entry.name)) continue;
    const file = entry.parentPath+'/'+entry.name;
    const path = file.slice(dir.length+1);
    if (path.split('/').some(part=>part.startsWith('.'))) continue;
    const slug = path.replace(/\/index\.md$|\.md$/i,'');
    if (!slug.trim() || slug.includes('/') || slug==='..' || slug==='.') throw Error('文章路径不支持 '+file);
    const key = slug.normalize().toLowerCase();
    if (seen.has(key)) throw Error('重复文章路径 '+slug);
    seen.add(key);
    try {
      const item = metadata(readFileSync(file,'utf8'),slug,dates(file));
      posts.push({...item, path, url:'posts/'+encodeURIComponent(slug)+'/'});
    } catch (err) { throw Error(file+' '+err.message); }
  }
  return posts.sort((a,b)=>b.date.localeCompare(a.date)||a.url.localeCompare(b.url));
}
