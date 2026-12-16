'use strict';
const { parseDocument, DomUtils } = require('htmlparser2');

const escape = s => String(s).replace(/[&<>"']/g, c => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&apos;'
})[c]);
const link = path => '/' + path.replace(/^\/+/, '').replace(/index\.html$/, '');
const tagUrl = tag => '/tags/' + tag.replace(/[\\/#?]+/g, '-').replace(/\s+/g, '-') + '/';
const groupUrl = name => '/topics/' + name + '/';
const plain = html => DomUtils.textContent(parseDocument(html)).trim().replace(/\s+/g, ' ');
const absolute = path => new URL(path, hexo.config.url).href;
const isRecovered = post => post.source?.startsWith('_posts/archive/');
const decorate = p => {
  const overrides = hexo.locals.get('data').notes?.[p.slug] || {};
  const tags = p.tags.map(t => t.name).sort((a,b) => a.localeCompare(b, 'zh-CN'));
  const summary = p.description || overrides.summary || '';
  return {
    title: overrides.title || p.title, section: p.section || overrides.section || '随笔',
    date: p.date.clone().tz(hexo.config.timezone).format('YYYY-MM-DD'), tags, url: link(p.path), summary,
    legacy: isRecovered(p)
  };
};
const { generator, helper } = hexo.extend;
helper.register('postInfo', decorate);
helper.register('tagUrl', tagUrl);
helper.register('groupUrl', groupUrl);
helper.register('localUrl', link);
helper.register('absUrl', absolute);
helper.register('articleHtml', html => {
  for (const {remote, local} of hexo.locals.get('data').media || []) {
    html = html.replaceAll('src="' + remote + '"', 'src="' + local + '"');
  }
  // Support the original Zotero article's compact fragment without editing its source.
  html = html.replace('href="#Sci-Hub%E8%A7%A3%E6%9E%90%E5%99%A8"', 'href="#Sci-Hub-%E8%A7%A3%E6%9E%90%E5%99%A8"');
  return html.replace(/<img /g, '<img loading="lazy" decoding="async" ');
});
generator.register('notebook', locals => {
  const posts = locals.posts.toArray().map(p => {
    const text = plain(p.content);
    const info = decorate(p);
    if (!info.summary) info.summary = text.slice(0, 74) + (text.length > 74 ? '…' : '');
    return { ...info, text, updated: p.date.toISOString(), aliases: p.redirect_from || [] };
  }).sort((a,b) => b.updated.localeCompare(a.updated) || a.url.localeCompare(b.url));
  if (!posts.length) throw new Error('No published posts');
  const entries = posts.map(({text, aliases, updated, ...item}) => item);
  const topics = [...new Set(entries.map(n => n.section))].map(name => ({
    name, rows: entries.filter(p => p.section === name)
  })).sort((a,b) => b.rows.length - a.rows.length);
  const tags = [...new Set(entries.flatMap(n => n.tags))].map(name => ({
    name, rows: entries.filter(p => p.tags.includes(name))
  })).sort((a,b) => b.rows.length - a.rows.length || a.name.localeCompare(b.name, 'zh-CN'));
  const routes = [];
  const page = (path, layout, title, props = {}) => routes.push({
    path: path.replace(/^\//, ''), layout, data: { title, view: layout, ...props }
  });
  const file = (path, data) => routes.push({path, data});
  function redirect(from, to) {
    const dest = escape(encodeURI(to));
    file(from.replace(/^\//, ''), '<!doctype html><html lang="zh-CN"><meta charset="utf-8"><title>文章已迁移</title><meta http-equiv="refresh" content="0;url=' + dest + '"><link rel="canonical" href="' + dest + '"><a href="' + dest + '">阅读文章</a></html>');
  }
  page('index.html','home','', { entries, topics });
  page('archives/', 'archive', '文章归档', { rows: entries, topics });
  page('tags/', 'tags', '标签', { labels: tags });
  for (const {name, rows} of tags) page(tagUrl(name), 'archive', name, {rows, kind:'tag'});
  for (const {name, rows} of topics) page(groupUrl(name), 'archive', name, {rows, topics, kind:'topic'});
  for (const year of new Set(entries.map(p => p.date.slice(0,4)))) {
    const rows = entries.filter(p => p.date.startsWith(year));
    page('archives/' + year + '/', 'archive', year, {rows, kind:'date'});
    for (const month of new Set(rows.map(p => p.date.slice(0,7)))) {
      page('archives/' + month.replace('-', '/') + '/', 'archive', month, {rows: rows.filter(p => p.date.startsWith(month)), kind:'date'});
    }
  }
  for (const post of posts) for (const alias of post.aliases) redirect(alias, post.url);
  redirect('about.html', '/about/');
  redirect('categories/', '/archives/');
  page('404.html', 'error', '没有找到这一页');
  file('search.json', JSON.stringify(posts.map(({aliases, updated, ...entry}) => entry)));
  const xml = '<?xml version="1.0" encoding="utf-8"?>\n';
  const paths = ['/', '/about/', '/archives/', '/tags/', ...posts.map(p => p.url)];
  file('sitemap.xml', xml + '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' +
    paths.map(p => '<url><loc>' + escape(absolute(p)) + '</loc></url>').join('\n') + '</urlset>');
  file('atom.xml', xml + '<feed xmlns="http://www.w3.org/2005/Atom" xml:lang="zh-CN">' +
    '<title>' + escape(hexo.config.title) + '</title><id>' + absolute('/') + '</id><link href="' + absolute('/') +
    '"/><link rel="self" href="' + absolute('/atom.xml') + '"/><updated>' + posts[0].updated +
    '</updated><author><name>' + escape(hexo.config.author) + '</name></author>' +
    posts.slice(0, 30).map(p => {
      const url = escape(absolute(p.url));
      return '<entry><title>' + escape(p.title) + '</title><id>' + url + '</id><link href="' + url +
        '"/><updated>' + p.updated + '</updated><summary>' + escape(p.summary) + '</summary></entry>';
    }).join('\n') + '</feed>');
  return routes;
});
