import { setupToc } from './toc.js';
import MarkdownIt from 'markdown-it';
import { tex } from '@mdit/plugin-tex';
import katex from 'katex';
import hljs from 'highlight.js';
import DOMPurify from 'dompurify';

const post = JSON.parse(document.querySelector('main').dataset.post);
const article = document.querySelector('article');
const source = new URL(post.source, location.href);
document.querySelector('#date').textContent = [post.date,...post.categories,...post.tags.map(t=>'#'+t)].join('　/　');
const credit = document.querySelector('#credit');
credit.textContent = post.author+' · 更新于 '+post.updated+' · ';
if (post.license === 'CC BY-NC 4.0') {
  const license = document.createElement('a');
  license.href = 'https://creativecommons.org/licenses/by-nc/4.0/';
  license.textContent = post.license;
  credit.append(license);
} else credit.append(post.license);

function addCopyButtons(fragment) {
  for (const code of fragment.querySelectorAll('pre > code')) {
    const pre = code.parentElement;
    const block = document.createElement('div');
    block.className = 'code-block';
    const toolbar = document.createElement('div');
    toolbar.className = 'code-toolbar';
    const language = document.createElement('span');
    language.textContent = code.className.match(/\blanguage-(\S+)/)?.[1] || '代码';
    const button = document.createElement('button');
    button.type = 'button';
    button.innerHTML = '<svg class="icon" aria-hidden="true"><use href="../../css/icons.svg#copy"/></svg><span aria-live="polite">复制</span>';
    const label = button.querySelector('span');
    let timer;
    button.addEventListener('click', async () => {
      clearTimeout(timer);
      try {
        await navigator.clipboard.writeText(code.textContent);
        button.dataset.state = 'success';
        label.textContent = '已复制';
      } catch {
        const selection = window.getSelection();
        selection?.selectAllChildren(code);
        button.dataset.state = 'error';
        label.textContent = '请手动复制';
      }
      timer = setTimeout(() => {
        delete button.dataset.state;
        label.textContent = '复制';
      }, 2200);
    });
    toolbar.append(language,button);
    pre.replaceWith(block);
    block.append(toolbar,pre);
  }
}

function render(body) {
  const md = new MarkdownIt({
    html:false,
    highlight(code, lang) {
      return lang && hljs.getLanguage(lang) ? hljs.highlight(code,{language:lang}).value : '';
    }
  }).use(tex, {
    render(content, display) {
      return '<span class="'+(display?'display-math':'inline-math')+'">'+md.utils.escapeHtml(content)+'</span>';
    }
  });
  const fragment = DOMPurify.sanitize(md.render(body), {RETURN_DOM_FRAGMENT:true, USE_PROFILES:{html:true}});
  // Relative resources belong to the Markdown file, even for posts/name.md.
  for (const node of fragment.querySelectorAll('img[src],a[href]')) {
    const attr = node.tagName==='IMG' ? 'src' : 'href';
    const raw = node.getAttribute(attr);
    if (!raw || raw.startsWith('#')) continue;
    try {
      const url = new URL(raw,source);
      if (url.origin===location.origin && attr==='href' && /\.md$/i.test(url.pathname)) {
        url.pathname = url.pathname.replace(/\/index\.md$|\.md$/i,'/');
      }
      node.setAttribute(attr,url.href);
    } catch { node.removeAttribute(attr); }
  }
  for (const node of fragment.querySelectorAll('.display-math,.inline-math')) {
    katex.render(node.textContent,node,{displayMode:node.classList.contains('display-math'),throwOnError:false,trust:false});
  }
  addCopyButtons(fragment);
  const first = fragment.firstElementChild;
  if (first?.tagName==='H1' && first.textContent.trim()===post.title) first.remove();
  // Reveal only the first screen; long articles never queue animations offscreen.
  for (const [i,el] of [...fragment.children].slice(0,7).entries()) {
    el.style.setProperty('--delay', i*55+'ms');
    el.classList.add('reveal');
  }
  article.replaceChildren(fragment);
  article.setAttribute('aria-busy','false');
  setupToc(article);
}

fetch(source,{cache:'no-store'}).then(response=>{
  if (!response.ok) throw Error(response.status);
  return response.text();
}).then(raw=>render(raw.replace(/^\uFEFF/,'').replace(/\r\n?/g,'\n').slice(post.offset)))
  .catch(error=>{
    console.error(error);
    article.textContent='正文加载失败，请检查网络后刷新页面，或返回文章列表。';
    article.setAttribute('aria-busy','false');
    article.setAttribute('role','alert');
  });
