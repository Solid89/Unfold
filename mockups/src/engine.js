// N x N squares, each cut on one diagonal => 2 triangles. tri id = (y*N+x)*2 + k
// diag 1 = "\" : k0 upper-right (top,right) k1 lower-left (left,bottom)
// diag 0 = "/" : k0 upper-left (top,left)  k1 lower-right (right,bottom)
function nbrs(N,diag){const own=(x,y,s)=>{const d=diag[y*N+x];const k= s==='t'?0: s==='b'?1: s==='r'?(d?0:1):(d?1:0);return (y*N+x)*2+k};
 const A=Array.from({length:N*N*2},()=>[]);
 for(let y=0;y<N;y++)for(let x=0;x<N;x++){const i=(y*N+x)*2;A[i].push(i+1);A[i+1].push(i);
  if(x<N-1){const a=own(x,y,'r'),b=own(x+1,y,'l');A[a].push(b);A[b].push(a)}
  if(y<N-1){const a=own(x,y,'b'),b=own(x,y+1,'t');A[a].push(b);A[b].push(a)}}
 return A}
function regions(A,col){const id=new Array(col.length).fill(-1),R=[];for(let s=0;s<col.length;s++){if(id[s]>=0)continue;const r=R.length,q=[s];id[s]=r;for(const t of q)for(const n of A[t])if(id[n]<0&&col[n]===col[s]){id[n]=r;q.push(n)}R.push({c:col[s],t:q})}
 const adj=R.map(()=>new Set());for(let t=0;t<col.length;t++)for(const n of A[t])if(id[n]!==id[t])adj[id[t]].add(id[n]);return{id,R,adj}}
// solver on region graph. links = pairs of tri ids
function solve(N,diag,col,links=[],max=7,budget=3e6){const A=nbrs(N,diag);const g=regions(A,col);const n=g.R.length;const adj=g.adj.map(s=>[...s]);
 const L=links.map(([a,b])=>[g.id[a],g.id[b]]);let nodes=0,out=null;
 const comp=(c)=>{const id=new Int8Array(n).fill(-1);let k=0;const seeds=[];for(let s=0;s<n;s++){if(id[s]>=0)continue;const q=[s];id[s]=k;seeds.push(s);for(const t of q)for(const m of adj[t])if(id[m]<0&&c[m]===c[t]){id[m]=k;q.push(m)}k++}return{id,k,seeds}};
 function dfs(c,left,seen,path){if(++nodes>budget)return null;let mask=0;for(const x of c)mask|=1<<x;let cc=0;for(let m=mask;m;m&=m-1)cc++;if(cc===1)return path;if(cc-1>left)return false;
  const key=c.join('');if((seen.get(key)??-1)>=left)return false;seen.set(key,left);
  const {id,k}=comp(c);const nb=Array.from({length:k},()=>new Set());for(let i=0;i<n;i++)for(const m of adj[i])if(id[m]!==id[i])nb[id[i]].add(c[m]);
  const order=[...Array(k).keys()].sort((a,b)=>{let da=0,db=0;for(let i=0;i<n;i++){if(id[i]===a)da+=adj[i].length;if(id[i]===b)db+=adj[i].length}return db-da});
  for(const r of order){const grp=new Set([r]);let ch=true;while(ch){ch=false;for(const[a,b]of L){const x=id[a],y=id[b];if(grp.has(x)!==grp.has(y)){grp.add(x);grp.add(y);ch=true}}}
   const tgt=new Set();for(const q of grp)for(const z of nb[q])tgt.add(z);
   for(const z of tgt){if([...grp].every(q=>{for(let i=0;i<n;i++)if(id[i]===q)return c[i]===z}))continue;const c2=c.slice();for(let i=0;i<n;i++)if(grp.has(id[i]))c2[i]=z;let sd=0;while(id[sd]!==r)sd++;const v=dfs(c2,left-1,seen,[...path,[sd,z]]);if(v)return v;if(v===null)return null}}
  return false}
 const c0=g.R.map(r=>r.c);for(let d=0;d<=max;d++){const v=dfs(c0,d,new Map(),[]);if(v)return{par:d,path:v.map(([r,z])=>[g.R[r].t[0],z]),nodes,n};if(v===null)return{par:null,n,nodes}}return{par:null,n,nodes}}
module.exports={nbrs,regions,solve};
