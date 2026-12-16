import { chords, deck } from './voicings.js';
import { play, stop } from './guitar.js';

const $ = (selector, root = document) => root.querySelector(selector);
const make = (tag, caption) => {
  const item = document.createElement(tag);
  if (caption != null) item.textContent = caption;
  return item;
};

// The article keeps its named A/B comparisons and uses the same guitar.
for (const button of document.querySelectorAll('[data-chord]')) {
  const chord = chords.find(c => c.name === button.dataset.chord);
  button.onclick = async () => {
    const box = button.parentElement;
    $('.audio-error',box)?.remove();
    try {
      await play(chord, {
        step: () => button.classList.add('playing'),
        finish: () => button.classList.remove('playing')
      });
    } catch {
      const warning = make('span','播放失败，请检查浏览器的声音权限。');
      warning.className = 'audio-error';
      warning.role = 'alert';
      box.append(warning);
    }
  };
}

function chart(chord) {
  const svg = document.createElementNS('http://www.w3.org/2000/svg','svg');
  const draw = (tag, attrs, caption, parent = svg) => {
    const el = document.createElementNS(svg.namespaceURI,tag);
    for (const [key,value] of Object.entries(attrs)) el.setAttribute(key,value);
    if (caption != null) el.textContent = caption;
    parent.append(el);
    return el;
  };
  const shape = chord.strings.map(s => s?.fret ?? '×').join(' ');
  svg.setAttribute('viewBox','0 0 218 212');
  svg.setAttribute('role','img');
  svg.setAttribute('aria-label',chord.name+' 吉他指法，从六弦到一弦的品位依次为 '+shape+'，叉号表示不弹。');
  const frets = chord.strings.filter(s => s?.fret).map(s => s.fret);
  const first = Math.max(...frets) <= 4 ? 1 : Math.min(...frets);
  const x = i => 33 + i*31;
  const y = f => 37 + 32*(f-first+0.5);
  const grid = draw('g',{class:'grid'});
  for (let row=0; row<=4; row++) {
    const y0 = 37+row*32;
    draw('line',{x1:x(0),x2:x(5),y1:y0,y2:y0,'stroke-width':row===0 && first===1 ? 5 : 1.4},null,grid);
  }
  if (first > 1) draw('text',{x:13,y:y(first)+5,class:'position'},first);
  for (let i=0; i<6; i++) {
    draw('line',{x1:x(i),x2:x(i),y1:37,y2:165,'stroke-width':2.1-0.2*i},null,grid);
  }
  // Draw barres underneath the individual finger numbers.
  for(let digit=1; digit<=4; digit++) {
    const indices = chord.strings.flatMap((s,i) => s?.finger === digit ? [i] : []);
    if (indices.length < 2) continue;
    const at = y(chord.strings[indices[0]].fret);
    draw('line',{x1:x(indices[0]), x2:x(indices.at(-1)), y1:at, y2:at, class:'barre'});
  }
  chord.strings.forEach((s,i) => {
    const cx = x(i);
    const g = draw('g',{'data-string':i,class:s?.tone.degree === '1' ? 'root':'other'});
    draw('line',{class:'lit-string',x1:cx,x2:cx,y1:37,y2:165},null,g);
    if (!s) {
      draw('path',{d:'M'+(cx-4.5)+' 12l9 9m0-9-9 9',class:'mute'},null,g);
      return;
    }
    if (s.fret===0) draw('circle',{class:'open',cx,cy:17,r:5},null,g);
    else {
      const cy = y(s.fret);
      draw('circle',{class:'dot',cx,cy,r:11.6},null,g);
      draw('text',{class:'number',x:cx,y:cy+4.6},s.finger,g);
    }
    draw('text',{class:'pitch',x:cx,y:192},s.tone.name,g);
  });
  return svg;
}

function setup(dialog) {
  const get = selector => $(selector,dialog);
  const drawCard = deck();
  const question = get('.ear-question'), answer = get('.ear-answer');
  const hint = get('.hint'), options = get('.options'), solve = get('.solve'), next = get('.next');
  const replay = get('.replay'), arp = get('.arp'), tones = get('.tones');
  const signal = [...get('.signal').children];
  const entrance = $('#play-chord');
  const compare = get('.compare');
  let card, audible, motion = null;

  function illuminate(index, tone) {
    const sounding = audible.strings[index]?.tone;
    for (const node of get('.chord-chart').querySelectorAll('[data-string]')) {
      const i = Number(node.dataset.string);
      node.classList.toggle('lit',tone ? audible.strings[i]?.tone === tone : index === i);
    }
    [...tones.children].forEach((node,i) => node.classList.toggle('lit',audible.tones[i] === sounding));
  }

  async function listen(mode='strum', tone=null) {
    get('.audio-error').hidden = true;
    const control = tone ? null : mode === 'arp' ? arp : replay;
    const state = {last:-1, bar:-1};
    motion = state;
    function finish() {
      if (state !== motion) return;
      motion = null;
      dialog.classList.remove('sounding');
      entrance.classList.remove('playing');
      for (const node of [arp,replay,...signal]) node.classList.remove('lit');
      illuminate();
    }
    try {
      await play(audible,{
        mode, tone, finish,
        step(progress,index) {
          if (motion !== state) return;
          if (state.bar === -1) {
            dialog.classList.add('sounding');
            entrance.classList.add('playing');
            for(const node of [arp,replay]) node.classList.toggle('lit',node===control);
          }
          const bar = Math.floor(progress*signal.length);
          if (bar !== state.bar) {
            signal.forEach((node,i) => node.classList.toggle('lit',i<=bar));
            state.bar = bar;
          }
          if(index !== state.last) {
            illuminate(index,tone);
            state.last = index;
          }
        }
      });
    } catch {
      if (state !== motion) return;
      finish();
      get('.audio-error').hidden = false;
    }
  }

  function begin() {
    card = drawCard();
    audible = card.chord;
    const {number} = card;
    get('.track').textContent = String(number).padStart(2,'0') + ' / ' + chords.length;
    question.hidden = hint.hidden = solve.hidden = false;
    answer.hidden = options.hidden = next.hidden = true;
    options.replaceChildren();
    get('.chord-chart').replaceChildren();
    tones.replaceChildren();
    if (!dialog.open) dialog.showModal();
    dialog.scrollTop = 0;
    get('.quiz-copy h2').focus({preventScroll:true});
    listen();
  }

  function reveal(guess) {
    const different = guess && guess !== card.chord;
    const verdict = get('.verdict');
    compare.hidden = !different;
    if (different) {
      function showChoice(chord) {
        audible = chord;
        const correct = chord === card.chord;
        verdict.textContent = correct ? '正确答案' : '你的选择';
        compare.textContent = correct ? '⇄ 听听你选的 ' + guess.name : '⇄ 回听答案 ' + card.chord.name;
        display(chord);
      }
      compare.onclick = () => {
        showChoice(audible === card.chord ? guess : card.chord);
        listen();
      };
      showChoice(card.chord);
    } else {
      verdict.textContent = guess ? '猜对了！' : '答案揭晓';
      display(card.chord);
    }
    answer.hidden = next.hidden = false;
    question.hidden = solve.hidden = true;
    dialog.scrollTop = 0;
    get('.chord-details h2').focus({preventScroll:true});
  }

  function display(chord) {
    get('.chord-details b').textContent = chord.name;
    get('.chord-details h2 span').textContent = chord.quality;
    get('.colour').textContent = chord.hint;
    get('.chord-chart').replaceChildren(chart(chord));
    tones.replaceChildren(...chord.tones.map(tone => {
      const button = make('button');
      button.append(make('strong',tone.name),make('small',tone.degree));
      button.setAttribute('aria-label','试听 '+tone.name+'，音级 '+tone.degree);
      button.onclick = () => listen('single',tone);
      return button;
    }));
  }

  entrance.onclick = begin;
  next.onclick = begin;
  solve.onclick = () => reveal();
  replay.onclick = () => listen();
  arp.onclick = () => listen('arp');
  hint.onclick = () => {
    options.replaceChildren(...card.options.map(chord => {
      const option = make('button',chord.name);
      option.onclick = () => reveal(chord);
      return option;
    }));
    hint.hidden = true;
    options.hidden = false;
    options.firstChild.focus({preventScroll:true});
  };
  get('.dismiss').onclick = () => dialog.close();
  dialog.addEventListener('close',stop);
  dialog.addEventListener('click',event => {
    if (event.target !== dialog) return;
    const r = dialog.getBoundingClientRect();
    if (event.clientX<r.left || event.clientX>r.right || event.clientY<r.top || event.clientY>r.bottom) dialog.close();
  });
}
const quiz = $('#ear');
if (quiz) setup(quiz);
addEventListener('pagehide',stop);
