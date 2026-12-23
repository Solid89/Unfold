const {nbrs,regions,solve}=require('./engine.js');const fs=require('fs');
let s=+process.argv[2]||7;const rnd=()=>{s=(s*1664525+1013904223)>>>0;return s/4294967296};const pick=a=>a[Math.floor(rnd()*a.length)];
function make(N,nc,mode){const H=N/2,Q=[];for(let y=0;y<H;y++)for(let x=0;x<H;x++){const sym=rnd()<.55;const d= (x===y||rnd()<.5)?1:0;Q.push({d:rnd()<.72?d:1-d,a:0,b:0,w:rnd()<.36})}
 // colour by distance-ish bands with noise -> coherent quilts
 const band=[...Array(8)].map(()=>Math.floor(rnd()*nc));Q.forEach((q,i)=>{const x=i%H,y=i/H|0;const m=rnd()<.6?Math.max(x,y):x+y;q.a=rnd()<.8?band[m]:Math.floor(rnd()*nc);q.b=q.w?q.a:band[(m+1+(rnd()<.3))%8]});
 const diag=new Array(N*N),col=new Array(N*N*2);
 for(let y=0;y<H;y++)for(let x=0;x<H;x++){const q=Q[y*H+x];const put=(X,Y,d,sides)=>{const i=Y*N+X;diag[i]=d;// sides: colour owning top edge & bottom edge
   col[i*2]=sides.t;col[i*2+1]=sides.b};
  // q.a owns top edge, q.b bottom in base orientation
  put(x,y,q.d,{t:q.a,b:q.b});
  if(mode===0){put(N-1-x,y,1-q.d,{t:q.a,b:q.b});put(x,N-1-y,1-q.d,{t:q.b,b:q.a});put(N-1-x,N-1-y,q.d,{t:q.b,b:q.a})}
  else{ // rotate 90 cw thrice. left edge owner -> top after cw rotation
   const l0=q.d?q.b:q.a,r0=q.d?q.a:q.b;put(N-1-y,x,1-q.d,{t:l0,b:r0});put(N-1-x,N-1-y,q.d,{t:q.b,b:q.a});put(y,N-1-x,1-q.d,{t:r0,b:l0})}}
 return{N,diag,col}}
const out=[];const want=+process.argv[3]||60,N=+process.argv[4]||8,nc=+process.argv[5]||4,lo=+process.argv[6]||4,hi=+process.argv[7]||6;let tries=0;
while(out.length<want&&tries++<60000){const p=make(N,nc,rnd()<.62?0:1);const A=nbrs(N,p.diag),g=regions(A,p.col);if(new Set(p.col).size<nc)continue;const n=g.R.length;if(n<9||n>25)continue;const mn=Math.min(...g.R.map(r=>r.t.length));if(mn<2)continue;const mx=Math.max(...g.R.map(r=>r.t.length));if(mx>N*N*2*.42)continue;const v=solve(N,p.diag,p.col,[],hi,250000);if(!v.par||v.par<lo)continue;out.push({...p,par:v.par,path:v.path,n,nodes:v.nodes})}
fs.writeFileSync(process.argv[8]||'cands.json',JSON.stringify(out));console.log(out.length,tries,out.map(o=>o.par).join(''));
