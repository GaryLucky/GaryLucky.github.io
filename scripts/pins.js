import { load } from 'cheerio';
import { existsSync, readFileSync } from 'node:fs';

export const profile = 'https://github.com/GaryLucky';
const published = 'https://garylucky.github.io/projects.json';

export function parsePins(html) {
  const $ = load(html);
  const container = $('.js-pinned-items-reorder-container');
  const title = container.find('h2').first().text().trim();
  // GitHub substitutes a popularity list after the last pin is removed.
  if (/^Popular repositories\b/i.test(title)) return [];
  const cards = container.find('.pinned-item-list-item');
  if (!/^Pinned\b/i.test(title) || !cards.length) throw Error('无法识别 GitHub 置顶区域');
  const projects = [];
  for (const card of cards) {
    const item = $(card);
    const path = item.find('a:has(.repo)').first().attr('href');
    if (!path && item.find('a[href*="gist.github.com/"]').length) continue;
    if (!/^\/[\w-]+\/[\w.-]+$/.test(path || '')) throw Error('无法识别置顶仓库链接');
    projects.push({
      path,
      description:item.find('.pinned-item-desc').text().trim().replace(/\s+/g,' '),
      language:item.find('[itemprop="programmingLanguage"]').text().trim()
    });
  }
  return projects;
}

async function request(url) {
  const response = await fetch(url, {
    headers:{'Accept-Language':'en-US', 'User-Agent':'GaryLucky-blog-pin-sync'},
    signal:AbortSignal.timeout(12000)
  });
  if (!response.ok) throw Error(url+' HTTP '+response.status);
  return response;
}

export async function getPins() {
  try {
    return parsePins(await (await request(profile)).text());
  } catch (error) {
    console.warn('GitHub 置顶项目同步失败：',error.message);
    if (process.env.GITHUB_EVENT_NAME==='schedule') throw error;
    // Preserve previous results during local previews and manual article deployments.
    if (existsSync('dist/projects.json')) return JSON.parse(readFileSync('dist/projects.json','utf8'));
    try {
      const old = await (await request(published)).json();
      if (Array.isArray(old)) return old;
    } catch { /* The first deployment has no previous snapshot. */ }
    return null;
  }
}
