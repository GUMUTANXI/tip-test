import os
"""Play a complete lesson on mobile and desktop using only the public controls."""
import sys
from pathlib import Path
from playwright.sync_api import sync_playwright,expect
root=Path(__file__).resolve().parents[1]
(root/'shots').mkdir(exist_ok=True)
src=(root/'index.html').read_text(encoding="utf-8")
def run(pw,width,zh=False,low=True):
 b=pw.chromium.launch(executable_path=os.environ.get('TIP_TEST_CHROMIUM'),args=['--disable-dev-shm-usage'])
 ctx=b.new_context(viewport=dict(width=width,height=844 if width<800 else 790),reduced_motion='reduce'if low else 'no-preference',accept_downloads=True,has_touch=width<600)
 p=ctx.new_page();p.set_default_timeout(3500)
 errors=[];network=[]
 p.on('pageerror',lambda e:errors.append(str(e)[:130]));p.on('request',lambda r:network.append(r.url[:73]))
 p.set_content(src);p.evaluate('document.fonts.ready')
 loc=p.locator
 def tap(sel):
  t=loc(sel)
  if width<600:t.tap()
  else:t.click()
 def snap(key):
  assert not errors,errors
  assert p.evaluate('document.body.scrollWidth<=innerWidth'),key
  if key in ['a','e','g']:
   bb=[el.bounding_box() for el in loc('.bubble').all()]
   assert bb[1]['x']-bb[0]['x']-bb[0]['width']>=1,(key,bb)
  p.screenshot(path=str(root/('shots/test-'+str(width)+'-'+key+'.png')),full_page=True,animations='disabled')
 def play(selection):
  tap('[data-pick="'+str(selection)+'"]')
  tap('#release')
  expect(loc('#resultTitle')).to_be_visible(timeout=4200)
 if zh:tap('#language')
 snap('a')
 tap('#release');expect(loc('.warning')).to_be_visible()
 tap('#notes');expect(loc('#sheet')).to_be_visible();tap('#dismiss')
 tap('#info');expect(loc('.guide li')).to_have_count(4);p.keyboard.press('Escape')
 tap('#teacher');tap('#sets');tap('#dismiss')
 play(1);expect(loc('#again')).to_be_visible();expect(loc('#advance')).to_have_count(0);snap('b')
 tap('#again');tap('#helpHint');tap('#deeper');tap('#hideHint')
 loc('#read-r').focus();p.keyboard.press('ArrowRight')
 assert loc('#read-r').get_attribute('aria-valuenow')=='3'
 tap('#reset')
 if width<600:tap('[data-slot="4"][data-side="r"] text')
 else:
  box=loc('#lever').bounding_box()
  x=lambda v:box['x']+v/800*box['width'];y=lambda v:box['y']+v/348*box['height']
  p.mouse.move(x(528),y(124));p.mouse.down()
  p.mouse.move(x(656),y(126),steps=11);p.mouse.up()
 expect(loc('#read-r')).to_have_attribute('aria-valuenow','4')
 play(1);snap('c')
 tap('#advance');play(1);expect(loc('#again')).to_be_visible();tap('#again')
 tap('[data-side="l"][data-nudge="1"]');tap('[data-side="l"][data-nudge="1"]')
 snap('e');play(0);snap('g');tap('#advance');snap('h')
 tap('button[data-push="1"]');tap('#change')
 tap('button[data-push="1"]');tap('[data-why="0"]');tap('#testPush');snap('i')
 tap('#advance');tap('button[data-push="2"]');tap('[data-why="2"]');tap('#testPush');tap('#advance');snap('j')
 expect(loc('.proofs .passed')).to_have_count(3)
 with p.expect_download()as info:tap('#save')
 d=info.value;assert d.suggested_filename.endswith('.txt')
 t=d.path().read_text(encoding='utf-8-sig');assert 'N·cm'in t and '3 kg × 20 cm' in t and ('6 次实验'if zh else'6 trials')in t
 tap('#notes');expect(loc('.entry:visible')).to_have_count(9)
 assert loc('#sheet .entry').count()==6
 p.screenshot(path=str(root/('shots/test-'+str(width)+'-notes.png')))
 tap('#closeSheet');tap('#freshLab');tap('[data-set="3"]');snap('k')
 assert loc('#notes b').count()==0
 assert not errors,errors;assert not network,network
 print('PASS',width,'zh'if zh else'en','reduced' if low else 'animated','6 trials + notes + export + restart',flush=True)
 b.close()
if __name__=='__main__':
 with sync_playwright()as pw:
  for n in (sys.argv[1:] or ['-390','1366','320','1280']):
   w=int(n);run(pw,abs(w),w<0,abs(w)!=1280)
