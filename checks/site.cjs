'use strict';
const fs = require('node:fs');
const assert = require('node:assert/strict');
const { Parser } = require('htmlparser2');
const { join, relative } = require('node:path');
const base = 'https://ilern.github.io';
const read = file => fs.readFileSync(join('public',file), 'utf8');
const posts = JSON.parse(read('search.json'));
const index = new Set(posts.map(p => p.url));
assert.equal(posts.length, index.size, 'Two posts share the same permalink');
assert(!fs.existsSync('public/CNAME'), 'Configure custom domains in GitHub Pages settings');
const archive = read('archives/index.html');
for (const asset of ['index.html', '404.html', 'atom.xml','sitemap.xml','assets/site.css','assets/site.js']) {
  assert(read(asset).length > 50, 'Missing output: '+asset);
}
for (const p of posts) {
  assert(p.title && p.text && p.url.startsWith('/') && !p.url.startsWith('//'), 'Invalid post: ' + p.url);
  if (p.legacy) assert(p.url.startsWith('/'+p.date.replaceAll('-','/')+'/'), 'Wrong archive date: '+p.url);
  assert(archive.includes('href="'+p.url.replaceAll('&','&amp;')+'"'), 'Not in archive: '+p.url);
  assert(fs.existsSync(join('public',p.url,p.url.endsWith('/')?'index.html':'')), 'No page for '+p.url);
}
const failures = [];
const known = new Set();
let links=0, pages=0;
for (const file of fs.readdirSync('public',{recursive:true})) {
  if (/\.(md|pem|key|env|ya?ml|bundle|tar\.gz)$/i.test(file)) failures.push('Unexpected file: '+file);
  if (!file.endsWith('.html')) continue;
  pages++;
  const html = read(file);
  if (/ZZZZREPLACEMENT|<hexoPostRenderCodeBlock>/.test(html)) failures.push('Unrendered post: '+file);
  const page = new URL(file,base);
  new Parser({
    onopentag(tag, attrs) {
      for (const attr of ['href','src']) {
        const url = attrs[attr];
        if (!url || url.startsWith('#')) continue;
        if (/^(?:javascript|file):/i.test(url)) {failures.push(file+': unsafe link');continue;}
        let target;
        try {target=new URL(url,page);} catch {failures.push(file+': invalid '+url);continue;}
        if (/(^|\.)tiestone\.top$/i.test(target.hostname)) failures.push(file+': expired host');
        if (target.origin !== base) continue;
        links++;
        const path = decodeURIComponent(target.pathname);
        if (known.has(path)) continue;
        const dest = join('public',path,path.endsWith('/')?'index.html':'');
        if (!fs.existsSync(dest)) failures.push(file+' -> '+relative('public',dest));
        known.add(path);
      }
    }
  }).end(html);
}
if (failures.length) throw new Error(failures.slice(0,15).join('\n'));
console.log('Validated '+posts.length+' posts, '+pages+' pages, '+links+' internal references.');
