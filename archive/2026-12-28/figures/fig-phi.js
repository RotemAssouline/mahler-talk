function figPhi(){
// The choice of a point in each fiber of Phi (fibers.html), for a parallelogram (m = 2) or a hexagon (m = 3), in #fig-Phi,
// with the weights lambda_j^+-(x) = lambda(<b_j,x>). Notation as in fibers.html: Phi(w) = (x,xi), xi = B^*(p).
// Top left: K, the point x, the dual polytope P_x, its vertices, and the vertex y maximizing <xi,.> on P_x.
// Top right: for each vertex y, the cone spanned by the eps_j b_j (mode C) or the triangle Delta_{J,eps} (mode S),
// K polar (dashed), and the point xi.
// Bottom: the coordinate lines of C^m with the rays of argument +-pi (1 - <b_j,x>)/2; the rays used by the
// minimizer are highlighted, and its coordinates are marked on them.
// The buttons W ("fiber"), C ("minimizer") and S choose what is shown; for S, xi is kept in Delta_{J,eps}.
// For W: the fiber of Phi over (x,xi) is {p : sum_j p_j b_j = xi}, a line if m = 3. The slider moves w along it;
// its middle position is the minimizer. The top right panel shows the path with steps p_j b_j from 0 to xi.
const root=document.getElementById('fig-Phi'); if (!root) return;
const PI=Math.PI, NS='http://www.w3.org/2000/svg';
function el(tag, attrs, parent){ const e=document.createElementNS(NS, tag); for (const k in attrs) e.setAttribute(k, attrs[k]); if (parent) parent.appendChild(e); return e; }
// labels: italic serif letters and Unicode subscripts, as plain SVG text
function label(parent, x, y, segs, size, anchor, color, bold){ const t=el('text',{x:x,y:y,'text-anchor':anchor||'middle'},parent);
  t.style.fontFamily='var(--font-interface, sans-serif)'; t.style.fontSize=(size||12)*0.75+'px'; t.style.fill=color||css('--fg'); if (bold) t.style.fontWeight='600';
  
  for (const [s,it] of segs){ const sp=el('tspan',{},t); sp.textContent=s; if (it){ sp.style.fontStyle='italic'; sp.style.fontFamily='"Times New Roman", Times, serif'; sp.style.fontSize='1.2em'; } }
  return t; }
const PALETTE={
  light:{'--s1':'#2a78d6','--s2':'#eb6834','--s3':'#1baf7a','--fg':'#222222','--muted':'#777777','--rule':'#dddddd','--card':'#f2f2f2','--surface':'#ffffff'},
  dark:{'--s1':'#3987e5','--s2':'#d95926','--s3':'#199e70','--fg':'#dcddde','--muted':'#999999','--rule':'#3a3a3a','--card':'#262626','--surface':'#1e1e1e'} };
const TOKENS={'--fg':'--text-normal','--muted':'--text-muted','--rule':'--background-modifier-border','--card':'--background-secondary','--surface':'--background-primary'};
const isDark=()=>document.body.classList.contains('theme-dark');
function css(name){ if (TOKENS[name]){ const v=getComputedStyle(document.body).getPropertyValue(TOKENS[name]).trim(); if (v) return v; } return PALETTE[isDark()?'dark':'light'][name]||'#888888'; }

const style=document.createElement('style');
style.textContent=`
#fig-Phi .fc-box { max-width:1060px; margin:0 auto; }
#fig-Phi .fc-bar { display:flex; flex-wrap:wrap; gap:.35rem; align-items:center; margin:0 0 .4rem; font-size:.85em; color:var(--text-muted); }
#fig-Phi .fc-bar button { font:inherit; padding:.15rem .55rem; border:1px solid var(--background-modifier-border); border-radius:4px; background:var(--background-primary); color:var(--text-normal); cursor:pointer; }
#fig-Phi .fc-bar button.on { border-color:var(--interactive-accent, #2a78d6); box-shadow:inset 0 0 0 1px var(--interactive-accent, #2a78d6); }
#fig-Phi .fc-set, #fig-Phi [data-s] { display:none; }
#fig-Phi .fc-fib { display:inline-flex; align-items:center; gap:.35rem; margin-left:.6rem; }
#fig-Phi .fc-fib input { width:8rem; }
#fig-Phi .fc-row { display:grid; grid-template-columns:1fr 1fr; gap:.4rem; align-items:start; }
#fig-Phi svg[data-id="M"] { display:none; }
#fig-Phi .fc-box.narrow .fc-row { grid-template-columns:1fr; }
#fig-Phi svg { box-sizing:border-box; width:100%; height:auto; display:block; background:var(--background-primary); border:1px solid var(--background-modifier-border); border-radius:4px; user-select:none; -webkit-user-select:none; }
`;
document.head.appendChild(style);
const box=document.createElement('div'); box.className='fc-box'; root.appendChild(box);
box.innerHTML='<div class="fc-bar">K:<button data-b="square">square</button><button data-b="par">random parallelogram</button><button data-b="hex">regular hexagon</button><button data-b="rhex">random hexagon</button><span class="fc-set">show:</span><button data-s="W">fiber</button><button data-s="C">minimizer</button><button data-s="S"><i>S</i></button><label class="fc-fib"><span>fiber of Φ:</span> <input type="range" min="-1" max="1" step="0.01" value="0" aria-label="The position of w in the fiber of Phi over (x,p); the middle is the minimizer"></label></div><div class="fc-row">'+
  '<svg data-id="L" viewBox="0 0 360 360" role="img" aria-description="The hexagon K, the point x, the fiber of Omega-bar over x with its vertices, and the vertex y(x,xi)"></svg>'+
  '<svg data-id="R" viewBox="0 0 360 360" role="img" aria-description="The normal cones at the vertices of the fiber of Omega-bar over x, or the triangles that are the image of S and the polar body K polar, and the point xi"></svg>'+
  '<svg data-id="M" viewBox="0 0 730 228" role="img" aria-description="The coordinate lines of C^m with the rays that contain the coordinates of the points of W, C or S over x, and the coordinates of a point w with Phi(w) = (x,xi)"></svg></div>';
const sL=box.querySelector('[data-id="L"]'), sM=box.querySelector('[data-id="M"]'), sR=box.querySelector('[data-id="R"]');
new ResizeObserver(()=>box.classList.toggle('narrow', box.clientWidth<380)).observe(box);
for (const ev of ['mousedown','pointerdown','touchstart']) root.addEventListener(ev,(e)=>e.stopPropagation());

// lambda(t): lambda'(t) = -(2/pi) artanh(sin(pi t/2)), lambda(1) = 0
const NT=801, lamTab=new Float64Array(NT), SUBS=48;
const dl=(s)=>{ const x=Math.sin(PI*s/2); return (2/PI)*0.5*Math.log((1+x)/(1-x)); };
lamTab[NT-1]=0;
for (let n=NT-2;n>=0;n--){ const ns=n>NT-6?SUBS*400:SUBS; const a=n/(NT-1), h=1/((NT-1)*ns); let s=0; for (let k=0;k<ns;k++) s+=dl(a+(k+0.5)*h); lamTab[n]=lamTab[n+1]+s*h; }
function lam(t){ t=Math.abs(t); if (t>=1) return 0; const x=t*(NT-1), i=Math.floor(x), f=x-i; return lamTab[i]*(1-f)+lamTab[Math.min(i+1,NT-1)]*f; }

const dot=(a,b)=>a[0]*b[0]+a[1]*b[1];
const COLS=['--s1','--s2','--s3'];
let B, m, PAIRS, Kv, SL, SR, Kpol, PLANES;
function solve(i,j,ri,rj){ const a=B[i][0],b=B[i][1],c=B[j][0],d=B[j][1], det=a*d-b*c; return [( d*ri-b*rj)/det, (-c*ri+a*rj)/det]; }
// the vertices of {y : |<b_j,y>| <= w_j}, with their tight pairs and signs
function vertices(w){ const out=[]; PAIRS.forEach(([i,j],pi)=>{ for (const ei of [1,-1]) for (const ej of [1,-1]){ const Y=solve(i,j,ei*w[i],ej*w[j]);
  if (B.every((b,k)=>k===i||k===j||Math.abs(dot(b,Y))<=w[k]+1e-9)) out.push({Y,i,j,ei,ej,pi}); } });
  return out.sort((p,q)=>Math.atan2(p.Y[1],p.Y[0])-Math.atan2(q.Y[1],q.Y[0])); }
// xi = c_i eps_i b_i + c_j eps_j b_j
function coeffs(v,xi){ const a=[v.ei*B[v.i][0],v.ei*B[v.i][1]], b=[v.ej*B[v.j][0],v.ej*B[v.j][1]], det=a[0]*b[1]-a[1]*b[0];
  return [(xi[0]*b[1]-xi[1]*b[0])/det, (a[0]*xi[1]-a[1]*xi[0])/det]; }
const PL=(p)=>[180+SL*p[0], 180-SL*p[1]];
const PR=(p)=>[180+SR*p[0], 180-SR*p[1]];
const path=(pts,P)=>pts.map((p,i)=>{ const q=P(p); return (i?'L':'M')+q[0].toFixed(2)+' '+q[1].toFixed(2); }).join(' ')+' Z';
const sgn=(e)=>e>0?'+':'−';
const SUB=['₁','₂','₃'];
const R=56;
const pol=(r,a)=>[r*Math.cos(a),r*Math.sin(a)];
const U=(a,b)=>a+(b-a)*Math.random();
// a random parallelogram or hexagon: the vectors b_j have angles at least 0.5 apart (mod pi), so every +-b_j is a vertex of K polar
function randomRows(k){ for (;;){ const a0=U(0,PI), g=[]; let s=0; for (let i=0;i<k;i++){ const x=U(0.5,PI); g.push(x); s+=x; }
  const ang=[a0]; for (let i=1;i<k;i++) ang.push(ang[i-1]+g[i-1]*PI/s);
  const rows=ang.map(a=>pol(U(0.75,1.25),a));
  if (k===2 || hullSize(rows)===6) return rows; } }
function hullSize(rows){ const P=rows.concat(rows.map(b=>[-b[0],-b[1]])).sort((p,q)=>p[0]-q[0]||p[1]-q[1]); const cr=(o,a,b)=>(a[0]-o[0])*(b[1]-o[1])-(a[1]-o[1])*(b[0]-o[0]);
  const lo=[],up=[]; for (const p of P){ while(lo.length>=2&&cr(lo[lo.length-2],lo[lo.length-1],p)<=1e-9) lo.pop(); lo.push(p); }
  for (let i=P.length-1;i>=0;i--){ const p=P[i]; while(up.length>=2&&cr(up[up.length-2],up[up.length-1],p)<=1e-9) up.pop(); up.push(p); } return lo.length+up.length-2; }
const r3=Math.sqrt(3)/2;
const BODIES={ square:()=>[[1,0],[0,1]], par:()=>randomRows(2), hex:()=>[[1,0],[0.5,r3],[-0.5,r3]], rhex:()=>randomRows(3) };
function setBody(name){ B=BODIES[name](); m=B.length;
  PAIRS=[]; for (let i=0;i<m;i++) for (let j=i+1;j<m;j++) PAIRS.push([i,j]);
  Kv=vertices(B.map(()=>1)).map(v=>v.Y);
  SL=150/Math.max(...Kv.map(p=>Math.hypot(p[0],p[1])));
  const pm=B.concat(B.map(b=>[-b[0],-b[1]])); Kpol=pm.sort((p,q)=>Math.atan2(p[1],p[0])-Math.atan2(q[1],q[0]));
  SR=135/Math.max(...B.map(b=>Math.hypot(b[0],b[1])));
  PLANES=m===2?[[230,130],[500,130]]:[[140,130],[375,130],[610,130]];
  X=[0.35*Kv[0][0]+0.15*Kv[1][0],0.35*Kv[0][1]+0.15*Kv[1][1]];
  XI=[0.3*(B[0][0]+B[1][0]),0.3*(B[0][1]+B[1][1])];
  for (const b of box.querySelectorAll('[data-b]')) b.classList.toggle('on', b.dataset.b===name); }
let mode='S', X, XI, hits=[];
const fib=box.querySelector('.fc-fib'), slider=fib.querySelector('input');
setBody('hex');

function draw(){
  const fg=css('--fg'), muted=css('--muted'), rule=css('--rule'), card=css('--card'), surf=css('--surface'), pal=COLS.map(css);
  const w=B.map(b=>lam(dot(b,X))), V=vertices(w);
  let y=V[0]; for (const v of V) if (dot(XI,v.Y)>dot(XI,y.Y)) y=v;
  const c=coeffs(y,XI).map(t=>Math.max(t,0)), col=pal[y.pi];
  const ball=mode==='S', all=mode==='W';
  for (const b of box.querySelectorAll('[data-s]')) b.classList.toggle('on', b.dataset.s===mode);
  fib.style.display=all&&m===3?'':'none';
  // |w|^2 = c_0 + c_1, and Phi(rw) = (x, r^2 xi)
  if (ball && c[0]+c[1]>1){ const s=c[0]+c[1]; XI=[XI[0]/s,XI[1]/s]; c[0]/=s; c[1]/=s; }
  const len=ball?1:1.4;
  // t_j = eps_j |w_j|^2 for the point w shown: the point of C, moved along the kernel of t -> sum_j t_j b_j for W
  const t=B.map((b,k)=>k===y.i?y.ei*c[0]:(k===y.j?y.ej*c[1]:0));
  if (all&&m===3){ const cr=(a,b)=>a[0]*b[1]-a[1]*b[0], n=[cr(B[1],B[2]),cr(B[2],B[0]),cr(B[0],B[1])], M=Math.max(...n.map(Math.abs)), s=+slider.value;
    n.forEach((v,k)=>{ t[k]+=s*v/M; }); }
  // left panel: K, x, the fiber over x, y(x,xi) and the line <xi,.> = max
  sL.replaceChildren();
  el('line',{x1:0,y1:180,x2:360,y2:180,stroke:rule},sL); el('line',{x1:180,y1:0,x2:180,y2:360,stroke:rule},sL);
  el('path',{d:path(Kv,PL),fill:'none',stroke:fg,'stroke-width':1.5},sL);
  { const a=PL(Kv[0]); label(sL,a[0]+10,a[1]-4,[['K',1]],12,'start'); }
  if (!all) el('path',{d:path(V.map(v=>v.Y),PL),fill:card,stroke:fg,'stroke-width':1.2},sL);
  const n=Math.hypot(XI[0],XI[1]);
  if (!all&&n>1e-9){ const u=[-XI[1]/n,XI[0]/n], p=PL([y.Y[0]-3*u[0],y.Y[1]-3*u[1]]), q=PL([y.Y[0]+3*u[0],y.Y[1]+3*u[1]]);
    el('line',{x1:p[0],y1:p[1],x2:q[0],y2:q[1],stroke:col,'stroke-width':1.2,'stroke-dasharray':'5 4'},sL);
    const a=PL(y.Y), b=PL([y.Y[0]+0.35*XI[0]/n,y.Y[1]+0.35*XI[1]/n]);
    el('line',{x1:a[0],y1:a[1],x2:b[0],y2:b[1],stroke:col,'stroke-width':1.5},sL);
    const t=Math.atan2(a[1]-b[1],a[0]-b[0]);
    el('path',{d:`M${b[0]} ${b[1]} L${b[0]+8*Math.cos(t+0.4)} ${b[1]+8*Math.sin(t+0.4)} L${b[0]+8*Math.cos(t-0.4)} ${b[1]+8*Math.sin(t-0.4)} Z`,fill:col},sL);
    label(sL,b[0]+10*(b[0]-a[0])/Math.hypot(b[0]-a[0],b[1]-a[1]),b[1]+10*(b[1]-a[1])/Math.hypot(b[0]-a[0],b[1]-a[1])+4,[['ξ',1]],12,'middle',col); }
  hits=[];
  if (!all) for (const v of V){ const q=PL(v.Y), vc=pal[v.pi], on=v===y; hits.push({q,v});
    if (on) el('circle',{cx:q[0],cy:q[1],r:6.5,fill:'none',stroke:vc,'stroke-width':1.5},sL);
    el('circle',{cx:q[0],cy:q[1],r:3.5,fill:vc,stroke:surf,'stroke-width':1.5},sL);
    const nn=Math.hypot(v.Y[0],v.Y[1])||1, d=[v.Y[0]/nn,v.Y[1]/nn];
    label(sL,q[0]+13*d[0],q[1]-13*d[1]+3,[[sgn(v.ei)+sgn(v.ej),0]],11,'middle',vc,on); }
  const xq=PL(X); el('circle',{cx:xq[0],cy:xq[1],r:4.5,fill:fg,stroke:surf,'stroke-width':2},sL); label(sL,xq[0]+8,xq[1]-6,[['x',1]],12,'start');
  label(sL,12,24,all?[['K',1],[', ',0],['x',1]]:[['K',1],[', ',0],['x',1],[', ',0],['P',1],['ₓ',0]],13,'start',muted);
  // middle panel: the planes of w_1, w_2, w_3
  sM.replaceChildren();
  label(sM,12,24,mode==='W'?[['w',1],[' ∈ Φ⁻¹(',0],['x',1],[', ',0],['ξ',1],[')',0]]:mode==='C'?[['w',1],[' = minimizer in Φ⁻¹(',0],['x',1],[', ',0],['ξ',1],[')',0]]:[['w',1],[' ∈ ',0],['S',1],[', Φ(',0],['w',1],[') = (',0],['x',1],[', ',0],['ξ',1],[')',0]],13,'start',muted);
  for (let k=0;k<m;k++){ const [cx,cy]=PLANES[k];
    el('line',{x1:cx-R*1.45,y1:cy,x2:cx+R*1.45,y2:cy,stroke:rule},sM); el('line',{x1:cx,y1:cy-R*1.45,x2:cx,y2:cy+R*1.45,stroke:rule},sM);
    el('circle',{cx,cy,r:R,fill:'none',stroke:muted,'stroke-width':1,'stroke-dasharray':'3 3'},sM);
    label(sM,cx+R*1.5,cy-R*1.25,[['w',1],[SUB[k],0]],13,'middle');
    const phi=PI*(1-dot(B[k],X))/2;
    const inJ=all?Math.abs(t[k])>1e-9:(k===y.i||k===y.j), e=all?Math.sign(t[k]):(k===y.i?y.ei:(k===y.j?y.ej:0)), rc=all?fg:col;
    for (const s of [1,-1]){ const a=s*phi, tip=[cx+len*R*Math.cos(a), cy-len*R*Math.sin(a)], on=inJ&&s===e;
      el('line',{x1:cx,y1:cy,x2:tip[0],y2:tip[1],stroke:on?rc:muted,'stroke-width':on?3:1.2},sM);
      label(sM,cx+(len+0.15)*R*Math.cos(a),cy-(len+0.15)*R*Math.sin(a)+4,[[sgn(s),0]],12,'middle',on?rc:muted,on); }
    if (inJ){ const r=Math.min(Math.sqrt(Math.abs(t[k])),1.4)*R, a=e*phi;
      el('circle',{cx:cx+r*Math.cos(a),cy:cy-r*Math.sin(a),r:5.5,fill:fg,stroke:surf,'stroke-width':1.5},sM); }
    else el('circle',{cx,cy,r:5.5,fill:fg,stroke:surf,'stroke-width':1.5},sM); }
  // right panel: K polar, the triangles of the vertices, and xi
  sR.replaceChildren();
  el('line',{x1:0,y1:180,x2:360,y2:180,stroke:rule},sR); el('line',{x1:180,y1:0,x2:180,y2:360,stroke:rule},sR);
  if (ball) el('path',{d:path(Kpol,PR),fill:'none',stroke:fg,'stroke-width':4,'stroke-opacity':0.35,'stroke-linejoin':'round'},sR);
  if (!all) for (const v of V.slice().sort((p,q)=>(p===y)-(q===y))){ const on=v===y, vc=pal[v.pi], a=[v.ei*B[v.i][0],v.ei*B[v.i][1]], b=[v.ej*B[v.j][0],v.ej*B[v.j][1]], T=ball?1:20, A=[T*a[0],T*a[1]], C=[T*b[0],T*b[1]];
    el('path',{d:path(ball?[[0,0],A,C]:[[0,0],A,[A[0]+C[0],A[1]+C[1]],C],PR),fill:vc,'fill-opacity':on?0.45:0.18,stroke:'none'},sR);
    for (const p of [A,C]){ const q=PR(p); el('line',{x1:180,y1:180,x2:q[0],y2:q[1],stroke:vc,'stroke-width':on?1.8:1},sR); }
    if (!ball) continue;
    const p=PR(a), q=PR(b); el('line',{x1:p[0],y1:p[1],x2:q[0],y2:q[1],stroke:vc,'stroke-width':on?2.4:1.5},sR); }
  if (!ball) el('path',{d:path(Kpol,PR),fill:'none',stroke:fg,'stroke-width':1.2,'stroke-opacity':0.6,'stroke-dasharray':'5 4'},sR);
  { const p=Kpol.map((u,i)=>{ const v=Kpol[(i+1)%Kpol.length]; return [(u[0]+v[0])/2,(u[1]+v[1])/2]; }).reduce((u,v)=>v[1]-v[0]<u[1]-u[0]?v:u), q=PR(p), n=Math.hypot(p[0],p[1]); label(sR,q[0]+16*p[0]/n,q[1]-16*p[1]/n+4,[['K',1],['°',0]],12,'middle'); }
  { if (all) el('rect',{x:1,y:1,width:358,height:358,fill:muted,'fill-opacity':0.12},sR);
    let p=[0,0]; for (let k=0;k<m;k++){ if (Math.abs(t[k])<1e-9) continue; const q=[p[0]+t[k]*B[k][0],p[1]+t[k]*B[k][1]], a=PR(p), b=PR(q), mid=[(a[0]+b[0])/2,(a[1]+b[1])/2], l=Math.hypot(b[0]-a[0],b[1]-a[1])||1;
      el('line',{x1:a[0],y1:a[1],x2:b[0],y2:b[1],stroke:fg,'stroke-width':2.4},sR);
      if (l>24) label(sR,mid[0]-13*(b[1]-a[1])/l,mid[1]+13*(b[0]-a[0])/l+4,[['p',1],[SUB[k],0],['b',1],[SUB[k],0]],11,'middle');
      p=q; } }
  const xr=PR(XI); el('circle',{cx:xr[0],cy:xr[1],r:4.5,fill:fg,stroke:surf,'stroke-width':2},sR); label(sR,xr[0]+8,xr[1]-6,[['ξ',1]],12,'start');
  // legend: the colours of the sets J; those with x in no K_{J,eps} are dimmed
  if (!all) PAIRS.forEach(([i,j],pi)=>{ const g=el('g',{opacity:V.some(v=>v.pi===pi)?1:0.35},sR), Y=24+18*pi;
    el('rect',{x:286,y:Y-10,width:11,height:11,fill:pal[pi],'fill-opacity':0.6,stroke:pal[pi]},g);
    label(g,302,Y,[['J',1],[' = {'+(i+1)+','+(j+1)+'}',0]],13,'start',fg,pi===y.pi); });
  label(sR,12,24,[['K',1],['°, ',0],['ξ',1]],13,'start',muted);
}
function svgPt(s,ev){ const r=s.getBoundingClientRect(); return [(ev.clientX-r.left)*360/r.width,(ev.clientY-r.top)*360/r.height]; }
let queued=false;
const schedule=()=>{ if (queued) return; queued=true; requestAnimationFrame(()=>{ queued=false; draw(); }); };
function clampK(p){ let s=0; for (const b of B) s=Math.max(s,Math.abs(dot(b,p))); return s>=0.97?[p[0]*0.97/s,p[1]*0.97/s]:p; }
const clampBox=(p)=>{ const L=170/SR; return [Math.max(-L,Math.min(L,p[0])),Math.max(-L,Math.min(L,p[1]))]; };
function drag(s, set, onClick){ let on=false;
  s.addEventListener('pointerdown',(ev)=>{ ev.preventDefault(); const p=svgPt(s,ev); if (onClick&&onClick(p)) return; on=true; s.setPointerCapture(ev.pointerId); set(p); schedule(); });
  s.addEventListener('pointermove',(ev)=>{ if (!on) return; ev.preventDefault(); set(svgPt(s,ev)); schedule(); });
  s.addEventListener('pointerup',()=>{ on=false; }); s.addEventListener('pointercancel',()=>{ on=false; });
  s.style.touchAction='none'; s.style.cursor='crosshair'; }
// clicking a vertex of the fiber moves xi to the centroid of its triangle
drag(sL,(p)=>{ X=clampK([(p[0]-180)/SL,(180-p[1])/SL]); },(p)=>{ if (mode==='W') return false; const h=hits.find(h=>Math.hypot(h.q[0]-p[0],h.q[1]-p[1])<=10); if (!h) return false;
  const v=h.v; XI=[(v.ei*B[v.i][0]+v.ej*B[v.j][0])/3,(v.ei*B[v.i][1]+v.ej*B[v.j][1])/3]; schedule(); return true; });
drag(sR,(p)=>{ XI=clampBox([(p[0]-180)/SR,(180-p[1])/SR]); });
for (const b of box.querySelectorAll('[data-b]')) b.addEventListener('click',()=>{ setBody(b.dataset.b); schedule(); });
for (const b of box.querySelectorAll('[data-s]')) b.addEventListener('click',()=>{ mode=b.dataset.s; slider.value=0; schedule(); });
slider.addEventListener('input',schedule);
draw();
new MutationObserver(draw).observe(document.body,{attributes:true,attributeFilter:['class']});
}
