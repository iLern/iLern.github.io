import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { chords, deck, tuning } from '../themes/tide/source/assets/chords/voicings.js';
import { stringSamples, strokes } from '../themes/tide/source/assets/chords/guitar.js';

// Check against an independent chromatic interval table, including every extension.
const intervals = {
  maj7:[0,4,7,11], '7':[0,4,7,10], m7:[0,3,7,10], m6:[0,3,7,9], '6':[0,4,7,9],
  sus2:[0,2,7], sus4:[0,5,7], add9:[0,4,7,2], '6/9':[0,4,7,9,2], maj9:[0,4,7,11,2],
  m9:[0,3,7,10,2], '9':[0,4,7,10,2], '7♭9':[0,4,7,10,1], 'm7♭5':[0,3,6,10]
};
const pc = name => ('C D EF G A B'.indexOf(name[0]) +
  Number(name.includes('♯')) - Number(name.includes('♭')) + 12) % 12;
assert.deepEqual(tuning,[40,45,50,55,59,64]);
assert.equal(new Set(chords.map(c=>c.name)).size,chords.length);
const pitches = new Set();
for (const c of chords) {
  assert.equal(c.strings.length,6,c.name);
  assert.deepEqual(c.tones.map(t => (pc(t.name) - pc(c.root) + 12) % 12),intervals[c.name.slice(1)],c.name);
  const played = strokes(c);
  assert.deepEqual(played.map(n=>n.midi),strokes(c,'arp').map(n=>n.midi));
  assert.equal(played[0].midi%12,pc(c.root));
  assert.deepEqual(new Set(played.map(n => n.midi%12)),new Set(c.tones.map(t=>pc(t.name))),c.name);
  for (const {midi,string} of played) {
    const s = c.strings[string];
    pitches.add(midi);
    assert.equal(midi,tuning[string]+s.fret);
    assert.equal(midi%12,pc(s.tone.name));
    assert(s.fret===0 ? s.finger===0 : s.finger>=1 && s.finger<=4, c.name);
    if(s.finger) {
      const start = c.strings.findIndex(n=>n?.finger===s.finger);
      assert.equal(s.fret,c.strings[start].fret,c.name);
      for (const n of c.strings.slice(start,string)) assert(n.fret>=s.fret,c.name);
    }
  }
  for(const t of c.tones){
    const single = strokes(c,'single',t);
    assert.equal(single.length,1);
    assert.equal(single[0].midi%12,pc(t.name));
  }
}
const next = deck();
let previous;
for(let i=0;i<8;i++) {
  const round = new Set();
  for(let j=1;j<=chords.length;j++) {
    const {chord,options,number}=next();
    assert.notEqual(previous,chord);
    assert.equal(j,number);
    assert.equal(new Set(options).size,3);
    assert(options.includes(chord) && options.every(o=>o.root===chord.root));
    round.add(chord.name);
    previous = chord;
  }
  assert.equal(round.size,chords.length);
}
// Check the actual rendered waveform at the fundamental and either adjacent semitone.
for(const midi of pitches) {
  const rate = 44100, samples = stringSamples(midi,rate);
  const strength = note => {
    const step = 2*Math.PI*440*2**((note-69)/12)/rate;
    let x=0,y=0;
    for(let i=0;i<rate/2;i++){
      x+=samples[i]*Math.cos(step*i);
      y+=samples[i]*Math.sin(step*i);
    }
    return Math.hypot(x,y);
  };
  assert(strength(midi)>Math.max(500,strength(midi-1)*4,strength(midi+1)*4),'Bad pitch: '+midi);
  assert.equal(Math.abs(samples.at(-1)),0,'Waveform must fade to zero');
}
for(const asset of ['voicings.js','guitar.js','quiz.js','quiz.css']) {
  const path = '/assets/chords/'+asset;
  assert(readFileSync('public'+path).equals(readFileSync('themes/tide/source'+path)),path);
}
assert.match(readFileSync('public/index.html','utf8'),/id="play-chord"/);
console.log('Checked '+chords.length+' voicings, '+pitches.size+' pitches and 8 shuffled rounds.');
