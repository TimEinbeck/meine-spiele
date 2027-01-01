const test=require('node:test'),A=require('node:assert'),T=require('./js/trip-core.js');
const H=36e5,F=[{a:'FRA',b:'DOH',dep:'2030-03-10T15:00',arr:'2030-03-10T22:30'},{a:'DOH',b:'HAN',dep:'2030-03-11T01:30',arr:'2030-03-11T12:30'}];
test('Ortszeiten: Zeitverschiebung und Sommerzeit',()=>{
  A.equal(T.toUTC('2030-01-15T12:00','Europe/Berlin'),Date.UTC(2030,0,15,11));A.equal(T.toUTC('2030-07-15T12:00','Europe/Berlin'),Date.UTC(2030,6,15,10));
  A.equal(T.toUTC('2030-01-15T00:10','Asia/Ho_Chi_Minh'),Date.UTC(2030,0,14,17,10));
  for(const a of Object.values(T.AIRPORTS))for(const t of ['2030-01-15T00:00','2030-07-31T23:59'])A.equal(T.toLocal(T.toUTC(t,a.tz),a.tz),t);});
test('Flugdauer und Ablauf mit Umsteigen',()=>{
  const l=T.legs(F);A.deepEqual(l.map(x=>(x.arr-x.dep)/H),[5.5,7]);
  const s=d=>T.status(l,l[0].dep+d*H);
  A.equal(s(-1).phase,'before');A.equal(s(2.75).t,.5);A.equal(s(6).phase,'stop');A.equal(s(6).i,1);A.equal(s(6).done,5.5/12.5);A.equal(s(9).phase,'fly');A.equal(s(99).phase,'done');
  A.deepEqual(T.at(l,1),{i:1,t:1});A.equal(T.at(l,.1).i,0);});
test('Päckchen: gleichmäßig, das letzte vor der Landung',()=>{
  const l=T.legs(F),n=T.gifts(l,60);A.equal(n,12);A.equal(T.due(n,0),0);A.equal(T.due(n,1),n);A.equal(T.due(n,1/13),1);A.equal(T.due(n,.999),n);A.equal(T.gifts(l,10),24);});
test('Falsche Angaben werden erklärt, spätere Flüge fallen dann weg',()=>{
  A.match(T.leg({...F[0],arr:'2030-03-10T12:00'}).err,/vor dem/);A.match(T.leg({...F[0],arr:'2030-04-10T12:00'}).err,/20/);A.match(T.leg({...F[0],dep:''}).err,/eintragen/);
  A.equal(T.legs([F[0],{...F[1],arr:''}]).length,1);});
test('Noch wie oft schlafen; Start verschieben behält die Dauer',()=>{
  const l=T.legs(F);A.equal(T.sleeps(l,T.toUTC('2030-03-08T23:30','Europe/Berlin')),2);A.equal(T.sleeps(l,T.toUTC('2030-03-10T00:10','Europe/Berlin')),0);
  const now=T.toUTC('2030-03-10T16:12','Europe/Berlin')+4e4,f=T.shift(F[0],now);A.equal(f.dep,'2030-03-10T16:12');A.equal(f.arr,'2030-03-10T23:42');});
test('Mond-Kalender: jeden Tag ein Mond mehr, Verpasstes bleibt offen',()=>{
  const free=c=>c.doors.filter(d=>d.free).map(d=>d.n);
  let c=T.calendar('2030-02-26','2030-03-10','2030-02-26');A.equal(c.left,12);A.equal(c.doors.length,13);A.deepEqual(free(c),[12]);A.equal(c.doors[0].day,'2030-02-26');A.equal(c.doors.at(-1).day,'2030-03-10');
  A.deepEqual(free(T.calendar('2030-02-26','2030-03-10','2030-03-01')),[12,11,10,9]);A.equal(free(T.calendar('2030-02-26','2030-03-10','2030-03-10')).length,13);
  A.equal(T.calendar('2030-02-26','2030-03-10','2030-03-11'),null);c=T.calendar('2030-01-01','2030-03-10','2030-01-01');A.equal(c.left,68);A.deepEqual(free(c),[]);A.equal(c.doors[0].n,31);});
