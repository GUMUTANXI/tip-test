/* Tip Test. All lengths and forces are exact integers until rendering. +1 means the right side drops. */
const Physics = (() => {
  const validSlot = n => Number.isInteger(n) && n >= 1 && n <= 5;
  const sign = n => n === 0 ? 0 : n < 0 ? -1 : 1;
  function rule(s) {
    if (![s.l, s.r, s.a, s.b].every(validSlot)) throw new Error('Outside the scale');
    const L = s.a*s.l, R = s.b*s.r;
    const mass = sign(s.b-s.a), reach = sign(s.r-s.l), trueTilt = sign(R-L);
    const picks = [mass, s.stage===0 ? trueTilt : reach];
    return {L, R, mass, reach, trueTilt, picks, split:picks[0]!==picks[1], pass:s.stage===0? picks[0]!==picks[1] : trueTilt===0 && mass!==0 && reach!==0};
  }
  const labSetups = [
    [{a:3,b:2,l:2,r:2},{a:2,b:4,l:2,r:2}],
    [{a:3,b:4,l:2,r:2},{a:3,b:2,l:2,r:4}],
    [{a:4,b:2,l:1,r:1},{a:4,b:3,l:2,r:4}],
    [{a:4,b:5,l:3,r:3},{a:3,b:5,l:4,r:2}],
    [{a:5,b:3,l:2,r:2},{a:4,b:2,l:2,r:2}]
  ];
  function setup(stage,variant=0) {
    return {stage, ...labSetups[variant][stage]};
  }
  function witnesses(s) {
    const options=[];
    for(let l=1;l<=5;l++) for(let r=1;r<=5;r++){
      const q={...s,l,r}, p=rule(q);
      if(!p.pass)continue;
      const steps=(l!==s.l?1:0)+(r!==s.r?1:0), distance=Math.abs(l-s.l)+Math.abs(r-s.r);
      options.push({l,r,steps,distance,tie:p.trueTilt===0?1:0});
    }
    return options.sort((a,b)=>a.steps-b.steps||a.tie-b.tie||a.distance-b.distance||a.l-b.l||a.r-b.r);
  }
  // SI torque is g times the common slot pitch times the mass-slot product.
  // The point masses are attached along the beam centre line. I includes the balanced beam.
  // A damped stop limits the angle. Time is slowed for observation.
  function motion(s) {
    const p=rule(s),limit=.205,dt=1/120,arm=.1,g=9.81;
    const I=.1+arm*arm*(s.a*s.l*s.l+s.b*s.r*s.r), tau=(p.R-p.L)*arm*g;
    let angle=0,v=0;
    const frames=[0];
    for(let k=0;k<145;k++){
      const accel=(tau*Math.cos(angle)-.56*v)/I;
      v+=accel*dt;
      angle+=v*dt;
      if(Math.abs(angle)>limit){angle=sign(angle)*limit;v=-.13*v;}
      frames.push(angle);
    }
    return frames;
  }
  // Each bench item is [newtons, perpendicular lever arm in cm].
  // In all trials the unique winner is neither the strongest nor the longest.
  const sets=[
   [[10,12],[8,18],[6,20]], [[5,24],[12,10],[9,16]],
   [[7,16],[9,10],[5,20]], [[8,10],[4,24],[6,18]],
   [[6,22],[8,18],[10,13]], [[9,16],[5,25],[12,11]]
  ];
  const torque=q=>q[0]*q[1];
  function best(items) {
    const products=items.map(torque);
    return products.indexOf(Math.max(...products));
  }
  return {rule,setup,labSetups,witnesses,motion,sets,torque,best,sign};
})();
if(typeof module==='object' && module.exports) module.exports=Physics;
