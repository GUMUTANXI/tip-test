/* Original inline illustrations. No bitmap requests or remote assets. */
const paths={
  help:'<circle cx="12" cy="12" r="9.2"/><path d="M9 9a3 3 0 1 1 4.3 2.7q-1.3.7-1.3 2M12 17h.01"/>',
  notes:'<rect x="5" y="3" width="15" height="18" rx="2.3"/><path d="M3 7h4M3 12h4M3 17h4M11 8h5M11 12h5"/>',
  undo:'<path d="M4 5v6h6M4 11a8 8 0 1 1 2 6"/>',
  bulb:'<path d="M9 18h6M10 21h4M9 15c0-2-3.5-3.2-3.5-7.1a6.5 6.5 0 0 1 13 0c0 3.9-3.5 5.1-3.5 7.1Z"/>',
  arrow:'<path d="M4 12h15m-6-6 6 6-6 6"/>',
  down:'<path d="M12 4v16m-6-6 6 6 6-6"/>',
  tick:'<path d="m4 12 5 5L20 6"/>',
  close:'<path d="m5 5 14 14M19 5 5 19"/>',
  save:'<path d="M12 3v12m-5-5 5 5 5-5M4 16v4h16v-4"/>',
  lock:'<rect x="5" y="10" width="14" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/>',
  setup:'<path d="M3 8h4m4 0h10M3 16h10m4 0h4"/><circle cx="9" cy="8" r="2.6"/><circle cx="15" cy="16" r="2.6"/>',
  spark:'<path d="m10 5 2.1 5L17 12l-4.9 2.1L10 19l-2-4.9L3 12l5-2ZM18 2v6m-3-3h6M18 16v5m-2.5-2.5h5"/>',
  play:'<path d="M6 4q0-1.8 1.6-.8l12.5 7.9q1.4.9 0 1.8L7.6 20.8Q6 21.8 6 20Z" stroke="none" fill="currentColor"/>',
  mouse:'<path d="M5.5 12.5v-4a1.6 1.6 0 0 1 3.2 0v3.1-7a1.7 1.7 0 0 1 3.4 0v6.5-4a1.7 1.7 0 0 1 3.4 0v4.5V9a1.7 1.7 0 0 1 3.4 0v6q0 6-6 6h-2.5q-2.2 0-3.7-1.9l-4-5.2q-.8-2.5 2.8-1.4Z"/>',
  eq:'<path d="M5 9h14M5 15h14"/>',
  prev:'<path d="m15 5-7 7 7 7"/>',next:'<path d="m9 5 7 7-7 7"/>',
  print:'<path d="M6 9V3h12v6M6 17H3V9h18v8h-3M7 14h10v7H7ZM17 12h1"/>',
  book:'<path d="M2 5q5-2 10 1 5-3 10-1v14q-5-2-10 1-5-3-10-1ZM12 6v14"/>'
};
function ico(key,size=20){
 return `<svg aria-hidden="true" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${paths[key]}</svg>`;
}
function miniature(outcome,sm=false){
 const a=Number(outcome)*17;
 return `<svg aria-hidden="true" class="mini ${sm?'small':''}" viewBox="0 0 56 36" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linejoin="round" stroke-linecap="round">
 <path d="m21 31 7-10 7 10Z" fill="${sm?'none':'#ffcf57'}"/>
 <g transform="rotate(${a} 28 19)"><path d="M5 19h46" stroke-width="3.3"/>
 <circle cx="11" cy="12" r="4.35" fill="${sm?'currentColor':'#ff845a'}"/><circle cx="45" cy="12" r="4.35" fill="${sm?'currentColor':'#8a9bff'}"/></g>
 </svg>`;
}
function robot(i,face='think'){
 const c=i?'#96a5ff':'#ff8054',shade=i?'#6374cc':'#e55a32', top=i?'#d4daff':'#ffb08b';
 const eyes=face==='yes'?'<path d="M30 43q3-9 7 0m12 0q4-9 7 0" stroke="#ffffde" stroke-width="3.4" fill="none"/>':face==='no'?'<path d="M29 40l7 4m-7 0 7-4m13 0 7 4m-7 0 7-4" stroke="#feecbc" stroke-width="2.6"/>':'<g class="blink" fill="#fffde9" stroke="none"><rect x="31" y="37" width="5.6" height="10.5" rx="2.8"/><rect x="49" y="37" width="5.6" height="10.5" rx="2.8"/></g>';
 return `<svg class="robot" aria-hidden="true" viewBox="0 0 86 92" stroke="#1c302f" stroke-width="2.7" stroke-linecap="round" stroke-linejoin="round" fill="${c}">
  <ellipse cx="43" cy="87" rx="29" ry="3.5" stroke="none" fill="#213938" opacity=".10"/>
  <path d="M32 69v14h-8q-2 0-1 3h13l2-15m15-2v14h9q3 0 2 3H50l-2-15" fill="#213938"/>
  <path d="M28 58q-12 9-9 16m39-16q12 9 9 16" stroke-width="4" fill="none"/>
  <circle cx="19" cy="75" r="4"/><circle cx="67" cy="75" r="4"/>
  <rect x="25.5" y="51" width="35" height="26" rx="9" fill="${shade}"/>
  <rect x="26" y="54" width="34" height="19" rx="8"/>
  <circle cx="43" cy="68" r="3.2" fill="#ffefb5" stroke-width="1.8"/>
  <g class="bob">${i?'<path d="M43 22V12m-8-4q8-5 16 0m-21-5q13-6 26 0" fill="none"/><circle cx="43" cy="13" r="2"/>':'<path d="m43 24-5-13"/><circle cx="37" cy="9" r="5.8" fill="#ffd456"/><circle cx="35" cy="7" r="1.6" stroke="none" fill="#fff"/>'}
   <rect x="6" y="34" width="74" height="16" rx="6" fill="${shade}"/>
   ${i?`<path d="M12 46q0-28 31-28t31 28q0 16-31 16T12 46Z" fill="${c}"/><path d="M21 32q6-10 23-10" fill="none" stroke="${top}" stroke-width="3.4"/>`:`<rect x="12" y="20" width="62" height="42" rx="12" fill="${c}"/><path d="M17 30q1-6 8-6h25" fill="none" stroke="${top}" stroke-width="3"/>`}
   <rect x="19" y="30.5" width="48" height="23" rx="${i?12:9}" fill="#193332"/>
   <path d="M24 37q3-4 8-4h9" stroke="#45605e" stroke-width="2.1" fill="none"/>
   ${eyes}
   <path d="M22 57h5m3 0h2" stroke-width="1.7"/>
  </g>
 </svg>`;
}
function defSVG(){
 return `<defs>
 <linearGradient id="amber" x1="0" x2="0" y1="0" y2="1"><stop stop-color="#ffe090"/><stop offset=".14" stop-color="#ffda79"/><stop offset="1" stop-color="#ffbf41"/></linearGradient>
 <linearGradient id="metal"><stop stop-color="#9aaba5"/><stop offset=".22" stop-color="#ecf4ea"/><stop offset=".69" stop-color="#f9fcf3"/><stop offset="1" stop-color="#829b95"/></linearGradient>
 <linearGradient id="baseInk" x1=".5" x2=".5" y2="1"><stop stop-color="#5b867d"/><stop offset="1" stop-color="#235f56"/></linearGradient>
 <linearGradient id="orange"><stop stop-color="#f76440"/><stop offset=".24" stop-color="#ff8057"/><stop offset=".71" stop-color="#ff845a"/><stop offset="1" stop-color="#fb6b44"/></linearGradient>
 <linearGradient id="violet"><stop stop-color="#7f89ea"/><stop offset=".25" stop-color="#a2adff"/><stop offset=".75" stop-color="#99a5ff"/><stop offset="1" stop-color="#7787ee"/></linearGradient>
 <radialGradient id="sh"><stop stop-color="#223f37" stop-opacity=".2"/><stop offset="1" stop-color="#223f37" stop-opacity="0"/></radialGradient>
 </defs>`;
}
const X=400, Y=182, dx=64;
function balanceArt(s){
 const marks=[];
 for(let i=-5;i<=5;i++)if(i){
  const x=X+dx*i, index=Math.abs(i), side=i<0?'l':'r';
  marks.push(`<g class="notch" data-slot="${index}" data-side="${side}">
  <rect x="${x-28}" y="-58" width="56" height="122" fill="transparent" stroke="none"/>
  <rect x="${x-18}" y="-1" width="36" height="34" rx="7" stroke="none" class="aim"/>
  <path d="M${x} -14v8" stroke-width="3"/>
  <text x="${x}" y="24" text-anchor="middle" font-size="24" stroke="none" font-weight="800" fill="currentColor">${index}</text>
  </g>`);
 }
 const fine=Array.from({length:41},(_,i)=> (i%4!==0)?`<path d="M${80+16*i} -14v${i%2?4:6}"/>`:'').join('');
 return `<svg id="lever" viewBox="0 0 800 348" width="800" height="348" aria-hidden="true" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="3.1">
 ${defSVG()}
 <ellipse cx="400" cy="321" rx="321" ry="23" fill="url(#sh)" stroke="none"/>
 <path d="M158 320H642m-521 0h19m520 0h49m-23-9h12m-477 17h137m102 0h70" stroke="#b8c1b6" stroke-width="2.5"/>
 <path d="M329 306 380 186h40l51 120Z" fill="#193a34"/>
 <path d="M338 306 381 189q19-23 38 0l43 117Z" fill="url(#baseInk)"/>
 <path d="m350 295 34-90" stroke="#82aaa1" stroke-width="4"/>
 <path d="M448 303 414 212" stroke="#164b44" stroke-width="7"/>
 <rect x="308" y="302" width="184" height="18" rx="7" fill="#19443b"/><rect x="308" y="297" width="184" height="16" rx="7" fill="#498076"/>
 <path d="M317 302h110" stroke="#81aba0"/>
 <g fill="#e8e7cc" stroke-width="2"><circle cx="333" cy="305" r="4"/><circle cx="467" cy="305" r="4"/></g>
 <path d="M389 274h22m-19-9h16m-12-9h8" stroke="#97b7a6" stroke-width="2.8"/>
 <g id="tilting" transform="translate(0 ${Y})">
  <path d="M53-18H747q11 0 11 10v34q0 10-11 10H53q-11 0-11-10V-8Q42-18 53-18Z" fill="#c5782d"/>
  <rect x="42" y="-18" width="716" height="48" rx="9" fill="url(#amber)"/>
  <path d="M50 25h700" stroke="#eaaa37" stroke-width="1.7"/><path d="M49-13h702" stroke="#ffecb3" stroke-width="4"/>
  <g stroke-width="1.85">${fine}</g>
  ${marks.join('')}
  <g class="weight" data-side="l" id="leftMass">${weight(s.a,0)}</g>
  <g class="weight" data-side="r" id="rightMass">${weight(s.b,1)}</g>
  <g id="beam-pin"><circle cx="400" cy="6" r="29" fill="#325d54"/>
   <circle cx="400" cy="3" r="27" fill="#5d897f"/><circle cx="400" cy="3" r="19" fill="url(#metal)"/>
   <path d="m393 10 14-14" stroke-width="5"/>
  </g>
 </g>
 </svg>`;
}
function weight(m,i){
 const h=63+m*7,w=48+m*2,base=i?'#6473ce':'#d64e2b',hi=i?'#c9d0ff':'#ffbda0';
 return `<g transform="translate(0 -19)">
 <rect class="hit" x="-62" y="${-h-40}" width="124" height="${h+48}" fill="transparent" stroke="none"/>
 <g class="cast">
 <rect x="-22" y="${-h+5}" width="44" height="23" rx="5" fill="${base}"/>
 <path d="M-17 ${-h}v-6a17 17 0 0 1 34 0v6" stroke="currentColor" stroke-width="14"/>
 <path d="M-17 ${-h}v-6a17 17 0 0 1 34 0v6" stroke="url(#metal)" stroke-width="7.5"/>
 <path d="M-34 ${-h+5} Q-31 ${-h} -23 ${-h} H23Q31 ${-h} 34 ${-h+5}L${w} -17Q${w+3}-1 ${w-10} 0H${-w+10}Q${-w-3}-1 ${-w} -17Z" fill="${base}"/>
 <path d="M-34 ${-h+5} Q-31 ${-h} -23 ${-h} H23Q31 ${-h} 34 ${-h+5}L${w-1} -22Q${w+1}-10 ${w-10} -10H${-w+10}Q${-w-1}-10 ${-w+1} -22Z" fill="url(#${i?'violet':'orange'})" stroke-width="2.45"/>
 <path d="M-38 ${-h+40}l9-30q1-4 8-4H7" stroke="${hi}" stroke-width="5" stroke-linecap="round"/>
 <text text-anchor="middle" x="0" y="${-h*.5+6}" font-weight="800" font-size="34" fill="currentColor" stroke="none">${m}<tspan font-size="22" dx="3">kg</tspan></text>
 <path d="M-39 -5h15m6 0h5" stroke="${hi}" stroke-width="2"/>
 </g></g>`;
}
function wrenchArt(items, selected, released, language){
 const zh=language==='zh';
 const winner=Physics.best(items);
 return `<svg viewBox="0 0 720 420" class="wrenches" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">
 ${defSVG()}
 ${items.map(([force,arm],i)=>{
   const xx=arm*15;
   const color=['#ff784b','#8f9fff','#56c4a1'][i],sel=selected===i;
   return `<g transform="translate(0 ${36+125*i})" data-push="${i}" class="push ${sel?'selected':''}">
   <rect x="16" y="-28" width="688" height="118" rx="20" fill="${released&&winner===i?'#e2f6df':sel?'#fff8d4':'#fffffc'}" stroke="${released&&winner===i?'#327855':sel?'#22352f':'#d7d9cd'}" stroke-width="${sel?3:1.65}"/>
   <circle cx="57" cy="32" r="21" fill="${color}"/>
   <text x="57" y="41" fill="currentColor" font-weight="800" stroke="none" font-size="27" text-anchor="middle">${'ABC'[i]}</text>
   <g transform="translate(142,38)">
    <path d="M0 23v12m0-5h${xx}m0-7v12" stroke-width="1.6" opacity=".64"/>
    <rect x="${xx/2-37}" y="17" width="74" height="25" fill="${released&&winner===i?'#e2f6df':sel?'#fff8d4':'#fffffc'}" stroke="none"/>
    <text x="${xx/2}" y="38" font-size="20" font-weight="700" stroke="none" fill="currentColor" text-anchor="middle">${arm} cm</text>
    <g transform="rotate(${released&&i===winner?3:0})">
     <path d="M16-12h${xx-1}q16 0 16 11.5T${xx+15} 11H16a27 27 0 1 1 0-23" fill="url(#metal)"/>
     <path d="M30-4H${xx+10}" stroke="#fffef5" stroke-width="3.4"/>
     <path d="M31 5H${xx+12}" stroke="#8eaaa3" stroke-width="2"/>
     <path d="M-15 0-8-13H8L15 0 8 13H-8Z" fill="#ffd355" stroke-width="2.3"/><circle r="5" fill="#ffeaa6" stroke="none"/>
    </g>
    <g transform="translate(${xx},-14)">
     <path d="M0 ${-force*3-6}V-5" stroke-width="10" stroke="${color}"/>
     <path d="M-12 -13H12L0 1Z" fill="${color}" stroke="${color}"/>
     <text x="20" y="-16" font-size="23" fill="currentColor" stroke="none" font-weight="800">${force} N</text>
    </g>
   </g>
   ${released?`<text x="674" y="42" text-anchor="end" font-weight="800" stroke="none" fill="currentColor" font-size="23">${arm*force}<tspan font-size="16"> N·cm</tspan></text>`:''}</g>`;
 }).join('')}
 <text x="360" y="409" text-anchor="middle" stroke="none" fill="#445653" font-size="19" font-weight="600">${zh?'箭头方向与扳手垂直，距离从螺母中心算起。':'Each push is perpendicular. Measure from the bolt’s center.'}</text>
 </svg>`;
}
