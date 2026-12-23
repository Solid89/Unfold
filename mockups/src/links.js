const {nbrs,regions,solve}=require('./engine.js');const c4=require('./c4.json');
const N=8;const out=[];
[2,9,19,20,21,28,44,56,59,46,41,24].forEach(i=>{const p=c4[i];const g=regions(nbrs(N,p.diag),p.col);
 for(let a=0;a<g.R.length;a++)for(let b=a+1;b<g.R.length;b++){if(g.R[a].c===g.R[b].c||g.adj[a].has(b)||g.R[a].t.length<3||g.R[b].t.length<3)continue;
  const L=[[g.R[a].t[0],g.R[b].t[0]]];const v=solve(N,p.diag,p.col,L,7,400000);if(!v.par)continue;out.push([i,p.par,v.par,a,b,g.R[a].t.length,g.R[b].t.length,L[0],v.nodes])}});
out.sort((x,y)=>(Math.abs(y[1]-y[2])-Math.abs(x[1]-x[2])));console.log(out.length);out.slice(0,40).forEach(o=>console.log(JSON.stringify(o)));
