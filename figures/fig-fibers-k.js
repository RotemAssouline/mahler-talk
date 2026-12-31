// The fibers of Phi_k(Omega_k) over the points x of K, for n = 2, in #fig-fibers-k of the-limit.html. Uses
// smoothMaps() of fig-phi-k.js. For n = 3 see fig-fibers-3d.js. Here b_j is alpha_j.
// The signs eps_j are constant on the sectors cut out by the lines <b_j,y> = 0, and the image jumps across these lines, so each sector
// is treated separately. Since |g(t+is)| is increasing in |s|, {y : x+iy in Omega_k} is star-shaped about y = 0, and a point of it is
// given by the direction of y and the value of the sum of |g_j|^(2k).
// The last value of k is infinity: then the image is the union of the triangles conv{0, e_i b_i, e_j b_j}, one for each vertex of {y : x+iy in Omega}.
// Let i, l be the indices for which |g_i|, |g_l| are largest at a point. The point has the colour of the vertex v of K with
// eps_i b_i(v) = eps_l b_l(v) = 1, i.e. of an edge of K polar, and is grey if there is no such v. Opposite vertices have the same colour.
function fiberGeometry(){
const M=smoothMaps(), {PI,F,rk,el}=M, KS=[...M.KS,Infinity], NT=120;
const G={...M,KS,B:null,tab:null}; // G.tab[j] = {L, U, M}: lambda, |g|^2 and |g|^(2k) along the line Re = <b_j,x>, at the heights L (1-(1-n/NT)^2)
const dot=(a,b)=>a[0]*b[0]+a[1]*b[1], angle=(p)=>Math.atan2(p[1],p[0]), byAngle=(p,q)=>angle(p)-angle(q), r3=Math.sqrt(3)/2;
G.dot=dot;
// the vertices of {y : |<b_j,y>| <= w_j}; a vertex Y has <b_i,Y> = s w_i and <b_j,Y> = t w_j, where Y.J = [i,j] and Y.e = [s,t]
G.polygon=(w)=>{ const B=G.B, out=[]; for (let i=0;i<B.length;i++) for (let j=i+1;j<B.length;j++){ const [a,b]=B[i],[c,d]=B[j], D=a*d-b*c;
    for (const s of [1,-1]) for (const t of [1,-1]){ const p=s*w[i], q=t*w[j], Y=[(d*p-b*q)/D,(a*q-c*p)/D]; Y.J=[i,j]; Y.e=[s,t]; if (B.every((v,l)=>l===i||l===j||Math.abs(dot(v,Y))<=w[l]+1e-9)) out.push(Y); } }
  return out.sort(byAngle); };
G.setBody=(n)=>{ G.B=n==='par'?[[1,0],[0.4,0.9]]:n==='oct'?[0,1,2,3].map(j=>[Math.cos(j*PI/4),Math.sin(j*PI/4)]):[[1,0],[0.5,r3],[-0.5,r3]]; const B=G.B;
  G.Kv=G.polygon(B.map(()=>1)); G.Kp=B.concat(B.map(b=>[-b[0],-b[1]])).sort(byAngle); G.top=G.Kv.reduce((p,q)=>q[0]+q[1]>p[0]+p[1]?q:p);
  const cuts=B.map(b=>(angle(b)+PI/2+2*PI)%PI).sort((a,b)=>a-b); cuts.push(cuts[0]+PI); // the directions of the lines <b_j,y> = 0
  G.sectors=B.map((_,i)=>{ const m=(cuts[i]+cuts[i+1])/2; return {a0:cuts[i],a1:cuts[i+1],eps:B.map(b=>Math.sign(dot(b,[Math.cos(m),Math.sin(m)])))}; });
  G.pairs=[]; for (let l=1;l<B.length;l++) for (let i=0;i<l;i++) G.pairs.push([i,l]);
  G.corners=[]; for (const v of G.Kv) if (!G.corners.some(u=>Math.hypot(u.v[0]-v[0],u.v[1]-v[1])<1e-6)){ const c=G.corners.length/2; G.corners.push({v,c},{v:[-v[0],-v[1]],c}); } };
G.lambda=(t)=>{ const a=PI*(1-Math.abs(t))/2; return F(Math.cos(a),Math.sin(a))[1]; };
G.column=(t)=>{ t=Math.min(Math.abs(t),1-1e-6); const L=G.lambda(t), H=(n)=>L*(1-(1-n/NT)*(1-n/NT)); let lo=0, hi=1;
  for (let n=0;n<30;n++){ const c=(lo+hi)/2; if (F(c,0)[0]<t) lo=c; else hi=c; }
  let u=[lo,0]; const U=[lo*lo]; for (let n=1;n<=NT;n++){ u=rk(u,H(n)-H(n-1)); U.push(n===NT?1:Math.min(1,u[0]*u[0]+u[1]*u[1])); } return {L,U}; };
G.setPower=(cols,k)=>{ G.tab=cols.map(({L,U})=>({L,U,M:U.map(v=>Math.pow(v,k))})); };
G.look=(j,A,h)=>{ const v=Math.min(1,Math.abs(h)/G.tab[j].L), s=(1-Math.sqrt(1-v))*NT, n=Math.min(NT-1,Math.floor(s)); return A[n]+(s-n)*(A[n+1]-A[n]); };
// the h >= 0 with |g_j|^(2k) = c, or undefined
G.height=(j,c)=>{ const {L,M}=G.tab[j]; if (c<=M[0]) return; let lo=0, hi=NT; while (hi-lo>1){ const n=(lo+hi)>>1; if (M[n]<c) lo=n; else hi=n; } const s=(lo+(c-M[lo])/(M[hi]-M[lo]))/NT; return L*(1-(1-s)*(1-s)); };
G.sum=(x,y)=>{ let s=0; for (let j=0;j<G.B.length;j++) s+=G.look(j,G.tab[j].M,G.B[j][0]*x+G.B[j][1]*y); return s; };
G.end=(d)=>{ let r=Infinity; for (let j=0;j<G.B.length;j++) r=Math.min(r,G.tab[j].L/Math.max(1e-12,Math.abs(dot(G.B[j],d)))); return r; };
// the r >= r0 for which the sum of |g_j|^(2k) at x + i r d is c
G.radius=(d,c,r0)=>{ let lo=r0, hi=G.end(d); for (let n=0;n<24;n++){ const r=(lo+hi)/2; if (G.sum(r*d[0],r*d[1])<c) lo=r; else hi=r; } return (lo+hi)/2; };
G.node=(d,r,eps)=>{ const y=[r*d[0],r*d[1]], xi=[0,0], U=[]; G.B.forEach((b,j)=>{ const h=dot(b,y), m=eps[j]*G.look(j,G.tab[j].M,h); U.push(G.look(j,G.tab[j].U,h)); xi[0]+=m*b[0]; xi[1]+=m*b[1]; }); return {y,xi,U}; };
// directions in a sector, refined near the vertices of {y : x+iy in Omega}
G.directions=({a0,a1},vertices,uniform,fine)=>{ const as=[]; for (let n=0;n<=uniform;n++) as.push(a0+(a1-a0)*n/uniform);
  for (const v of vertices) for (const m of [0,2*PI]){ const a=angle(v)+m; if (a<=a0||a>=a1) continue; as.push(a); for (let n=0;n<fine;n++) for (const s of [1,-1]){ const b=a+s*0.2*Math.pow(0.4,n); if (b>a0&&b<a1) as.push(b); } }
  return as.sort((a,b)=>a-b); };
const GREY=4;
G.colour=([i,l],product)=>G.corners.find(({v})=>Math.abs(Math.abs(dot(G.B[i],v))-1)<1e-6&&Math.abs(dot(G.B[l],v)-product*dot(G.B[i],v))<1e-6)?.c??GREY;
G.topPair=(U)=>G.pairs.findIndex(([i,l])=>U.every((u,j)=>j===i||j===l||(u<=U[i]&&u<=U[l])));
G.triangle=(v)=>v.J.map((j,n)=>[v.e[n]*G.B[j][0],v.e[n]*G.B[j][1]]);
G.palette=()=>['--s1','--s2','--s3','--s4','--s5','--s6'].map(M.css);
G.menu=(L)=>'<label><i>K</i> <select style="font:inherit;padding:.15rem .3rem;border:1px solid var(--background-modifier-border);border-radius:4px;background:var(--background-primary);color:var(--text-normal);cursor:pointer" aria-label="K">'+L.map(([n,s])=>`<option value="${n}">${s}</option>`).join('')+'</select></label>';
G.bar=(root,extra)=>{ root.innerHTML='<div class="sm-bar" style="column-gap:1.2rem">'+G.menu([['par','parallelogram'],['hex','hexagon'],['oct','octagon']])+M.slider(5)+(extra||'')+'</div>';
  const inp=root.querySelector('input[type=range]'), out=root.querySelector('output'); inp.max=KS.length-1; inp.value=5; out.style.minWidth='2.2em';
  return {inp,k:()=>{ const k=KS[+inp.value]; out.textContent='= '+(k===Infinity?'∞':k); return k; },mark:(n)=>{ root.querySelector('select').value=n; }}; };
return G; }

function figFibersK(){
// Left: K, the point x and {y : x+iy in Omega_k}. Right: K polar and the image of this set under the second component of Phi_k.
// With the box checked, the left panel shows K, shaded by the part of K polar that is covered over each point (scripts/fibers_data.py).
const root=document.getElementById('fig-fibers-k'); if (!root) return;
const G=fiberGeometry(), {css,el,SUBSCRIPT,label,styles,drag,onTheme,dpath,dot}=G;
const AVERAGE={par:[0.188, 0.378, 0.492, 0.567, 0.661, 0.717, 0.784, 0.822, 0.865, 0.889, 0.914, 0.927, 1.0], hex:[0.123, 0.322, 0.448, 0.528, 0.625, 0.682, 0.748, 0.784, 0.825, 0.847, 0.87, 0.883, 0.937], oct:[0.087, 0.265, 0.397, 0.488, 0.6, 0.664, 0.735, 0.775, 0.816, 0.839, 0.862, 0.874, 0.922]};
styles('fig-fibers-k');
const bar=G.bar(root,'<label><input type="checkbox"> covered fraction</label>');
root.insertAdjacentHTML('beforeend','<div class="sm-row"><svg viewBox="0 0 360 360" role="img" aria-label="K, the point x, and the fiber of Omega_k over x"></svg><svg viewBox="0 0 360 360" role="img" aria-label="K polar and the fiber of the image of Phi_k over x"></svg></div><div class="fk-scale"></div>');
const [sL,sR]=root.querySelectorAll('svg'), box=root.querySelector('input[type=checkbox]'), scale=root.querySelector('.fk-scale');
scale.style.cssText='text-align:center;margin-top:.5rem;font-size:.85em;color:var(--text-normal)';
sR.style.cursor='default'; sR.style.touchAction='auto';
const LEV=8, INN=4, SHADE=0.55; // the grid has the levels n/LEV; steps below the first level
let name, SL, SR, X, k, cols, fiber, meshes;
function setBody(n){ name=n; G.setBody(n); bar.mark(n);
  SL=150/Math.max(...G.Kv.map(p=>Math.hypot(...p))); SR=135/Math.max(...G.B.map(b=>Math.hypot(...b)));
  const c=n==='par'?0.4:0.8; X=[c*G.top[0],c*G.top[1]]; } // for the hexagon, a point with a gap
function columns(){ cols=G.B.map(b=>G.column(dot(b,X))); fiber=G.polygon(cols.map(c=>c.L)); }
function build(){ k=bar.k(); const limit=k===Infinity; G.setPower(cols,limit?1:k); meshes=[];
  const c0=G.sum(0,0); if (!limit&&c0>=0.9999) return; // no y with x+iy in Omega_k
  for (const S of G.sectors){ const {eps}=S, mesh=G.directions(S,fiber,limit?6:12,limit?0:6).map((a)=>{ const d=[Math.cos(a),Math.sin(a)], row=[];
      if (limit){ const R=G.end(d); for (let n=0;n<=6;n++) row.push(G.node(d,R*n/6,eps)); return row; }
      const first=G.radius(d,Math.max(1/LEV,c0),0); let r=first; for (let n=0;n<INN;n++) row.push(G.node(d,first*n/INN,eps));
      for (let n=1;n<=LEV;n++){ if (n>1&&n/LEV>c0) r=G.radius(d,n/LEV,r); row.push(G.node(d,r,eps)); } return row; });
    meshes.push({mesh,eps,c0},{mesh:mesh.map(row=>row.map(p=>({y:[-p.y[0],-p.y[1]],xi:[-p.xi[0],-p.xi[1]],U:p.U}))),eps,c0}); } }
// the part of a polygon on which U_i and U_l are the two largest of the U_j, interpolating linearly
function clip(P,pair){ const m=G.B.length; for (const i of pair) for (let j=0;j<m&&P.length;j++){ if (pair.includes(j)) continue; const Q=[];
    P.forEach((p,n)=>{ const q=P[(n+1)%P.length], u=p.U[i]-p.U[j], v=q.U[i]-q.U[j]; if (u>=0) Q.push(p); if (u*v<0){ const t=u/(u-v), mix=(a,b)=>a.map((z,l)=>z+t*(b[l]-z)); Q.push({y:mix(p.y,q.y),xi:mix(p.xi,q.xi),U:mix(p.U,q.U)}); } });
    P=Q; } return P; }
// the coloured regions, as lists of polygons; cells of the same colour between two directions are merged
function cells(){ const out=[];
  for (const {mesh,eps} of meshes){ const add=(i,y,xi)=>(out[G.colour(G.pairs[i],eps[G.pairs[i][0]]*eps[G.pairs[i][1]])]||=[]).push({y,xi}), top=mesh.map(r=>r.map(p=>G.topPair(p.U)));
    for (let a=0;a+1<mesh.length;a++){ const r=mesh[a], q=mesh[a+1], N=r.length-1, tops=r.map((p,j)=>top[a][j]===top[a+1][j]?top[a][j]:-1);
      for (let j=0;j<N;){ let e=j; while (e<N&&tops[j]>=0&&tops[e+1]===tops[j]) e++;
        if (e>j){ add(tops[j],[r[j].y,r[e].y,q[e].y,q[j].y],r.slice(j,e+1).concat(q.slice(j,e+1).reverse()).map(p=>p.xi)); j=e; continue; }
        G.pairs.forEach((pair,i)=>{ const P=clip([r[j],r[j+1],q[j+1],q[j]],pair); if (P.length>2) add(i,P.map(p=>p.y),P.map(p=>p.xi)); }); j++; } } }
  return out; }
// the curves |g_j|^(2k) = n/LEV, which are segments parallel to the line <b_j,y> = 0, and their images, cut at the lines <b_i,y> = 0
function grid(){ const B=G.B, out=[]; if (!meshes.length) return out;
  B.forEach((b,j)=>{ const l=dot(b,b), others=B.map((_,i)=>i).filter(i=>i!==j);
    for (let n=1;n<LEV;n++){ const h=G.height(j,n/LEV); if (h===undefined) continue;
      const at=(t)=>[(h*b[0]-t*b[1])/l,(h*b[1]+t*b[0])/l], ts=[];
      for (const i of others){ const p=dot(B[i],at(0)), q=dot(B[i],at(1))-p; ts.push(-p/q); for (let c=1;c<=LEV;c++){ const v=G.height(i,c/LEV); if (v!==undefined) ts.push((v-p)/q,(-v-p)/q); } }
      ts.sort((a,b)=>a-b); let path=null, last='';
      const inside=(t)=>G.sum(...at(t))<=1+1e-9, cut=(a,b)=>{ for (let m=0;m<18;m++){ const c=(a+b)/2; if (inside(c)) a=c; else b=c; } return a; }; // a is inside, b is not
      for (let m=0;m+1<ts.length;m++){ let u=ts[m], v=ts[m+1]; if (v-u<1e-9) continue; const iu=inside(u), iv=inside(v); if (!iu&&!iv){ path=null; continue; }
        const eps=B.map(c=>Math.sign(dot(c,at((u+v)/2)))), key=eps.join(); if (!iu) u=cut(v,u); if (!iv) v=cut(u,v);
        const P=(t)=>G.node(at(t),1,eps); if (!path||!iu||key!==last){ path=[P(u)]; out.push(path); } last=key; path.push(P(v)); } } });
  return out.concat(out.map(L=>L.map(p=>({y:[-p.y[0],-p.y[1]],xi:[-p.xi[0],-p.xi[1]]})))); }
const PL=(p)=>[180+SL*p[0],180-SL*p[1]], PR=(p)=>[180+SR*p[0],180-SR*p[1]];
const shoelace=(P)=>P.reduce((a,p,i)=>{ const q=P[(i+1)%P.length]; return a+(p[0]*q[1]-p[1]*q[0])/2; },0);
// the area of the coloured set on the right
const covered=()=>k===Infinity?fiber.reduce((a,v)=>a+Math.abs(shoelace([[0,0],...G.triangle(v)])),0):
  meshes.reduce((a,{mesh})=>a+Math.abs(shoelace([...mesh[0].map(p=>p.xi),...mesh.map(r=>r[r.length-1].xi),...mesh[mesh.length-1].map(p=>p.xi).reverse()])),0);
function drawCoverage(fg){ const i=+bar.inp.value, defs=el('defs',{},sL), limit=k===Infinity;
  el('path',{d:dpath(G.Kv.map(PL))+' Z'},el('clipPath',{id:'fk-clip'},defs));
  const mask=el('mask',{id:'fk-mask',maskUnits:'userSpaceOnUse',x:0,y:0,width:360,height:360},defs);
  if (limit&&name==='par') el('rect',{width:360,height:360,fill:'#ffffff'},mask);
  else el('image',{href:'fibers-'+name+(limit?'-limit':'')+'.png',x:limit?0:-360*i,y:0,width:limit?360:360*(G.KS.length-1),height:360,preserveAspectRatio:'none'},mask);
  el('rect',{width:360,height:360,fill:fg,'fill-opacity':SHADE,mask:'url(#fk-mask)'},el('g',{'clip-path':'url(#fk-clip)'},sL));
  scale.innerHTML=`0 <span style="display:inline-block;width:6em;height:.8em;vertical-align:-.05em;border:1px solid var(--background-modifier-border);background:linear-gradient(to right,transparent,color-mix(in srgb,${fg} ${100*SHADE}%,transparent))"></span> 1<span style="margin-left:2em">at <i>x</i>: ${(covered()/shoelace(G.Kp)).toFixed(2)}</span><span style="margin-left:2em">average over <i>K</i>: ${AVERAGE[name][i].toFixed(2)}</span>`; }
function draw(){
  const fg=css('--text-normal'), rule=css('--background-modifier-border'), surf=css('--background-primary'), pal=[...G.palette().slice(0,4),'#8a919c'], limit=k===Infinity, shaded=box.checked;
  const fine={fill:'none',stroke:fg,'stroke-width':0.6,'stroke-opacity':0.75}, thick={fill:'none',stroke:fg,'stroke-width':1.5}, dashed={fill:'none',stroke:fg,'stroke-width':1,'stroke-dasharray':'4 3'};
  scale.style.display=shaded?'':'none';
  for (const s of [sL,sR]){ s.replaceChildren(); el('line',{x1:0,y1:180,x2:360,y2:180,stroke:rule},s); el('line',{x1:180,y1:0,x2:180,y2:360,stroke:rule},s); }
  if (shaded) drawCoverage(fg);
  if (limit) for (const v of fiber){ const T=G.triangle(v), at=(a,b)=>PR([a*T[0][0]+b*T[1][0],a*T[0][1]+b*T[1][1]]), curves=[];
    for (let n=1;n<LEV;n++){ const c=n/LEV; curves.push(dpath([at(c,0),at(0,c)]),dpath([at(c,0),at(c,1-c)]),dpath([at(0,c),at(1-c,c)])); }
    el('path',{d:dpath([at(0,0),at(1,0),at(0,1)])+' Z',fill:pal[G.colour(v.J,v.e[0]*v.e[1])],'fill-opacity':0.45},sR); el('path',{d:curves.join(' '),...fine},sR); el('path',{d:dpath([at(1,0),at(0,1)]),...thick},sR); }
  const panels=[]; if (!shaded) panels.push([sL,PL,'y']); if (!limit) panels.push([sR,PR,'xi']);
  const regions=panels.length?cells():[], lines=limit?[]:grid();
  for (const [s,P,key] of panels){
    regions.forEach((L,i)=>{ el('path',{d:L.map(c=>dpath(c[key].map(P))+' Z').join(' '),fill:pal[i],'fill-opacity':0.45},s); });
    if (limit) continue;
    const curves=lines.map(L=>dpath(L.map(p=>P(p[key])))); for (const {mesh,c0} of meshes) for (let n=1;n<LEV;n++) if (n/LEV>c0) curves.push(dpath(mesh.map(r=>P(r[INN-1+n][key]))));
    el('path',{d:curves.join(' '),...fine},s);
    for (const {mesh} of meshes) el('path',{d:dpath(mesh.map(r=>P(r[INN-1+LEV][key]))),...thick},s); }
  el('path',{d:dpath(G.Kv.map(PL))+' Z',...thick},sL); el('path',{d:dpath(G.Kp.map(PR))+' Z',...thick},sR);
  if (!shaded) el('path',{d:dpath(fiber.map(PL))+' Z',...(limit?thick:dashed)},sL);
  for (const v of fiber) el('path',{d:dpath([[0,0],...G.triangle(v)].map(PR))+' Z',...dashed},sR);
  G.B.forEach((b,j)=>{ for (const e of [1,-1]){ const p=PR([e*b[0],e*b[1]]), l=Math.hypot(...b); label(sR,p[0]+19*e*b[0]/l,p[1]-15*e*b[1]/l+5,(e<0?'−':'')+'α'+SUBSCRIPT(j+1)); } });
  for (const {v,c} of G.corners){ const p=PL(v); el('circle',{cx:p[0],cy:p[1],r:6,fill:pal[c],stroke:surf,'stroke-width':1.2},sL); }
  const a=PL(G.Kv.reduce((p,q)=>q[1]+0.1*q[0]>p[1]+0.1*p[0]?q:p)), x=PL(X); label(sL,Math.min(a[0]+16,346),Math.max(a[1]+2,18),'K'); label(sR,334,30,'K°');
  el('circle',{cx:x[0],cy:x[1],r:7,fill:surf,stroke:fg,'stroke-width':2.5},sL); label(sL,x[0]+(x[0]>330?-15:15),x[1]-8,'x'); }
let moved=false, queued=false;
const run=(x)=>{ moved=moved||x; if (queued) return; queued=true; requestAnimationFrame(()=>{ queued=false; if (moved) columns(); moved=false; build(); draw(); }); };
drag(sL,(p)=>{ const y=[(p[0]-180)/SL,(180-p[1])/SL], s=Math.max(1,Math.max(...G.B.map(b=>Math.abs(dot(b,y))))/0.97); X=[y[0]/s,y[1]/s]; run(true); });
bar.inp.addEventListener('input',()=>run(false)); box.addEventListener('change',()=>run(false));
root.querySelector('select').addEventListener('change',(ev)=>{ setBody(ev.target.value); run(true); });
setBody('hex'); columns(); build(); draw(); onTheme(draw);
}
