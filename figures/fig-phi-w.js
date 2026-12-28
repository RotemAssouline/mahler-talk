function figPhiW(){
// The map Phi of polytopes.html on Psi^{-1}(B(K) x Q polar), for a parallelogram (m = 2) or a hexagon (m = 3), in #fig-Phi-W.
// The panels are laid out as the commutative diagram in polytopes.html:
//     W  --Psi-->  B(K) x Q polar
//        \Phi            | B^{-1} x B^*
//         `------>  K x K polar
// W: the planes of w_1, ..., w_m with the unit circle and the rays of argument +-(pi/2)(1 - <b_j,x>); by the definitions of Psi and W,
//   w_j lies on the ray of sign p_j, at modulus |p_j|^{1/2}.
// B(K) x Q polar: for m = 3, the cube Q with the section B(K) and the point B(x), and the octahedron Q polar with the point p and
//   the fiber of Phi through w, i.e. the segment {p' in Q polar : B*(p') = B*(p)}, along which p can be dragged. Dragging elsewhere rotates. For m = 2, B(K) = Q, and the fiber is a point.
// K x K polar: K with the point x, the facets <b_j,.> = +-1 in the colour of j; K polar with the vertices +-b_j, and the point
//   B*(p) = sum_j p_j b_j, joined to 0 by the path with steps p_j b_j.
// For m = 3 the buttons J choose the piece W_J of W: for |J| = 2 the panels show Phi = (B_J^{-1} x B_J*) o Psi on {w in W_J : |w| <= 1}, with
//   w_k = 0 for k not in J, the set B_J(K) in the square [-1,1]^J, the point p in the square Q polar cap (R^J)^*, and the set
//   conv{+-b_j : j in J} of the points B_J*(p), to which the point in K polar is confined.
// Dragging x changes only the arguments of the w_j, dragging B*(p) or p along the fiber only their moduli and signs.
const root=document.getElementById('fig-Phi-W'); if (!root) return;
const PI=Math.PI, NS='http://www.w3.org/2000/svg';
function el(tag, attrs, parent){ const e=document.createElementNS(NS, tag); for (const k in attrs) e.setAttribute(k, attrs[k]); if (parent) parent.appendChild(e); return e; }
// labels: italic serif letters and Unicode sub- and superscripts, as plain SVG text
function label(parent, x, y, segs, size, anchor, color){ const t=el('text',{x:x,y:y,'text-anchor':anchor||'middle'},parent);
  t.style.fontFamily='var(--font-interface, sans-serif)'; t.style.fontSize=(size||12)+'px'; t.style.fill=color||css('--fg');
  let low=false; const dy=(size||12)*0.28; // it = 1: italic, it = 2: italic subscript
  for (const [s,it] of segs){ const sp=el('tspan',{},t); sp.textContent=s; if ((it===2)!==low){ low=!low; sp.setAttribute('dy', low?dy:-dy); }
    if (it===2){ sp.style.fontStyle='italic'; sp.style.fontFamily='"Times New Roman", Times, serif'; sp.style.fontSize='0.8em'; }
    else if (it){ sp.style.fontStyle='italic'; sp.style.fontFamily='"Times New Roman", Times, serif'; sp.style.fontSize='1.2em'; } }
  return t; }
const PALETTE={
  light:{'--s1':'#2a78d6','--s2':'#eb6834','--s3':'#1baf7a','--fg':'#222222','--muted':'#777777','--rule':'#dddddd','--card':'#f2f2f2','--surface':'#ffffff'},
  dark:{'--s1':'#3987e5','--s2':'#d95926','--s3':'#199e70','--fg':'#dcddde','--muted':'#999999','--rule':'#3a3a3a','--card':'#262626','--surface':'#1e1e1e'} };
const TOKENS={'--fg':'--text-normal','--muted':'--text-muted','--rule':'--background-modifier-border','--card':'--background-secondary','--surface':'--background-primary'};
const isDark=()=>document.body.classList.contains('theme-dark');
function css(name){ if (TOKENS[name]){ const v=getComputedStyle(document.body).getPropertyValue(TOKENS[name]).trim(); if (v) return v; } return PALETTE[isDark()?'dark':'light'][name]||'#888888'; }

const style=document.createElement('style');
style.textContent=`
#fig-Phi-W .fw-box { max-width:1060px; margin:0 auto; position:relative; }
#fig-Phi-W .fw-bar { display:flex; flex-wrap:wrap; gap:.35rem; align-items:center; margin:0; position:absolute; z-index:1; left:0; top:51px; width:458px; zoom:.92; font-size:.85em; color:var(--text-muted); }
#fig-Phi-W .fw-bar button { font:inherit; padding:.15rem .55rem; border:1px solid var(--background-modifier-border); border-radius:4px; background:var(--background-primary); color:var(--text-normal); cursor:pointer; }
#fig-Phi-W .fw-bar button.on { border-color:var(--interactive-accent, #2a78d6); box-shadow:inset 0 0 0 1px var(--interactive-accent, #2a78d6); }
#fig-Phi-W .fw-J { display:inline-flex; flex-wrap:wrap; gap:.35rem; align-items:center; margin-left:.8rem; }
#fig-Phi-W .fw-J[hidden] { display:none; }
#fig-Phi-W .fw-grid { position:relative; display:grid; grid-template-columns:422fr 48px 590fr; row-gap:34px; align-items:start; }
#fig-Phi-W .fw-cell { box-sizing:border-box; background:var(--background-primary); border:1px solid var(--background-modifier-border); border-radius:4px; padding:.3rem .3rem .2rem; }
#fig-Phi-W .fw-W { grid-column:1; grid-row:1 / 3; margin-top:117px; } #fig-Phi-W .fw-P { grid-column:3; grid-row:1; } #fig-Phi-W .fw-K { grid-column:3; grid-row:2; }
#fig-Phi-W .fw-h { font-family:var(--font-interface, sans-serif); font-size:.8em; color:var(--text-muted); margin:0 0 .15rem .2rem; }
#fig-Phi-W .fw-h i { font-family:"Times New Roman", Times, serif; font-size:1.15em; }
#fig-Phi-W .fw-two { display:grid; grid-template-columns:1fr 1fr; gap:.2rem; }
#fig-Phi-W svg.fw-s { width:100%; height:auto; display:block; user-select:none; -webkit-user-select:none; }
#fig-Phi-W svg.fw-arrows { position:absolute; left:0; top:0; width:100%; height:100%; pointer-events:none; overflow:visible; }
#fig-Phi-W .fw-box.narrow .fw-grid { grid-template-columns:1fr; row-gap:52px; }
#fig-Phi-W .fw-box.narrow .fw-W, #fig-Phi-W .fw-box.narrow .fw-P, #fig-Phi-W .fw-box.narrow .fw-K { grid-column:1; grid-row:auto; }
`;
document.head.appendChild(style);
const box=document.createElement('div'); box.className='fw-box'; root.appendChild(box);
box.innerHTML='<div class="fw-bar">K:<button data-b="square">square</button><button data-b="par">random parallelogram</button><button data-b="hex">regular hexagon</button><button data-b="rhex">random hexagon</button>'+
    '<span class="fw-J"><i>J</i> = <button data-j="012">{1,2,3}</button><button data-j="01">{1,2}</button><button data-j="02">{1,3}</button><button data-j="12">{2,3}</button></span></div>'+
  '<div class="fw-grid">'+
  '<div class="fw-cell fw-W"><div class="fw-h"><i>w</i> ∈ Ψ<sup>−1</sup>(<i>B</i>(<i>K</i>) × <i>Q</i>°)</div>'+
    '<svg class="fw-s" data-id="M" viewBox="0 0 440 175" role="img" aria-description="The planes of the coordinates w_j, with the rays determined by x and the coordinates of w"></svg></div>'+
  '<div class="fw-cell fw-P"><div class="fw-h">Ψ(<i>w</i>) = (<i>B</i>(<i>x</i>), <i>p</i>) ∈ <i>B</i>(<i>K</i>) × <i>Q</i>°</div>'+
    '<svg class="fw-s" data-id="P" viewBox="0 0 730 330" role="img" aria-description="Left: the cube Q with the section B(K) and the point B(x). Right: the octahedron Q polar with the point p and the fiber segment through it, parallel to the kernel of B*. Drag p along the segment; drag elsewhere to rotate."></svg></div>'+
  '<div class="fw-cell fw-K"><div class="fw-h">Φ(<i>w</i>) = (<i>x</i>, <i>B</i>*(<i>p</i>)) ∈ <i>K</i> × <i>K</i>°</div><div class="fw-two">'+
    '<svg class="fw-s" data-id="L" viewBox="0 0 360 360" role="img" aria-description="The body K and the point x"></svg>'+
    '<svg class="fw-s" data-id="R" viewBox="0 0 360 360" role="img" aria-description="The polar body K polar, the point B*(p), and the path from 0 to it with steps p_j b_j"></svg></div></div>'+
  '<svg class="fw-arrows" aria-hidden="true"></svg></div>';
const grid=box.querySelector('.fw-grid'), sA=box.querySelector('.fw-arrows');
const cW=box.querySelector('.fw-W'), cP=box.querySelector('.fw-P'), cK=box.querySelector('.fw-K');
const sL=box.querySelector('[data-id="L"]'), sR=box.querySelector('[data-id="R"]'), sP=box.querySelector('[data-id="P"]'), sM=box.querySelector('[data-id="M"]');
const PDESC=sP.getAttribute('aria-description');
new ResizeObserver(()=>{ box.classList.toggle('narrow', box.clientWidth<720); drawArrows(); }).observe(box);
for (const ev of ['mousedown','pointerdown','touchstart']) root.addEventListener(ev,(e)=>e.stopPropagation());

const dot=(a,b)=>a[0]*b[0]+a[1]*b[1];
const COLS=['--s1','--s2','--s3'];
const SUB=['₁','₂','₃'];
const R=50;
const pol=(r,a)=>[r*Math.cos(a),r*Math.sin(a)];
const U=(a,b)=>a+(b-a)*Math.random();
let J=[0,1,2]; // the piece W_J that is shown
let B, m, Kv, Kpol, SL, SR, PLANES, X, XI, u=0.3;
function solve2(a,b,v){ const det=a[0]*b[1]-a[1]*b[0]; return [(v[0]*b[1]-v[1]*b[0])/det, (a[0]*v[1]-a[1]*v[0])/det]; }
// the vertices of K = {y : |<b_j,y>| <= 1}
function vertsK(){ const out=[]; for (let i=0;i<m;i++) for (let j=i+1;j<m;j++) for (const ei of [1,-1]) for (const ej of [1,-1]){
    const det=B[i][0]*B[j][1]-B[i][1]*B[j][0], Y=[(ei*B[j][1]-ej*B[i][1])/det,(-ei*B[j][0]+ej*B[i][0])/det];
    if (B.every(b=>Math.abs(dot(b,Y))<=1+1e-9)) out.push(Y); }
  return out.sort((p,q)=>Math.atan2(p[1],p[0])-Math.atan2(q[1],q[0])); }
function hullSize(rows){ const P=rows.concat(rows.map(b=>[-b[0],-b[1]])).sort((p,q)=>p[0]-q[0]||p[1]-q[1]); const cr=(o,a,b)=>(a[0]-o[0])*(b[1]-o[1])-(a[1]-o[1])*(b[0]-o[0]);
  const lo=[],up=[]; for (const p of P){ while(lo.length>=2&&cr(lo[lo.length-2],lo[lo.length-1],p)<=1e-9) lo.pop(); lo.push(p); }
  for (let i=P.length-1;i>=0;i--){ const p=P[i]; while(up.length>=2&&cr(up[up.length-2],up[up.length-1],p)<=1e-9) up.pop(); up.push(p); } return lo.length+up.length-2; }
// a random parallelogram or hexagon: the vectors b_j have angles at least 0.5 apart (mod pi), so every +-b_j is a vertex of K polar
function randomRows(k){ for (;;){ const a0=U(0,PI), g=[]; let s=0; for (let i=0;i<k;i++){ const x=U(0.5,PI); g.push(x); s+=x; }
  const ang=[a0]; for (let i=1;i<k;i++) ang.push(ang[i-1]+g[i-1]*PI/s);
  const rows=ang.map(a=>pol(U(0.75,1.25),a));
  if (k===2 || hullSize(rows)===6) return rows; } }
const r3=Math.sqrt(3)/2;
const BODIES={ square:()=>[[1,0],[0,1]], par:()=>randomRows(2), hex:()=>[[1,0],[0.5,r3],[-0.5,r3]], rhex:()=>randomRows(3) };
// the first component is confined to K, the second to K polar, or to conv{+-b_j : j in J} if |J| = 2 < m
let Jname='012';
function clampXI(p){ if (J.length===m) return clampIn(p,Kv,0.97);
  const t=solve2(B[J[0]],B[J[1]],p), g=Math.abs(t[0])+Math.abs(t[1]); return g>0.97?[p[0]*0.97/g,p[1]*0.97/g]:p; }
function setJ(){ if (m===3) J=[...Jname].map(Number); XI=clampXI(XI);
  const part=J.length<m, s=part?'<sub><i>J</i></sub>':'', h=(c,t)=>{ c.querySelector('.fw-h').innerHTML=t; };
  h(cW, part?'<i>w</i> ∈ Ψ<sup>−1</sup>(<i>B<sub>J</sub></i>(<i>K</i>) × (ℝ<sup><i>J</i></sup>)*), |<i>w</i>| ≤ 1':'<i>w</i> ∈ Ψ<sup>−1</sup>(<i>B</i>(<i>K</i>) × <i>Q</i>°)');
  h(cP, part?'Ψ(<i>w</i>) = (<i>B<sub>J</sub></i>(<i>x</i>), <i>p</i>) ∈ <i>B<sub>J</sub></i>(<i>K</i>) × (ℝ<sup><i>J</i></sup>)*':'Ψ(<i>w</i>) = (<i>B</i>(<i>x</i>), <i>p</i>) ∈ <i>B</i>(<i>K</i>) × <i>Q</i>°');
  h(cK, 'Φ(<i>w</i>) = (<i>x</i>, <i>ξ</i>) ∈ <i>K</i> × <i>K</i>°, <i>ξ</i> = <i>B</i>'+s+'*(<i>p</i>)');
  sP.setAttribute('aria-description', m===2?'Left: the square with the set B_J(K) and the point B_J(x). Right: the square of the points p with |p_i| + |p_j| at most 1, and the point p.':PDESC);
  sP.style.cursor=m===3?'grab':'default';
  box.querySelector('.fw-J').hidden=m===2;
  for (const b of box.querySelectorAll('[data-j]')){ const on=b.dataset.j===Jname; b.classList.toggle('on',on); b.setAttribute('aria-pressed',on); } }
function setBody(name){ B=BODIES[name](); m=B.length; Kv=vertsK();
  SL=150/Math.max(...Kv.map(p=>Math.hypot(p[0],p[1])));
  Kpol=B.concat(B.map(b=>[-b[0],-b[1]])).sort((p,q)=>Math.atan2(p[1],p[0])-Math.atan2(q[1],q[0]));
  SR=140/Math.max(...B.map(b=>Math.hypot(b[0],b[1])));
  PLANES=m===2?[[130,100],[310,100]]:[[78,100],[220,100],[362,100]];
  X=[0.35*Kv[0][0]+0.15*Kv[1][0],0.35*Kv[0][1]+0.15*Kv[1][1]];
  XI=[0.12*(B[0][0]+B[1][0]),0.12*(B[0][1]+B[1][1])]; u=0.15;
  if (m===2) J=[0,1];
  if (m===3){ J=[0,1,2]; faceKer(); }
  setJ();
  for (const b of box.querySelectorAll('[data-b]')) b.classList.toggle('on', b.dataset.b===name); }
// turn the octahedron so that ker B* is parallel to the screen, so that the fiber segment is seen at full length; among such views,
// take one in which the projections of the three axes and of ker B* are as far apart in angle as possible
function faceKer(){ const cr=(a,b)=>a[0]*b[1]-a[1]*b[0], n=[cr(B[1],B[2]),cr(B[2],B[0]),cr(B[0],B[1])];
  yawC=-0.55; pitchC=0.42;
  const dirs=[[1,0,0],[0,1,0],[0,0,1],n];
  let best=-1, by=yaw, bp=pitch;
  for (let p=-1.3;p<=1.3;p+=0.02){ const A=Math.cos(p)*n[0], Bc=Math.cos(p)*n[1], C=Math.sin(p)*n[2], Rr=Math.hypot(A,Bc);
    if (Rr<Math.abs(C)) continue; const f=Math.atan2(Bc,A), a=Math.asin(C/Rr);
    for (const y of [a-f, PI-a-f]){ yaw=y; pitch=p;
      const pr=dirs.map(v=>{ const r=rot(v); return [r[0],r[2]]; });
      let sc=Infinity; for (let k=0;k<4;k++) for (let l=k+1;l<4;l++){ const ang=Math.abs(Math.atan2(cr(pr[k],pr[l]),dot(pr[k],pr[l])));
        sc=Math.min(sc,Math.min(ang,PI-ang)); }
      for (let k=0;k<3;k++) sc=Math.min(sc,Math.hypot(pr[k][0],pr[k][1]));
      if (sc>best){ best=sc; by=y; bp=p; } } }
  yaw=by; pitch=bp; }

// the fiber over B*(p): t(s) = t0 + s n with sum_j t_j b_j = XI, and the interval of s where sum_j |t_j| <= 1
function fiber(){
  if (J.length===2){ const c=solve2(B[J[0]],B[J[1]],XI), t=B.map(()=>0); t[J[0]]=c[0]; t[J[1]]=c[1]; return {t0:t, n:B.map(()=>0), s0:0, s1:0, sm:0}; }
  const cr=(a,b)=>a[0]*b[1]-a[1]*b[0]; let n=[cr(B[1],B[2]),cr(B[2],B[0]),cr(B[0],B[1])]; const M=Math.max(...n.map(Math.abs)); n=n.map(v=>v/M);
  const t0=solve2(B[0],B[1],XI).concat([0]);
  const g=(s)=>t0.reduce((a,v,j)=>a+Math.abs(v+s*n[j]),0);
  let sm=0; for (let j=0;j<3;j++){ const s=-t0[j]/n[j]; if (g(s)<g(sm)) sm=s; }
  const edge=(dir)=>{ let a=sm, b=sm+dir*20; for (let k=0;k<60;k++){ const c=(a+b)/2; if (g(c)<=1) a=c; else b=c; } return a; };
  return {t0, n, s0:edge(-1), s1:edge(1), sm}; }

function arrow(parent,a,b,col,wd,head){ el('line',{x1:a[0],y1:a[1],x2:b[0],y2:b[1],stroke:col,'stroke-width':wd},parent);
  const h=head||8, l=Math.hypot(b[0]-a[0],b[1]-a[1]); if (l<h+1) return; const t=Math.atan2(a[1]-b[1],a[0]-b[0]);
  el('path',{d:`M${b[0]} ${b[1]} L${b[0]+h*Math.cos(t+0.4)} ${b[1]+h*Math.sin(t+0.4)} L${b[0]+h*Math.cos(t-0.4)} ${b[1]+h*Math.sin(t-0.4)} Z`,fill:col},parent); }
const PL=(p)=>[180+SL*p[0], 180-SL*p[1]];
const PR=(p)=>[180+SR*p[0], 180-SR*p[1]];
let FIB, KNOB=null, SEG=null;

// ---------- B(K) x Q polar: for m = 3 the cube and the octahedron in 3D, for m = 2 the square and the diamond ----------
// the cube and the octahedron start from different views (the octahedron with ker B* parallel to the screen, which would show
// B(K), orthogonal to ker B*, edge-on), and are rotated together
let yaw=-0.55, pitch=0.42, yawC=-0.55, pitchC=0.42, yawJ=-0.6, pitchJ=0.55;
function rot(v,cube){ const pl=J.length<m, Y=pl?yawJ:cube?yawC:yaw, Pt=pl?pitchJ:cube?pitchC:pitch, cy=Math.cos(Y), sy=Math.sin(Y), cp=Math.cos(Pt), sp=Math.sin(Pt);
  const x1=cy*v[0]-sy*v[1], y1=sy*v[0]+cy*v[1]; return [x1, cp*y1-sp*v[2], sp*y1+cp*v[2]]; }
// the end "^J)^*" of a label
function supJ(){ const g=document.createElementNS(NS,'tspan'); const a=el('tspan',{dy:-6},g); a.textContent='J'; a.style.fontStyle='italic'; a.style.fontFamily='"Times New Roman", Times, serif'; a.style.fontSize='0.85em';
  const b=el('tspan',{dy:6},g); b.textContent=')*'; return g; }
// the index j of the facet of K that contains the edge [y,z]
function facet(y,z){ const c=[(y[0]+z[0])/2,(y[1]+z[1])/2], v=B.map(b=>Math.abs(Math.abs(dot(b,c))-1)); return v.indexOf(Math.min(...v)); }
function drawP(fg,muted,rule,card,surf,pal,t){
  sP.replaceChildren(); KNOB=null; SEG=null;
  el('line',{x1:365,y1:10,x2:365,y2:320,stroke:rule},sP);
  const line=(P,a,b,attrs)=>{ const p=P(a), q=P(b); el('line',Object.assign({x1:p[0],y1:p[1],x2:q[0],y2:q[1]},attrs),sP); };
  const xq=B.map(b=>dot(b,X));
  if (m===2){
    // left: the square [-1,1]^J, the set B_J(K) with its edges in the colours of the facets of K, and B_J(x)
    const PC=(v)=>[182+110*v[0], 165-110*v[1]], part=m>2, BJ=(y)=>J.map(j=>dot(B[j],y));
    if (part) el('path',{d:[[-1,-1],[1,-1],[1,1],[-1,1]].map((v,i)=>{ const q=PC(v); return (i?'L':'M')+q[0]+' '+q[1]; }).join(' ')+' Z',fill:'none',stroke:muted,'stroke-width':1,'stroke-dasharray':'3 3'},sP);
    el('path',{d:Kv.map((y,i)=>{ const q=PC(BJ(y)); return (i?'L':'M')+q[0]+' '+q[1]; }).join(' ')+' Z',fill:card,stroke:'none'},sP);
    for (let i=0;i<Kv.length;i++){ const y=Kv[i], z=Kv[(i+1)%Kv.length]; line(PC,BJ(y),BJ(z),{stroke:pal[facet(y,z)],'stroke-width':2.5}); }
    { const q=PC(BJ(X)); el('circle',{cx:q[0],cy:q[1],r:7,fill:fg,stroke:surf,'stroke-width':2},sP); label(sP,q[0]+12,q[1]-9,part?[['B',1],['J',2],['(',0],['x',1],[')',0]]:[['B',1],['(',0],['x',1],[')',0]],20,'start'); }
    if (part) label(sP,182,306,[['B',1],['J',2],['(',0],['K',1],[')',0]],20,'middle');
    else { const q=PC([1,1]); label(sP,q[0]+8,q[1]-6,[['Q',1],[' = ',0],['B',1],['(',0],['K',1],[')',0]],20,'start'); }
    // right: the diamond Q polar with the vertices +-e_j in the colour of j, and p
    const PO=(v)=>[548+120*v[0], 165-120*v[1]];
    for (let j=0;j<2;j++){ const a=[0,0], b=[0,0]; a[j]=-1.3; b[j]=1.3; line(PO,a,b,{stroke:pal[J[j]],'stroke-width':1,'stroke-opacity':0.7}); }
    el('path',{d:[[1,0],[0,1],[-1,0],[0,-1]].map((v,i)=>{ const q=PO(v); return (i?'L':'M')+q[0]+' '+q[1]; }).join(' ')+' Z',fill:card,stroke:muted,'stroke-width':1.2},sP);
    for (let j=0;j<2;j++) for (const e of [1,-1]){ const v=[0,0]; v[j]=e; const q=PO(v); el('circle',{cx:q[0],cy:q[1],r:5,fill:pal[J[j]]},sP); }
    { const q=PO(J.map(j=>t[j])); el('circle',{cx:q[0],cy:q[1],r:7,fill:fg,stroke:surf,'stroke-width':2},sP); label(sP,q[0]+12,q[1]-9,[['p',1]],20,'start'); }
    { const q=PO([0,1]); if (!part) label(sP,q[0]+12,q[1]-4,[['Q',1],['°',0]],20,'start');
      else { const c=PO([0.5,0.5]); label(sP,c[0]+8,c[1]-8,[['Q',1],['° ∩ (ℝ',0]],17,'start').appendChild(supJ()); } }
    return; }
  const V=(c,S,cube)=>(v)=>{ const r=rot(v,cube); return [c+S*r[0], 172-S*r[2]]; };
  const E=[[1,0,0],[0,1,0],[0,0,1]];
  // left: the cube Q, its axes in the colours of j, the section B(K) and B(x)
  const part=J.length<m, inJ=(v)=>v.map((c,j)=>J.includes(j)?c:0), PC=V(182,part?80:88,true);
  if (part) el('path',{d:[[-1,-1],[1,-1],[1,1],[-1,1]].map((c,i)=>{ const v=[0,0,0]; v[J[0]]=c[0]; v[J[1]]=c[1]; const q=PC(v); return (i?'L':'M')+q[0]+' '+q[1]; }).join(' ')+' Z',fill:muted,'fill-opacity':0.1,stroke:muted,'stroke-width':1},sP);
  for (let j=0;j<3;j++){ const a=E[j].map(v=>-1.35*v), b=E[j].map(v=>1.35*v); line(PC,a,b,{stroke:pal[j],'stroke-width':1,'stroke-opacity':0.7}); }
  for (const sx of [-1,1]) for (const sy of [-1,1]) for (const sz of [-1,1]){ const v=[sx,sy,sz];
    for (let j=0;j<3;j++) if (v[j]<0){ const w=v.slice(); w[j]=1; line(PC,v,w,{stroke:muted,'stroke-width':1,'stroke-dasharray':'3 3'}); } }
  const BK=Kv.map(p=>inJ(B.map(b=>dot(b,p)))); if (part){ const F=Kv.map(p=>PC(B.map(b=>dot(b,p)))); el('path',{d:F.map((q,i)=>(i?'L':'M')+q[0]+' '+q[1]).join(' ')+' Z',fill:muted,'fill-opacity':0.08,stroke:'none'},sP); F.forEach((q,i)=>{ const r=F[(i+1)%F.length]; el('line',{x1:q[0],y1:q[1],x2:r[0],y2:r[1],stroke:pal[facet(Kv[i],Kv[(i+1)%Kv.length])],'stroke-width':1.5,'stroke-opacity':0.4},sP); }); }
  el('path',{d:BK.map((v,i)=>{ const q=PC(v); return (i?'L':'M')+q[0]+' '+q[1]; }).join(' ')+' Z',fill:card,'fill-opacity':0.75,stroke:'none'},sP);
  for (let i=0;i<BK.length;i++){ const a=BK[i], b=BK[(i+1)%BK.length], mid=[(a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2];
    const j=facet(Kv[i],Kv[(i+1)%Kv.length]); line(PC,a,b,{stroke:pal[j],'stroke-width':2.5}); }
  { const q=PC(inJ(xq)); el('circle',{cx:q[0],cy:q[1],r:7,fill:fg,stroke:surf,'stroke-width':2},sP); label(sP,q[0]+11,q[1]-9,part?[['B',1],['J',2],['(',0],['x',1],[')',0]]:[['B',1],['(',0],['x',1],[')',0]],20,'start'); }
  { const q=PC([1,1,1]); label(sP,q[0]+6,q[1]-4,[['Q',1]],20,'start'); }
  // right: the octahedron Q polar, the line ker B* (dashed), the fiber segment through p, and p
  const PO=V(548,138);
  if (part) el('path',{d:[[1,0],[0,1],[-1,0],[0,-1]].map((c,i)=>{ const v=[0,0,0]; v[J[0]]=c[0]; v[J[1]]=c[1]; const q=PO(v); return (i?'L':'M')+q[0]+' '+q[1]; }).join(' ')+' Z',fill:muted,'fill-opacity':0.2,stroke:fg,'stroke-width':1.5},sP);
  for (let j=0;j<3;j++){ const a=E[j].map(v=>-1.3*v), b=E[j].map(v=>1.3*v); line(PO,a,b,{stroke:pal[j],'stroke-width':1,'stroke-opacity':0.7}); }
  for (let i=0;i<3;i++) for (let j=i+1;j<3;j++) for (const si of [-1,1]) for (const sj of [-1,1]){ const a=[0,0,0], b=[0,0,0]; a[i]=si; b[j]=sj; line(PO,a,b,{stroke:muted,'stroke-width':1}); }
  for (let j=0;j<3;j++) for (const e of [1,-1]){ const v=[0,0,0]; v[j]=e; const q=PO(v); el('circle',{cx:q[0],cy:q[1],r:5,fill:pal[j]},sP); }
  if (!part){ const n=FIB.n, a=n.map(v=>-1.4*v), b=n.map(v=>1.4*v); line(PO,a,b,{stroke:muted,'stroke-width':1,'stroke-dasharray':'5 4'}); const q=PO(b); label(sP,q[0]+6,q[1]+5,[['ker ',0],['B',1],['*',0]],17,'start',muted); }
  const T=(z)=>FIB.t0.map((v,j)=>v+z*FIB.n[j]);
  if (!part) SEG=[PO(T(FIB.s0)),PO(T(FIB.s1))];
  if (!part) line(PO,T(FIB.s0),T(FIB.s1),{stroke:fg,'stroke-width':4,'stroke-linecap':'round'});
  { const q=PO(t); KNOB=q; el('circle',{cx:q[0],cy:q[1],r:8,fill:fg,stroke:surf,'stroke-width':2},sP); label(sP,q[0]-11,q[1]+22,[['p',1]],20,'end'); }
  if (part){ label(sP,182,323,[['B',1],['J',2],['(',0],['K',1],[')',0]],20,'middle'); label(sP,548,323,[['Q',1],['° ∩ (ℝ',0]],18,'middle').appendChild(supJ()); }
  { const q=PO([0,0,1]); label(sP,q[0]+10,q[1]-2,[['Q',1],['°',0]],20,'start'); }
}

// ---------- the arrows of the diagram, over the grid ----------
function drawArrows(){
  sA.replaceChildren(); const g=grid.getBoundingClientRect(); if (!g.width) return;
  const r=(c)=>{ const b=c.getBoundingClientRect(); return {l:b.left-g.left, r:b.right-g.left, t:b.top-g.top, b:b.bottom-g.top}; };
  const W=r(cW), P=r(cP), K=r(cK), col=css('--muted'), narrow=box.classList.contains('narrow');
  const name=(x,y,segs,anchor)=>label(sA,x,y,segs,15,anchor||'start',col);
  if (narrow){ const x=(W.l+W.r)/2;
    arrow(sA,[x,W.b+6],[x,P.t-6],col,1.5,9); name(x+10,(W.b+P.t)/2+5,[['Ψ',0]]); }
  else { const y=Math.min((W.t+W.b)/2,(P.t+P.b)/2);
    arrow(sA,[W.r+6,y],[P.l-6,y],col,1.5,9); name((W.r+P.l)/2,y-8,[['Ψ',0]],'middle');
    const a=[(W.l+W.r)/2+40,W.b+6], b=[K.l-6,(K.t+K.b)/2];
    arrow(sA,a,b,col,1.5,9); name((a[0]+b[0])/2-8,(a[1]+b[1])/2+18,[['Φ',0]],'end'); }
  { const x=(P.l+P.r)/2; arrow(sA,[x,P.b+6],[x,K.t-6],col,1.5,9); name(x+10,(P.b+K.t)/2+5,J.length<m?[['B',1],['J',2],['⁻¹ × ',0],['B',1],['J',2],['*',0]]:[['B',1],['⁻¹ × ',0],['B',1],['*',0]]); }
}

function draw(){
  const fg=css('--fg'), muted=css('--muted'), rule=css('--rule'), card=css('--card'), surf=css('--surface'), pal=COLS.map(css);
  FIB=fiber(); const s=FIB.s0+u*(FIB.s1-FIB.s0), t=FIB.t0.map((v,j)=>v+s*FIB.n[j]);
  // K, its facets in the colours of j, and x
  sL.replaceChildren();
  el('line',{x1:0,y1:180,x2:360,y2:180,stroke:rule},sL); el('line',{x1:180,y1:0,x2:180,y2:360,stroke:rule},sL);
  el('path',{d:Kv.map((p,i)=>{ const q=PL(p); return (i?'L':'M')+q[0]+' '+q[1]; }).join(' ')+' Z',fill:card,stroke:'none'},sL);
  for (let i=0;i<Kv.length;i++){ const p=Kv[i], q=Kv[(i+1)%Kv.length], mid=[(p[0]+q[0])/2,(p[1]+q[1])/2];
    let j=0; for (let k=1;k<m;k++) if (Math.abs(Math.abs(dot(B[k],mid))-1)<Math.abs(Math.abs(dot(B[j],mid))-1)) j=k;
    const a=PL(p), b=PL(q); el('line',{x1:a[0],y1:a[1],x2:b[0],y2:b[1],stroke:pal[j],'stroke-width':3},sL); }
  { const a=PL(Kv[0]); label(sL,a[0]+10,a[1]-6,[['K',1]],22,'start'); }
  const xq=PL(X); el('circle',{cx:xq[0],cy:xq[1],r:9,fill:fg,stroke:surf,'stroke-width':2},sL); label(sL,xq[0]+14,xq[1]-10,[['x',1]],22,'start');
  // K polar, the vertices +-b_j, the path with steps p_j b_j, and B*(p)
  sR.replaceChildren();
  el('line',{x1:0,y1:180,x2:360,y2:180,stroke:rule},sR); el('line',{x1:180,y1:0,x2:180,y2:360,stroke:rule},sR);
  el('path',{d:Kpol.map((p,i)=>{ const q=PR(p); return (i?'L':'M')+q[0]+' '+q[1]; }).join(' ')+' Z',fill:card,stroke:fg,'stroke-width':1.5},sR);
  if (J.length<m){ const [a,b]=J.map(j=>B[j]); // the set of the points B_J*(p), |p_i| + |p_j| <= 1
    el('path',{d:[a,b,[-a[0],-a[1]],[-b[0],-b[1]]].map((p,i)=>{ const q=PR(p); return (i?'L':'M')+q[0]+' '+q[1]; }).join(' ')+' Z',fill:muted,'fill-opacity':0.18,stroke:muted,'stroke-width':1.2,'stroke-dasharray':'5 4'},sR); }
  for (let j=0;j<m;j++) for (const e of [1,-1]){ const p=[e*B[j][0],e*B[j][1]], q=PR(p), nn=Math.hypot(p[0],p[1]);
    el('circle',{cx:q[0],cy:q[1],r:5,fill:pal[j]},sR);
    label(sR,q[0]+20*p[0]/nn,q[1]-20*p[1]/nn+6,[[e>0?'':'−',0],['b',1],[SUB[j],0]],17,'middle',pal[j]); }
  { const p=Kpol.map((a,i)=>{ const b=Kpol[(i+1)%Kpol.length]; return [(a[0]+b[0])/2,(a[1]+b[1])/2]; }).reduce((a,b)=>b[1]-b[0]<a[1]-a[0]?b:a), q=PR(p), nn=Math.hypot(p[0],p[1]); label(sR,q[0]+20*p[0]/nn,q[1]-20*p[1]/nn+6,[['K',1],['°',0]],22,'middle'); }
  { let p=[0,0]; for (let j=0;j<m;j++){ const q=[p[0]+t[j]*B[j][0],p[1]+t[j]*B[j][1]], a=PR(p), b=PR(q);
      if (Math.hypot(b[0]-a[0],b[1]-a[1])>1) arrow(sR,a,b,pal[j],3.5,11);
      p=q; } }
  const xr=PR(XI); el('circle',{cx:xr[0],cy:xr[1],r:9,fill:fg,stroke:surf,'stroke-width':2},sR); label(sR,xr[0]+14,xr[1]-10,[['ξ',1]],22,'start');
  drawP(fg,muted,rule,card,surf,pal,t);
  // the planes of w_1, ..., w_m
  sM.replaceChildren();
  for (let j=0;j<m;j++){ const [cx,cy]=PLANES[j], col=pal[j];
    el('line',{x1:cx-R*1.35,y1:cy,x2:cx+R*1.35,y2:cy,stroke:rule},sM); el('line',{x1:cx,y1:cy-R*1.35,x2:cx,y2:cy+R*1.35,stroke:rule},sM);
    el('circle',{cx,cy,r:R,fill:'none',stroke:muted,'stroke-width':1,'stroke-dasharray':'3 3'},sM);
    const inJ=J.includes(j);
    label(sM,cx+R*(inJ?1.1:0.95),cy-R*1.15,inJ?[['w',1],[SUB[j],0]]:[['w',1],[SUB[j]+' = 0',0]],14,'middle',inJ?col:muted);
    if (!inJ){ el('circle',{cx,cy,r:5,fill:fg,stroke:surf,'stroke-width':1.5},sM); continue; }
    const phi=PI*(1-dot(B[j],X))/2, e=Math.sign(t[j]);
    for (const sg of [1,-1]){ const a=sg*phi, on=sg===e;
      el('line',{x1:cx,y1:cy,x2:cx+R*Math.cos(a),y2:cy-R*Math.sin(a),stroke:on?col:muted,'stroke-width':on?3:1.2},sM); }
    const r=Math.sqrt(Math.abs(t[j]))*R, a=e*phi;
    el('circle',{cx:cx+r*Math.cos(a),cy:cy-r*Math.sin(a),r:5,fill:fg,stroke:surf,'stroke-width':1.5},sM); }
  drawArrows();
}
function svgPt(s,ev,W,H){ const r=s.getBoundingClientRect(); return [(ev.clientX-r.left)*W/r.width,(ev.clientY-r.top)*H/r.height]; }
let queued=false;
const schedule=()=>{ if (queued) return; queued=true; requestAnimationFrame(()=>{ queued=false; draw(); }); };
const gauge=(p,V)=>V.reduce((a,v)=>Math.max(a,dot(p,v)),0);
const clampIn=(p,V,c)=>{ const g=gauge(p,V); return g>c?[p[0]*c/g,p[1]*c/g]:p; };
// K polar = {xi : <xi,y> <= 1 for the vertices y of K}, and K = {x : <x,+-b_j> <= 1}
function drag(s, W, H, set){ let on=false;
  s.addEventListener('pointerdown',(ev)=>{ ev.preventDefault(); on=true; s.setPointerCapture(ev.pointerId); set(svgPt(s,ev,W,H)); schedule(); });
  s.addEventListener('pointermove',(ev)=>{ if (!on) return; ev.preventDefault(); set(svgPt(s,ev,W,H)); schedule(); });
  s.addEventListener('pointerup',()=>{ on=false; }); s.addEventListener('pointercancel',()=>{ on=false; });
  s.style.touchAction='none'; s.style.cursor='crosshair'; }
drag(sL,360,360,(p)=>{ X=clampIn([(p[0]-180)/SL,(180-p[1])/SL],Kpol,0.97); });
drag(sR,360,360,(p)=>{ XI=clampXI([(p[0]-180)/SR,(180-p[1])/SR]); });
// in the octahedron: drag p along the fiber segment from near the knob, rotate otherwise
{ let mode=null, p0=null;
  const along=(p)=>{ const [a,b]=SEG, d=[b[0]-a[0],b[1]-a[1]], l2=d[0]*d[0]+d[1]*d[1]; if (l2<1e-9) return;
    u=Math.max(0,Math.min(1,((p[0]-a[0])*d[0]+(p[1]-a[1])*d[1])/l2)); };
  sP.addEventListener('pointerdown',(ev)=>{ ev.preventDefault(); sP.setPointerCapture(ev.pointerId); const p=svgPt(sP,ev,730,330);
    if (KNOB && SEG && Math.hypot(p[0]-KNOB[0],p[1]-KNOB[1])<24){ mode='fiber'; along(p); schedule(); }
    else if (m===3){ mode='rot'; p0=[ev.clientX,ev.clientY]; } });
  sP.addEventListener('pointermove',(ev)=>{ if (!mode) return; ev.preventDefault();
    if (mode==='fiber') along(svgPt(sP,ev,730,330));
    else { const dx=(ev.clientX-p0[0])*0.01, dy=(ev.clientY-p0[1])*0.01; yaw+=dx; yawC+=dx; yawJ+=dx;
      pitch=Math.max(-1.4,Math.min(1.4,pitch+dy)); pitchC=Math.max(-1.4,Math.min(1.4,pitchC+dy)); pitchJ=Math.max(-1.4,Math.min(1.4,pitchJ+dy)); p0=[ev.clientX,ev.clientY]; }
    schedule(); });
  sP.addEventListener('pointerup',()=>{ mode=null; }); sP.addEventListener('pointercancel',()=>{ mode=null; });
  sP.style.touchAction='none'; }
for (const b of box.querySelectorAll('[data-b]')) b.addEventListener('click',()=>{ setBody(b.dataset.b); schedule(); });
for (const b of box.querySelectorAll('[data-j]')) b.addEventListener('click',()=>{ Jname=b.dataset.j; setJ(); schedule(); });
setBody('hex');
draw();
new MutationObserver(draw).observe(document.body,{attributes:true,attributeFilter:['class']});
}
