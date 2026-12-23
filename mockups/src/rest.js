const {INK,CHALK,DY,c4,c5,merged,quilt,icon,nav,page,root,save,pink}=require('./lib.js');const B=require('./buttons.js');
const DC=DY.map(d=>d.c);
// ---------- Quilt (month)
const names=['Kite tails','Hourglass','Weathervane','Hearthstone','Garden gate','Lantern row','Crossroads','Four geese','','Barn star','Window seat','Night moth','Moth wing','Cornerstone','Ladder','Harbor','','Sawtooth','Toy top','Bowtie','Pinwheel fair','Arrowhead'];
const src=[c4[2],c4[59],c4[28],c4[19],c4[49],c4[20],c4[8],c4[27],null,c5[4],c4[36],c4[44],c4[21],c5[1],c4[33],c5[0],null,c4[56],c4[10],c4[39],c4[42],c4[35]];
const perm=[[0,1,2,3],[0,1,2,3],[0,2,4,3],[1,0,2,3],[4,0,1,2],[0,1,2,4],[1,2,3,0],[0,1,2,3],0,[0,1,2,3,4],[2,0,4,1],[0,1,2,3],[1,3,2,4],[0,1,2,3,4],[4,1,2,0],[0,1,2,3,4],0,[1,2,0,3],[0,1,3,4],[2,1,0,4],[0,1,2,3],[0,1,2,3]];
const over=[0,1,0,0,2,0,0,0,0,0,1,0,0,0,3,0,0,0,1,0,0,0];const fin=[1,0,2,0,3,4,1,2,0,1,2,0,1,2,4,4,0,1,3,2,3,0];
const wd=['Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday','Monday'];
const days=src.map((p,i)=>p?{n:i+1,w:wd[i%7],name:names[i],par:p.par,dips:p.par+over[i],f:fin[i],s:[...new Set(p.col)].sort().map(k=>[DC[perm[i][k]],merged(p,k)])}:{n:i+1,w:wd[i%7],s:[]});
const sewnCount=days.filter(d=>d.s.length).length;
const pool=[...c4,...c5].filter(p=>p.n<24);
const mini=(seed,n,off,miss)=>{const by={};const put=(c,d)=>by[c]=(by[c]||'')+d;for(let i=0;i<n;i++){if(miss.includes(i))continue;const p=pool[(seed+i*7)%pool.length],k=[(i+seed)%5,(i*2+1+seed)%5,(i*3+2)%5,(i+3)%5,(i+4)%5],X=(i+off)%7,Y=(i+off)/7|0;
 for(let y=0;y<4;y++)for(let x=0;x<4;x++){const q=(y+2)*8+x+2,a=DC[k[p.col[q*2]]],b=DC[k[p.col[q*2+1]]],g=v=>+(v).toFixed(2),x0=g(X+x/4),y0=g(Y+y/4);if(a===b)put(a,`M${x0} ${y0}h.25v.25h-.25z`);else if(p.diag[q]){put(a,`M${x0} ${y0}h.25v.25z`);put(b,`M${x0} ${y0}v.25h.25z`)}else{put(a,`M${x0} ${y0}h.25l-.25.25z`);put(b,`M${g(X+x/4+.25)} ${y0}v.25h-.25z`)}}}
 return `<svg aria-hidden="true" viewBox="-.15 -.15 7.3 5.3" style="display: block; width: 100%; background: ${INK}">${Object.entries(by).map(([c,d])=>`<path d="${d}" fill="${c}"/>`).join('')}</svg>`};
const shelf=[['November','All 30',mini(3,30,0,[])],['October','28 of 31',mini(17,31,3,[8,19,20])]].map(([m,t,g])=>`<figure style="margin: 0">${g}<figcaption style="margin-top: 5px; display: flex; justify-content: space-between; font-size: 15px; font-weight: 600"><span>${m}</span><span>${t}</span></figcaption></figure>`).join('');
save('Quilt.dc.html',page('December quilt',root('#F6C6D3',INK,`<header style="position: absolute; left: 20px; right: 20px; top: 52px">
<div style="display: flex; align-items: baseline; justify-content: space-between"><h1 style="margin: 0; font-size: 60px; line-height: .95; font-weight: 900; letter-spacing: -0.035em">December</h1><span style="font-size: 18px; font-weight: 800">${sewnCount} of 31</span></div>
<p style="margin: 8px 0 0; font-size: 17px; font-weight: 600">Missed days stay open. Sew them any time.</p>
</header>
<main style="position: absolute; left: 0; right: 0; top: 150px">
<div style="background: ${INK}; padding: 10px; display: grid; grid-template-columns: repeat(7, minmax(0, 1fr)); gap: 4px">
<div style="aspect-ratio: 1"></div>
<sc-for list="{{ days }}" as="d" hint-placeholder-count="31"><button aria-label="{{ d.l }}" aria-pressed="{{ d.on }}" onClick="{{ d.pick }}" style="position: relative; aspect-ratio: 1; min-width: 0; padding: 0; box-sizing: border-box; border: {{ d.b }}; background: {{ d.bg }}; color: ${CHALK}; font-size: 16px; font-weight: 700; cursor: pointer; outline: {{ d.o }}; outline-offset: -1px; z-index: {{ d.z }}; opacity: {{ d.op }}"><sc-if value="{{ d.has }}" hint-placeholder-val="{{ false }}"><svg aria-hidden="true" viewBox="0 0 8 8" style="display: block; width: 100%; height: 100%"><sc-for list="{{ d.s }}" as="s" hint-placeholder-count="4"><path d="{{ s.d }}" fill="{{ s.c }}" stroke="{{ s.c }}" stroke-width=".03"/></sc-for></svg></sc-if>{{ d.t }}</button></sc-for>
</div>
<section aria-live="polite" style="margin: 16px 20px 0; display: flex; align-items: stretch; gap: 18px">
<div style="flex: none; width: 130px; height: 130px; box-sizing: border-box; padding: 9px; background: {{ sel.edge }}; border: {{ sel.border }}"><svg aria-hidden="true" viewBox="0 0 8 8" style="display: block; width: 100%; height: 100%"><sc-for list="{{ sel.s }}" as="s" hint-placeholder-count="4"><path d="{{ s.d }}" fill="{{ s.c }}" stroke="{{ s.c }}" stroke-width=".03"/></sc-for></svg></div>
<div style="flex: 1; display: flex; flex-direction: column; align-items: flex-start"><h2 style="margin: 0; font-size: 25px; line-height: 1.05; font-weight: 900">{{ sel.name }}</h2><p style="margin: 5px 0 0; font-size: 16px; line-height: 1.3; font-weight: 500">{{ sel.a }}<br>{{ sel.b }}</p>
<a href="Play.dc.html" style="margin-top: auto; height: 44px; padding: 0 22px; background: ${INK}; color: ${CHALK}; font-size: 17px; font-weight: 800; text-decoration: none; display: flex; align-items: center">{{ sel.act }}</a></div>
</section>
<section aria-label="Finished quilts" style="margin: 20px 20px 0; display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 16px">${shelf}</section>
</main>
${nav('quilt')}`),`const DAYS=${JSON.stringify(days)};
const DY=${JSON.stringify(DY.map(({n,c})=>({n,c})))};
const INK='${INK}';
class Component extends DCLogic {
state={n:22};
renderVals(){
const days=Array.from({length:31},(_,i)=>{const n=i+1,d=DAYS[i],has=!!(d&&d.s.length),on=this.state.n===n,today=n===23;
return{l:n+' December'+(has?', '+d.name:today?', today':d?', not sewn yet':', not open yet'),on,has,s:has?d.s.map(([c,p])=>({c,d:p})):[],t:has?'':String(n),b:has?'0 solid transparent':today?'3px solid #F5BE2E':'2px dashed #F6F7FB',bg:has?'transparent':today?'#C93522':'transparent',o:on?'4px solid #F6F7FB':'0 solid transparent',z:on?2:1,op:n>23?.55:1,pick:()=>this.setState({n})}});
const n=this.state.n,d=DAYS[n-1];
const sel=d&&d.s.length?{name:d.name,a:d.w+', '+n+' December',b:d.dips===d.par?d.dips+' dips, perfect':d.dips+' dips, best is '+d.par,act:'Play again',s:d.s.map(([c,p])=>({c,d:p})),edge:DY[d.f].c,border:'0 solid transparent'}
:{name:n===23?'Today’s patch':n<23?'Not sewn yet':'Not open yet',a:n===23?'Wednesday, 23 December':n+' December',b:n<=23?'Counts the same whenever you sew it.':'One new patch each morning.',act:n<23?'Sew it now':'Play today’s',s:[],edge:'transparent',border:'2px dashed '+INK};
return{days,sel};
}
}`));
// ---------- Event
const C={N:'#1E2A78',D:'#19225F',M:'#F7E6A6',Y:'#F7C548',R:'#E2613A',P:'#8A3A78',B:'#3B4FC4',W:'#DCE7FA',I:'#A9C4F2',G:'#2C7F86',H:'#1F6470',K:'#4A5FD0',V:'#8397EC',L:'#B34325'};
const G=`N N N N D N N N N N N N N
N N N\\Y N N N/I N\\I N N N/M M N\\M N
D N/Y Y Y/N N I\\N I/N N D M M M N
N N Y\\N N N N N N/P N\\P M\\N M M/N N
N N/R N\\R N N D N/P P P N\\P N N D
N/R R R N\\R N N V V V V N/G N\\H N
K K K K N/G N\\H V Y Y V N/G N\\H N
K Y Y K N/G N\\H V V V V N/G N\\H N
K K K K N/G N\\H V Y Y V N/G N\\H N
K L L K N/G N\\H V V L V N/G N\\H N
W W/I W W I\\W W W W/I W W W W W`.split('\n').map(r=>r.trim().split(/\s+/));
const COLS=13,ROWS=G.length;G.forEach((r,i)=>{if(r.length!==COLS)throw Error('row '+i+' '+r.length)});
const open=new Set(['12,4','11,4','4,4','8,9','8,10','7,10','9,7','9,8','9,9','9,10']);for(let x=10;x<13;x++)for(let y=5;y<11;y++)open.add(x+','+y);const pct=Math.round((1-open.size/143)*100);
const by={};const put=(c,d)=>by[c]=(by[c]||'')+d;let gaps='';
G.forEach((row,y)=>row.forEach((t,x)=>{if(open.has(x+','+y)){gaps+=`M${x+.09} ${y+.09}h.82v.82h-.82z`;return}
 if(t.length===1)put(C[t],`M${x} ${y}h1v1h-1z`);else if(t[1]==='/'){put(C[t[0]],`M${x} ${y}h1l-1 1z`);put(C[t[2]],`M${x+1} ${y}v1h-1z`)}else{put(C[t[0]],`M${x} ${y}h1v1z`);put(C[t[2]],`M${x} ${y}v1h1z`)}}));
let grid='';for(let i=1;i<COLS;i++)grid+=`M${i} 0V${ROWS}`;for(let i=1;i<ROWS;i++)grid+=`M0 ${i}H${COLS}`;
const patches=[[c4[8],1],[c4[41],1],[c4[9],0]];const NP=['#3B4FC4','#E2613A','#F7C548','#C5D8F6'];
const five=[0,1,2,3,4].map(i=>{const sz=62;if(i<2)return `<li style="display: flex; flex-direction: column; align-items: center; gap: 6px">${quilt(patches[i][0],sz+'px',NP)}<span>Sewn</span></li>`;
 if(i===2)return `<li style="display: flex; flex-direction: column; align-items: center; gap: 6px"><span style="width: ${sz}px; height: ${sz}px; box-sizing: border-box; background: #F7C548; color: #10163D; display: grid; place-items: center; font-size: 26px; font-weight: 900">3</span><strong style="font-weight: 800">Tonight</strong></li>`;
 return `<li style="display: flex; flex-direction: column; align-items: center; gap: 6px"><span style="width: ${sz}px; height: ${sz}px; box-sizing: border-box; border: 2px dashed ${CHALK}; display: grid; place-items: center; font-size: 26px; font-weight: 700">${i+1}</span><span>${i===3?'Thursday':'Friday'}</span></li>`}).join('');
save('Event.dc.html',page('The Longest Night',root('#10163D',CHALK,`<main>
<svg role="img" aria-label="A shared quilt of houses under a moon, with the lower right still to be sewn" viewBox="0 0 ${COLS} ${ROWS}" style="position: absolute; left: 0; top: 0; width: 390px; height: ${ROWS*30}px; display: block">${Object.entries(by).map(([c,d])=>`<path d="${d}" fill="${c}" stroke="${c}" stroke-width=".02"/>`).join('')}<path d="${grid}" fill="none" stroke="#fff" stroke-opacity=".2" stroke-width=".04" stroke-dasharray=".14 .11"/><path d="${gaps}" fill="#10163D" stroke="#7F8FD6" stroke-width=".045" stroke-dasharray=".16 .12"/></svg>
<div style="position: absolute; left: 20px; right: 20px; top: 346px">
<h1 style="margin: 0; font-size: 44px; line-height: .95; font-weight: 900; letter-spacing: -0.03em; white-space: nowrap">The Longest Night</h1>
<p style="margin: 10px 0 0; font-size: 17px; line-height: 1.35; font-weight: 500; text-wrap: pretty">Every player is sewing this one quilt. Each night patch you finish fills a square, and it has to be done by Sunday.</p>
<div style="margin-top: 14px; display: flex; align-items: center; gap: 12px"><div role="img" aria-label="${pct} percent sewn" style="flex: 1; height: 14px; box-sizing: border-box; border: 2px solid ${CHALK}; padding: 2px"><div style="width: ${pct}%; height: 100%; background: #F7C548"></div></div><span style="font-size: 16px; font-weight: 700">${pct}% sewn</span></div>
<ol aria-label="Your night patches" style="list-style: none; margin: 18px 0 0; padding: 0; display: flex; justify-content: space-between; font-size: 14px; font-weight: 500">${five}</ol>
<a href="NightPatch.dc.html" style="margin-top: 18px; height: 60px; background: #F7C548; color: #10163D; font-size: 21px; font-weight: 800; text-decoration: none; display: grid; place-items: center">Sew tonight’s patch</a>
<p style="margin: 12px 0 0; font-size: 15px; line-height: 1.35; font-weight: 500; text-align: center; text-wrap: balance">Missed a night? The buttons come back next December.</p>
</div>
</main>
${nav('event',CHALK,'#10163D')}`)));
// ---------- Tin
const groups=['Hedgerow','Longest Night','Haberdashery'];
const cloth=[['Indigo','Dots','dot'],['Indigo','Moons','moon'],['Madder','Twill','dia'],['Madder','Berries','berry'],['Weld','Stitches','cross'],['Weld','Scales','scale'],['Blush','Gingham','check'],['Blush','Petals','petal'],['Sky','Ticking','str'],['Sky','Rain','rain']];
const pat={dot:['rgba(255,255,255,.5)','<circle cx="4" cy="4" r="2" fill="X"/><circle cx="12" cy="12" r="2" fill="X"/>'],moon:['rgba(255,255,255,.65)','<path d="M9 3a5 5 0 1 0 4 8a6 6 0 0 1-4-8z" fill="X"/>'],dia:['rgba(255,255,255,.34)','<path d="M-4 12 12-4M4 20 20 4" stroke="X" stroke-width="2.4"/>'],berry:['rgba(255,255,255,.6)','<circle cx="5" cy="6" r="2.2" fill="X"/><circle cx="9.5" cy="5" r="2.2" fill="X"/><circle cx="7.5" cy="9.5" r="2.2" fill="X"/>'],cross:['rgba(23,30,82,.45)','<path d="M4 1v6M1 4h6M12 9v6M9 12h6" stroke="X" stroke-width="1.6"/>'],scale:['rgba(23,30,82,.4)','<path d="M0 0a8 8 0 0 0 16 0M-8 8a8 8 0 0 0 16 0a8 8 0 0 0 16 0" fill="none" stroke="X" stroke-width="1.6"/>'],check:['rgba(201,53,34,.28)','<path d="M0 4h16M4 0v16" stroke="X" stroke-width="8"/>'],petal:['rgba(201,53,34,.6)','<path d="M8 2q4 3 0 6q-4-3 0-6zM8 8q4 3 0 6q-4-3 0-6zM2 8q3-4 6 0q-3 4-6 0zM8 8q3-4 6 0q-3 4-6 0z" fill="X"/>'],str:['rgba(255,255,255,.55)','<path d="M4 0v16M12 0v16" stroke="X" stroke-width="2.4"/>'],rain:['rgba(23,30,82,.5)','<path d="M4 1v6M12 9v6" stroke="X" stroke-width="2" stroke-linecap="round"/>']};
const defs=Object.entries(pat).map(([k,[c,s]])=>`<pattern id="c-${k}" width="16" height="16" patternUnits="userSpaceOnUse">${s.replaceAll('X',c)}</pattern>`).join('');
const own=B.L.filter(b=>b.own).length;
const btn=`<svg aria-hidden="true" viewBox="0 0 64 68" style="display: block; width: 100%; height: 100%"><path d="{{ b.d }}" fill="{{ b.k }}" transform="translate(0 4)"/><path d="{{ b.d }}" fill="{{ b.c }}"/><path d="{{ b.x }}" fill="{{ b.k }}"/><path d="{{ b.d }}" fill="none" stroke="#fff" stroke-opacity="{{ b.g }}" stroke-width="2" transform="translate(5.8 5.8) scale(.82)"/><path d="{{ b.h }}" stroke="{{ b.k }}" stroke-width="6.5" stroke-linecap="round"/><path d="{{ b.e }}" fill="none" stroke="${INK}" stroke-width="2" stroke-dasharray="4 4"/></svg>`;
save('Tin.dc.html',page('Button tin',root('#F5BE2E',INK,`<main>
<svg aria-hidden="true" width="0" height="0" style="position: absolute"><defs>${defs}</defs></svg>
<div role="group" aria-label="Collection" style="position: absolute; left: 20px; top: 48px; display: flex; gap: 22px"><button aria-pressed="{{ isB }}" onClick="{{ goB }}" style="height: 44px; padding: 0; border: 0; border-bottom: {{ ub }}; background: none; color: ${INK}; font-size: 20px; font-weight: 800; cursor: pointer">Buttons</button><button aria-pressed="{{ isC }}" onClick="{{ goC }}" style="height: 44px; padding: 0; border: 0; border-bottom: {{ uc }}; background: none; color: ${INK}; font-size: 20px; font-weight: 800; cursor: pointer">Cloth</button></div>
<sc-if value="{{ isB }}" hint-placeholder-val="{{ true }}">
<section aria-live="polite" style="position: absolute; left: 20px; right: 0; top: 108px; height: 190px">
<sc-for list="{{ hero }}" as="b" hint-placeholder-count="1"><div style="position: absolute; right: -14px; top: -22px; width: 206px; height: 206px">${btn}</div>
<div style="position: absolute; left: 0; top: 6px; width: 172px"><h1 style="margin: 0; font-size: 38px; line-height: .95; font-weight: 900; letter-spacing: -0.03em">{{ b.name }}</h1><p style="margin: 10px 0 0; font-size: 17px; line-height: 1.3; font-weight: 600; text-wrap: pretty">{{ b.how }}</p><p style="margin: 8px 0 0; font-size: 15px; font-weight: 500">{{ b.st }}</p></div></sc-for>
</section>
<div style="position: absolute; left: 20px; right: 20px; top: 312px; display: flex; flex-direction: column; gap: 22px">
<sc-for list="{{ sets }}" as="s" hint-placeholder-count="3"><section><div style="display: flex; justify-content: space-between; font-size: 17px; font-weight: 800; padding-bottom: 5px; border-bottom: 2px dashed ${INK}"><h2 style="margin: 0; font-size: 17px; font-weight: 800">{{ s.n }}</h2><span>{{ s.q }}</span></div>
<div style="margin-top: 12px; display: grid; grid-template-columns: repeat(6, minmax(0, 1fr)); gap: 8px"><sc-for list="{{ s.items }}" as="b" hint-placeholder-count="5"><button aria-label="{{ b.al }}" aria-pressed="{{ b.on }}" onClick="{{ b.pick }}" style="height: 58px; min-width: 0; padding: 0 0 4px; border: 0; border-bottom: {{ b.ul }}; background: none; cursor: pointer">${btn}</button></sc-for></div></section></sc-for>
</div>
<p style="position: absolute; left: 20px; right: 20px; bottom: 100px; margin: 0; font-size: 15px; line-height: 1.3; font-weight: 600">You earn every button by playing. None are sold, and there are no mystery boxes.</p>
</sc-if>
<sc-if value="{{ isC }}" hint-placeholder-val="{{ false }}">
<h1 style="position: absolute; left: 20px; right: 20px; top: 112px; margin: 0; font-size: 38px; line-height: .98; font-weight: 900; letter-spacing: -0.03em">Pick the cloth you dye with</h1>
<div style="position: absolute; left: 20px; right: 20px; top: 208px; display: flex; flex-direction: column; gap: 12px"><sc-for list="{{ cloth }}" as="r" hint-placeholder-count="5"><div style="display: grid; grid-template-columns: 74px 1fr 1fr; gap: 12px; align-items: center"><h2 style="margin: 0; font-size: 18px; font-weight: 800">{{ r.n }}</h2><sc-for list="{{ r.o }}" as="c" hint-placeholder-count="2"><button aria-pressed="{{ c.on }}" onClick="{{ c.pick }}" style="padding: 0; border: 0; background: none; color: ${INK}; cursor: pointer; display: flex; flex-direction: column; gap: 3px; text-align: left; font-size: 15px; font-weight: {{ c.w }}"><svg aria-hidden="true" viewBox="0 0 126 66" style="display: block; width: 126px; height: 66px; clip-path: ${pink(126,66,9)}"><rect width="126" height="66" fill="{{ c.c }}"/><rect width="126" height="66" fill="{{ c.f }}"/></svg><span>{{ c.t }}</span></button></sc-for></div></sc-for></div>
</sc-if>
</main>
${nav('tin',INK,'#F5BE2E')}`),`const L=${JSON.stringify(B.L.map(({set,name,d,c,k,h,how,own,x})=>({set,name,d,c,k,h:B.holes(h),how,own,x})))};
const SETS=${JSON.stringify(groups)};
const CLOTH=${JSON.stringify(DY.map(d=>({n:d.n,c:d.c,o:cloth.filter(x=>x[0]===d.n).map(x=>[x[1],x[2]])})))};
class Component extends DCLogic {
state={tab:'b',sel:'Acorn',use:{Indigo:0,Madder:0,Weld:1,Blush:0,Sky:1}};
renderVals(){const s=this.state;
const view=b=>({...b,k:b.own?b.k:'none',c:b.own?b.c:'none',g:b.own&&!b.x?.45:0,x:b.own&&b.x||'M0 0',h:b.own?b.h:'M0 0',e:b.own?'M0 0':b.d,al:b.name+(b.own?', in your tin':', still to find'),on:s.sel===b.name,ul:s.sel===b.name?'3px solid ${INK}':'3px solid transparent',st:b.own?'In your tin':'Still to find',pick:()=>this.setState({sel:b.name})});
return{isB:s.tab==='b',isC:s.tab==='c',goB:()=>this.setState({tab:'b'}),goC:()=>this.setState({tab:'c'}),ub:s.tab==='b'?'4px solid ${INK}':'4px solid transparent',uc:s.tab==='c'?'4px solid ${INK}':'4px solid transparent',
hero:L.filter(b=>b.name===s.sel).map(view),
sets:SETS.map(n=>{const it=L.filter(b=>b.set===n);return{n,q:it.filter(b=>b.own).length+' of '+it.length,items:it.map(view)}}),
cloth:CLOTH.map(r=>({n:r.n,o:r.o.map(([t,f],i)=>({c:r.c,f:'url(#c-'+f+')',on:s.use[r.n]===i,w:s.use[r.n]===i?800:500,t:s.use[r.n]===i?t+', in use':t,pick:()=>this.setState({use:{...s.use,[r.n]:i}})}))}))};
}
}`));
