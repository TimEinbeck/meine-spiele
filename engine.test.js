const test=require('node:test'),A=require('node:assert'),E=require('./js/engine.js');
const rngOf=seed=>()=>{seed=(seed*1664525+1013904223)>>>0;return seed/2**32};
const C=(id,c,v)=>({id,c,v});
const mk=(hands,topc,o={})=>({o:{...E.ORIGINAL,...o},hands,draw:Array.from({length:20},(_,i)=>C(500+i,'blue',8)),discard:[topc],color:topc.c,turn:0,dir:1,pending:0,drawn:null,unoDue:null,winner:null});
const f=n=>Array.from({length:3},(_,i)=>C(n*10+i,'red',i));
test('Deck wie im Original: 56 / 48 / 36 Karten',()=>{
  const n=l=>E.buildDeck({...E.ORIGINAL,...E.LEVELS[l]}).length;
  A.deepEqual([n('full'),n('medium'),n('easy')],[56,48,36]);});
test('Passen nach Farbe, Zahl, Aktionsart, Farbwahl',()=>{
  const s=mk([[],[]],C(1,'red',3)),y=(c,v)=>E.canPlay(s,C(9,c,v));
  A.ok(y('red',7)&&y('blue',3)&&y(null,'wild')&&y('red','skip')); A.ok(!y('blue',7)&&!y('blue','skip'));
  s.discard=[C(1,'red','skip')]; A.ok(y('blue','skip'));});
test('+1/+2: nächster zieht und setzt aus',()=>{for(const [v,n] of [['d1',1],['d2',2]]){
  const s=mk([[C(90,'red',v),...f(1)],f(2),f(3)],C(1,'red',3));const e=E.play(s,90);
  A.equal(e.hit,1);A.equal(s.hands[1].length,3+n);A.equal(s.turn,2);}});
test('Aussetzen und Richtungswechsel',()=>{
  let s=mk([[C(90,'red','skip'),...f(1)],f(2),f(3)],C(1,'red',3));E.play(s,90);A.equal(s.turn,2);
  s=mk([[C(90,'red','rev'),...f(1)],f(2),f(3)],C(1,'red',3));E.play(s,90);A.equal(s.turn,2);A.equal(s.dir,-1);
  s=mk([[C(90,'red','rev'),...f(1)],f(2)],C(1,'red',3));E.play(s,90);A.equal(s.turn,0);});
test('Farbwahl setzt Farbe',()=>{const s=mk([[C(90,null,'wild'),...f(1)],f(2)],C(1,'red',3));
  A.throws(()=>E.play(s,90));E.play(s,90,'green');A.equal(s.color,'green');});
test('Uno vergessen: 2 Strafkarten',()=>{const s=mk([[C(90,'red',5),C(91,'blue',1)],f(2)],C(1,'red',3));
  E.play(s,90);A.equal(s.unoDue,0);E.catchUno(s);A.equal(s.hands[0].length,3);});
test('Ziehen: eine Karte, passende darf gelegt werden',()=>{
  let s=mk([[C(90,'green',1)],f(2)],C(1,'blue',3),{after:'choose'});A.ok(E.draw(s).again);A.equal(s.turn,0);E.pass(s);A.equal(s.turn,1);
  s=mk([[C(90,'green',1)],f(2)],C(1,'red',3));A.ok(!E.draw(s).again);A.equal(s.turn,1);});
test('Gezogene Karte passt: gleich legen oder behalten',()=>{
  let s=mk([[C(90,'green',1)],f(2)],C(1,'blue',3));A.ok(E.draw(s).again);A.equal(E.playable(s,0).length,1);A.throws(()=>E.pass(s));E.play(s,s.drawn);A.equal(s.hands[0].length,1);A.equal(s.turn,1);
  s=mk([[C(90,'green',1)],f(2)],C(1,'blue',3),{after:'keep'});A.ok(!E.draw(s).again);A.equal(s.hands[0].length,2);A.equal(s.drawn,null);A.equal(s.turn,1);});
test('Ziehkarten weitergeben',()=>{
  const s=mk([[C(90,'red','d2'),...f(1)],[C(92,'blue','d1'),...f(2)],f(3)],C(1,'red',3),{stack:true});
  E.play(s,90);A.equal(s.turn,1);A.equal(E.playable(s,1).length,1);E.play(s,92);
  A.equal(E.playable(s,2).length,0);E.draw(s);A.equal(s.hands[2].length,6);A.equal(s.turn,0);});
test('Viele Partien: keine Karte geht verloren, jede Partie endet',()=>{
  let seed=1;for(const l in E.LEVELS)for(const bots of [1,2,3])for(const handSize of [3,5,7])for(const skill of ['kind','normal','clever'])for(const after of ['play','choose','keep'])for(let k=0;k<5;k++){
    const r=rngOf(seed++),s=E.newGame({...E.LEVELS[l],bots,handSize,skill,after},r),N=E.buildDeck(s.o).length;let t=0;
    while(s.winner===null){A.ok(++t<5000,'endlos '+l);
      if(s.unoDue!==null)r()<.3?E.catchUno(s,r):E.callUno(s);
      const m=E.botChoose(s,r);m?E.play(s,m.id,m.color,r):s.drawn!==null?E.pass(s):E.draw(s,r);
      const ids=[...s.hands.flat(),...s.draw,...s.discard].map(c=>c.id);
      A.equal(ids.length,N);A.equal(new Set(ids).size,N);}
    A.equal(s.hands[s.winner].length,0);}});
