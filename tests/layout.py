import os
from pathlib import Path
from playwright.sync_api import sync_playwright
import json
root=Path(__file__).resolve().parents[1]
(root/'shots').mkdir(exist_ok=True)
src=(root/'index.html').read_text(encoding="utf-8")
widths=[320,345,360,370,371,375,380,388,389,390,393,405,412,430,480,576,620,621,650,700,768,812,835,836,840,860,900,950,970,971,1024,1100,1150,1280,1366,1440,1600]
script="""()=>{
const vis=(e)=>e.getBoundingClientRect(),problems=[];
const bad=msg=>problems.push(msg);
const gap=(el,name)=>{
 const [a,b]=[...document.querySelectorAll(el)].map(vis);
 if(a&&b&&(a.right>b.x-.25&&a.top<b.bottom&&a.bottom>b.top))bad(name+' '+Math.round(b.x-a.right))
}
if(document.body.scrollWidth>innerWidth+1)bad('body')
gap('.bubble','bubbles')
gap('.p-ctrl','buttons')
let steps=vis(document.querySelector('#steps')),tools=vis(document.querySelector('.tools'));
if(tools.left<steps.right&&tools.top<steps.bottom&&tools.bottom>steps.top)bad('top')
for (const el of document.querySelectorAll('.cut,.step,.minor,.predict,.choice,.p-ctrl,.push-head,.intro,#question,#stage,.primary,.summary-head')){
 if(el.clientWidth&&el.scrollWidth>el.clientWidth+1)bad(el.className+' clips '+(el.scrollWidth-el.clientWidth))
}
for(const el of document.querySelectorAll('main button:not(:disabled),header button:not(:disabled)')){
 const r=vis(el),x=r.left+r.width/2,y=r.top+r.height/2;
 if(x>0&&y>0&&x<innerWidth&&Math.round(y)<innerHeight&&!el.contains(document.elementFromPoint(x,y)))bad(el.id+' blocked')
}
return problems
}"""
with sync_playwright()as pw:
 b=pw.chromium.launch(executable_path=os.environ.get('TIP_TEST_CHROMIUM'),args=['--disable-dev-shm-usage'])
 p=b.new_page(reduced_motion='reduce')
 errors=[]
 p.on('pageerror',lambda e:errors.append(str(e)[:200]))
 p.set_content(src);p.evaluate('document.fonts.ready')
 count=0
 cases=['enter(0)','enter(0);trial.r=4;guess=1;result=true;paint()', 'enter(1);trial.l=4;guess=0;result=true;paint()','enter(2)','enter(2);selectedPush=0;pushLab()', 'enter(2);wrenchIndex=4;selectedPush=1;reason=2;testPush()']
 for lang in ['en','zh']:
  p.evaluate('language="'+lang+'"')
  for idx,c in enumerate(cases):
   p.evaluate(c)
   for w in widths:
    p.set_viewport_size(dict(width=w,height=844 if w<768 else 768))
    issues=p.evaluate(script);count+=1
    if issues:errors.append([lang,idx,w,issues])
 b.close()
 print(count,'views, errors',len(errors),errors[:4]);(root/'shots/sweep.json').write_text(json.dumps(errors))
 if errors:raise SystemExit(1)
