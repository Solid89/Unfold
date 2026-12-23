const {INK,CHALK,DY,c4,c5,merged,icon,pink,page,root,save,r2}=require('./lib.js');const E=require('./engine.js');const B=require('./buttons.js');
const PR=(id,k)=>({dot:'<circle cx="3" cy="3" r="1.5"/><circle cx="9" cy="9" r="1.5"/>',dia:'<path d="M-3 9 9 -3M3 15 15 3M-3 21" stroke-width="1.6"/>',cross:'<path d="M3 1v4M1 3h4M9 7v4M7 9h4" stroke-width="1.3"/>',check:'<path d="M0 3h12M3 0v12" stroke-width="2.4"/>',str:'<path d="M3 0v12M9 0v12" stroke-width="1.8"/>'}[k[0]].replace(/^/,`<pattern id="pr${id}" width="12" height="12" patternUnits="userSpaceOnUse"><g fill="${k[0]==='dot'?k[1]:'none'}" stroke="${k[0]==='dot'?'none':k[1]}">`)+'</g></pattern>');
function make(o){const p=o.p,D=o.dyes,v=E.solve(p.N,p.diag,p.col,o.links,7);if(v.par!==o.par)throw Error('par '+v.par);
 // replay solution, check it finishes
 const A=E.nbrs(p.N,p.diag);let col=p.col.slice();const seq=v.path.map(x=>x[1]);
 for(const[t,z]of v.path){const g=E.regions(A,col),G=new Set([g.id[t]]);for(let k=0;k<4;k++)for(const[a,b]of o.links){if(G.has(g.id[a]))G.add(g.id[b]);if(G.has(g.id[b]))G.add(g.id[a])}col=col.map((c,i)=>G.has(g.id[i])?z:c)}
 if(new Set(col).size!==1)throw Error('path');
 console.log(o.file,'par',v.par,'solution',v.path.map(([t,z])=>`${t}>${D[z].n}`).join(' '));
 const bg=o.bg,fg=o.fg;
 const body=`<sc-if value="{{ playing }}" hint-placeholder-val="{{ ${!o.sewn} }}">
${root(bg,fg,`<header style="position: absolute; left: 10px; right: 10px; top: 44px; height: 44px; display: grid; grid-template-columns: 44px 1fr 44px; align-items: center">
<a href="${o.back}.dc.html" aria-label="Back" style="width: 44px; height: 44px; display: grid; place-items: center; color: ${fg}">${icon('back')}</a>
<h1 style="margin: 0; text-align: center; font-size: 20px; font-weight: 800">${o.title}</h1>
<button aria-label="Fabric prints on the dyes" aria-pressed="{{ prints }}" onClick="{{ togglePrints }}" style="width: 44px; height: 44px; padding: 0; border: 0; background: none; color: ${fg}; display: grid; place-items: center; cursor: pointer">${icon('print')}</button>
</header>
<div style="position: absolute; left: 20px; right: 20px; top: 100px; height: 36px; display: flex; align-items: center; justify-content: space-between; gap: 14px">
<div style="flex: 1; display: flex; gap: 5px"><sc-for list="{{ slots }}" as="s" hint-placeholder-count="${o.par}"><span style="flex: 1; max-width: 34px; height: 34px; box-sizing: border-box; background: {{ s.c }}; border: {{ s.b }}"></span></sc-for></div>
<p style="margin: 0; flex: none; font-size: 17px; font-weight: 700">{{ count }}</p>
</div>
<div style="position: absolute; left: 0; top: 152px; width: 390px; height: 390px">
<svg role="img" aria-label="Quilt board, 8 by 8 blocks" viewBox="0 0 390 390" style="display: block; width: 390px; height: 390px">
<defs>${D.map((d,i)=>PR(i,d.p)).join('')}<pattern id="weave" width="4" height="4" patternUnits="userSpaceOnUse"><path d="M0 .5h2M2 2.5h2" stroke="#fff" stroke-opacity=".13"/><path d="M0 1.5h2M2 3.5h2" stroke="#000" stroke-opacity=".08"/></pattern></defs>
<sc-for list="{{ tris }}" as="t" hint-placeholder-count="0"><path d="{{ t.d }}" stroke-width=".8" style="fill: {{ t.c }}; stroke: {{ t.c }}; transition: {{ t.tr }}"/></sc-for>
<sc-for list="{{ cloth }}" as="q" hint-placeholder-count="0"><path d="{{ q.d }}" fill="{{ q.f }}"/></sc-for>
<rect width="390" height="390" fill="url(#weave)"/>
<path d="{{ seams }}" fill="none" stroke="#fff" stroke-opacity=".5" stroke-width="1.5" stroke-dasharray="5 4.75"/>
<sc-for list="{{ sew }}" as="w" hint-placeholder-count="0"><path class="sew" d="{{ w.d }}" fill="none" stroke="{{ thread }}" stroke-width="2.4" stroke-dasharray="6 3.75" stroke-linecap="round" style="animation-delay: {{ w.dl }}"/></sc-for>
${o.links.length?`<path d="{{ gold }}" fill="none" stroke="#10163D" stroke-width="8" stroke-linecap="round"/><path d="{{ gold }}" fill="none" stroke="#FFD96B" stroke-width="4" stroke-dasharray="11 7" stroke-linecap="round"/><sc-for list="{{ pins }}" as="g" hint-placeholder-count="0"><g transform="{{ g.at }}"><circle r="12" fill="#10163D"/><circle r="10" fill="#FFD96B"/><path d="M-3-3h.01M3-3h.01M-3 3h.01M3 3h.01" stroke="#10163D" stroke-width="3" stroke-linecap="round"/></g></sc-for>`:''}
<path d="{{ ring }}" fill="none" stroke="#10163D" stroke-width="8" stroke-linejoin="round" stroke-linecap="round"/><path d="{{ ring }}" fill="none" stroke="#fff" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"/>
</svg>
<sc-for list="{{ hits }}" as="h" hint-placeholder-count="0"><button aria-label="{{ h.l }}" onClick="{{ h.tap }}" onFocus="{{ h.focus }}" onBlur="{{ blur }}" style="position: absolute; left: 0; top: 0; width: 390px; height: 390px; padding: 0; border: 0; background: transparent; cursor: pointer; -webkit-tap-highlight-color: transparent; clip-path: {{ h.clip }}"></button></sc-for>
</div>
<p role="status" style="position: absolute; left: 20px; right: 20px; top: 556px; margin: 0; font-size: 17px; line-height: 1.3; font-weight: 600; text-wrap: balance; text-align: center">{{ msg }}</p>
<sc-if value="{{ open }}" hint-placeholder-val="{{ true }}">
<div style="position: absolute; left: 20px; right: 20px; top: 628px; display: flex; justify-content: center; gap: 10px"><sc-for list="{{ dyes }}" as="d" hint-placeholder-count="${D.length}"><button aria-pressed="{{ d.on }}" onClick="{{ d.pick }}" style="width: 62px; padding: 0; border: 0; background: none; color: ${fg}; cursor: pointer; display: flex; flex-direction: column; align-items: center; gap: 6px; font-size: 14px; font-weight: {{ d.w }}; transform: {{ d.y }}"><svg aria-hidden="true" viewBox="0 0 62 62" style="display: block; width: 62px; height: 62px; clip-path: ${pink(62,62,8)}"><rect width="62" height="62" fill="{{ d.c }}"/><rect width="62" height="62" fill="{{ d.f }}"/></svg><span style="padding-bottom: 2px; border-bottom: {{ d.u }}">{{ d.n }}</span></button></sc-for></div>
<div style="position: absolute; left: 20px; right: 20px; top: 744px; display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 10px">
${[['undo','Undo'],['nudge','Nudge'],['again','Restart']].map(([k,l])=>`<button onClick="{{ ${k} }}" style="height: 52px; padding: 0; border: 2px dashed ${fg}; background: none; color: ${fg}; font-size: 17px; font-weight: 700; display: flex; align-items: center; justify-content: center; gap: 7px; cursor: pointer">${icon(k,21)}${l}</button>`).join('\n')}
</div>
</sc-if>
<sc-if value="{{ done }}" hint-placeholder-val="{{ false }}"><button onClick="{{ finish }}" style="position: absolute; left: 20px; right: 20px; top: 636px; height: 64px; border: 0; background: ${fg}; color: ${bg}; font-size: 21px; font-weight: 800; cursor: pointer">See your finished patch</button></sc-if>`)}
</sc-if>
<sc-if value="{{ sewn }}" hint-placeholder-val="{{ ${!!o.sewn} }}">
${root('{{ ground }}','{{ ink }}',`<a href="${o.back}.dc.html" aria-label="Close" style="position: absolute; left: 10px; top: 44px; width: 44px; height: 44px; display: grid; place-items: center; color: {{ ink }}">${icon('back')}</a>
<main style="position: absolute; left: 20px; right: 20px; top: 98px; display: flex; flex-direction: column">
<h1 style="margin: 0; font-size: 76px; line-height: .95; font-weight: 900; letter-spacing: -0.035em">{{ cheer }}</h1>
<p style="margin: 8px 0 0; font-size: 18px; font-weight: 600">{{ verdict }}</p>
<div style="margin-top: 20px; display: flex; justify-content: space-between; height: 296px">
<div style="width: 296px; height: 296px; box-sizing: border-box; padding: 12px; border: 3px dashed {{ ink }}"><svg role="img" aria-label="The finished patch" viewBox="0 0 8 8" style="display: block; width: 100%; height: 100%">${[...new Set(p.col)].sort().map(k=>`<path d="${merged(p,k)}" fill="${D[k].c}" stroke="${D[k].c}" stroke-width=".03"/>`).join('')}</svg></div>
<div role="img" aria-label="The dyes you used, in order" style="width: 40px; display: flex; flex-direction: column; gap: 6px"><sc-for list="{{ used }}" as="u" hint-placeholder-count="${o.par}"><span style="flex: 1; max-height: 54px; box-sizing: border-box; background: {{ u.c }}; border: 2px solid {{ ink }}"></span></sc-for></div>
</div>
<sc-if value="{{ perfect }}" hint-placeholder-val="{{ true }}"><a href="Tin.dc.html" style="margin-top: 20px; height: 68px; display: flex; align-items: center; gap: 14px; color: {{ ink }}; text-decoration: none">${B.svg(o.button,68)}<span style="flex: 1; display: flex; flex-direction: column"><strong style="font-size: 20px; font-weight: 800">New button: ${o.button}</strong><span style="font-size: 16px; font-weight: 500">It’s in your tin.</span></span>${icon('next',22)}</a></sc-if>
<sc-if value="{{ imperfect }}" hint-placeholder-val="{{ false }}"><button onClick="{{ retry }}" style="margin-top: 20px; height: 68px; padding: 0; border: 0; background: none; color: {{ ink }}; text-align: left; font-size: 17px; line-height: 1.3; font-weight: 600; cursor: pointer">The ${o.button} button is waiting for a ${o.par}-dip finish. <u>Try again</u></button></sc-if>
<a href="${o.cta[1]}.dc.html" style="margin-top: 20px; height: 58px; background: {{ ink }}; color: {{ ground }}; font-size: 20px; font-weight: 800; text-decoration: none; display: grid; place-items: center">${o.cta[0]}</a>
<button onClick="{{ share }}" style="margin-top: 10px; height: 54px; border: 2px dashed {{ ink }}; background: none; color: {{ ink }}; font-size: 18px; font-weight: 700; display: flex; align-items: center; justify-content: center; gap: 8px; cursor: pointer">${icon('share',21)}{{ shareLabel }}</button>
</main>`)}
</sc-if>`;
 const js=`const N=8,U=48.75,PAR=${o.par},LINKS=${JSON.stringify(o.links)};
const DIAG='${p.diag.join('')}'.split('').map(Number),START='${p.col.join('')}'.split('').map(Number);
const DY=${JSON.stringify(D.map(({n,c,t})=>({n,c,t})))};
${E.nbrs}
${E.regions}
${E.solve}
const ADJ=nbrs(N,DIAG);
const T=START.map((_,i)=>{const q=i>>1,x=q%N*U,y=(q/N|0)*U,k=i&1,e=x+U,f=y+U;const P=DIAG[q]?(k?[[x,y],[x,f],[e,f]]:[[x,y],[e,y],[e,f]]):(k?[[e,y],[e,f],[x,f]]:[[x,y],[e,y],[x,f]]);return{P,d:'M'+P.map(a=>a.join(' ')).join('L')+'z',m:[(P[0][0]+P[1][0]+P[2][0])/3,(P[0][1]+P[1][1]+P[2][1])/3]}});
const SEG=[];T.forEach((t,a)=>{for(let i=0;i<3;i++){const p=t.P[i],q=t.P[(i+1)%3];const has=n=>T[n].P.some(r=>r[0]===p[0]&&r[1]===p[1])&&T[n].P.some(r=>r[0]===q[0]&&r[1]===q[1]);const b=ADJ[a].find(has);if(b===undefined||a<b)SEG.push({a,b:b===undefined?-1:b,d:'M'+p.join(' ')+'L'+q.join(' '),r:Math.hypot((p[0]+q[0])/2-195,(p[1]+q[1])/2-195)})}});
const SEAM=SEG.filter(s=>s.b>=0&&START[s.a]!==START[s.b]);
const SEAMS=SEAM.map(s=>s.d).join('');
const calm=()=>window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const group=(g,r)=>{const G=new Set([r]);for(let k=0;k<=LINKS.length;k++)for(const[a,b]of LINKS){if(G.has(g.id[a]))G.add(g.id[b]);if(G.has(g.id[b]))G.add(g.id[a])}return G};
const HELLO=${JSON.stringify(o.hello)};
const FRESH={col:START,dye:${o.dye||0},dips:[],hist:[],dl:{},msg:HELLO,ring:-1,view:'play',shared:false};
class Component extends DCLogic {
state={...FRESH,prints:true${o.sewn?`,col:START.map(()=>${seq[seq.length-1]}),dips:${JSON.stringify(seq)},view:'sewn'`:''}};
componentWillUnmount(){clearTimeout(this.tm)}
dip(t){const s=this.state,z=s.dye,g=regions(ADJ,s.col),G=group(g,g.id[t]);
if([...G].every(r=>g.R[r].c===z)){this.setState({msg:'That patch is already '+DY[z].n.toLowerCase()+'. Pick another dye.',ring:-1});return}
const at={[t]:0},q=[t];for(const u of q){for(const n of ADJ[u])if(g.id[n]===g.id[u]&&at[n]===undefined){at[n]=at[u]+1;q.push(n)}for(const[a,b]of LINKS)for(const[m,o]of[[a,b],[b,a]])if(g.id[m]===g.id[u]&&!q.some(w=>g.id[w]===g.id[o])){at[o]=at[u]+3;q.push(o)}}
const col=s.col.map((c,i)=>G.has(g.id[i])?z:c),left=new Set(col).size,n=s.dips.length+1,far=Math.max(...Object.values(at)),still=calm();
const dl={};if(!still)for(const k in at)dl[k]=at[k]*30;
this.setState({col,dl,dips:[...s.dips,z],hist:[...s.hist,s.col],ring:-1,msg:left===1?(n<=PAR?'One color in '+n+' dips. Nobody can beat that.':'One color in '+n+' dips. The best is '+PAR+'.'):left+' colors left.'});
clearTimeout(this.tm);if(!still)this.tm=setTimeout(()=>this.setState({dl:{}}),far*30+260)}
where(e,r,g){const b=e.currentTarget.getBoundingClientRect();if(!e.detail||!b.width)return g.R[r].t[0];const x=(e.clientX-b.left)/b.width*390,y=(e.clientY-b.top)/b.height*390;let best=g.R[r].t[0],bd=1e9;for(const t of g.R[r].t){const d=Math.hypot(T[t].m[0]-x,T[t].m[1]-y);if(d<bd){bd=d;best=t}}return best}
renderVals(){const s=this.state,g=regions(ADJ,s.col),solved=g.R.length===1,wet=Object.keys(s.dl).length>0,end=DY[s.dips[s.dips.length-1]??0],n=s.dips.length;
const outline=r=>{const G=group(g,r);return SEG.filter(k=>G.has(g.id[k.a])!==(k.b>=0&&G.has(g.id[k.b]))).map(k=>k.d).join('')};
return{
playing:s.view==='play',sewn:s.view==='sewn',open:!solved,done:solved,
slots:Array.from({length:Math.max(PAR,n)},(_,i)=>i<n?{c:DY[s.dips[i]].c,b:'2px solid ${fg}'}:{c:'transparent',b:'2px dashed ${fg}'}),
count:n?n+(n===1?' dip':' dips')+', best '+PAR:'Best is '+PAR,
tris:T.map((t,i)=>({d:t.d,c:DY[s.col[i]].c,tr:s.dl[i]===undefined?'none':'fill .2s ease-out '+s.dl[i]+'ms, stroke .2s ease-out '+s.dl[i]+'ms'})),
cloth:s.prints?DY.map((_,k)=>({f:'url(#pr'+k+')',d:T.filter((t,i)=>s.col[i]===k&&s.dl[i]===undefined).map(t=>t.d).join('')||'M0 0'})):[],
seams:solved?'M0 0':SEAMS,sew:solved&&!wet?SEAM.map(k=>({d:k.d,dl:Math.round(k.r*4)+'ms'})):[],thread:end.t,
${o.links.length?`gold:solved?'M0 0':LINKS.map(([a,b])=>{const p=T[a].m,q=T[b].m;return'M'+p.join(' ')+'Q'+(q[0]-(q[0]-p[0])*.15)+' '+(p[1]+(q[1]-p[1])*.3)+' '+q.join(' ')}).join(''),
pins:solved?[]:LINKS.flat().map(t=>({at:'translate('+T[t].m.map(v=>v.toFixed(1)).join(' ')+')'})),
`:''}ring:s.ring<0||solved?'M0 0':outline(g.id[s.ring]),
hits:solved?[]:g.R.map((r,i)=>({l:DY[r.c].n+' patch, '+r.t.length+' pieces',clip:'path("'+r.t.map(t=>T[t].d).join('')+'")',tap:e=>this.dip(this.where(e,i,g)),focus:e=>{if(e.target.matches(':focus-visible'))this.setState({ring:r.t[0]})}})),
blur:()=>this.setState({ring:-1}),
msg:s.msg,prints:s.prints,togglePrints:()=>this.setState({prints:!s.prints}),
dyes:DY.map((d,k)=>({...d,on:k===s.dye,f:s.prints?'url(#pr'+k+')':'none',w:k===s.dye?800:500,y:k===s.dye?'translateY(-8px)':'none',u:k===s.dye?'3px solid ${fg}':'3px solid transparent',pick:()=>this.setState({dye:k})})),
undo:()=>n&&this.setState({col:s.hist[n-1],hist:s.hist.slice(0,-1),dips:s.dips.slice(0,-1),dl:{},ring:-1,msg:'Undone. Undo as often as you like.'}),
nudge:()=>{const v=solve(N,DIAG,s.col,LINKS,7,60000);if(!v.path||!v.path.length){this.setState({msg:'This one is tangled. Undo a dip or two, then ask again.'});return}const[t,z]=v.path[0];this.setState({ring:t,dye:z,msg:'Try '+DY[z].n.toLowerCase()+' on the outlined patch.'})},
again:()=>this.setState({...FRESH}),retry:()=>this.setState({...FRESH}),finish:()=>this.setState({view:'sewn'}),
ground:end.c,ink:end.t,used:s.dips.map(k=>({c:DY[k].c})),perfect:n<=PAR,imperfect:n>PAR,
cheer:n<=PAR?'Perfect.':n+' dips.',verdict:n<=PAR?n+' dips, the fewest possible.':'Sewn. The fewest possible is '+PAR+'.',
shareLabel:s.shared?'Result copied':'Share your result',
share:()=>{try{navigator.clipboard.writeText('${o.share} in '+n+' dips. The best is '+PAR+'.').catch(()=>{})}catch(e){}this.setState({shared:true})}
}}
}`;
 save(o.file,page(o.doc,body,js,`@keyframes sew{from{opacity:0}}
.sew{animation:sew .25s backwards}
@media (prefers-reduced-motion:reduce){.sew{animation:none}}
`))}
const dyes=DY.map((d,i)=>({...d,p:[['dot','rgba(255,255,255,.34)'],['dia','rgba(255,255,255,.2)'],['cross','rgba(23,30,82,.26)'],['check','rgba(201,53,34,.17)'],['str','rgba(255,255,255,.34)']][i]}));
const daily={p:c5[7],par:5,links:[],dyes,bg:'#EAF0F8',fg:INK,back:'Main',title:'Wednesday’s patch',hello:'Pick a dye, then tap a patch. The dye soaks through everything it touches in that color.',button:'Acorn',cta:['Add to December quilt','Quilt'],share:'Colorfast, 23 December: sewn'};
make({...daily,file:'Play.dc.html',doc:'Daily puzzle'});
make({...daily,file:'Sewn.dc.html',doc:'Puzzle finished',sewn:true});
const night=[{n:'Midnight',c:'#3B4FC4',t:CHALK,p:['dot','rgba(255,255,255,.3)']},{n:'Ember',c:'#E2613A',t:'#10163D',p:['dia','rgba(255,255,255,.24)']},{n:'Lamp',c:'#F7C548',t:'#10163D',p:['cross','rgba(23,30,82,.26)']},{n:'Frost',c:'#C5D8F6',t:'#10163D',p:['str','rgba(59,79,196,.2)']}];
make({p:c4[9],par:5,links:[[3,95]],dyes:night,dye:2,bg:'#10163D',fg:CHALK,back:'Event',title:'Night patch 3',hello:'The gold thread joins two patches. Dye one and the other changes too.',button:'Lantern',cta:['Add to the night quilt','Event'],share:'Colorfast, The Longest Night: sewn',file:'NightPatch.dc.html',doc:'Event puzzle: gold thread'});
