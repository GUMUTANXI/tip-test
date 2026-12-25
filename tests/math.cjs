const P=require('../src/engine.js'),assert=require('node:assert/strict');
let n=0,disagree=0,level=0,valid=0;
for(let stage=0;stage<2;stage++){
 for(let variant=0; variant<P.labSetups.length; variant++){
  let x=P.setup(stage,variant);
  assert(!P.rule(x).pass);
  for(let l=1;l<=5;l++) for(let r=1;r<=5;r++){
   const s={...x,l,r},v=P.rule(s),w=P.witnesses(s);
   assert(w.length);
   assert.equal(w[0].steps===0,v.pass);
   assert.equal(Math.sign((s.b*r)-(s.a*l)),v.trueTilt);
   if(stage===0){assert.equal(v.pass,(s.a>s.b ? s.a*l<=s.b*r : s.a*l>=s.b*r));disagree+=Number(v.pass)}
   else {assert.equal(v.pass,s.a*l===s.b*r);level+=Number(v.pass)}
   const f=P.motion(s);
   assert(f.every(a=>Number.isFinite(a)&&Math.abs(a)<=.206));
   assert.equal(Math.sign(f[f.length-1]),v.trueTilt);
   let min=2;
   for(let i=1;i<=5;i++)for(let j=1;j<=5;j++) if(P.rule({...s,l:i,r:j}).pass)min=Math.min(min,Number(l!==i)+Number(r!==j));
   assert.equal(w[0].steps,min);
   assert(P.rule({...s,l:w[0].l,r:w[0].r}).pass);
   n++;
  }
 }
}
for(const set of P.sets){
 const b=P.best(set);
 for(const col of [0,1])assert(set[b][col]<Math.max(...set.map(v=>v[col])));
 assert(set.filter(v=>P.torque(v)===P.torque(set[b])).length===1);
 valid++;
}
console.log({n,disagree,level,valid});
