"""Build the teacher section for the existing Tip Test lesson."""
from pathlib import Path
import os,subprocess,base64,json,re
from playwright.sync_api import sync_playwright
base=Path(__file__).resolve().parent
root=base.parent
os.chdir(base)
os.umask(0o077)
cases=[dict(fixed=5,move=2,step=1,side=-1,choices=[(10,12),(7,20),(5,24)]),
       dict(fixed=4,move=3,step=2,side=1,choices=[(6,23),(4,30),(8,15)])]
def verify():
 checks=[]
 for k,a in enumerate(cases):
  t=a['fixed']*a['step']
  choices=[n*d for n,d in a['choices']]
  assert choices.count(max(choices))==1 and choices.index(max(choices))==1-k
  assert all(a['choices'][1-k][j]<max(p[j]for p in a['choices'])for j in (0,1))
  assert [i for i in range(1,6)if a['move']*i>t]==[3,4,5]
  for mark in range(1,6):
   b=(a['fixed'],a['move'],a['step'],mark)
   if k:b=(b[1],b[0],b[3],b[2])
   x,y,l,r=b
   checks.append(dict(stage=0,a=x,b=y,l=l,r=r))
 v=(root/'src/engine.js').read_text()+'\nconsole.log(JSON.stringify('+json.dumps(checks)+'.map(Physics.rule)));'
 observed=json.loads(subprocess.check_output(['node','-e',v]))
 for i,r in enumerate(observed):
  assert r['pass']==(i%5>=2)and r['trueTilt']==(1 if (i%5>=2)^(i>=5)else -1)
 known=json.loads(subprocess.check_output(['node','-e',(root/'src/engine.js').read_text()+'\nconsole.log(JSON.stringify(Physics.sets))']))
 assert all(sorted(a['choices']) not in [sorted([tuple(i)for i in row])for row in known] for a in cases)
 print('Both keys agree with the lesson for all 10 placements. Both new transfer sets have a unique winner.')
def T(en,cn):return cn if zh else en
def rules(n):return '<div class="rules">'+'<div></div>'*n+'</div>'
def section(i,title):return f'<h2><span class="index">{i}</span>{title}</h2>'
def frame(code,cat,title,sub,body,foot,robot=0):
 return f'''<article lang="{T("en","zh-CN")}"><div class="top"><div class="brand">{robots[robot]}<span>Tip Test</span></div>
 <div class="topcode">{cat}<b>{code}</b></div></div>
 <main><h1>{title}</h1><p class="lead">{sub}</p>{body}</main>
 <footer><span>{foot}</span><b>{T("EN","中文")}　/　{len(result)%5+1} &nbsp;·&nbsp; 5</b></footer></article>'''
def beam(a):
 def block(x,n,movable):
  fill='#ffcf4f' if movable else '#c5ddcf'
  return f'''<g transform="translate({x} 0)"><path d="M-12 25V18Q-12 12 -5 12H5Q12 12 12 18V25" fill="none" stroke-width="4"/>
  <rect x="-34" width="68" y="21" height="46" rx="8" fill="{fill}"/>
  <text x="0" y="51" font-size="19" font-weight="700">{n} kg</text></g>'''
 parts=['<svg viewBox="0 0 650 139" class="beam" fill="#18302d" stroke="#18302d" stroke-width="2.2" stroke-linejoin="round" text-anchor="middle">',
 '<path d="M325 79 L303 126H347Z" fill="#b8c1fc"/><rect x="294" y="124" width="62" height="7" rx="3.5" fill="#19302d"/>',
 '<rect x="31" y="67" width="588" height="15" rx="7.5" fill="#fff7d9"/>']
 for i in range(-5,6):
  x=325+54*i
  if i:parts.append(f'<path d="M{x} 67v10"/><text x="{x}" y="104" font-size="15" font-weight="600">{abs(i)}</text>')
  else:parts.append(f'<circle cx="325" cy="75" r="8" fill="#fff"/>')
 parts.append(block(325+54*a['step']*a['side'],a['fixed'],False))
 parts.append(block(325-54*a['step']*a['side'],a['move'],True))
 parts.append(f'<text x="55" y="128" font-size="12" letter-spacing="2">{T("LEFT","左侧")}</text><text x="595" y="128" font-size="12" letter-spacing="2">{T("RIGHT","右侧")}</text></svg>')
 return ''.join(parts)
def door(i,n,d):
 x=24+5*d
 top=52-3.8*n
 return f'''<div class="opt"><b>{"ABC"[i]}</b><svg viewBox="0 0 210 82" fill="#19302d" stroke="#19302d" stroke-width="2">
 <rect x="24" y="53" width="166" height="10" rx="3" fill="#e0eee6"/><circle cx="24" cy="58" r="9" fill="#fff"/><circle cx="24" cy="58" r="3"/>
 <path d="M{x} {top}V49" stroke="#085d4f" stroke-width="4"/><path d="M{x-6} 42L{x} 50L{x+6} 42" fill="none" stroke="#085d4f" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>
 <path d="M24 68V77M24 73H{x}M{x} 68V77" stroke-width="1.5"/></svg>
 <div class="caption">{n} N {T("at","　")} {d} cm</div></div>'''
def sheet(k):
 a=cases[k];f=a['fixed'];m=a['move'];pos=a['step']
 side=T('left','左')if k==0 else T('right','右')
 top=T('Individual check','独立作答')
 body=f'''<div class="codebar">{T("Code","编号")}<i></i>{T("Before &nbsp; / &nbsp; After","课前　/　课后")}<em>{T("3 minutes","限时 3 分钟")}</em></div>
 {section(1,T("Make a prediction fail","让一个预测失效"))}
 <p>{T(f'Pip says the {f}&nbsp;kg mass always tips the beam to the {side}. Keep it at mark {pos}. Move only the {m}&nbsp;kg mass on its side. Can you prove Pip wrong? Circle a new mark and a result.',f'Pip 认为 {f} 千克的砝码一定会让{side}端下沉。把它固定在第 {pos} 格。只在另一侧移动 {m} 千克的砝码。怎样摆才能反驳 Pip？圈出新位置与预测结果。')}</p>
 <div class="scene">{beam(a)}<div class="sublabel">{T("The beam starts level. Each step from the pivot is 10 cm. The empty beam balances.","横杆从水平位置释放。每格距离为 10 厘米。空杆自身平衡。")}</div></div>
 <div class="response"><span>{T("New mark","新位置")}</span><b>1　2　3　4　5</b><span>{T("Result","结果")}</span><b>{T("Left down　 Level　 Right down","左端下沉　 保持平衡　 右端下沉")}</b></div>
 <p class="prompt">{T("Explain what will happen using your chosen position.","根据你选的位置解释原因。")}</p>{rules(2)}
 {section(2,T("Open the gate","推开这扇门"))}
 <p>{T("Look down on the same gate. The circle is the hinge. Each push acts at a right angle. Which push gives the greatest turning effect about the hinge? Circle one.","俯视同一扇门。小圆圈是门轴，每次推力都与门板垂直。哪种推法产生的力矩最大？圈出一种。")}</p>
 <div class="options">{''.join(door(i,n,d)for i,(n,d)in enumerate(a['choices']))}</div>
 <p class="prompt">{T("Show how you compared all three pushes. A drawing or numbers are welcome.","给出你比较三种推法的依据，可以画图或列式。")}</p>{rules(3)}'''
 return frame('AB'[k],top,T('Can you prove Pip wrong?','你能让Pip猜错吗？'),T('Work on your own. Record your first ideas without checking the answers.','独立思考，在试验或核对答案前写下你的第一反应。'),body,T('Keep your name off this sheet. Hand it in before discussing.','请勿填写姓名。交卷后再讨论。'))
def key():
 trs=[
 ('D',T('Design','设计'),T('A new mark of 3, 4 or 5. Score the setup even if the predicted motion is wrong.','移动至第 3、4 或 5 格。即使预测的运动方向不对，也给设计分。')),
 ('P',T('Prediction','预测'),T('Correct motion for the mark actually chosen. A weak experiment can still have a correct prediction.','所选位置的实际运动方向与预测一致。即使实验不能反驳Pip，也可以预测正确。')),
 ('R',T('Reason','解释'),T('Compares both masses times their distances from the pivot, with correct values or an equivalent drawing.','正确比较两侧的质量与力臂的乘积，或给出含义相同且数值正确的图示。')),
 ('C',T('Choice','选择'),T('Chooses the one push with the largest turning effect. Mark this before reading the explanation.','选中力矩最大的推法。先看选项，再看解释。')),
 ('J',T('Justification','依据'),T('Compares all three force × distance products correctly. Allow an equivalent diagram or scaled comparison.','正确比较三组力与力臂的乘积，也接受等效图示或等比例比较。'))]
 guide=T('Record 1 for met and 0 for attempted but unmet. Use a dot for blank or unreadable. Keep the five marks separate.','符合记 1，作答但不符合记 0，空白或无法辨认记点。五项分别记录。')
 keys=[(T('Left fixed','左侧固定'),T('1 or 2 left down','第 1、2 格左端下沉'),T('3 to 5 right down','第 3 至 5 格右端下沉'),'5 × 1 &nbsp; vs &nbsp; 2 × m','120　<b>140</b>　120','B'),
       (T('Right fixed','右侧固定'),T('1 or 2 right down','第 1、2 格右端下沉'),T('3 to 5 left down','第 3 至 5 格左端下沉'),'3 × m &nbsp; vs &nbsp; 4 × 2','<b>138</b>　120　120','A')]
 comparison=''.join(f'''<div class="key"><h3>{'AB'[i]}　{side}</h3><strong>{expr}</strong><p>{one}<br>{two}</p>
 <div class="answer">{T('Gate','推门')} {letter}　{push} <small>N·cm</small></div></div>''' for i,(side,one,two,expr,push,letter) in enumerate(keys))
 table=''.join(f'<tr><th><b>{code}</b>　{title}</th><td>{text}</td></tr>'for code,title,text in trs)
 body=f'''{section(1,T('Check both predictions','逐题核对'))}<div class="keys">{comparison}</div>
 <p class="micro">{T('m is the new mark. Compare the left product with the right. The common 10 cm spacing and gravity cancel. Gate values are in A, B, C order.','m 代表新格数。比较左右两侧的乘积时可约去相同的 10 厘米格距与重力加速度。力矩按 A、B、C 顺序列出。')}</p>
 {section(2,T('Use five independent marks','五项独立评分'))}<p>{guide}</p><table class="rubric">{table}</table>
 {section(3,T('Two responses to Form A','A 卷两份示例作答'))}
 <div class="box"><p><b>D 1　P 0　R 0</b>　{T('“Mark 4. Left falls. Five is heavier.” A revealing test with a wrong prediction.','“第 4 格。左边更重，所以左端下沉。” 实验有区分力，预测有误。')}</p>
 <p><b>D 0　P 1　R 1</b>　{T('“Mark 2. Left falls because 5 × 1 exceeds 2 × 2.” Sound reasoning, but Pip and the learner still agree.','“第 2 格。5 × 1 大于 2 × 2，所以左端下沉。” 推理正确，但结果无法反驳Pip。')}</p></div>'''
 return frame('K',T('Teacher key','教师参考答案'),T('Score the thinking.','把思考过程分开看'),T('Withhold this page until both checks are complete. The examples are invented.','两次测验结束后再公布答案。以下示例为虚构作答。'),body,T('Primary outcome  /  C and J both equal 1 on the same attempt.','主要指标　同一次作答中 C、J 两项均为 1。'),1)
def worked():
 panel=[
 ('02',T('Two correct answers','两种解释都答对了'),T('Put 3 kg at the second mark on the left and 2 kg at the second mark on the right. Pip picks the heavier side. Dot compares 3 × 2 with 2 × 2. They both pick left, and the left end falls. Which rule did we test?','左侧第 2 格放 3 千克，右侧第 2 格放 2 千克。Pip选重的一侧。Dot比较 3 × 2 和 2 × 2。它们都选左侧，左端确实下沉。这证明了哪条规律？'),T('Both fit. This result cannot tell them apart.','两种说法都适用，这个结果无法区分它们。')),
 ('03',T('Move one mass','只移动一个砝码'),T('Leave the 3 kg mass where it is. Move the 2 kg mass to the fourth mark. Pip still picks left. Dot gets 6 on the left and 8 on the right. The lighter side now falls. How did the prediction change?','3 千克的砝码不动，把 2 千克的砝码移至第 4 格。Pip仍然选左。Dot算出左边为 6，右边为 8。现在较轻的一侧下沉。预测发生了什么变化？'),T('The mass stayed the same. The longer arm increased its turning effect.','质量没有变化。力臂变长，转动效果增强了。')),
 ('03',T('Make two shortcuts fail','让两条捷径都失效'),T('Place 2 kg at mark 4 on the left and 4 kg at mark 2 on the right. Pip backs the heavier side. A second robot picks the more distant mass. What prediction would you make?','左侧第 4 格放 2 千克，右侧第 2 格放 4 千克。Pip选重的一边。另一个机器人选离支点远的一边。你会怎样预测？'),T('2 × 4 = 4 × 2. The beam stays level. Both shortcuts fail.','2 × 4 = 4 × 2。横杆保持平衡。两条捷径都没有猜对。')),
 ('04',T('Turn a wrench','转动扳手'),T('Compare three perpendicular pushes. Try 10 N at 12 cm, 8 N at 18 cm and 6 N at 20 cm. Which would you choose? Why do we usually put a door handle far from its hinge?','比较三次垂直的推力。第一组 10 牛、12 厘米，第二组 8 牛、18 厘米，第三组 6 牛、20 厘米。你选哪组？门把手为什么通常离门轴很远？'),T('120, 144 and 120 N·cm. The middle push wins. Farther from the hinge, less force produces the same turning effect.','力矩依次为 120、144 和 120 牛·厘米。第二组最大。离门轴越远，达到同一力矩所需的力越小。'))]
 circles=''.join(f'<section class="example"><aside>{n}<small>{T("MIN","分钟")}</small></aside><div><h3>{title}</h3><p>{q}</p><div class="reveal">{a}</div></div></section>'for n,title,q,a in panel)
 return frame('W',T('Worked example','例题组讲义'),T('Read, predict, reveal.','先预测，再揭晓'),T('Use this sheet for the comparison activity. Cover each shaded answer with paper, discuss the prompt with a partner, then uncover the explanation.','本页供对照组使用。用纸遮住色块中的答案，和同伴先说出预测与理由，再一起读解释。'),'<div class="examples">'+circles+'</div>',T('12 minutes  /  Collect the sheet before the next check.','共 12 分钟　下一次测验前收回本页。'))
def record():
 t=T('Use a different code for each learner. Keep individual work at school.','每人使用一个不含姓名的编号。个人作答留在校内。')
 rows=''.join('<tr><td></td>'+'<td></td>'*13+'</tr>'for _ in range(10))
 header=''.join('<th>'+c+'</th>'for c in 'DPRCJDPRCJ')
 body=f'''{section(1,T('Give both groups 18 minutes','两组各用 18 分钟'))}
 <p>{T('With school approval, randomly assign pairs to the lab (L) or worked example (W). Within each group, alternate A then B with B then A. Keep partners together during the activity only.','经学校同意后，将学生两人一组，随机分到互动组（L）或例题组（W）。两组内部均交替采用先 A 后 B 与先 B 后 A 的顺序。仅在活动阶段结对。')}</p>
 <div class="timeline"><div><strong>03</strong>{T('Individual check','独立前测')}</div><div><strong>12</strong>{T('Lab or example','互动或例题')}</div><div><strong>03</strong>{T('Other form, alone','换卷独立后测')}</div></div>
 <p>{T('Use the first lab set. Give both groups the same time. Offer no coaching during checks. Collect each sheet before the next step. Score with group labels covered where feasible.','互动组使用默认题组。两组用时一致，测验中不提示。每一环节结束时收回材料。评分时尽可能遮住组别。')}</p>
 {section(2,T('Keep the first attempt','记录第一次作答'))}
 <p class="micro">{T('One row per learner. Order is AB or BA. H records help during the activity, Y or N. Use 1, 0 or a dot for each mark.','每人一行。顺序填 AB 或 BA。H 栏用 Y 或 N 标明活动阶段是否获得帮助。每项填 1、0 或点。')}</p>
 <table class="record"><thead><tr><th rowspan="2" style="width:13%">{T("Code","编号")}</th><th rowspan="2" style="width:8%">L/W</th><th rowspan="2" style="width:11%">{T("Order","顺序")}</th><th colspan="5">{T("Before","前测")}</th><th colspan="5">{T("After","后测")}</th><th rowspan="2" style="width:6%">H</th></tr><tr>{header}</tr></thead><tbody>{rows}</tbody></table>
 {section(3,T('Interpret with care','谨慎解释变化'))}
 <p>{T('Count C and J both correct among learners with both checks scorable. Report counts, denominators and missing responses by group. Compare each group’s change. Check form order and help before interpreting a difference.','仅在两次测验 C、J 均可评分的学生中统计这两项同时答对的人数。分组报告人数、分母与缺答数。比较两组的前后变化，同时检查答卷顺序和提示的影响。')}</p>
 <div class="box"><p>{T('After one week ask for a new setup that defeats Pip and an explanation. Report this separately. A small pilot can reveal confusing questions. It cannot establish lasting learning.','一周后请学生设计新的摆法反驳Pip并解释原因，另行报告。小规模试测有助于发现题意不清的地方，不能据此证明长期学习效果。')}</p></div>'''
 return frame('L',T('Teacher record','教师记录'),T('A fair comparison','怎样公平比较？'),t,body,T('Pilot plan  /  No learner results have been collected.','试测方案　尚未收集学生成绩。'),1)
def create():
 global robots,result,zh
 verify()
 draw=(root/'src/draw.js').read_text()
 robots=json.loads(subprocess.check_output(['node','-e',draw[draw.index('function robot('):draw.index('function defSVG(')]+'\nconsole.log(JSON.stringify([robot(0),robot(1)]))']))
 result=[]
 for zh in [False,True]:
  for f in [lambda:sheet(0),lambda:sheet(1),key,worked,record]:
   raw=f()
   if zh:raw=re.sub(r'(?<=[一-龥])(Pip|Dot)',r' \1',re.sub(r'(Pip|Dot)(?=[一-龥])',r'\1 ',raw))
   result.append(raw)
 fonts=''
 for family,w,file in [('Brico',800,'brico800'),('DM',400,'dm400'),('DM',600,'dm600'),('DM',700,'dm700')]:
  data=base64.b64encode((root/'assets'/(file+'.ttf')).read_bytes()).decode()
  fonts+="@font-face{font-family:"+family+";font-weight:"+str(w)+";src:url(data:font/ttf;base64,"+data+") format('truetype')}"
 raw='<html><head><meta charset="utf-8"><title>Tip Test | Teacher kit</title><style>'+fonts+(base/'print.css').read_text()+'</style></head><body>'+''.join(result)+'</body></html>'
 dest=root/'shots'
 dest.mkdir(exist_ok=True)
 (dest/'print.html').write_text(raw,encoding='utf-8')
 with sync_playwright()as pw:
  browser=pw.chromium.launch(executable_path=os.environ.get('TIP_TEST_CHROMIUM'),args=['--disable-dev-shm-usage'])
  t=browser.new_page(viewport={'width':794,'height':1123})
  t.emulate_media(media='print');t.set_content(raw);t.evaluate('document.fonts.ready')
  gaps=t.evaluate("""()=>[...document.querySelectorAll('article')].map(q=>Math.floor(q.querySelector('footer').getBoundingClientRect().top-q.querySelector('main').getBoundingClientRect().bottom))""")
  print('Clearance above footer',gaps)
  assert len(gaps)==10 and min(gaps)>=12
  assert t.evaluate('document.body.scrollWidth<=800')
  t.pdf(path=str(dest/'Tip-Test-Classroom.pdf'),prefer_css_page_size=True,print_background=True,tagged=True)
  browser.close()
if __name__=='__main__':create()
