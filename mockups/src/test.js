// drive the real screen logic without a browser: play the best solution, undo, over-par, nudge to the end
const fs=require('fs');for(const f of ['Play','NightPatch','Sewn']){const h=fs.readFileSync(__dirname+'/../screens/'+f+'.dc.html','utf8');const js=h.match(/data-props='[^']*'>\n([\s\S]*?)\n<\/script>/)[1];
const C=new Function('DCLogic','window','navigator',js+';return Component')(class{setState(o){Object.assign(this.state,o)}},{},{});
const c=new C();const holes=[...new Set([...h.matchAll(/\{\{ ([a-zA-Z]+)/g)].map(m=>m[1]))].filter(k=>!['true','false'].includes(k)&&!/^[a-z]$/.test(k));let v=c.renderVals();const miss=holes.filter(k=>!(k in v));
const ev={detail:0,currentTarget:{getBoundingClientRect:()=>({width:0})}};if(f==='Sewn')v.retry();let steps=[];
for(let i=0;i<9;i++){v=c.renderVals();if(v.done)break;const t0=Date.now();v.nudge();const ms=Date.now()-t0;c.dip(c.state.ring);steps.push(c.state.dips[c.state.dips.length-1]+'('+ms+'ms)')}
clearTimeout(c.tm);v=c.renderVals();const r=[v.done,v.count,v.msg];v.undo();v=c.renderVals();const u=[v.open,v.count];v.again();v=c.renderVals();v.hits[0].tap(ev);clearTimeout(c.tm);console.log(f,'missing holes:',miss.join()||'none','|',steps.join(' '),'|',r.join(' / '),'| undo:',u.join(' / '),'| after restart+tap:',c.renderVals().count,'-',c.state.msg)}
