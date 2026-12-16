// Six strings, low to high. Frets are the single source for sound and chart.
// Theoretical degrees, unlike a pitch-class lookup, retain names like B♭ and D♯.
export const tuning = [40, 45, 50, 55, 59, 64];
const natural = {C:0, D:2, E:4, F:5, G:7, A:9, B:11};
const qualities = {
  maj7:  ['大七和弦', '1 3 5 7'],
  '7':   ['属七和弦', '1 3 5 ♭7'],
  m7:    ['小七和弦', '1 ♭3 5 ♭7'],
  '6':   ['大六和弦', '1 3 5 6'],
  m6:    ['小六和弦', '1 ♭3 5 6'],
  sus2:  ['挂二和弦', '1 2 5'],
  sus4:  ['挂四和弦', '1 4 5'],
  add9:  ['加九和弦', '1 3 5 9'],
  '6/9': ['六九和弦', '1 3 5 6 9'],
  maj9:  ['大九和弦', '1 3 5 7 9'],
  m9:    ['小九和弦', '1 ♭3 5 ♭7 9'],
  '9':   ['属九和弦', '1 3 5 ♭7 9'],
  '7♭9': ['属七降九和弦', '1 3 5 ♭7 ♭9'],
  'm7♭5':['半减七和弦', '1 ♭3 ♭5 ♭7']
};

function degreeInfo(root, degree) {
  const letters = 'CDEFGAB';
  const steps = (Number(degree.replace('♭','')) - 1) % 7;
  const letter = letters[(letters.indexOf(root) + steps) % 7];
  const pc = (natural[root] + natural[letters[steps]] - Number(degree.startsWith('♭')) + 12) % 12;
  const accidental = (pc - natural[letter] + 12) % 12;
  const suffix = {0:'',1:'♯',11:'♭'}[accidental];
  if (suffix == null) throw new Error('Unsupported spelling: ' + root + degree);
  return { degree, pc, name: letter + suffix };
}

function voicing(name, shape, fingers, hint) {
  const root = name[0];
  const [quality, formula] = qualities[name.slice(1)];
  const tones = formula.split(' ').map(d => degreeInfo(root,d));
  const strings = [...shape].map((symbol,i) => {
    if (symbol === 'x') return null;
    const fret = Number(symbol);
    const midi = tuning[i] + fret;
    const tone = tones.find(t => t.pc === midi % 12);
    if (!tone) throw new Error(name + ': unexpected pitch at string ' + (6-i));
    return { fret, midi, tone, finger: Number(fingers[i]) };
  });
  return { name, root, quality, tones, strings, hint };
}

// Fingers 1–4 are index through little finger. Repeated digits denote a barre.
export const chords = [
  voicing('Cmaj7','x32000','x32000','听听空弦 B。它和根音 C 只隔半音，让明亮的大三和弦多了一点惆怅。'),
  voicing('C7','x35353','x13141','E 和 B♭ 相隔三个全音。留意这股想要落到 F 上的张力。'),
  voicing('Cm7','x35343','x13121','把 C7 里的 E 降到 E♭，小三度让这个和弦柔和了下来。'),
  voicing('Cadd9','x32033','x21034','在 C 大三和弦上加一个 D。没有七音，九音听起来格外清亮。'),
  voicing('C6/9','x32233','x21134','同时留下 A 和 D 两个色彩音。试着把它放在乐句的最后。'),
  voicing('Cmaj9','x30000','x30000','只按住五弦三品，四根空弦就凑齐了大七音 B 和九音 D。'),

  voicing('Am7','x02010','x02010','G 是小七音。对比普通 Am，听听三弦放开以后多出的那一点松弛。'),
  voicing('Amaj7','x02120','x02130','三弦一品的 G♯ 紧挨着 A。试着哼一哼从 G♯ 回到 A 的旋律。'),
  voicing('Asus2','x02200','x01200','二弦空弦 B 代替了三音。没有 C 或 C♯，就少了大小调的暗示。'),
  voicing('Asus4','x02230','x01230','四音 D 悬在上面。把二弦从三品退到二品，就能听到它回到 A 大三和弦。'),
  voicing('Am9','x05500','x01200','二弦空弦 B 和三弦五品 C 挨得很近。这对半音让小九和弦有一点摩擦感。'),
  voicing('A7♭9','x02323','x01324','降九音 B♭ 比根音高一个八度再加半音。接一个 Dm，听听紧张感怎么消散。'),

  voicing('Dsus2','xx0230','xx0130','一弦空弦 E 替代了三音。试着在这根弦上从空弦弹到二品。'),
  voicing('Dsus4','xx0233','xx0123','最高音 G 是四音。把它下行半音到 F♯，悬着的感觉就落地了。'),
  voicing('Dmaj7','xx0222','xx0111','高音三根弦都按在二品。中间的 C♯ 是这个和弦的大七音。'),
  voicing('Dm7','xx0211','xx0211','高音两根弦同按一品，分别是小七音 C 和小三音 F。'),
  voicing('D9','x54555','x21333','低音 D 上方有 F♯ 和 C 的张力，九音 E 又给它加了一层亮色。'),
  voicing('Dm9','x53555','x21333','把 D9 的 F♯ 降到 F，保留高处的 E。小三音和九音的反差很适合慢拍。'),

  voicing('Em7','020000','020000','只按五弦二品。四弦空弦 D 是小七音，三弦空弦 G 是小三音。'),
  voicing('E7','020100','020100','从 Em7 出发，只把三弦升高半音。G♯ 和 D 让和弦指向 A。'),
  voicing('Eadd9','024100','024100','四弦四品 F♯ 藏在和弦中间。单独听一遍，再试着从扫弦中找到它。'),
  voicing('Em9','020002','020003','最上方的 F♯ 是九音。留意它和低处小三音 G 之间的色彩。'),
  voicing('Emaj7','021100','031200','四弦一品 D♯ 比根音 E 低半音。它给明亮的 E 大三和弦添了一点悬念。'),
  voicing('Em7♭5','010030','010030','把 Em7 的五音 B 降到 B♭。根音和降五音之间的三全音很容易辨认。'),

  voicing('Fmaj7','xx3210','xx3210','一弦空弦 E 是大七音。把它按高一品，和弦就回到更安稳的 F。'),
  voicing('Fmaj9','102010','203010','五弦空弦 A 和三弦空弦 G 都留着响。后者是九音，给 Fmaj7 添了一点空气感。'),
  voicing('F6','xx3535','xx1314','二弦三品的 D 是六音。和大七音 E 相比，这个收尾更安稳。'),
  voicing('G6','320000','320000','一弦空弦的 E 是大六度。让它继续响，听听 G 大三和弦多出的暖色。'),
  voicing('Gmaj7','320002','320001','最高的 F♯ 离 G 只差半音。对比 G6，听听高音从 E 向上走的变化。'),
  voicing('Gm6','3x2333','2x1333','小三音 B♭ 配上大六音 E，有一点明暗交错的味道。')
];

function shuffle(values) {
  const out = [...values];
  for(let i = out.length-1; i > 0; i--) {
    const j = Math.floor(Math.random()*(i+1));
    [out[i],out[j]] = [out[j],out[i]];
  }
  return out;
}

export function deck() {
  let rest = [], last;
  return () => {
    if(!rest.length) {
      rest = shuffle(chords);
      if(rest.at(-1) === last) [rest[0],rest[rest.length-1]] = [rest.at(-1),rest[0]];
    }
    const chord = last = rest.pop();
    const others = shuffle(chords.filter(c => c.root === chord.root && c !== chord));
    return { chord, number: chords.length-rest.length, options: shuffle([chord,...others.slice(0,2)]) };
  };
}
