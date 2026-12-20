import { getPins } from './pins.js';
import { archives, archivePage } from './archives.js';
import { cpSync, lstatSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { basename } from 'node:path';
import { build } from 'esbuild';
import { collect } from './posts.js';

const posts = collect();
const pins = await getPins();
const template = readFileSync('article.html','utf8');
const out = 'dist';
rmSync(out,{recursive:true,force:true});
mkdirSync(out);
mkdirSync(out+'/notes');
cpSync('notes.html',out+'/notes/index.html');
writeFileSync(out+'/projects.json',JSON.stringify(pins,null,2));
console.log(pins ? '置顶项目 '+pins.length+' 个' : '项目列表暂不可用');
for (const name of ['index.html','css','.nojekyll']) cpSync(name,out+'/'+name,{recursive:true});
cpSync('posts',out+'/posts',{recursive:true,filter:path=>
  !basename(path).startsWith('.') && !lstatSync(path).isSymbolicLink() && (lstatSync(path).isDirectory() ||
  /\.(png|jpe?g|gif|webp|svg|avif|pdf|mp3|mp4|ico)$/i.test(path))});
for (const name of ['katex.min.css','fonts'])
  cpSync('node_modules/katex/dist/'+name,out+'/vendor/'+name,{recursive:true});
cpSync('node_modules/highlight.js/styles/github-dark.min.css',out+'/vendor/highlight.css');
await build({entryPoints:['js/profile.js','js/main.js','js/article.js','js/theme.js'],bundle:true,minify:true,
  outdir:out+'/js',legalComments:'linked',target:'es2020'});
function escape(s) {
  return s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
}
for (const {path,url,...post} of posts) {
  const folder = out+'/'+decodeURIComponent(url);
  mkdirSync(folder,{recursive:true});
  cpSync('posts/'+path,out+'/posts/'+path);
  const source = '../'+path.split('/').map(encodeURIComponent).join('/');
  const fields = {title:post.title,description:post.description,post:JSON.stringify({...post,source})};
  writeFileSync(folder+'index.html',template.replace(/{{(\w+)}}/g,(_,key)=>escape(fields[key])));
}
for (const [path,items] of archives(posts)) {
  mkdirSync(out+'/'+path,{recursive:true});
  writeFileSync(out+'/'+path+'index.html',archivePage(path,items,escape));
}
writeFileSync(out+'/posts.json',JSON.stringify(posts.map(({path,offset,...item})=>item),null,2));
console.log('已生成 '+posts.length+' 篇文章入口');
