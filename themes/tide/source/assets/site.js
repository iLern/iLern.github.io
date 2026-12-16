'use strict';
(() => {
  const $ = selector => document.querySelector(selector);
  const all = selector => [...document.querySelectorAll(selector)];
  const make = (tag, text) => {
    const node = document.createElement(tag);
    if (text != null) node.textContent = text;
    return node;
  };
  $('#mode').onclick = () => {
    const root = document.documentElement;
    root.dataset.theme = root.dataset.theme === 'dark' ? 'light' : 'dark';
    try { localStorage.setItem('theme', root.dataset.theme); } catch {}
  };
  let cache;
  const index = () => cache ||= fetch('/search.json').then(r => {
    if (!r.ok) throw new Error('Failed to load index');
    return r.json();
  }).catch(e => { cache = null; throw e; });
  const dialog = $('#find'), input = dialog.querySelector('input'), status = dialog.querySelector('p');
  const results = $('.results');
  const search = async () => {
    const q = input.value.trim().toLowerCase();
    const terms = q.split(/\s+/).filter(Boolean);
    results.replaceChildren();
    status.textContent = '正在读取索引…';
    let posts;
    try { posts = await index(); } catch {
      status.textContent = '暂时无法读取索引，请重新打开搜索或去归档看看。';
      return;
    }
    if (q !== input.value.trim().toLowerCase()) return;
    const hits = [];
    for (const post of posts) {
      const title = post.title.toLowerCase(), tags = [post.section,...post.tags,post.date].join(' ').toLowerCase();
      const text = post.text.toLowerCase();
      if (terms.every(t => title.includes(t) || tags.includes(t) || text.includes(t))) {
        const rank = terms.reduce((n,t) => n + (title === t ? 12 : title.includes(t) ? 6 : tags.includes(t) ? 3 : 1), 0);
        hits.push({post,rank});
      }
    }
    hits.sort((a,b) => b.rank-a.rank);
    status.textContent = !q ? '最近的文章 · 可使用多个关键词' : hits.length ?
      '找到 ' + hits.length + ' 篇' + (hits.length>40?'，显示前 40 篇':'') : '没有找到，试试更短的关键词。';
    for (const {post} of hits.slice(0,q?40:6)) {
      const a = make('a',post.title);
      a.href = post.url;
      const detail = make('small',post.date+' · '+post.section+' · ');
      const match = terms.find(t => post.text.toLowerCase().includes(t));
      if (match) {
        const at = post.text.toLowerCase().indexOf(match);
        detail.append((at>13?'…':'')+post.text.slice(Math.max(0,at-13),at),
          make('mark', post.text.slice(at,at+match.length)),post.text.slice(at+match.length,at+match.length+60));
      } else detail.append(post.tags.join(' / '));
      a.append(detail);
      results.append(a);
    }
    results.scrollTop = 0;
  };
  function openSearch(){
    if (!dialog.open) dialog.showModal();
    input.focus();
    input.select();
    search();
  }
  all('[data-search]').forEach(b => b.onclick = openSearch);
  input.oninput = search;
  dialog.onsubmit = e => {
    e.preventDefault();
    if (e.submitter && document.activeElement === e.submitter) dialog.close();
    else results.querySelector('a')?.click();
  };
  dialog.querySelector('button').onclick = e => {e.preventDefault();dialog.close();};
  dialog.onclick = e => {
    if(e.target !== dialog) return;
    const r=dialog.getBoundingClientRect();
    if(e.clientX<r.left || e.clientX>r.right || e.clientY<r.top || e.clientY>r.bottom) dialog.close();
  };
  document.addEventListener('keydown',e => {
    if(e.isComposing) return;
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase()==='k') { e.preventDefault(); openSearch(); }
    if(e.key==='Escape') $('.prose img.large')?.classList.remove('large');
    if (!dialog.open) return;
    if (e.target === input && e.key==='Enter') {e.preventDefault();results.querySelector('a')?.click();}
    if (!['ArrowDown','ArrowUp'].includes(e.key)) return;
    e.preventDefault();
    const items = [input,...all('.results a')];
    const next = items.indexOf(document.activeElement) + (e.key==='ArrowDown'?1:-1);
    items[(next+items.length)%items.length].focus();
  });
  const shuffle = $('#shuffle');
  if (shuffle) shuffle.onclick = async e => {
    e.preventDefault();
    try {
      const posts = await index();
      location.assign(posts[Math.floor(Math.random()*posts.length)].url);
    } catch {location.assign(shuffle.href);}
  };
  const titles = all('.prose :is(h1,h2,h3,h4)[id]');
  if ($('.toc') && titles.length > 1) {
    const min = Math.min(...titles.map(h => Number(h.tagName[1])));
    const anchors = titles.map(h => {
      const a = make('a',h.textContent);
      a.href = '#' + encodeURIComponent(h.id);
      if (Number(h.tagName[1])>min) a.className='indent';
      $('.toc nav').append(a);
      return a;
    });
    $('.toc').hidden = false;
    const highlight = () => {
      const at = Math.max(0,titles.findLastIndex(h => h.getBoundingClientRect().top<=100));
      anchors.forEach((a,i)=>a.classList.toggle('active',i===at));
    };
    highlight();
    addEventListener('scroll',highlight,{passive:true});
  }
  all('.prose img').forEach(img => {
    if(!img.closest('a')) img.onclick = () => img.classList.toggle('large');
  });
  all('pre > code').forEach(code => {
    const box = make('div'), button = make('button','复制'), pre = code.parentElement;
    box.className='codebox';button.className='copy';button.setAttribute('aria-label','复制代码');
    pre.replaceWith(box);box.append(pre,button);
    button.onclick = async () => {
      try { await navigator.clipboard.writeText(code.textContent); button.textContent='已复制'; }
      catch { const sel=getSelection();sel.selectAllChildren(code);button.textContent='请手动复制'; }
      setTimeout(() => {button.textContent='复制';},1800);
    };
  });
  // Frequencies follow open-position guitar voicings. Nothing plays until a click.
  let audio, bus;
  const voicings = { Cmaj7:[48,52,55,59,64], C7:[48,52,58,60,64], Cm7:[48,55,58,63,67] };
  all('[data-chord]').forEach(button => {
    button.onclick = async () => {
      try {
        audio ||= new AudioContext();
        await audio.resume();
        const t = audio.currentTime;
        if(bus) bus.gain.setTargetAtTime(0,t,.026);
        bus = audio.createGain();
        bus.gain.value=.32;
        bus.connect(audio.destination);
        const output = bus;
        const notes = voicings[button.dataset.chord||'Cmaj7'];
        notes.forEach((note,i)=>{
          const start = t+i*.062;
          const f = 440*Math.pow(2,(note-69)/12);
          [1,.44,.17,.062,.045,.03].forEach((level,j)=>{
            const osc = audio.createOscillator(), gain = audio.createGain();
            osc.frequency.value = f*(j+1)*(1+.00009*j*j);
            gain.gain.setValueAtTime(0,start);
            gain.gain.linearRampToValueAtTime(level*.24,start+.006);
            gain.gain.exponentialRampToValueAtTime(.00001,start+3.8/(1+j*.45));
            osc.connect(gain).connect(output);
            osc.start(start);osc.stop(start+4);
          });
        });
        all('.playing').forEach(b=>b.classList.remove('playing'));
        button.classList.add('playing');
        setTimeout(()=>{if(output===bus)button.classList.remove('playing');},2450);
        setTimeout(()=>output.disconnect(),4600);
      } catch {button.textContent='浏览器暂不支持音频';}
    };
  });
})();
