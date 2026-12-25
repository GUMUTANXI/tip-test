'use strict';
const D=document, by=id=>D.getElementById(id), q=selector=>D.querySelector(selector);
const langFromLink=location.hash.match(/^#(en|zh)([1-5])?$/);
let language=langFromLink?langFromLink[1]:'en',variant=langFromLink&&langFromLink[2]?Number(langFromLink[2])-1:0;
const T=(en,zh)=>language==='zh'?zh:en;
let stage=0,frontier=0,trial=Physics.setup(0,variant),guess=null,reason=null,result=false,animating=false;
let logs=[], hints=0, chapterHints=[0,0,0],wrenchIndex=variant,dialogMode=null,frame=0,selectedPush=null;
const wrapIndex=()=>wrenchIndex%Physics.sets.length;
const torqueSet=()=>Physics.sets[wrapIndex()];
const out=i=>T(['Left dips','Stays level','Right dips'][Number(i)+1],['左边下沉','保持平衡','右边下沉'][Number(i)+1]);
const pushName=i=>['A','B','C'][i];
const stages=()=>T(['Split the vote','Find balance','Take it further'],['打破共识','找到平衡','举一反三']);
const rightNow=()=>Physics.rule(trial);
const isDone=()=>stage===3;
const pickIcons=()=>T(['The largest force','The longest reach','The largest force × distance'],['力最大','距离最远','力和距离的乘积最大']);
function note(s){by('announce').textContent=s}
function btn(id,label,ic='',klass='cut'){
 return `<button class="${klass}" id="${id}">${ic?ico(ic,18):''}${label}</button>`;
}
function focusHeading(){
 by('title').focus({preventScroll:true}); if(window.scrollY>72)window.scrollTo({top:0,behavior:'instant'});
}
function totalTests(){return logs.length}
function bar(){
 D.documentElement.lang=language==='zh'?'zh-CN':'en';
 D.title=T('Tip Test — The lever lab','Tip Test · 杠杆实验室');
 by('skip').textContent=T('Skip to prediction','跳至预测');
 by('language').textContent=T('中文','EN');
 by('language').setAttribute('aria-label',T('切换为简体中文','Switch to English'));
 by('info').innerHTML=ico('help',22);
 by('info').setAttribute('aria-label',T('How to play','实验说明'));
 by('info').title=T('How to play','实验说明');
 by('notes').innerHTML=ico('notes',18)+T('Lab notes','实验记录')+(logs.length?`<b>${logs.length}</b>`:'');
 by('steps').setAttribute('aria-label',T('Challenges','实验进度'));
 by('steps').innerHTML=stages().map((label,i)=>`<button class="step ${frontier>i?'done':''}" data-visit="${i}" ${i===stage?'aria-current="step"':''} ${i>frontier||i===stage||animating?'disabled':''}><i>${frontier>i?ico('tick',16):i+1}</i>${label}</button>`).join('<span class="dash" aria-hidden="true"></span>');
}
function titleLine(pre,highlight,after=''){
 by('title').innerHTML=pre+'<em>'+highlight+'<svg viewBox="0 0 200 14" preserveAspectRatio="none" aria-hidden="true"><path d="M2 10Q73-1 198 9" fill="none" stroke="#ffcd48" stroke-width="9" stroke-linecap="round"/></svg></em>'+after;
}
function heading(){
 if(stage===0){titleLine(T('Make them ','让它们'),T('disagree','意见相左'),T('.','。'));by('lead').textContent=T('Move a weight until the two robots predict different outcomes.','移动砝码，让两位机器人对结果做出不同的预测。')}
 if(stage===1){titleLine(T('Prove ','这次，让'),T('both','两个机器人'),T(' wrong.','都猜错。'));by('lead').textContent=T('Pip backs the heavier side. Dot now backs the farther side. Can you balance the beam?','Pip 选较重的一边，Dot 改选离支点更远的一边。试着让杠杆平衡。')}
 if(stage===2){titleLine(T('Pick the ','选出'),T('best push','最有效的一推'),T('.','。'));by('lead').textContent=T('One bolt, three ways to push. Which makes the biggest turning effect?','同一枚螺母，三种垂直施力方式。哪一种产生的转动效果最大？')}
 if(stage===3){titleLine(T('You found the ','你找到了'),T('evidence','证据'),T('.','。'));by('lead').textContent=T('A good test can separate two explanations that once gave the same answer.','好的实验可以区分两条曾经同时猜对的规则。')}
 by('helpers').innerHTML=stage<2?btn('reset',T('Reset','复位'),'undo')+btn('helpHint',T('Hint','提示'),'bulb'):stage===2?btn('helpHint',T('Hint','提示'),'bulb'):btn('freshLab',T('Another set','换组数据'),'undo');
 by('hint').hidden=true;
 for(const b of by('helpers').querySelectorAll('button'))b.title=b.textContent;
 const info=stage===3?T('Saved for this tab. You can download a copy.','本次记录保留到刷新前，可自行下载。'):stage===2?T('N measures force. Each arm is marked in centimeters.','力的单位是牛顿，长度单位是厘米。'):T('Each notch is 10 cm from the next.','相邻刻度相隔 10 厘米。');
 by('lower').innerHTML=`<div class="foot"><div>${ico(stage>1?'book':'mouse',18)}${info}</div>${btn('teacher',T('Teacher guide','教学指南'),'book','quiet')}</div>`;
}
function tellRule(i){
 return i===0?T('Heavier wins','重的赢'):stage===0?T('Mass × distance','质量 × 距离'):T('Farther wins','远的赢');
}
function bots(){
 const p=rightNow();
 by('robots').innerHTML=p.picks.map((pick,i)=>{
   const ok=pick===p.trueTilt;
   return `<div class="bot">${robot(i,result?(ok?'yes':'no'):'think')}<div class="bubble ${result?(ok?'good':'miss'):''}">
   <div class="minor"><strong>${i?'Dot':'Pip'}</strong><i></i>${tellRule(i)}</div>
   <div class="predict">${miniature(pick,true)}${out(pick)}</div></div></div>`;
 }).join('');
}
function ctrls(side){
 const left=side==='l',n=trial[side],v=left?trial.a:trial.b;
 const sideName=left?T('Left','左侧'):T('Right','右侧');
 const arrows=[-1,1].map(dir=>{
  const shift=left?-dir:dir, action=shift>0?T('farther from pivot','向外一格'):T('closer to pivot','向内一格');
  return `<button id="${side}${dir}" data-nudge="${shift}" data-side="${side}" aria-label="${sideName} ${v} kg, ${action}" title="${action}" ${result||animating||n+shift>5||n+shift<1?'disabled':''}>${ico(dir<0?'prev':'next',17)}</button>`;
 });
 return `<div class="p-ctrl">${arrows[0]}<span id="read-${side}" role="slider" aria-label="${sideName} ${v} kg" tabindex="${result||animating?-1:0}" aria-disabled="${Boolean(result||animating)}" aria-valuemin="1" aria-valuemax="5" aria-valuenow="${n}" aria-valuetext="${n*10} cm"><i class="pin"></i>${v} kg · ${n*10} cm</span>${arrows[1]}</div>`;
}
function controlBar(){
 const p=rightNow();
 const ready=stage===0?p.split:result&&p.pass;
 const message=result?out(p.trueTilt):stage===0?(ready?T('They disagree!','意见不同！'):T('They agree','预测一致')):T('Find a balance','找到平衡');
 by('controls').innerHTML=ctrls('l')+`<div class="instruct"><span class="smallstatus ${ready?'ready':''}">${ico(ready?'spark':'eq',16)}${message}</span></div>`+ctrls('r');
}
function position(){
 by('leftMass').setAttribute('transform',`translate(${X-dx*trial.l} 0)`);
 by('rightMass').setAttribute('transform',`translate(${X+dx*trial.r} 0)`);
 D.querySelectorAll('.notch').forEach(n=>n.classList.toggle('is-picked',Number(n.dataset.slot)===trial[n.dataset.side]));
}
function rotateBeam(angle){by('tilting').setAttribute('transform',`translate(0 ${Y}) rotate(${angle*180/Math.PI} 400 3)`)}
function bench(){
 by('stage').className=result?'released':'';
 by('stage').innerHTML=`<div class="bubble-row" id="robots"></div><div class="bench">${balanceArt(trial)}</div><div id="controls" class="controlbar"></div>`;
 position();bots();controlBar();
 if(result)rotateBeam(Physics.motion(trial).at(-1));
 attachDrag();
}
function announceLever(){
 const p=rightNow();
 note(`${T('Left','左')} ${trial.l*10} cm. ${T('Right','右')} ${trial.r*10} cm. Pip — ${out(p.picks[0])}. Dot — ${out(p.picks[1])}.`);
}
function move(side,n,restore){
 if(stage>1||animating||result||!Number.isInteger(n)||n<1||n>5||trial[side]===n)return;
 trial[side]=n;guess=null;
 by('hint').hidden=true;position();bots();controlBar();beamPanel();announceLever();
 if(restore){
   const el=by(restore);
   if(el&&!el.disabled)el.focus({preventScroll:true});else by('read-'+side).focus({preventScroll:true});
 }
}
function attachDrag(){
 const svg=by('lever');
 let side=null,offset=0;
 const point=e=>new DOMPoint(e.clientX,e.clientY).matrixTransform(svg.getScreenCTM().inverse()).x;
 function update(e){
  if(!side||!svg.hasPointerCapture(e.pointerId))return;
  const x=point(e)-offset,n=Math.round((x-X)*(side==='l'?-1:1)/dx);
  move(side,Math.min(5,Math.max(1,n)));
 }
 svg.addEventListener('pointerdown',e=>{
  if(e.button!==0||side||result||animating)return;
  const item=e.target.closest('[data-side]');if(!item)return;
  e.preventDefault();side=item.dataset.side;
  offset=item.classList.contains('weight')?point(e)-X-(side==='l'?-1:1)*dx*trial[side]:0;
  svg.setPointerCapture(e.pointerId);
  by(side==='l'?'leftMass':'rightMass').classList.add('grabbing');
  update(e);
 });
 svg.addEventListener('pointermove',update);
 function done(e){
  if(!side)return;
  if(e.type==='pointerup')update(e);
  if(svg.hasPointerCapture(e.pointerId))svg.releasePointerCapture(e.pointerId);
  side=null;svg.querySelectorAll('.grabbing').forEach(t=>t.classList.remove('grabbing'));
 }
 for(const kind of ['pointerup','pointercancel','lostpointercapture'])svg.addEventListener(kind,done);
}
function radioChoice(val,content,pressed,id='pick'){
 return `<button data-${id}="${val}" class="choice" aria-pressed="${pressed}">${content}</button>`;
}
const primary=(id,label,icon='arrow',disabled=false)=>`<button class="primary" id="${id}" data-waiting="${disabled}">${label}${ico(icon,19)}</button>`;
function beamPanel(){
 if(result)return revealLever();
 by('question').innerHTML=`<div class="label"><span class="chip"></span>${T('Your prediction','你的预测')}</div>
 <h2>${T('What happens when you let go?','松开杠杆后会怎样？')}</h2>
 <div class="choices" role="group" aria-label="${T('Your prediction','你的预测')}">${[-1,0,1].map(v=>radioChoice(v,miniature(v)+'<span>'+out(v)+'</span>',guess===v)).join('')}</div>
 <div class="filler"></div><p class="warning" role="alert" hidden></p>
 ${primary('release',T('Release beam','松开杠杆'),'play',guess===null)}
 <p class="under">${stage===0?T('Try any setup. Every test goes in your notes.','自由尝试，每次实验都会记入笔记。'):T('Use different distances for different masses.','试着让两个不同质量的砝码离支点的距离也不同。')}</p>`;
}
function warn(text){
 const el=q('#question .warning');if(el){el.hidden=false;el.textContent=text}
}
function moveControls(disabled){
 ['reset','helpHint','language','info','notes','teacher'].forEach(id=>{if(by(id))by(id).disabled=disabled});
}
function release(){
 if(result||animating||stage>=2)return;
 if(guess===null){warn(T('Choose a prediction first.','先选一项预测，再试一试。'));return}
 const s={...trial},p=rightNow(),samples=Physics.motion(s);
 animating=true;moveControls(true);bar();controlBar();by('hint').hidden=true;
 by('question').querySelectorAll('button').forEach(b=>b.disabled=true);
 const t0=performance.now(),speed=matchMedia('(prefers-reduced-motion: reduce)').matches?0:880;
 const go=t=>{
  const progress=speed===0?1:Math.min(1,Math.max(0,(t-t0)/speed));
  rotateBeam(samples[Math.floor(progress*(samples.length-1))]);
  if(progress<1){frame=requestAnimationFrame(go);return}
  animating=false;result=true;moveControls(false);
  logs.push({...s,guess,...p,hints:chapterHints[stage]});
  if(p.pass)frontier=Math.max(stage+1,frontier);
  by('stage').className='released';bots();controlBar();bar();revealLever();by('helpHint').disabled=true;
  note(T('Observed outcome: ','观察结果为')+out(p.trueTilt));
  by('resultTitle').focus({preventScroll:true});
 };
 frame=requestAnimationFrame(go);
}
function meters(){
 const {L,R}=rightNow(),max=Math.max(L,R);
 return `<div class="meter"><span>${T('Mass × distance from pivot','质量 × 到支点的距离')}</span>${[L,R].map((v,i)=>`<div class="compareRow"><b>${i?T('R','右'):T('L','左')}</b><div><i style="width:${100*v/max}%"></i></div><span>${i?trial.b:trial.a} × ${(i?trial.r:trial.l)*10} = <b>${v*10}</b></span></div>`).join('')}<small>${T('In kg·cm. Gravity is the same on both sides.','单位为 kg·cm。两边的重力加速度相同。')}</small></div>`;
}
function revealLever(){
 const p=rightNow();
 const heading=p.pass?(stage===0?T('Dot was right.','Dot 猜对了。'):T('Both missed it!','两个都猜错了！')):stage===0?T('Both were right.','两位都猜对了。'):T('Still tipping.','还没平衡。');
 const summary=stage===0?p.pass
  ?(p.trueTilt===0?T('The lighter weight is farther out. Its extra distance exactly cancels the mass difference.','轻砝码离支点更远。这段额外的距离，正好抵消了质量差。'):T('The lighter weight wins from farther out. Pip ignored the extra distance.','轻砝码离支点更远，反而压低了杠杆。Pip 忽略了距离。'))
  :T('This test fits both rules. Move the lighter weight farther out until the predictions split.','这次两条规则都能解释结果。把轻砝码向外移，试着让预测不同。')
  :p.pass?T('Equal turning effects keep the beam level. Neither mass nor distance works alone.','两边的转动效果相同，所以杠杆平衡。只看质量或只看距离都不够。')
   :T('Match the two products. Move the lighter weight farther out or bring the heavier one in.','试着让两个乘积相等。轻砝码向外移，或把重砝码向内移。');
 by('question').innerHTML=`<div class="label">${ico(p.pass?'tick':'undo',17)}${T('Test ','实验 ')+logs.length} · ${out(p.trueTilt)}</div>
 <h2 id="resultTitle" tabindex="-1">${heading}</h2>
 <p class="feedback">${summary}</p>
 ${meters()}
 <p class="self">${ico(guess===p.trueTilt?'tick':'notes',16)}${T('Your prediction','你的预测')} · ${out(guess)}</p>
 <div class="filler"></div>
 ${p.pass?primary('advance',stage===0?T('Next challenge','下一关'):T('Try a real wrench','试试扳手')):primary('again',T('Adjust and retry','调整后再试'),'undo')}
 ${p.pass?btn('again',T('Try another setup','再试一种摆法'),'undo','quiet again'):''}`;
}
function showHint(deeper=false){
 by('hint').hidden=false;
 const count=deeper?2:1;
 hints++;chapterHints[stage]++;
 let advice='';
 if(stage<2){
  const p=rightNow(),w=Physics.witnesses(trial)[0];
  const light=trial.a<trial.b?T('left','左侧'):T('right','右侧');
  if(stage===0)advice=T('Keep the masses. Slide the lighter weight on the '+light+' farther from the pivot.','保持质量不变，把'+light+'较轻的砝码移到离支点更远的刻度。');
  else advice=T('A weight half as heavy needs twice the distance. Can the two mass × distance products match?','若质量减半，距离就得加倍。怎样才能让两边的质量和距离乘积相同？');
  if(p.pass && stage===0)advice=T('You already found a disagreement. Predict the result and test it.','预测已经不同。先选自己的答案，再验证它。');
  else if(count===2){
   const target=[];
   if(trial.l!==w.l)target.push(T('left weight to mark ','左侧砝码移到 ')+w.l);
   if(trial.r!==w.r)target.push(T('right weight to mark ','右侧砝码移到 ')+w.r);
   advice=w.steps===0?T('You can test this arrangement now.','现在可以验证这个摆法。'):T('One possibility — move the ','试一个可行摆法，把')+target.join(T(' and the ','，把'))+T('. What do you expect?','。猜猜结果呢？');
  }
 }else advice=deeper?T('For A, B and C, multiply the force in N by its distance in cm. Compare the results.','分别把 A、B、C 的力（牛顿）乘以距离（厘米），再比较。'):T('Imagine your push is a weight and the bolt is the pivot. Which two quantities matter?','把推力想成砝码，螺母想成支点。要关注哪两个量？');
 by('hint').innerHTML=ico('bulb',19)+'<span>'+advice+'</span>'+(count===1&&!(stage===0&&rightNow().pass)?btn('deeper',T('More help','再提示'),'',''):'')+`<button id="hideHint" aria-label="${T('Close hint','关闭提示')}">${ico('close',18)}</button>`;
 note(advice);
}
function pushLab(){
 const a=torqueSet(),best=Physics.best(a);
 by('stage').className='transfer'+(result?' released':'');
 by('stage').innerHTML=`<div class="push-head"><span>${ico('setup',20)}${T('The repair bench','维修工作台')}</span><span>${result?T('Turning effect','转动效果'):T('Push straight down','竖直向下推')}</span></div>${wrenchArt(a,selectedPush,result,language)}`;
 const h=by('question');
 if(!result){
  const why=selectedPush!==null;
  h.innerHTML=`<div class="label"><span class="chip"></span>${T('Solo challenge','独立挑战')}</div>
   <h2>${why?T('What convinced you?','为什么这么选？'):T('Which push is best?','哪种推法最有效？')}</h2>
   ${why?`<div class="chosen">${T('Push ','方案 ')+pushName(selectedPush)} · ${a[selectedPush][0]} N · ${a[selectedPush][1]} cm ${btn('change',T('Change','更改'),'','quiet')}</div>`:''}
   <div class="choices pushes" role="group" aria-label="${why?T('Reason','理由'):T('Choose push','选择推力')}">${why?pickIcons().map((r,i)=>radioChoice(i,r,i===reason,'why')).join(''):a.map(([f,l],i)=>radioChoice(i,`<i class="pushLetter">${pushName(i)}</i>${f} N · ${l} cm`,false,'push')).join('')}</div><div class="filler"></div><p class="warning" role="alert" hidden></p>
   ${why?primary('testPush',T('Test my answer','验证答案'),'play',reason===null):`<p class="under">${T('Pick a push first. Then choose your reason.','先选推法，再选理由。')}</p>`}`;
 }else{
  const correct=best===selectedPush && reason===2;
  const msg=correct?T('You used both clues.','两种因素都用上了。'):best===selectedPush?T('Right push. Why?','推法对了，理由呢？'):T('Look at both clues.','两个因素一起看。');
  h.innerHTML=`<div class="label">${ico(correct?'tick':'notes',17)}${T('On the wrench','扳手实验')}</div>
  <h2 tabindex="-1" id="resultTitle">${msg}</h2>
  <p class="feedback">${T('With a perpendicular push, torque equals force times distance from the bolt. '+pushName(best)+' has the greatest torque.', '垂直施力时，力矩等于力乘以到转轴的距离。'+pushName(best)+' 的力矩最大。')}</p>
  <div class="pushTable">${a.map((r,i)=>`<div class="${i===best?'high':''}"><b>${pushName(i)}</b><span>${r[0]} × ${r[1]}</span><span>${Physics.torque(r)} N·cm</span></div>`).join('')}</div>
  <p class="self">${T('You picked ','你选了 ')+pushName(selectedPush)} · ${pickIcons()[reason]}</p><div class="filler"></div>
  ${primary('advance',correct?T('See my evidence','查看实验成果'):T('Try new numbers','换组数字再试'))}`;
 }
}
function pickPush(n){
 if(stage!==2||result)return;
 selectedPush=n;reason=null;pushLab();
 const e=q('[data-why]');e.focus({preventScroll:true});
 if(e.getBoundingClientRect().bottom>innerHeight-40)by('question').scrollIntoView({block:'nearest'});
 note(T('Now choose your reason.','请选择理由。'));
}
function testPush(){
 if(selectedPush===null||reason===null){warn(T('Choose a reason first.','先选择一条理由。'));return}
 const best=Physics.best(torqueSet()),pass=best===selectedPush&&reason===2;
 logs.push({stage,index:wrapIndex(),choice:selectedPush,reason,best,hints:chapterHints[2],pass});
 if(pass)frontier=3;
 result=true;by('hint').hidden=true;by('helpHint').disabled=true;pushLab();bar();by('resultTitle').focus({preventScroll:true});
 note(by('resultTitle').textContent);
}
function proof(l,i){
 if(l.stage<2){
 const [x,y]=l.picks;
 return {name:stages()[l.stage],main:`${l.a} kg × ${l.l*10} cm   ${l.L===l.R?'=':l.L>l.R?'>':'<'}   ${l.b} kg × ${l.r*10} cm`,
  details:`Pip — ${out(x)} · Dot — ${out(y)}`,
  note:`${T('You chose','你的预测')} — ${out(l.guess)} · ${T('Observed','实际结果')} — ${out(l.trueTilt)}`,
  pass:l.pass,hint:l.hints};
 }
 const s=Physics.sets[l.index];
 return {name:stages()[l.stage],main:s.map((v,j)=>pushName(j)+' '+v[0]+' × '+v[1]+' = '+Physics.torque(v)).join(' · ')+' N·cm',
  details:T('You chose ','你的选择 ')+pushName(l.choice)+' · '+pickIcons()[l.reason],
  note:T('Largest torque','最大力矩')+' — '+pushName(l.best)+'. '+(l.pass?T('Both the push and the reason fit.','推法和理由均正确。'):T('Test requires the right push and the right explanation.','需要同时选对推法和解释。')),pass:l.pass,hint:l.hints};
}
function logHtml(l,i){
 const p=proof(l,i);
 return `<div class="entry ${p.pass?'passed':''}"><div class="label">${p.pass?ico('tick',16):ico('notes',16)}${T('Test ','实验 ')}${i+1} · ${p.name}</div><h3>${p.main}</h3><p>${p.details}</p><p>${p.note}</p>${p.hint?`<small>${T('A hint was opened in this challenge.','本关查看过提示。')}</small>`:''}</div>`;
}
function evidence(){
 const first=logs.find(l=>l.stage===2), firstTry=first&&first.pass;
 by('stage').className='report';
 const chosen=[0,1,2].map(j=>logs.findIndex(l=>l.pass&&l.stage===j)).filter(i=>i!==-1);
 by('stage').innerHTML=`<div class="summary-head">${robot(0,'yes')}<div><div class="label">${T('Lab report','实验报告')}</div><h2>${T('Three results worth keeping','值得留住的三次实验')}</h2></div>${robot(1,'yes')}</div>
 <div class="proofs">${chosen.map(i=>logHtml(logs[i],i)).join('')}</div>`;
 by('question').innerHTML=`<div class="label">${ico('spark',18)}${T('Beyond the beam','从杠杆到生活')}</div>
 <h2>${T('Why is a door handle so far from its hinges?','门把手为什么远离门轴？')}</h2>
 <p class="feedback">${T('Explain it to someone using both force and distance. What would change if you pushed halfway across the door instead?','用力和距离两个因素向别人解释。如果改从门的中间推，会发生什么？')}</p>
 <details class="answer"><summary>${T('Check my explanation','核对解释')}</summary><p>${T('At half the distance you need twice the perpendicular force for the same turning effect.','若距离减半，要获得相同的转动效果，垂直于门的推力就得加倍。')}</p></details>
 <p class="feedback sub">${firstTry?T('You solved the first wrench problem with the right reason.','第一道扳手题中，推法和理由你都选对了。'):T('Your first wrench attempt and your revised test are both in the notes.','笔记中保留了扳手题的第一次尝试和后续调整。')}</p>
 <div class="filler"></div>${primary('save',T('Save lab notes','下载实验记录'),'save')}
 ${btn('showAll',T('See every test','查看全部记录'),'notes','quiet again')}`;
}
function exportText(){
 const items=logs.map((l,i)=>{const m=proof(l,i);return (i+1)+'. '+m.name+(m.pass?' ✓':'')+'\n'+[m.main,m.details,m.note,m.hint?T('Hint opened in this challenge','本关用过提示'):T('No hints yet in this challenge','本关尚未使用提示')].join('\n')});
 return ['Tip Test — '+T('Lab notes','实验记录'),T('Set ','题组 ')+(variant+1)+' · '+logs.length+T(' trials',' 次实验'),...items,
  T('Reflection — What setup separated the two rules? What would you try next?','回顾：哪种摆法区分了两条规则？接下来还可以怎样验证？'),
  T('One notch is 10 cm. Both weights experience the same gravity. The beam is balanced before the weights are added. The wrench forces are perpendicular.','一格是 10 厘米。两边重力加速度相同。未加砝码时，杠杆平衡。扳手受到垂直方向的力。')].join('\n\n');
}
function save(){
 const url=URL.createObjectURL(new Blob(['\uFEFF'+exportText()],{type:'text/plain;charset=utf-8'})),a=D.createElement('a');
 a.href=url;a.download='Tip-Test-'+(variant+1)+'-'+language+'.txt';D.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1500);
}
function infoPage(){
 const cards=[
 [T('Read the rules','读懂规则'),T('Pip looks only at the heavier side. Dot starts by multiplying mass and distance. Seeing the same prediction once does not tell you which explanation works.','Pip 只看哪边更重。Dot 起初会用质量乘距离。两人预测恰好相同，无法说明哪一种解释更可靠。')],
 [T('Move a weight','移动砝码'),T('Drag a weight, tap any numbered mark, or use the arrow buttons. With a distance focused, the arrow keys move the weight along the beam. Home and End choose marks 1 and 5.','拖动砝码、点数字刻度或使用箭头按钮。聚焦距离读数后，可按方向键沿横梁移动。Home 和 End 可选择刻度 1 和 5。')],
 [T('Predict and release','预测并松开'),T('Commit to your own prediction before each test. You can retry freely. Compare what you expected with what happened in Lab notes.','每次松开杠杆之前先选自己的预测。可以自由重试。在实验记录中对比预测和结果。')],
 [T('Make a fair comparison','公平比较'),T('The beam starts level on a frictionless pivot. Each weight acts at its marked point. The beam can rotate only as far as its stops. The direction, rather than the tilt angle, tells you which turning effect is greater.','横梁起初水平，支点无摩擦。每个砝码的重力作用在标记处。横梁有限位器。比较转动效果时看开始下沉的方向，不要用倾斜角度判断大小。')]
 ];
 return `<ol class="guide">${cards.map(pair=>`<li><h3>${pair[0]}</h3><p>${pair[1]}</p></li>`).join('')}</ol>${btn('dismiss',T('Back to the lab','返回实验室'),'arrow','primary')}`;
}
function teacherPage(){
 const words=[
 [T('A prediction can be lucky','猜对也可能只是碰巧'),T('Designed for ages 11–15, in pairs or solo. Begin with the beam untouched. Ask learners to make a prediction and say why. Both bots are correct here. Ask what that first trial failed to prove.','适合 11 至 15 岁的学生，两人一组或独立进行。先保留原来的砝码位置，让学生预测并解释原因。此时两位机器人都猜对了。问问第一次实验还不能证明什么。')],
 [T('Find one telling change','找到关键改动'),T('Give pairs three minutes to construct a case that separates the rules. Ask them to move one weight at a time. Discuss which rule was contradicted, and why a single match does not establish a universal law.','用三分钟找到一种使两条规则预测不同的摆法。鼓励一次只动一个砝码。讨论哪条规则被反例推翻，为什么单次符合不能证明普遍规律。')],
 [T('Two shortcuts fail together','两条捷径都失效'),T('Ask for a balanced setup with unequal masses. Pip considers only mass. Dot now considers only distance. Discuss why the matching products matter, even if neither robot predicts level.','用不等质量实现平衡。Pip 只看质量，Dot 这次只看距离。讨论为什么乘积相同才能平衡，即使机器人都没有预测平衡。')],
 [T('Check transfer before coaching','先独立迁移，再讲解'),T('Record the first wrench choice and its reason before giving help. Then let learners retry. End with a new example such as a door. A correct answer with a mismatched reason merits a follow-up conversation.','帮助前先看第一次扳手题的选择和理由，再让学生重试。最后请学生用新情境解释，比如推门。若答案对而理由错，继续追问。')],
 [T('Model and evidence','模型和证据'),T('The visual weights act at their mounting points. For the horizontal beam, τ = m g r on each side. We compare mass × distance because g is common. That product is a comparison, not a torque in N·m. A downward wrench push has τ = F r at 90°. The display uses N·cm.','图中的重量作用于安装点。横梁水平时每侧力矩 τ = m g r。由于 g 相同，可比较质量与距离的乘积。这个比较量并非以牛顿米表示的力矩。垂直于扳手施力时 τ = F r，界面单位为牛顿厘米。')],
 [T('Local by design','本地记录'),T('No student names, sign-in, cookies, analytics or server uploads. Notes last only until a reload or a new set. Download plain text or print before leaving. A check mark marks a successful experiment, even if the initial prediction differed.','无需姓名和登录，不设 Cookie，不收集分析数据，不上传。刷新页面或换题组时清空记录，可提前下载纯文本或打印。对勾代表实验满足目标，即使初始预测不同。')]
 ];
 return `<div class="teaching">${words.map(([h,p])=>`<h3>${h}</h3><p>${p}</p>`).join('')}
 <p><a href="https://openstax.org/books/college-physics-2e/pages/9-2-the-second-condition-for-equilibrium" target="_blank" rel="noopener noreferrer">OpenStax · College Physics 2e, 9.2 ↗</a></p></div>
 <div class="dlg-actions">${btn('sets',T('Choose a problem set','选择题组'),'setup','alt')}${btn('dismiss',T('Back to lab','返回实验室'),'arrow','primary')}</div>`;
}
function modal(which){
 const el=by('sheet'), inner=by('inside');
 let title='',content='';
 if(which==='notes'){
  title=T('Lab notes','实验记录');
  content=logs.length?`<p class="description">${T('Your tests in order. A check means the test met the goal.','按顺序查看每次实验。对勾代表达成实验目标。')}</p>${logs.map(logHtml).join('')}<div class="dlg-actions">${btn('print',T('Print','打印'),'print','alt')}${btn('save',T('Save notes','下载记录'),'save','primary')}</div>`:`<div class="empty">${robot(0)}<h3>${T('Your first test goes here.','等你来做第一次实验。')}</h3><p>${T('Move a weight, predict the outcome and release the beam. Your setup and the actual result will appear here.','移动砝码、做出预测，再松开杠杆。这里将记录摆法、预测和实际结果。')}</p></div>${btn('dismiss',T('Back to the lab','返回实验室'),'arrow','primary')}`;
 }else if(which==='info'){title=T('How to play','实验说明');content=infoPage()}
 else if(which==='teacher'){title=T('Teacher guide','教学指南');content=teacherPage()}
 else if(which==='sets'){
  title=T('Choose a fresh set','选择新题组');
  content=`<p class="description">${T('Every set has the same three challenges with new numbers. Starting a set clears these notes.','每一组都有相同的三关，数值不同。开始新题组会清空本次记录。')}</p>
   <div class="sets">${Physics.labSetups.map(([s],i)=>`<button class="choice" data-set="${i}"><b>${T('Set ','题组 ')+Number(i+1)}</b>${s.a} kg · ${s.b} kg ${i===variant?T(' (current)','（当前）'):''}</button>`).join('')}</div>
   <div class="dlg-actions">${logs.length?btn('save',T('Save notes first','先保存笔记'),'save','alt'):''}${btn('dismiss',T('Cancel','取消'),'','quiet')}</div>`;
 }
 inner.innerHTML=`<div class="dialogtop"><h2 id="sheetTitle">${title}</h2><button class="round" aria-label="${T('Close','关闭')}" id="closeSheet">${ico('close')}</button></div>${content}`;
 dialogMode=which;
 if(!el.open)el.showModal();el.scrollTop=0;by('closeSheet').focus({preventScroll:true});
}
function paint(){
 bar();heading();
 if(stage<2){bench();beamPanel()}
 else if(stage===2)pushLab();
 else evidence();
 if(result&&by('helpHint'))by('helpHint').disabled=true;
}
function enter(n,reset=true){
 if(animating)return;
 stage=n;if(stage<2&&reset)trial=Physics.setup(stage,variant);
 guess=reason=selectedPush=null;result=false;paint();
}
function toTop(){focusHeading()}
function proceed(){
 if(!result||animating)return;
 if(stage<2){
  if(!rightNow().pass)return;
  enter(stage+1);toTop();
 }else if(stage===2){
  if(logs.at(-1).pass)enter(3);
  else{wrenchIndex++;enter(2)}
  toTop();
 }
}
function choose(e,type,k){
 if(result||animating)return;
 if(type==='pick')guess=k;
 if(type==='why')reason=k;
 D.querySelectorAll('[data-'+type+']').forEach(b=>b.setAttribute('aria-pressed',String(e===b)));
 by(type==='pick'?'release':'testPush').setAttribute('data-waiting','false');
 const warn=q('.warning');if(warn)warn.hidden=true;
}
D.addEventListener('click',e=>{
 const el=e.target.closest('button, [data-push]');
 if(!el||el.disabled||animating)return;
 const data=el.dataset;
 if(data.visit!=null){const k=Number(data.visit);if(k<=frontier){enter(k);toTop()}return}
 if(data.nudge!=null){move(data.side,trial[data.side]+Number(data.nudge),el.id);return}
 if(data.pick!=null){choose(el,'pick',Number(data.pick));return}
 if(data.push!=null){pickPush(Number(data.push));return}
 if(data.why!=null){choose(el,'why',Number(data.why));return}
 if(data.set!=null){
  variant=Number(data.set);wrenchIndex=variant;
  by('sheet').close();frontier=0;logs=[];hints=0;chapterHints=[0,0,0];enter(0);toTop();return
 }
 switch(el.id){
 case 'language':language=language==='zh'?'en':'zh';paint();break;
 case 'info':modal('info');break;
 case 'teacher':modal('teacher');break;
 case 'sets':case 'freshLab':modal('sets');break;
 case 'notes':case 'showAll':modal('notes');break;
 case 'dismiss':case 'closeSheet':by('sheet').close();break;
 case 'reset':enter(stage);note(T('Original positions restored.','已恢复初始位置。'));break;
 case 'again':enter(stage,false);toTop();break;
 case 'advance':proceed();break;
 case 'helpHint':if(!result){if(by('hint').hidden)showHint();else by('hint').hidden=true}break;
 case 'deeper':showHint(true);break;
 case 'hideHint':by('hint').hidden=true;by('helpHint').focus();break;
 case 'release':release();break;
 case 'change':selectedPush=null;reason=null;pushLab();q('button[data-push]').focus();break;
 case 'testPush':testPush();break;
 case 'save':save();break;
 case 'print':window.print();break;
 }
});
D.addEventListener('keydown',e=>{
 const t=e.target;if(t.getAttribute('role')!=='slider'||stage>1||result||animating)return;
 const side=t.id.slice(-1),n=trial[side],sg=side==='l'?-1:1;
 const options={ArrowLeft:n-sg,ArrowRight:n+sg,ArrowDown:n-1,ArrowUp:n+1,Home:1,End:5};
 if(Object.hasOwn(options,e.key)){e.preventDefault();move(side,options[e.key],t.id)}
});
by('sheet').addEventListener('click',e=>{
  const s=e.currentTarget;if(e.target!==s)return;
  const rect=s.getBoundingClientRect();if(e.clientX<rect.left||e.clientX>rect.right||e.clientY<rect.top||e.clientY>rect.bottom)s.close();
});
paint();
