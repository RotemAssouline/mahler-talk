// The maps (Re F, tau_k) of smooth-approximation.html in #fig-Psi-k, and Phi_k of the-inequality.html for d = 2 in #fig-Phi-k.
// Both use that u(h) = F^{-1}(t+ih) solves u' = i/F'(u), where F'(u) = (8/pi^2) artanh(u)/u, and that
// I_k(t+ih) is the integral over [0,h] of (4k/pi) |u|^(2k-2) / |F'(u)|^2.
function smoothMaps(){
const PI=Math.PI, NS='http://www.w3.org/2000/svg', KS=[1,2,3,4,6,8,12,16,24,32,48,64];
const PALETTE={
  light:{'--s1':'#2a78d6','--s2':'#eb6834','--s3':'#1baf7a','--s4':'#eda100','--s5':'#e87ba4','--s6':'#4a3aa7'},
  dark:{'--s1':'#3987e5','--s2':'#d95926','--s3':'#199e70','--s4':'#c98500','--s5':'#d55181','--s6':'#9085e9'} };
const css=(n)=>PALETTE[document.body.classList.contains('theme-dark')?'dark':'light'][n]||getComputedStyle(document.body).getPropertyValue(n).trim()||'#888888';
function el(tag, attrs, parent){ const e=document.createElementNS(NS, tag); for (const k in attrs) e.setAttribute(k, attrs[k]); parent.appendChild(e); return e; }
function label(p, x, y, s, color, anchor){ const t=el('text',{x,y,'text-anchor':anchor||'middle'},p); t.style.cssText='font:italic 17px "Times New Roman",Times,serif;fill:'+(color||css('--text-normal')); t.textContent=s; return t; }
const SUBSCRIPT=(k)=>String(k).replace(/\d/g,(c)=>'₀₁₂₃₄₅₆₇₈₉'[c]);
function styles(id, extra){ const s=document.createElement('style'); s.textContent=`
#${id} { max-width:600px; margin:0 auto; }
#${id} .sm-row { display:grid; grid-template-columns:1fr 1fr; gap:.4rem; }
#${id} .sm-row + .sm-row { margin-top:.4rem; }
#${id} .sm-bar { display:flex; flex-wrap:wrap; gap:.35rem; align-items:center; margin:0 0 .4rem; font-size:.85em; color:var(--text-muted); }
#${id} .sm-bar button { font:inherit; padding:.15rem .55rem; border:1px solid var(--background-modifier-border); border-radius:4px; background:var(--background-primary); color:var(--text-normal); cursor:pointer; }
#${id} .sm-bar button.on { border-color:var(--interactive-accent, #2a78d6); box-shadow:inset 0 0 0 1px var(--interactive-accent, #2a78d6); }
#${id} .sm-bar label { display:inline-flex; align-items:center; gap:.4rem; }
#${id} .sm-bar output { min-width:3.4em; color:var(--text-normal); }
#${id} svg { box-sizing:border-box; width:100%; height:auto; display:block; background:var(--background-primary); border:1px solid var(--background-modifier-border); border-radius:4px; user-select:none; -webkit-user-select:none; touch-action:none; cursor:crosshair; }
`; document.head.appendChild(s); }
const slider=(i)=>`<label><i>k</i> <input type="range" min="0" max="${KS.length-1}" step="1" value="${i}" aria-label="k"><output></output></label>`;
function drag(s, set){ let on=false; const go=(ev)=>{ const b=s.getBoundingClientRect(); set([(ev.clientX-b.left)*360/b.width,(ev.clientY-b.top)*360/b.height]); };
  s.addEventListener('pointerdown',(ev)=>{ ev.preventDefault(); on=true; s.setPointerCapture(ev.pointerId); go(ev); });
  s.addEventListener('pointermove',(ev)=>{ if (on) go(ev); });
  for (const n of ['pointerup','pointercancel']) s.addEventListener(n,()=>{ on=false; }); }
const onTheme=(f)=>new MutationObserver(f).observe(document.body,{attributes:true,attributeFilter:['class']});
const dpath=(pts)=>pts.map((p,i)=>(i?'L':'M')+p[0].toFixed(3)+' '+p[1].toFixed(3)).join(' ');

// ---------- F, F' and the ODE for F^{-1} on vertical lines ----------
function F(a,b){ let sr=0, si=0, pr=a, pi=b; const zr=a*a-b*b, zi=2*a*b;
  for (let j=0;j<600&&pr*pr+pi*pi>1e-16;j++){ const c=1/((2*j+1)*(2*j+1)); sr+=c*pr; si+=c*pi; const nr=pr*zr-pi*zi; pi=pr*zi+pi*zr; pr=nr; }
  return [8/(PI*PI)*sr, 8/(PI*PI)*si]; }
function dF(a,b){ const r2=a*a+b*b; if (r2<1e-8) return [8/(PI*PI),0];
  const p=0.25*Math.log(((1+a)*(1+a)+b*b)/Math.max((1-a)*(1-a)+b*b,1e-30)), q=0.5*(Math.atan2(b,1+a)+Math.atan2(b,1-a));
  return [8/(PI*PI)*(p*a+q*b)/r2, 8/(PI*PI)*(q*a-p*b)/r2]; }
const vel=(u)=>{ const d=dF(u[0],u[1]), n=d[0]*d[0]+d[1]*d[1]; return [d[1]/n, d[0]/n]; }; // i/F'(u)
function rk(u,h){ const a=vel(u), b=vel([u[0]+h/2*a[0],u[1]+h/2*a[1]]), c=vel([u[0]+h/2*b[0],u[1]+h/2*b[1]]), d=vel([u[0]+h*c[0],u[1]+h*c[1]]);
  return [u[0]+h/6*(a[0]+2*b[0]+2*c[0]+d[0]), u[1]+h/6*(a[1]+2*b[1]+2*c[1]+d[1])]; }
const dens=(u,k)=>{ const d=dF(u[0],u[1]); return 4*k/PI*Math.pow(u[0]*u[0]+u[1]*u[1],k-1)/(d[0]*d[0]+d[1]*d[1]); };
// (Re F(u), tau_k(u)), integrating from u down to the real axis, with steps that are small near u
function PsiK(a,b,k){ const e=b<0?-1:1, w=F(a,Math.abs(b)), N=28; let u=[a,Math.abs(b)], h=w[1], s=0, g=dens(u,k);
  for (let n=1;n<=N;n++){ const q=1-n/N, H=w[1]*(1-(1-q)*(1-q)), v=rk(u,H-h), mid=rk(u,(H-h)/2), gm=dens(mid,k), gv=dens(v,k); s+=(h-H)*(g+4*gm+gv)/6; u=v; h=H; g=gv; }
  return [w[0], e*s]; }
return {PI,KS,css,el,label,SUBSCRIPT,styles,slider,drag,onTheme,dpath,F,dF,rk,dens,PsiK}; }

function figPsiK(){
// Left: the disc, with the circles |u|^(2k) = 1/4, 1/2, 3/4, 1 and 12 rays. Right: their images, and the square Q x Q polar.
// Below: the limit Psi, at the point w of modulus |u|^k with the argument of u, with the circles |w|^2 = 1/4, 1/2, 3/4, 1 and the same rays.
const root=document.getElementById('fig-Psi-k'); if (!root) return;
const {PI,KS,css,el,label,styles,slider,drag,onTheme,dpath,PsiK}=smoothMaps();
const R=140, S=98, C=180; // the radius of the disc and half the side of the square
styles('fig-Psi-k');
root.innerHTML='<div class="sm-bar">'+slider(1)+'</div><div class="sm-row"><svg viewBox="0 0 360 360" role="img" aria-label="The unit disc with circles, rays and the point u"></svg><svg viewBox="0 0 360 360" role="img" aria-label="The images of the circles and rays under (Re F, tau_k), and the image of u"></svg></div><div class="sm-row"><svg viewBox="0 0 360 360" role="img" aria-label="The unit disc with circles, rays and the point w"></svg><svg viewBox="0 0 360 360" role="img" aria-label="The images of the circles and rays under Psi, and the point Psi(w)"></svg></div>';
const [sL,sR,tL,tR]=root.querySelectorAll('svg'), inp=root.querySelector('input'), out=root.querySelector('output');
let rho2=0.6, th=0.3*PI, k, grid; // |u|^(2k) and arg u
const rad=(c)=>Math.pow(c,1/(2*k)), at=(r,a)=>PsiK(r*Math.cos(a),r*Math.sin(a),k);
const PL=(r,a)=>[C+R*r*Math.cos(a),C-R*r*Math.sin(a)], PR=(p)=>[C+S*p[0],C-S*p[1]];
function build(){ k=KS[+inp.value]; out.textContent='= '+k; grid=[];
  // (Re F, tau_k) commutes with the reflections about both axes, so the curves are computed for arg u in [0,pi/2]
  const M=36, add=(q)=>{ for (const e of [1,-1]) grid.push({...q,e,a:q.a===undefined?undefined:e*q.a,pts:q.pts.map(p=>[p[0],e*p[1]])}); };
  for (let j=1;j<=4;j++){ const r=j===4?1-1e-9:rad(j/4), half=[]; for (let n=0;n<=M;n++) half.push(at(r,PI/2*Math.max(1-Math.cos(PI/2*n/M),1e-4)));
    add({j,r,pts:half.concat(half.slice(0,-1).reverse().map(p=>[-p[0],p[1]]))}); }
  for (let j=1;j<=3;j++){ const a=j*PI/6, pts=[]; for (let n=0;n<=24;n++) pts.push(at((1-1e-9)*rad(Math.pow(n/24,Math.min(k,4))),a)); add({a,pts}); if (j<3) add({a:PI-a,pts:pts.map(p=>[-p[0],p[1]])}); } }
const limit=[]; // the images under Psi
for (const e of [1,-1]){ for (let j=1;j<=4;j++) limit.push({e,j,r:Math.sqrt(j/4),pts:[[1,e*j/4],[-1,e*j/4]]}); for (let j=1;j<6;j++) limit.push({e,a:e*j*PI/6,pts:[[1-j/3,0],[1-j/3,e]]}); }
function draw(){ const r=Math.min(rad(rho2),1-1e-9), e=th<0?-1:1;
  panels(sL,sR,grid,r,at(r,th),'u','(q,p)');
  panels(tL,tR,limit,Math.sqrt(rho2),[1-2*Math.abs(th)/PI,e*rho2],'w','Ψ(w)'); label(tL,12,24,'k → ∞',undefined,'start');
  // the point Psi_k(u) of the upper right panel, which tends to Psi(w) by (20)
  const q=PR(at(r,th)), fg=css('--text-normal');
  el('circle',{cx:q[0],cy:q[1],r:6,fill:'none',stroke:fg,'stroke-width':2},tR);
  const left=q[0]>150; // left of the circle, away from the label of Psi(w); below right near the left edge
  label(tR,q[0]+(left?-12:10),q[1]+(left?5:(q[1]>320?-12:28)),'Ψₖ(u)',undefined,left?'end':'start'); }
// the disc with the point of modulus r and argument th, and its image q
function panels(sL,sR,grid,r,image,name,imageName){
  const col=(e)=>css(e>0?'--s1':'--s2'), fg=css('--text-normal'), muted=css('--text-muted'), surf=css('--background-primary');
  sL.replaceChildren(); sR.replaceChildren();
  for (const g of grid){ const c=col(g.e), P=g.pts.map(PR);
    if (g.j===4){ el('path',{d:`M${C-R} ${C} A${R} ${R} 0 0 ${g.e>0?1:0} ${C+R} ${C} Z`,fill:c,'fill-opacity':0.15},sL); el('path',{d:dpath([[C+S,C]].concat(P,[[C-S,C]]))+' Z',fill:c,'fill-opacity':0.15},sR); }
    if (g.j){ const r=R*g.r; el('path',{d:`M${C-r} ${C} A${r} ${r} 0 0 ${g.e>0?1:0} ${C+r} ${C}`,fill:'none',stroke:c,'stroke-width':g.j===4?1.8:1},sL); }
    else { const p=PL(1,g.a); el('line',{x1:C,y1:C,x2:p[0],y2:p[1],stroke:c,'stroke-width':1},sL); }
    el('path',{d:dpath(P),fill:'none',stroke:c,'stroke-width':g.j===4?1.8:1},sR); }
  for (const [s,l] of [[sL,R],[sR,S]]) el('line',{x1:C-l,y1:C,x2:C+l,y2:C,stroke:muted,'stroke-width':1.5,'stroke-dasharray':'5 4'},s);
  el('rect',{x:C-S,y:C-S,width:2*S,height:2*S,fill:'none',stroke:fg,'stroke-width':1.2,'stroke-dasharray':'5 4'},sR);
  label(sR,C+S+14,C+5,'q'); label(sR,C-S,C-S-8,'p');
  const p=PL(r,th), q=PR(image);
  el('circle',{cx:p[0],cy:p[1],r:7,fill:fg,stroke:surf,'stroke-width':2},sL); label(sL,p[0]+(p[0]>310?-15:15),p[1]-9,name);
  el('circle',{cx:q[0],cy:q[1],r:7,fill:fg,stroke:surf,'stroke-width':2},sR); label(sR,q[0]+(q[0]>290?-30:30),q[1]-10,imageName);
}
drag(sL,(p)=>{ const a=(p[0]-C)/R, b=(C-p[1])/R; th=Math.atan2(b,a); rho2=Math.min(1,Math.pow(a*a+b*b,k)); draw(); });
drag(tL,(p)=>{ const a=(p[0]-C)/R, b=(C-p[1])/R; th=Math.atan2(b,a); rho2=Math.min(1,a*a+b*b); draw(); });
inp.addEventListener('input',()=>{ build(); draw(); });
build(); draw(); onTheme(draw);
}

function figPhiK(){
// Left: K, the point x, the fiber of Omega-bar over x, and in it the fiber of Omega_k with the curves |f_k|^2 = 1/4, 1/2, 3/4.
// Right: K polar, and the image {xi : (x,xi) in Phi_k(Omega_k)} with the images of the curves.
// A point is coloured by the two indices j for which the coordinate (f_k)_j is largest in absolute value.
// Since |F^{-1}(t+ih)| is increasing in |h|, the fiber of Omega_k is star-shaped about y = 0, so its points are given by
// the direction a of y and the value c of |f_k|^2.
// Below: the limits. The fiber of Omega_k tends to that of Omega-bar, and its image to the union of the triangles
// conv{0, e_i b_i, e_j b_j}, one for each vertex of the fiber of Omega-bar.
const root=document.getElementById('fig-Phi-k'); if (!root) return;
const {PI,KS,css,el,SUBSCRIPT,label,styles,slider,drag,onTheme,dpath,F,rk,dens}=smoothMaps();
styles('fig-Phi-k');
root.innerHTML='<div class="sm-bar">K:<button data-b="square">square</button><button data-b="hex">regular hexagon</button><button data-b="rhex">random hexagon</button><button data-b="oct">regular octagon</button><span style="width:.6rem"></span>'+slider(3)+'</div><div class="sm-row"><svg viewBox="0 0 360 360" role="img" aria-label="K, the point x, and the fiber of Omega_k over x"></svg><svg viewBox="0 0 360 360" role="img" aria-label="K polar and the image of the fiber of Omega_k under Phi_k"></svg></div><div class="sm-row"><svg viewBox="0 0 360 360" role="img" aria-label="K, the point x, and the fiber of Omega-bar over x with its vertices"></svg><svg viewBox="0 0 360 360" role="img" aria-label="K polar and the triangles corresponding to the vertices"></svg></div>';
root.querySelectorAll('.sm-row')[1].style.display='none'; // the limits below are not shown
const [sL,sR,tL,tR]=root.querySelectorAll('svg'), inp=root.querySelector('input'), out=root.querySelector('output');
const dot=(a,b)=>a[0]*b[0]+a[1]*b[1], r3=Math.sqrt(3)/2;
let B, Kv, Kp, SL, SR, X, XI, k, tab, mesh, best, fiber, limit;
// the polygon {y : |<b_j,y>| <= w_j}; the vertex Y has <b_i,Y> = s w_i and <b_j,Y> = t w_j, where Y.J = [i,j] and Y.e = [s,t]
function polygon(w){ const out=[]; for (let i=0;i<B.length;i++) for (let j=i+1;j<B.length;j++){ const [a,b]=B[i],[c,d]=B[j], D=a*d-b*c;
    for (const s of [1,-1]) for (const t of [1,-1]){ const p=s*w[i], q=t*w[j], Y=[(d*p-b*q)/D,(a*q-c*p)/D]; Y.J=[i,j]; Y.e=[s,t]; if (B.every((v,l)=>l===i||l===j||Math.abs(dot(v,Y))<=w[l]+1e-9)) out.push(Y); } }
  return out.sort((p,q)=>Math.atan2(p[1],p[0])-Math.atan2(q[1],q[0])); }
function setBody(n){
  if (n==='square') B=[[1,0],[0,1]]; else if (n==='hex') B=[[1,0],[0.5,r3],[-0.5,r3]]; else if (n==='oct') B=[0,1,2,3].map(j=>[Math.cos(j*PI/4),Math.sin(j*PI/4)]);
  else { const g=[0,0,0].map(()=>0.7+Math.random()), s=g[0]+g[1]+g[2]; let a=Math.random()*PI; B=g.map((v)=>{ const b=[Math.cos(a),Math.sin(a)], l=0.95+0.1*Math.random(); a+=v*PI/s; return [l*b[0],l*b[1]]; }); }
  Kv=polygon(B.map(()=>1)); Kp=B.concat(B.map(b=>[-b[0],-b[1]])).sort((p,q)=>Math.atan2(p[1],p[0])-Math.atan2(q[1],q[0]));
  SL=150/Math.max(...Kv.map(p=>Math.hypot(...p))); SR=135/Math.max(...B.map(b=>Math.hypot(...b)));
  X=[0.35*Kv[0][0]+0.1*Kv[1][0],0.35*Kv[0][1]+0.1*Kv[1][1]]; XI=[0.3*(B[0][0]+B[1][0]),0.3*(B[0][1]+B[1][1])];
  for (const b of root.querySelectorAll('[data-b]')) b.classList.toggle('on',b.dataset.b===n); }
// for each j, along the line Re w = <b_j,x>, at h = lambda (1-(1-s)^2): |F^{-1}|^2 (independent of k) and I_k
const NT=240;
const lam=(t)=>F(Math.cos(PI*(1-t)/2),Math.sin(PI*(1-t)/2))[1];
let cols=[];
function columns(){ limit=null; cols=B.map((b)=>{ const t=dot(b,X), L=lam(t); let lo=-1, hi=1; for (let n=0;n<40;n++){ const c=(lo+hi)/2; if (F(c,0)[0]<t) lo=c; else hi=c; }
    const us=[[lo,0]], H=(s)=>L*(1-(1-s)*(1-s)); for (let n=1;n<=NT;n++) us.push(rk(us[n-1],H(n/NT)-H((n-1)/NT))); return {t,L,us,H}; }); fiber=polygon(cols.map(c=>c.L)); }
function tables(){ tab=cols.map(({L,us,H})=>{ const I=[0], U=us.map((u)=>Math.min(1,u[0]*u[0]+u[1]*u[1])), M=U.map((v)=>Math.pow(v,k)), g=us.map((u)=>dens(u,k));
    for (let n=1;n<=NT;n++){ const h=H(n/NT)-H((n-1)/NT); I.push(I[n-1]+h*(g[n]+g[n-1])/2); } return {L,I,M,U}; }); }
function look(T,A,h){ const v=Math.min(1,Math.abs(h)/T.L), s=(1-Math.sqrt(1-v))*NT, n=Math.min(NT-1,Math.floor(s)); return A[n]+(s-n)*(A[n+1]-A[n]); }
const f2=(y)=>{ let s=0; for (let j=0;j<tab.length;j++) s+=look(tab[j],tab[j].M,dot(B[j],y)); return s; };
// the point y = r (cos a, sin a), its image xi = B^*(p) (the field xi), and the numbers |F^{-1}(<b_j,x+iy>)|^2, which are ordered as the |(f_k)_j|
function node(a,r,c){ const y=[r*Math.cos(a),r*Math.sin(a)], xi=[0,0], U=[];
  tab.forEach((T,j)=>{ const h=dot(B[j],y), I=Math.sign(h)*look(T,T.I,h); U.push(look(T,T.U,h)); xi[0]+=I*B[j][0]; xi[1]+=I*B[j][1]; }); return {y,xi,U,a,c}; }
// the radius r >= r0 with |f_k(x+iy)|^2 = c in the direction a: regula falsi, with a bisection at every third step
function radius(a,c,r0){ const d=[Math.cos(a),Math.sin(a)]; let hi=Infinity; for (let j=0;j<tab.length;j++) hi=Math.min(hi,tab[j].L/Math.max(1e-12,Math.abs(dot(B[j],d))));
  const g=(r)=>f2([r*d[0],r*d[1]])-c; let lo=r0||0, gl=g(lo), gh=g(hi); if (gl>=0) return lo;
  for (let n=0;n<45&&hi-lo>1e-7;n++){ const r=n%3===2?(lo+hi)/2:lo-gl*(hi-lo)/(gh-gl), v=g(r); if (Math.abs(v)<1e-5) return r; if (v<0){ lo=r; gl=v; } else { hi=r; gh=v; } }
  return (lo+hi)/2; }
const point=(a,c)=>node(a,radius(a,c),c);
// nodes of the mesh in each direction: INN points up to |f_k|^2 = 1/LEV, then the values n/LEV
const LEV=12, INN=7, TOP=INN+LEV-1;
// directions in [0,pi), refined near the vertices of the fiber of Omega-bar; Phi_k commutes with y -> -y
function directions(){ const as=[]; for (let n=0;n<60;n++) as.push(PI*n/60);
  for (const v of fiber){ const a=Math.atan2(v[1],v[0]); if (a<0||a>=PI) continue; as.push(a); for (let n=0;n<18;n++) for (const s of [1,-1]) as.push((a+s*0.3*Math.pow(0.66,n)+PI)%PI); }
  return as.sort((p,q)=>p-q); }
const symmetric=(half)=>half.concat(half.map(row=>row.map(p=>({y:[-p.y[0],-p.y[1]],xi:[-p.xi[0],-p.xi[1]],U:p.U,a:p.a+PI,c:p.c}))));
// the whole fiber of Omega-bar
const limitMesh=()=>symmetric(directions().map((a)=>{ const d=[Math.cos(a),Math.sin(a)], r=Math.min(...B.map((b,j)=>cols[j].L/Math.max(1e-12,Math.abs(dot(b,d))))), row=[];
  for (let n=0;n<=16;n++) row.push(node(a,r*(1-(1-n/16)*(1-n/16)),0)); return row; }));
function build(){ k=KS[+inp.value]; out.textContent='= '+k; tables(); if (!limit) limit=cells(limitMesh()); const c0=f2([0,0]); mesh=null; if (c0>=0.9999) return;
  const half=directions().map((a)=>{ const row=[]; let r=radius(a,Math.max(1/LEV,c0)); for (let n=0;n<INN;n++) row.push(node(a,r*n/INN,c0));
    for (let n=1;n<=LEV;n++){ const c=Math.max(n/LEV,c0); r=radius(a,c,r); row.push(node(a,r,c)); } return row; });
  mesh=symmetric(half);
  solve(c0); }
// the pairs of indices, in the order of the colours
const pairs=()=>B.length===2?[[0,1]]:B.length===3?[[0,1],[0,2],[1,2]]:[[0,1],[1,2],[2,3],[0,3],[0,2],[1,3]];
// the part of a polygon on which U_i and U_l are the two largest of the U_j, interpolating linearly
function clip(P,pair){ for (const i of pair) for (let j=0;j<B.length&&P.length;j++){ if (pair.includes(j)) continue; const Q=[];
    P.forEach((p,n)=>{ const q=P[(n+1)%P.length], u=p.U[i]-p.U[j], v=q.U[i]-q.U[j]; if (u>=0) Q.push(p); if (u*v<0){ const t=u/(u-v), mix=(a,b)=>a.map((z,l)=>z+t*(b[l]-z)); Q.push({y:mix(p.y,q.y),xi:mix(p.xi,q.xi),U:mix(p.U,q.U)}); } });
    P=Q; } return P; }
// the cells of the mesh, cut along the curves |(f_k)_i| = |(f_k)_j|, for each choice of the two largest coordinates
function cells(mesh){ const J=pairs(), out=J.map(()=>[]), n=mesh.length;
  const top=(p)=>J.findIndex(([i,l])=>p.U.every((u,j)=>j===i||j===l||(u<=p.U[i]&&u<=p.U[l])));
  for (let a=0;a<n;a++){ const r=mesh[a], q=mesh[(a+1)%n]; for (let j=0;j<r.length-1;j++){ const c=[r[j],r[j+1],q[j+1],q[j]];
    const l=c.map(top); if (l.every(v=>v===l[0])){ out[l[0]].push(c); continue; }
    for (const t of [[c[0],c[1],c[2]],[c[0],c[2],c[3]]]) J.forEach((pair,i)=>{ const P=clip(t,pair); if (P.length>2) out[i].push(P); }); } }
  return out; }
// the point of the fiber of Omega_k whose image is closest to XI
function solve(c0){ let d=Infinity; const dist=(p)=>Math.hypot(p.xi[0]-XI[0],p.xi[1]-XI[1]);
  for (const r of mesh) for (const p of r){ const e=dist(p); if (e<d){ d=e; best=p; } }
  let sa=0.05, sc=0.5/LEV; for (let n=0;n<160&&d>1e-4;n++){ let hit=false;
    for (const [i,j] of [[1,0],[-1,0],[0,1],[0,-1],[1,1],[-1,-1],[1,-1],[-1,1]]){ const q=point(best.a+i*sa,Math.min(1,Math.max(c0,best.c+j*sc))), e=dist(q); if (e<d){ d=e; best=q; hit=true; } }
    if (!hit){ sa/=2; sc/=2; } } }
// the vertex v of the fiber of Omega-bar whose triangle contains XI, or is closest to it, and the point of the triangle (the field xi) closest to XI
const triangle=(v)=>v.J.map((j,n)=>[v.e[n]*B[j][0],v.e[n]*B[j][1]]);
function limitPoint(){ let out=null; const O=[0,0];
  for (const v of fiber){ const [a,b]=triangle(v), D=a[0]*b[1]-a[1]*b[0], s=(XI[0]*b[1]-XI[1]*b[0])/D, t=(a[0]*XI[1]-a[1]*XI[0])/D;
    if (s>=0&&t>=0&&s+t<=1) return {v,xi:XI};
    for (const [p,q] of [[a,b],[O,a],[O,b]]){ const e=[q[0]-p[0],q[1]-p[1]], l=Math.max(0,Math.min(1,((XI[0]-p[0])*e[0]+(XI[1]-p[1])*e[1])/dot(e,e))), xi=[p[0]+l*e[0],p[1]+l*e[1]], d=Math.hypot(xi[0]-XI[0],xi[1]-XI[1]); if (!out||d<out.d) out={v,xi,d}; } }
  return out; }
const PL=(p)=>[180+SL*p[0],180-SL*p[1]], PR=(p)=>[180+SR*p[0],180-SR*p[1]];
function draw(){
  const fg=css('--text-normal'), muted=css('--text-muted'), rule=css('--background-modifier-border'), surf=css('--background-primary'), pal=['--s1','--s2','--s3','--s4','--s5','--s6'].map(css);
  for (const s of [sL,sR,tL,tR]){ s.replaceChildren(); el('line',{x1:0,y1:180,x2:360,y2:180,stroke:rule},s); el('line',{x1:180,y1:0,x2:180,y2:360,stroke:rule},s); }
  for (const s of [sL,tL]) el('path',{d:dpath(Kv.map(PL))+' Z',fill:'none',stroke:fg,'stroke-width':1.5},s);
  el('path',{d:dpath(fiber.map(PL))+' Z',fill:'none',stroke:fg,'stroke-width':1,'stroke-dasharray':'4 3'},sL);
  for (const s of [sR,tR]) el('path',{d:dpath(Kp.map(PR))+' Z',fill:'none',stroke:fg,'stroke-width':1.2,'stroke-dasharray':'4 3'},s);
  limit.forEach((L,i)=>{ if (L.length) el('path',{d:L.map(c=>dpath(c.map(p=>PL(p.y)))+' Z').join(' '),fill:pal[i],'fill-opacity':0.4},tL); });
  el('path',{d:dpath(fiber.map(PL))+' Z',fill:'none',stroke:fg,'stroke-width':1.6},tL);
  // K polar is hatched, and the triangles are drawn over the hatching
  const hatch=el('pattern',{id:'sm-hatch',width:7,height:7,patternUnits:'userSpaceOnUse',patternTransform:'rotate(45)'},el('defs',{},tR)); el('line',{x1:0,y1:0,x2:0,y2:7,stroke:muted,'stroke-width':1},hatch);
  el('path',{d:dpath(Kp.map(PR))+' Z',fill:'url(#sm-hatch)',stroke:'none'},tR);
  for (const v of fiber) el('path',{d:dpath([[0,0],...triangle(v)].map(PR))+' Z',fill:surf,stroke:surf},tR);
  B.forEach((b,j)=>{ for (const e of [1,-1]){ const p=PR([e*b[0],e*b[1]]), l=Math.hypot(...b); label(tR,p[0]+17*e*b[0]/l,p[1]-15*e*b[1]/l+5,(e<0?'−':'')+'b'+SUBSCRIPT(j+1)).style.fontSize='17px'; } });
  const J=pairs(), colour=(v)=>pal[J.findIndex(([i,l])=>i===v.J[0]&&l===v.J[1])];
  for (const v of fiber){ const T=triangle(v); el('path',{d:dpath([[0,0],...T].map(PR))+' Z',fill:colour(v),'fill-opacity':0.4},tR);
    for (const c of [1,2,3,4]) el('path',{d:dpath(T.map(p=>PR([p[0]*c/4,p[1]*c/4]))),fill:'none',stroke:fg,'stroke-width':c===4?1.6:0.8},tR);
    const p=PL(v); el('circle',{cx:p[0],cy:p[1],r:4,fill:colour(v)},tL); }
  const G=mesh&&cells(mesh);
  if (mesh) for (const [s,P,key] of [[sL,PL,'y'],[sR,PR,'xi']]){
    G.map(L=>L.map(c=>dpath(c.map(p=>P(p[key])))+' Z').join(' ')).forEach((v,i)=>{ if (v) el('path',{d:v,fill:pal[i],'fill-opacity':0.4},s); });
    for (const j of [1,2,3,4].map(n=>INN-1+n*LEV/4)) if (Math.hypot(...mesh[0][j].y)>1e-6) el('path',{d:dpath(mesh.map(r=>P(r[j][key])))+' Z',fill:'none',stroke:fg,'stroke-width':j===TOP?1.6:0.8},s); }
  const a=PL(Kv[0]), x=PL(X), lim=limitPoint(); label(tL,12,24,'k → ∞',undefined,'start');
  for (const [l,r,y,xi] of [mesh?[sL,sR,best.y,best.xi]:[sL,sR],[tL,tR,lim.v,lim.xi]]){
    label(l,Math.min(a[0]+14,346),a[1]-4,'K'); label(r,334,30,'K°');
    el('circle',{cx:x[0],cy:x[1],r:7,fill:surf,stroke:fg,'stroke-width':2.5},l); label(l,x[0]+15,x[1]-8,'x');
    if (!y) continue; const p=PL(y), q=PR(xi);
    el('circle',{cx:p[0],cy:p[1],r:4.5,fill:fg,stroke:surf,'stroke-width':1.5},l); label(l,p[0]+13,p[1]-7,'y');
    el('circle',{cx:q[0],cy:q[1],r:7,fill:fg,stroke:surf,'stroke-width':2},r); label(r,q[0]+15,q[1]-8,'ξ'); } }
let what='', queued=false;
const run=(w)=>{ if (w==='x') what='x'; else if (!what) what=w; if (queued) return; queued=true; requestAnimationFrame(()=>{ queued=false; if (what==='x') columns(); what=''; build(); draw(); }); };
function clampK(p){ const s=Math.max(...B.map(b=>Math.abs(dot(b,p))))/0.97; return s>1?[p[0]/s,p[1]/s]:p; }
for (const s of [sL,tL]) drag(s,(p)=>{ X=clampK([(p[0]-180)/SL,(180-p[1])/SL]); run('x'); });
for (const s of [sR,tR]) drag(s,(p)=>{ XI=[(p[0]-180)/SR,(180-p[1])/SR]; if (mesh) solve(f2([0,0])); draw(); });
inp.addEventListener('input',()=>run('k'));
for (const b of root.querySelectorAll('[data-b]')) b.addEventListener('click',()=>{ setBody(b.dataset.b); run('x'); });
setBody('hex'); columns(); build(); draw(); onTheme(draw);
}
