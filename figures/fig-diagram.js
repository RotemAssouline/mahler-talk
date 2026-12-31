// The commutative diagram of Phi_k (n = 2), in #fig-diagram. Uses fiberGeometry() of fig-fibers-k.js; b_j is alpha_j.
//     Omega_k   -- g o A -->   B_2k^m
//        | Phi_k                  | (Re h, t)
//     K x K polar  <-- A^{-1} x A* --  A(K) x Q polar
// Drag x or y; drag the cube or the octahedron to rotate. The index j has the same colour in all panels.
function figDiagram(){
const root=document.getElementById('fig-diagram');
const G=fiberGeometry(), {PI,F,rk,css,el,SUBSCRIPT,label,onTheme,dpath,dot}=G, KS=[1,2,3,4,6,8,12,16,24,32];
const style=document.createElement('style'); style.textContent=`
#fig-diagram { position:relative; }
#fig-diagram .bar { display:flex; justify-content:flex-end; gap:.4rem; align-items:center; height:32px; margin-bottom:8px; font-size:.85em; color:var(--text-muted); }
#fig-diagram button { font:inherit; padding:.15rem .55rem; border:1px solid var(--background-modifier-border); border-radius:4px; background:var(--background-primary); color:var(--text-normal); cursor:pointer; }
#fig-diagram button.on { border-color:#2a78d6; box-shadow:inset 0 0 0 1px #2a78d6; }
#fig-diagram output { min-width:2.4em; color:var(--text-normal); }
#fig-diagram .grid { position:relative; display:grid; grid-template-columns:1fr 1fr; column-gap:104px; row-gap:52px; }
#fig-diagram .cell { box-sizing:border-box; border:1px solid var(--background-modifier-border); border-radius:4px; padding:.3rem; }
#fig-diagram .h { font:17px "Times New Roman",Times,serif; margin:0 0 0 .3rem; height:24px; }
#fig-diagram .two { display:grid; grid-template-columns:1fr 1fr; }
#fig-diagram .cell svg { width:100%; height:auto; display:block; user-select:none; touch-action:none; }
#fig-diagram .drag { cursor:crosshair; } #fig-diagram .turn { cursor:grab; }
#fig-diagram .arrows { position:absolute; left:0; top:0; width:100%; height:100%; pointer-events:none; overflow:visible; }`; document.head.appendChild(style);
const S='<svg viewBox="0 0 360 360"></svg>', T=S.replace('<svg','<svg class="drag"'), U=S.replace('<svg','<svg class="turn"');
root.innerHTML=`<div class="bar"><i>K</i>: <button data-b="par">parallelogram</button><button data-b="hex">hexagon</button><span style="width:.6rem"></span><i>k</i> <input type="range" min="0" max="${KS.length-1}" value="1" aria-label="k"><output></output></div><div class="grid">
<div class="cell"><div class="h"><i>z</i> = <i>x</i> + <i>iy</i> ∈ Ω<sub><i>k</i></sub></div><div class="two">${T}${T}</div></div>
<div class="cell"><div class="h"><i>w</i> = <i>g</i>(<i>Az</i>) ∈ 𝔹<sub>2<i>k</i></sub><sup><i>m</i></sup></div><svg viewBox="0 0 720 360"></svg></div>
<div class="cell"><div class="h">Φ<sub><i>k</i></sub>(<i>z</i>) = (<i>x</i>, <i>A</i>*<i>t</i>) ∈ <i>K</i> × <i>K</i>°</div><div class="two">${T}${S}</div></div>
<div class="cell"><div class="h">(Re <i>h</i>(<i>w</i>), <i>t</i>(<i>w</i>)) = (<i>Ax</i>, <i>t</i>) ∈ <i>A</i>(<i>K</i>) × <i>Q</i>°</div><div class="two">${U}${U}</div></div>
<svg class="arrows" aria-hidden="true"></svg></div>`;
const [sX,sY,sW,sK,sP,sQ,sO,sA]=root.querySelectorAll('svg'), inp=root.querySelector('input'), out=root.querySelector('output'), cells=[...root.querySelectorAll('.cell')], grid=root.querySelector('.grid');
let m, SL, SY, SR, X, dir, rho, k, base, limits, yaw=-0.55, pitch=0.42; // y = rho R dir, where R is the length of the fiber in the direction dir
const line=(s,a,b,col,wd,extra)=>el('line',{x1:a[0],y1:a[1],x2:b[0],y2:b[1],stroke:col,'stroke-width':wd,...extra},s);
const poly=(s,P,attrs)=>el('path',{d:dpath(P)+' Z',...attrs},s);
const knob=(s,p,r)=>el('circle',{cx:p[0],cy:p[1],r:r||8,fill:css('--text-normal'),stroke:css('--background-primary'),'stroke-width':2},s);
function text(s,x,y,str,col,anchor){ const t=label(s,x,y,str,col,anchor); t.style.fontSize='24px'; return t; }
function arrow(s,a,b,col,wd,h){ const l=Math.hypot(b[0]-a[0],b[1]-a[1]); if (l<1) return; h=Math.min(h,0.7*l); const u=[(b[0]-a[0])/l,(b[1]-a[1])/l], c=[b[0]-h*u[0],b[1]-h*u[1]];
  line(s,a,c,col,wd); poly(s,[b,[c[0]-0.45*h*u[1],c[1]+0.45*h*u[0]],[c[0]+0.45*h*u[1],c[1]-0.45*h*u[0]]],{fill:col}); }
const real=(t)=>{ let lo=-1, hi=1; for (let n=0;n<30;n++){ const c=(lo+hi)/2; if (F(c,0)[0]<t) lo=c; else hi=c; } return (lo+hi)/2; }; // g(t) for real t
const empty=(s)=>G.B.reduce((a,b)=>a+Math.pow(Math.abs(real(s*dot(b,X))),2*k),0)>=0.97;
function setBody(n){ G.setBody(n); m=G.B.length; SL=145/Math.max(...G.Kv.map(p=>Math.hypot(...p))); SY=SL/G.lambda(0); SR=130/Math.max(...G.B.map(b=>Math.hypot(...b)));
  X=[0.45*G.top[0]-0.15,0.45*G.top[1]]; dir=n==='par'?[0.5,0.866]:[0.82,0.572]; rho=0.93;
  for (const b of root.querySelectorAll('[data-b]')) b.classList.toggle('on',b.dataset.b===n); }
function compute(){ k=KS[+inp.value]; out.textContent='= '+k;
  if (empty(1)){ let lo=0, hi=1; for (let n=0;n<14;n++){ const c=(lo+hi)/2; if (empty(c)) hi=c; else lo=c; } X=[lo*X[0],lo*X[1]]; } // Omega_k has no point over x
  base=G.B.map(b=>real(dot(b,X))); const cols=G.B.map(b=>G.column(dot(b,X))); limits=G.polygon(cols.map(c=>c.L)); G.setPower(cols,k); }
const fiberRadius=(d)=>G.radius(d,1,0);
// the points g(alpha_j(x) + is), 0 <= s <= h, computed from u' = i/h'(u)
function curve(j,h,N){ let u=[base[j],0]; const P=[u], H=(n)=>h*(1-(1-n/N)**2); for (let n=1;n<=N;n++){ u=rk(u,H(n)-H(n-1)); P.push(u); } return P; }
function rot(v){ const cy=Math.cos(yaw), sy=Math.sin(yaw), cp=Math.cos(pitch), sp=Math.sin(pitch), x=cy*v[0]-sy*v[1], y=sy*v[0]+cy*v[1]; return [x,sp*y+cp*v[2]]; }
const unit=(j,e)=>Array.from({length:m},(_,i)=>i===j?e:0);
function draw(){
  const fg=css('--text-normal'), muted=css('--text-muted'), rule=css('--background-modifier-border'), card=css('--background-secondary'), pal=['--s4','--s6','--s5'].map(css);
  const R=fiberRadius(dir), y=[rho*R*dir[0],rho*R*dir[1]], Ax=G.B.map(b=>dot(b,X));
  const w=G.B.map((b,j)=>{ const h=dot(b,y), u=curve(j,Math.abs(h),40)[40]; return [u[0],h<0?-u[1]:u[1]]; });
  const t=w.map(u=>Math.sign(u[1])*Math.pow(u[0]*u[0]+u[1]*u[1],k));
  for (const s of [sX,sY,sW,sK,sP,sQ,sO]) s.replaceChildren();
  for (const s of [sX,sY,sK,sP]){ line(s,[10,180],[350,180],rule,1); line(s,[180,10],[180,350],rule,1); }
  // K and x, twice
  const PL=(p)=>[180+SL*p[0],180-SL*p[1]], edge=(p,q)=>G.B.findIndex(b=>Math.abs(dot(b,p)-dot(b,q))<1e-9&&Math.abs(Math.abs(dot(b,p))-1)<1e-9);
  for (const s of [sX,sK]){ poly(s,G.Kv.map(PL),{fill:card}); G.Kv.forEach((p,i)=>{ const q=G.Kv[(i+1)%G.Kv.length]; line(s,PL(p),PL(q),pal[edge(p,q)],3,{'stroke-linecap':'round'}); });
    const p=PL(X); knob(s,p); text(s,p[0]+15,p[1]-10,'x'); text(s,330,36,'K'); }
  // {y : x+iy in Omega_k} and, dashed, {y : x+iy in Omega}
  const PY=(p)=>[180+SY*p[0],180-SY*p[1]], ring=[], tips=limits.map(v=>Math.atan2(v[1],v[0])), as=[...Array(120).keys()].map(n=>2*PI*n/120-PI);
  for (const a of tips) for (let n=0;n<7;n++) for (const e of [1,-1]) as.push(a+e*0.15*0.4**n);
  for (const a of as.sort((a,b)=>a-b)){ const d=[Math.cos(a),Math.sin(a)], r=fiberRadius(d); ring.push(PY([r*d[0],r*d[1]])); }
  poly(sY,ring,{fill:card,stroke:fg,'stroke-width':1.8}); poly(sY,limits.map(PY),{fill:'none',stroke:muted,'stroke-width':1.3,'stroke-dasharray':'5 4'});
  { const p=PY(y); knob(sY,p); text(sY,p[0]+15,p[1]-10,'y'); }
  // the discs, the curves Re h = alpha_j(x), and w_j
  const r=m===2?125:105, cx=m===2?[200,520]:[122,360,598];
  for (let j=0;j<m;j++){ const P=(u)=>[cx[j]+r*u[0],190-r*u[1]], c=curve(j,G.tab[j].L*(1-1e-6),40);
    line(sW,[cx[j]-r,190],[cx[j]+r,190],rule,1); line(sW,[cx[j],190-r],[cx[j],190+r],rule,1);
    el('circle',{cx:cx[j],cy:190,r,fill:'none',stroke:fg,'stroke-width':1.5},sW);
    el('path',{d:dpath(c.slice().reverse().map(u=>P([u[0],-u[1]])).concat(c.map(P))),fill:'none',stroke:pal[j],'stroke-width':3},sW);
    knob(sW,P(w[j])); text(sW,cx[j]+0.78*r,190-0.86*r,'w'+SUBSCRIPT(j+1),pal[j],'start'); }
  // the cube with A(K) and Ax, and the octahedron with t
  const flat=m===2, cube=flat?(v)=>[180+110*v[0],180-110*v[1]]:(v)=>{ const p=rot(v); return [180+95*p[0],180-95*p[1]]; }, octa=flat?(v)=>[180+130*v[0],180-130*v[1]]:(v)=>{ const p=rot(v); return [180+145*p[0],180-145*p[1]]; };
  for (let j=0;j<m;j++){ line(sQ,cube(unit(j,-1.35)),cube(unit(j,1.35)),pal[j],1.2); line(sO,octa(unit(j,-1.2)),octa(unit(j,1.2)),pal[j],1.2); }
  if (!flat) for (let c=0;c<8;c++) for (let j=0;j<3;j++) if (!(c>>j&1)){ const v=[0,1,2].map(i=>(c>>i&1)?1:-1), q=v.slice(); q[j]=1; line(sQ,cube(v),cube(q),muted,1,{'stroke-dasharray':'4 3'}); }
  const AK=G.Kv.map(p=>G.B.map(b=>dot(b,p))); poly(sQ,AK.map(cube),{fill:card,'fill-opacity':0.8});
  G.Kv.forEach((p,i)=>{ const n=(i+1)%AK.length; line(sQ,cube(AK[i]),cube(AK[n]),pal[edge(p,G.Kv[n])],3,{'stroke-linecap':'round'}); });
  { const p=cube(Ax); knob(sQ,p); text(sQ,p[0]+13,p[1]-10,'Ax',undefined,'start'); text(sQ,330,36,'Q'); }
  if (flat) poly(sO,[[1,0],[0,1],[-1,0],[0,-1]].map(octa),{fill:card,stroke:muted,'stroke-width':1.3});
  else for (let i=0;i<3;i++) for (let j=i+1;j<3;j++) for (const a of [1,-1]) for (const b of [1,-1]) line(sO,octa(unit(i,a)),octa(unit(j,b)),muted,1.2);
  for (let j=0;j<m;j++) for (const e of [1,-1]){ const p=octa(unit(j,e)); el('circle',{cx:p[0],cy:p[1],r:6,fill:pal[j]},sO); }
  { let v=unit(0,0); for (let j=0;j<m;j++){ const q=v.slice(); q[j]=t[j]; arrow(sO,octa(v),octa(q),pal[j],4,13); v=q; } const p=octa(t); knob(sO,p); text(sO,p[0]+14,p[1]-10,'t'); text(sO,326,36,'Q°'); }
  // K polar and A* t, the sum of the t_j alpha_j
  const PR=(p)=>[180+SR*p[0],180-SR*p[1]]; poly(sP,G.Kp.map(PR),{fill:card,stroke:fg,'stroke-width':1.5});
  G.B.forEach((b,j)=>{ for (const e of [1,-1]){ const p=PR([e*b[0],e*b[1]]), l=Math.hypot(...b); el('circle',{cx:p[0],cy:p[1],r:6,fill:pal[j]},sP); text(sP,p[0]+24*e*b[0]/l,p[1]-22*e*b[1]/l+7,(e<0?'−':'')+'α'+SUBSCRIPT(j+1),pal[j]); } });
  { let v=[0,0]; G.B.forEach((b,j)=>{ const q=[v[0]+t[j]*b[0],v[1]+t[j]*b[1]]; arrow(sP,PR(v),PR(q),pal[j],4,13); v=q; }); const p=PR(v); knob(sP,p); text(sP,p[0]+14,p[1]+(p[1]>180?24:-10),'A*t',undefined,'start'); text(sP,326,36,'K°'); }
  arrows(muted,fg); root.state={X,y,w,t,k,Ax,B:G.B}; }
function arrows(col,fg){ sA.replaceChildren(); const g=grid.getBoundingClientRect(), [a,b,c,d]=cells.map(e=>{ const r=e.getBoundingClientRect(); return {l:r.left-g.left,r:r.right-g.left,t:r.top-g.top,b:r.bottom-g.top}; }), mid=(p,q)=>(p+q)/2;
  const name=(x,y,parts,anchor)=>{ const t=el('text',{x,y,'text-anchor':anchor},sA); t.style.cssText='font:19px "Times New Roman",Times,serif;fill:'+fg; for (const [s,it] of parts){ const u=el('tspan',{},t); u.textContent=s; if (it) u.style.fontStyle='italic'; } };
  let y=mid(a.t,a.b); arrow(sA,[a.r+7,y],[b.l-7,y],col,1.6,11); name(mid(a.r,b.l),y-10,[['g',1],[' ∘ ',0],['A',1]],'middle');
  y=mid(c.t,c.b); arrow(sA,[d.l-7,y],[c.r+7,y],col,1.6,11); name(mid(c.r,d.l),y-10,[['A',1],['⁻¹ × ',0],['A',1],['*',0]],'middle');
  let x=mid(a.l,a.r); arrow(sA,[x,a.b+5],[x,c.t-5],col,1.6,11); name(x+12,mid(a.b,c.t)+6,[['Φ',0],['ₖ',1]],'start');
  x=mid(b.l,b.r); arrow(sA,[x,b.b+5],[x,d.t-5],col,1.6,11); name(x+12,mid(b.b,d.t)+6,[['(Re ',0],['h',1],[', ',0],['t',1],[')',0]],'start'); }
let moved=false, queued=false;
const run=(x)=>{ moved=moved||x; if (queued) return; queued=true; requestAnimationFrame(()=>{ queued=false; if (moved) compute(); moved=false; draw(); }); };
function drag(s,start,move){ let on=false; const at=(ev)=>{ const b=s.getBoundingClientRect(); return [(ev.clientX-b.left)*360/b.width,(ev.clientY-b.top)*360/b.height]; };
  s.addEventListener('pointerdown',(ev)=>{ ev.preventDefault(); on=true; s.setPointerCapture(ev.pointerId); start(at(ev)); }); s.addEventListener('pointermove',(ev)=>{ if (on) move(at(ev)); });
  for (const n of ['pointerup','pointercancel']) s.addEventListener(n,()=>{ on=false; }); }
const setX=(p)=>{ const v=[(p[0]-180)/SL,(180-p[1])/SL], s=Math.max(1,Math.max(...G.B.map(b=>Math.abs(dot(b,v))))/0.97); X=[v[0]/s,v[1]/s]; run(true); };
const setY=(p)=>{ const v=[(p[0]-180)/SY,(180-p[1])/SY], l=Math.hypot(...v); if (l>1e-3){ dir=[v[0]/l,v[1]/l]; rho=Math.min(1,l/fiberRadius(dir)); } else rho=0; run(false); };
drag(sX,setX,setX); drag(sK,setX,setX); drag(sY,setY,setY);
for (const s of [sQ,sO]){ let p0; drag(s,(p)=>{ p0=p; },(p)=>{ if (m===2) return; yaw+=(p[0]-p0[0])*0.01; pitch=Math.max(-1.4,Math.min(1.4,pitch+(p[1]-p0[1])*0.01)); p0=p; run(false); }); }
inp.addEventListener('input',()=>run(true));
for (const b of root.querySelectorAll('[data-b]')) b.addEventListener('click',()=>{ setBody(b.dataset.b); run(true); });
setBody('hex'); compute(); draw(); onTheme(draw); new ResizeObserver(()=>arrows(css('--text-muted'),css('--text-normal'))).observe(grid);
}
