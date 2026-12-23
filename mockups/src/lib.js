const fs=require('fs'),path=require('path');
const ROOT=path.join(__dirname,'..','screens');
const INK='#171E52',CHALK='#F6F7FB';
const DY=[{n:'Indigo',c:'#27348B',t:CHALK},{n:'Madder',c:'#C93522',t:CHALK},{n:'Weld',c:'#F5BE2E',t:INK},{n:'Blush',c:'#F2A3B8',t:INK},{n:'Sky',c:'#7DB4E8',t:INK}];
const c4=JSON.parse(fs.readFileSync(__dirname+'/c4.json')),c5=JSON.parse(fs.readFileSync(__dirname+'/c5.json'));
const r2=n=>+n.toFixed(2);
const tri=(N,d,i,s=1)=>{const q=i>>1,x=r2(q%N*s),y=r2((q/N|0)*s),k=i&1;s=r2(s);return d[q]?(k?`M${x} ${y}v${s}h${s}z`:`M${x} ${y}h${s}v${s}z`):(k?`M${r2(x+s)} ${y}v${s}h-${s}z`:`M${x} ${y}h${s}l-${s} ${s}z`)};
// merged path per colour; whole squares collapse
const merged=(p,k)=>{let o='';for(let q=0;q<p.N*p.N;q++){const x=q%p.N,y=q/p.N|0,a=p.col[q*2]===k,b=p.col[q*2+1]===k;if(a&&b){let w=1;o+=`M${x} ${y}h1v1h-1z`}else if(a)o+=tri(p.N,p.diag,q*2);else if(b)o+=tri(p.N,p.diag,q*2+1)}return o};
const quilt=(p,size,pal=DY.map(d=>d.c),extra='')=>`<svg aria-hidden="true" viewBox="0 0 ${p.N} ${p.N}" style="display: block; width: ${size}; height: ${size}; ${extra}">${[...new Set(p.col)].sort().map(k=>`<path d="${merged(p,k)}" fill="${pal[k]}" stroke="${pal[k]}" stroke-width=".03"/>`).join('')}</svg>`;
const ico={
 today:'<path d="M4 4h16v16H4z"/><path d="M4 20 20 4"/>',quilt:'<path d="M4 4h16v16H4zM4 9.3h16M4 14.6h16M9.3 4v16M14.6 4v16"/>',
 event:'<path d="M19.5 14.5A8 8 0 0 1 9.5 4.5a8 8 0 1 0 10 10z"/>',tin:'<circle cx="12" cy="12" r="8.4"/><path d="M9.4 9.4h.01M14.6 9.4h.01M9.4 14.6h.01M14.6 14.6h.01" stroke-width="2.8"/>',
 back:'<path d="M15 5l-7 7 7 7"/>',next:'<path d="M9 5l7 7-7 7"/>',undo:'<path d="M8 5 4 9l4 4"/><path d="M4 9h10a5.5 5.5 0 0 1 0 11H9"/>',nudge:'<path d="M5 19 16 8"/><path d="M14 6l4 4 2.5-2.5-4-4z"/><path d="M5 12v-.01M9 6v-.01M18 16v-.01"/>',again:'<path d="M19 12a7 7 0 1 1-2.2-5.1"/><path d="M19 4v4h-4"/>',
 sound:'<path d="M5 7h9M18 7h1M5 17h1M10 17h9"/><circle cx="16" cy="7" r="2"/><circle cx="8" cy="17" r="2"/>',print:'<path d="M4 4h16v16H4z"/><path d="M8.5 8.5h.01M15.5 8.5h.01M12 12h.01M8.5 15.5h.01M15.5 15.5h.01" stroke-width="2.6"/>',share:'<path d="M12 15V4M8 7.5 12 4l4 3.5"/><path d="M6 12v7.5h12V12"/>'};
const icon=(k,s=24)=>`<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="display: block; width: ${s}px; height: ${s}px">${ico[k]}</svg>`;
const nav=(on,fg=INK,bg=CHALK)=>{const T=[['today','Today','Main'],['quilt','Quilt','Quilt'],['event','Event','Event'],['tin','Tin','Tin']];
 return `<nav aria-label="Main" style="position: absolute; left: 0; right: 0; bottom: 0; height: 84px; box-sizing: border-box; padding: 8px 20px 0; border-top: 2px dashed ${fg}; display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 8px">${T.map(([k,l,f])=>`<a href="${f}.dc.html"${k===on?' aria-current="page"':''} style="height: 56px; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 3px; font-size: 13px; font-weight: 700; text-decoration: none; ${k===on?`background: ${fg}; color: ${bg}`:`color: ${fg}`}">${icon(k,22)}${l}</a>`).join('')}</nav>`};
const pink=(w,h,t)=>{const nx=Math.round(w/t),ny=Math.round(h/t),P=[];const X=w/nx,Y=h/ny,d=t*.55;for(let i=0;i<nx;i++){P.push([i*X,0+d],[(i+.5)*X,0])}for(let i=0;i<ny;i++){P.push([w-d,i*Y+d*(i==0)],[w,(i+.5)*Y])}for(let i=nx;i>0;i--){P.push([i*X,h-d],[(i-.5)*X,h])}for(let i=ny;i>0;i--){P.push([d,i*Y-d*(i==ny)],[0,(i-.5)*Y])}return `polygon(${P.map(([x,y])=>`${r2(x)}px ${r2(y)}px`).join(', ')})`};
const page=(title,body,js='class Component extends DCLogic {\nrenderVals() { return {}; }\n}',css='')=>`<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<title>${title}</title>
<script src="./support.js"></script>
</head>
<body>
<x-dc>
<helmet>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Gabarito:wght@400..900&display=swap">
<style>
body{margin:0}
a{color:${INK}}a:hover{color:${INK}}
button{font-family:inherit}
button:focus-visible,a:focus-visible{outline:3px solid currentColor;outline-offset:2px}
${css}</style>
</helmet>
${body}
</x-dc>
<script type="text/x-dc" data-dc-script data-props='{"$preview":{"width":390,"height":844}}'>
${js}
</script>
</body>
</html>
`;
const root=(bg,fg,inner)=>`<div style="position: relative; width: 390px; height: 844px; box-sizing: border-box; overflow: hidden; background: ${bg}; color: ${fg}; font-family: Gabarito, 'Trebuchet MS', sans-serif; line-height: 1.25">\n${inner}\n</div>`;
const save=(f,s)=>{fs.writeFileSync(path.join(ROOT,f),s);console.log(f,s.length)};
module.exports={fs,INK,CHALK,DY,c4,c5,tri,merged,quilt,icon,nav,pink,page,root,save,r2,ROOT};
