// collectable buttons: outline path in a 64 box + colours + holes
const r=n=>+n.toFixed(1),P=(n,f)=>'M'+Array.from({length:n},(_,i)=>{const a=i/n*2*Math.PI-Math.PI/2,R=f(i,a);return r(32+R*Math.cos(a))+' '+r(32+R*Math.sin(a))}).join('L')+'z';
const S={round:'M4 32a28 28 0 1 0 56 0a28 28 0 1 0-56 0z',scallop:P(96,(i,a)=>25.5+2.8*Math.cos(a*10)),flower:P(96,(i,a)=>22+7*Math.abs(Math.cos(a*3))),star:P(10,i=>i%2?15:30),hex:P(6,()=>29),square:'M12 6h40q6 0 6 6v40q0 6-6 6H12q-6 0-6-6V12q0-6 6-6z',
 leaf:'M32 3C52 14 58 34 32 61C6 34 12 14 32 3z',acorn:'M29 3h6v7c16 1 25 9 25 19c0 3-2 5-5 5c-1 14-11 22-23 27c-12-5-22-13-23-27c-3 0-5-2-5-5c0-10 9-18 25-19z',moon:'M42 5a28 28 0 1 0 17 37a23 23 0 0 1-17-37z',lantern:'M24 4h16v7h6l8 10v24l-8 10h-6v5H24v-5h-6l-8-10V21l8-10h6z',house:'M32 4 60 28v30H4V28z',drop:'M32 3C44 20 54 29 54 40a22 22 0 0 1-44 0C10 29 20 20 32 3z',toggle:'M18 14h28a18 18 0 0 1 0 36H18a18 18 0 0 1 0-36z',diamond:'M32 3 61 32 32 61 3 32z'};
const h4=(x=32,y=32,d=6)=>[[x-d,y-d],[x+d,y-d],[x-d,y+d],[x+d,y+d]],h2=(x=32,y=32,d=7)=>[[x-d,y],[x+d,y]];
const L=[
['Hedgerow','Acorn','acorn','#A8501F','#6E3110',h4(32,46,4.6),'A perfect finish on 23 December.',1],
['Hedgerow','Bramble','scallop','#5B2A6E','#37154A',h4(),'Finish 5 daily patches.',1],
['Hedgerow','Beech leaf','leaf','#2F7D5B','#1A5139',h2(32,32,6),'Fill a whole week.',1],
['Hedgerow','Dog rose','flower','#F2A3B8','#C6627F',h4(32,32,5),'Finish on blush 10 times.',1],
['Hedgerow','Raindrop','drop','#4E8FD0','#2B629B',h2(32,40,6),'Solve a daily with no undo.',1],
['Hedgerow','Hive','hex','#E08A1E','#A65D08',h4(),'Fill a month without a gap.',0],
['Longest Night','Lantern','lantern','#D9412B','#8F2212',h4(32,33,6),'A perfect finish on Night patch 3.',0],
['Longest Night','Moon','moon','#F7F1DC','#B9AE86',h2(22,36,5),'Finish your first night patch.',1],
['Longest Night','Pole star','star','#27348B','#121B57',h2(32,33,5),'Finish two night patches.',1],
['Longest Night','Home','house','#7DB4E8','#3D78B0',h4(32,40,6),'Finish all five night patches.',0],
['Longest Night','Frost','diamond','#EAF0F8','#94A8C6',h4(),'When everyone finishes the night quilt.',0],
['Haberdashery','Shirt','round','#F6F7FB','#A3ABC4',h4(),'Finish your first patch.',1],
['Haberdashery','Duffel','toggle','#8A4B22','#5B2D10',h2(32,32,12),'Finish 25 patches.',1],
['Haberdashery','Sampler','square','#C93522','#85190B',h4(),'Finish on every dye once.',1],
['Haberdashery','Coat','round','#171E52','#050A2B',h4(32,32,7),'Finish 100 patches.',0]
].map(([set,name,s,c,k,h,how,own])=>({set,name,d:S[s],c,k,h,how,own:!!own}));
L.forEach(b=>b.x=b.name==='Acorn'?'M29 3h6v7c16 1 25 9 25 19c0 3-2 5-5 5H9c-3 0-5-2-5-5c0-10 9-18 25-19z':'');
const holes=h=>h.map(([x,y])=>`M${x} ${y}h.01`).join('');
const svg=(name,size)=>{const b=L.find(x=>x.name===name);return `<svg aria-hidden="true" viewBox="0 0 64 68" style="display: block; flex: none; width: ${size}px; height: ${size}px"><path d="${b.d}" fill="${b.k}" transform="translate(0 4)"/><path d="${b.d}" fill="${b.c}"/>${b.x?`<path d="${b.x}" fill="${b.k}"/>`:'<path d="'+b.d+'" fill="none" stroke="#fff" stroke-opacity=".45" stroke-width="2" transform="translate(5.8 5.8) scale(.82)"/>'}<path d="${holes(b.h)}" stroke="${b.k}" stroke-width="6.5" stroke-linecap="round"/></svg>`};
module.exports={L,S,svg,holes};
