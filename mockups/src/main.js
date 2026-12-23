const {fs,INK,CHALK,DY,c4,c5,quilt,icon,nav,pink,page,root,save,ROOT}=require('./lib.js');
const W=['M','T','W','T','F','S','S'];const past=[c4[42],c4[35]];
const strip=W.map((l,i)=>{const box=i<2?quilt(past[i],'44px'):i===2?`<div style="width: 44px; height: 44px; box-sizing: border-box; background: ${CHALK}; border: 3px solid #C93522"></div>`:`<div style="width: 44px; height: 44px; box-sizing: border-box; border: 2px dashed ${INK}"></div>`;return `<li style="display: flex; flex-direction: column; align-items: center; gap: 5px; font-size: 14px; font-weight: ${i===2?900:600}">${box}<span>${l}</span></li>`}).join('');
save('Main.dc.html',page('Today',root('#BCD8F3',INK,`<header style="position: absolute; left: 20px; right: 10px; top: 44px; height: 44px; display: flex; align-items: center; justify-content: space-between">
<span style="font-size: 20px; font-weight: 900; letter-spacing: -0.01em">Colorfast</span>
<button aria-label="Sound and display settings" style="width: 44px; height: 44px; padding: 0; border: 0; background: none; color: ${INK}; display: grid; place-items: center; cursor: pointer">${icon('sound')}</button>
</header>
<main style="position: absolute; left: 20px; right: 20px; top: 92px; display: flex; flex-direction: column">
<h1 style="margin: 0; font-size: 41px; line-height: 1; font-weight: 900; letter-spacing: -0.025em; white-space: nowrap">Wednesday’s patch</h1>
<a href="Play.dc.html" aria-label="Open Wednesday’s patch" style="display: block; margin-top: 16px">${quilt(c5[7],'350px',undefined,'clip-path: '+pink(350,350,14))}</a>
<div style="margin-top: 20px; display: flex; align-items: center; justify-content: space-between; gap: 16px">
<p style="margin: 0; font-size: 17px; line-height: 1.3; font-weight: 600">Dye it all one color.<br>Best possible: 5 dips.</p>
<a href="Play.dc.html" style="flex: none; height: 56px; padding: 0 34px; background: #C93522; color: ${CHALK}; font-size: 21px; font-weight: 800; text-decoration: none; display: flex; align-items: center">Play</a>
</div>
<ol aria-label="This week’s patches" style="list-style: none; margin: 18px 0 0; padding: 0; display: flex; justify-content: space-between">${strip}</ol>
<a href="Event.dc.html" style="margin-top: 16px; height: 68px; box-sizing: border-box; padding: 0 16px 0 0; background: #10163D; color: ${CHALK}; text-decoration: none; display: flex; align-items: center; gap: 14px">
<svg aria-hidden="true" viewBox="0 0 3 3" style="display: block; width: 68px; height: 68px; flex: none"><path d="M0 0h3v3H0z" fill="#27348B"/><path d="M1 0h1l1 1v1l-1 1h-1l-1-1v-1z" fill="#F7E6A6"/></svg>
<span style="flex: 1; display: flex; flex-direction: column; gap: 1px"><strong style="font-size: 18px; font-weight: 800">The Longest Night</strong><span style="font-size: 15px; font-weight: 500">Event ends Sunday</span></span>
${icon('next',22)}</a>
</main>
${nav('today')}`)));
const X=i=>i*470,Y2=1204;const b=(x,y,title,i)=>({x,y,w:390,h:844,title,...(i?{is_interactive:true}:{})});
const boards={'Main.dc.html':b(X(0),0,'Today',1),'Play.dc.html':b(X(1),0,'Daily puzzle',1),'Sewn.dc.html':b(X(2),0,'Puzzle finished',1),'Quilt.dc.html':b(X(3),0,'December quilt',1),'Event.dc.html':b(X(0),Y2,'Event: The Longest Night',1),'NightPatch.dc.html':b(X(1),Y2,'Event puzzle: gold thread',1),'Tin.dc.html':b(X(2),Y2,'Button tin',1)};
const only=process.argv[2]==='first'?['Main.dc.html']:Object.keys(boards);
const at=process.env.AT||new Date().toISOString().replace(/\.\d+Z/,'Z');if(!fs.existsSync(__dirname+'/at'))fs.writeFileSync(__dirname+'/at',at);
fs.writeFileSync(ROOT+'/canvas.json',JSON.stringify({v:3,createdOnFiles:{v:1,at:fs.readFileSync(__dirname+'/at','utf8')},title:'Colorfast puzzle game mockups',launch:{view:'canvas'},pages:[],boards:Object.fromEntries(only.map(k=>[k,boards[k]])),order:only,notes:{daily:{x:0,y:-250,text:'The daily puzzle',kind:'title1',maxW:1800},...(only.length>1?{extras:{x:0,y:954,text:'Limited-time event and collectables',kind:'title1',maxW:1330}}:{})},designSystems:[]},null,1));
