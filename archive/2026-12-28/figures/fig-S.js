// Figure: the sets S_J, for d = 2 (fig-S in the-limit.html). Top left K, shaded by the number of eps with x in K_{J,eps}; top right
// the polytope P_x and the candidate vertices y, one per eps; bottom left the torus (dD)^J = (-pi,pi]^2 with tau_J(S_J), coloured by eps;
// bottom right the moduli of the points of S_J with the highlighted phases. The slider k shows the sets S_{J,k} defined in the caption.
function figS(){ const ID='fig-S', dv = { container: document.getElementById(ID) }; if (!dv.container) return;
// SIZE: the figure is at most DEFAULT_WIDTH pixels wide, and shrinks with the page. If the page is wide enough, the controls and the legend
// are to the right of the pictures, the pictures fit in the height of the window, and the figure may extend into the page margins.
const DEFAULT_WIDTH = 760;
const root = dv.container;
root.classList.add('mfig-root');
const PI = Math.PI;

// ---------- LaTeX: $…$ in labels goes through MathJax; plain text if unavailable ----------
const OBS=(()=>{ try { return require('obsidian'); } catch(e){ return null; } })();
let mathFlush=false;
const texCache=new Map();
function texNode(tex){
  const hit=texCache.get(tex); if (hit) return hit.cloneNode(true);
  if (OBS && OBS.renderMath){ try { const m=OBS.renderMath(tex,false);
    if (!mathFlush){ mathFlush=true; Promise.resolve().then(()=>{ mathFlush=false; try { OBS.finishRenderMath(); } catch(e){} }); }
    texCache.set(tex,m.cloneNode(true)); return m; } catch(e){} }
  const s=document.createElement('span'); s.textContent=tex; return s; }
function mathify(node){ const tw=document.createTreeWalker(node, NodeFilter.SHOW_TEXT); const hits=[]; while (tw.nextNode()) if (tw.currentNode.nodeValue.includes('$')) hits.push(tw.currentNode);
  for (const t of hits){ const parts=t.nodeValue.split(/\$([^$]+)\$/); if (parts.length<2) continue; const frag=document.createDocumentFragment();
    parts.forEach((p,i)=>{ if (i%2) frag.appendChild(texNode(p)); else if (p) frag.appendChild(document.createTextNode(p)); }); t.parentNode.replaceChild(frag,t); }
  return node; }
function setHTML(node, html){ node.innerHTML=html; return mathify(node); }

// ---------- shared styles; colours follow the page theme ----------
const style=document.createElement('style');
style.textContent=`
.mfig-root { --s1:#2a78d6; --s2:#eb6834; --s3:#1baf7a; --s4:#eda100; --s5:#e87ba4; --s6:#4a3aa7; --lx:#c9d6e6; }
.theme-dark .mfig-root { --s1:#3987e5; --s2:#d95926; --s3:#199e70; --s4:#c98500; --s5:#d55181; --s6:#9085e9; --lx:#3b4a5e; }
.mfig-root .mfig-box { margin:0 auto; }
.mfig-root .mfig-controls { display:flex; flex-wrap:wrap; gap:.4rem .6rem; align-items:center; font-size:.85em; margin:.25rem 0 .45rem; }
.mfig-root .mfig-controls button { font-size:.9em; padding:.2rem .55rem; cursor:pointer; }
.mfig-root .mfig-controls button[aria-pressed="true"] { outline:2px solid var(--interactive-accent); }
.mfig-root .f3-three { display:grid; grid-template-columns:1fr 1fr; gap:.5rem; align-items:start; }
.mfig-root .mfig-box.narrow .f3-three { grid-template-columns:1fr; }
.mfig-root canvas.f3-cv { box-sizing:border-box; width:100%; height:auto; display:block; background:var(--background-primary); border:1px solid var(--background-modifier-border); border-radius:4px; user-select:none; -webkit-user-select:none; aspect-ratio:1/1; touch-action:none; cursor:crosshair; }
.mfig-root .f3-view { position:relative; min-width:0; }
.mfig-root .f3-vlabel { position:absolute; left:.5rem; top:.35rem; font-size:.95em; color:var(--text-muted); pointer-events:none; }
.mfig-root .k { color:var(--text-muted); }
#${ID} .mfig-box { max-width:${DEFAULT_WIDTH}px; }
#${ID}.f3-wide:not(.mob-fig) .mfig-box { --pics:clamp(360px, min(100vh - 1.25rem, var(--avail) - 20rem), 820px); --side:clamp(14.5rem, var(--avail) - var(--pics) - 5.5rem, 19.5rem); display:grid; grid-template-columns:minmax(0,1fr) var(--side); gap:1.25rem; align-items:center;
  max-width:none; width:min(var(--avail) - 4rem, var(--pics) + var(--side) + 1.25rem); position:relative; left:50%; transform:translateX(-50%); }
#${ID}.f3-wide:not(.mob-fig) .f3-side { grid-column:2; grid-row:1; font-size:.78em; }
#${ID}.f3-wide:not(.mob-fig) .f3-three { grid-column:1; grid-row:1; }
.mfig-root .f3-legend { display:flex; flex-wrap:wrap; gap:.3rem .9rem; font-size:.92em; color:var(--text-muted); margin:.25rem 0; }
.mfig-root .f3-legend .f3-row { flex-basis:100%; }
.mfig-root .f3-legend .f3-sw { display:inline-block; width:.8rem; height:.8rem; vertical-align:-2px; margin-right:.3rem; border-radius:2px; }
#${ID}.f3-wide:not(.mob-fig) .mfig-box { display:block; width:auto; left:0; transform:none; }
#${ID}.f3-wide:not(.mob-fig) .f3-side { display:flex; flex-wrap:wrap; column-gap:2.2rem; font-size:.8em; margin-bottom:.35rem; }
#${ID}.f3-wide:not(.mob-fig) .f3-side .mfig-controls { flex-wrap:nowrap; white-space:nowrap; font-size:1.08em; }
#${ID}.f3-wide:not(.mob-fig) .f3-side .mfig-controls .k { display:none; }
#${ID}.f3-wide:not(.mob-fig) .f3-legend { flex-basis:100%; display:grid; grid-template-columns:1fr 1fr 1fr; gap:.5rem; align-items:end; line-height:1.5; font-size:.95em; }
#${ID}.f3-wide:not(.mob-fig) .f3-eps { grid-column:3; grid-row:1; display:grid; grid-template-columns:auto auto; justify-content:start; column-gap:1.6rem; }
#${ID}.f3-wide:not(.mob-fig) .f3-eps + .f3-row { font-size:1.2em; line-height:1.4; }
#${ID}.f3-wide:not(.mob-fig) .f3-three { grid-template-columns:1fr 1fr 1fr; }
#${ID}.f3-wide:not(.mob-fig) .f3-view:last-child { display:none; }
`;
root.appendChild(style);
const TOKENS={'--fg':'--text-normal','--muted':'--text-muted','--rule':'--background-modifier-border','--accent':'--interactive-accent','--card':'--background-secondary','--surface':'--background-primary'};
const PALETTE={
  light:{'--s1':'#2a78d6','--s2':'#eb6834','--s3':'#1baf7a','--s4':'#eda100','--fg':'#222222','--muted':'#777777','--rule':'#dddddd','--accent':'#5b6bd5','--card':'#f2f2f2','--surface':'#ffffff'},
  dark:{'--s1':'#3987e5','--s2':'#d95926','--s3':'#199e70','--s4':'#c98500','--fg':'#dcddde','--muted':'#999999','--rule':'#3a3a3a','--accent':'#8a7cf0','--card':'#262626','--surface':'#1e1e1e'} };
const isDark=()=>document.body.classList.contains('theme-dark');
function css(name){
  const pal=PALETTE[isDark()?'dark':'light'];
  if (TOKENS[name]){ const v=getComputedStyle(document.body).getPropertyValue(TOKENS[name]).trim(); if (v) return v; }
  return pal[name]||'#888888';
}
// any CSS colour -> [r,g,b]
const pctx=document.createElement('canvas').getContext('2d');
const rgb=(c)=>{ pctx.fillStyle='#000'; pctx.fillStyle=c; const v=pctx.fillStyle; return v[0]==='#'?[1,3,5].map(i=>parseInt(v.slice(i,i+2),16)):v.match(/[\d.]+/g).slice(0,3).map(Number); };
const rgba=(c,a)=>'rgba('+c[0]+','+c[1]+','+c[2]+','+a+')';

// ---------- the box that sets the figure's width ----------
const box=document.createElement('div'); box.className='mfig-box'; root.appendChild(box);
const q=(id)=>root.querySelector('[data-id="'+id+'"]');
function setupBox(){
  for (const ev of ['mousedown','pointerdown','touchstart']) root.addEventListener(ev,(e)=>e.stopPropagation());
  new ResizeObserver(()=>box.classList.toggle('narrow', box.clientWidth<640)).observe(box);
  // the width left by the sidebar and the side panel, which are paddings of the root element
  const page=document.documentElement, fit=()=>{ const s=getComputedStyle(page), w=page.clientWidth-parseFloat(s.paddingLeft)-parseFloat(s.paddingRight);
    root.style.setProperty('--avail',w+'px'); root.classList.toggle('f3-wide',w>=860); };
  fit(); new ResizeObserver(fit).observe(page); window.addEventListener('resize',fit);
}
function onTheme(fn){ let dark=isDark(), seen=false; const mo=new MutationObserver(()=>{ if (root.isConnected) seen=true; else if (seen){ mo.disconnect(); return; } const d=isDark(); if (d!==dark){ dark=d; fn(); } }); mo.observe(document.body,{attributes:true,attributeFilter:['class']}); }

box.insertAdjacentHTML('beforeend',`<div class="f3-side"><div class="mfig-controls"><span>Body:</span>
  <button type="button" data-body="square">square</button>
  <button type="button" data-body="parallelogram">random parallelogram</button>
  <button type="button" data-body="hexagon">regular hexagon</button>
  <button type="button" data-body="octagon">octagon</button>
  <button type="button" data-body="random">random</button>
</div>
<div class="mfig-controls" style="display:none"><span>$k$:</span><input type="range" min="0" max="7" step="1" value="7" data-id="ks" aria-label="k"><span data-id="kv" style="min-width:2.5em">$\\infty$</span></div>
<div class="mfig-controls"><span>Basis $J$:</span><span data-id="jbtns" style="display:contents"></span><span class="k">Click or drag on $K$ or on the torus.</span></div>
<div class="f3-legend" data-id="leg"></div></div>
<div class="f3-three">
  <div class="f3-view"><canvas class="fig f3-cv" data-id="cvX" aria-description="The body K, shaded by the number of sign patterns eps with x in K_{J,eps}"></canvas><div class="f3-vlabel">$K$</div></div>
  <div class="f3-view"><canvas class="fig f3-cv" data-id="cvY" aria-description="The polytope P_x and the four candidate points y, one per sign pattern"></canvas><div class="f3-vlabel">$P_x$</div></div>
  <div class="f3-view"><canvas class="fig f3-cv" data-id="cvT" aria-description="The torus of arguments, with the set tau_J(S_J)"></canvas><div class="f3-vlabel" data-id="tlab">$S_J$ (phases)</div></div>
  <div class="f3-view"><canvas class="fig f3-cv" data-id="cvR" aria-description="The moduli of the points of S_J with the highlighted arguments"></canvas><div class="f3-vlabel" data-id="rlab">$S_J$: moduli</div></div>
</div>`);
mathify(box); setupBox();

// ---------- lambda(t), by its derivative lambda'(t) = -(2/pi) artanh(sin(pi t/2)), lambda(1) = 0 ----------
const NT=801, lamTab=new Float64Array(NT), SUBS=48;
const dl=(s)=>{ const x=Math.sin(PI*s/2); return (2/PI)*0.5*Math.log((1+x)/(1-x)); };
lamTab[NT-1]=0;
for (let n=NT-2;n>=0;n--){ const ns=n>NT-6?SUBS*400:SUBS; const a=n/(NT-1), h=1/((NT-1)*ns); let s=0; for (let k=0;k<ns;k++) s+=dl(a+(k+0.5)*h); lamTab[n]=lamTab[n+1]+s*h; }
function lam(t){ t=Math.abs(t); if (t>=1) return 0; const x=t*(NT-1), i=Math.floor(x), f=x-i; return lamTab[i]*(1-f)+lamTab[Math.min(i+1,NT-1)]*f; }
// ---- BEGIN SLIDER CORE ----
// F(zeta) = (8/pi^2) sum zeta^(2j+1)/(2j+1)^2, and F'(zeta) = (8/pi^2) sum zeta^(2j)/(2j+1)
function Fser(re,im,deriv){ const r2=re*re+im*im, z2r=re*re-im*im, z2i=2*re*im; let sr=0, si=0, pr=deriv?1:re, pi_=deriv?0:im, rp=deriv?1:Math.sqrt(r2);
  for (let j=0;j<20000;j++){ const m=2*j+1, c=deriv?1/m:1/(m*m); sr+=c*pr; si+=c*pi_; if (rp*c<1e-10) break; const nr=pr*z2r-pi_*z2i, ni=pr*z2i+pi_*z2r; pr=nr; pi_=ni; rp*=r2; }
  return [8/(PI*PI)*sr, 8/(PI*PI)*si]; }
// |F^{-1}| on D, tabulated on [0,1] x [0,lambda(0)] (F is odd and commutes with conjugation), by Newton's method
const GX=161, GY=101, LAM0=lam(0), Gtab=new Float64Array(GX*GY);
let Gready=false;
function buildG(){ let row=[0,0];
  for (let iy=0;iy<GY;iy++){ const s=iy/(GY-1)*LAM0; let z=row.slice();
    for (let ix=0;ix<GX;ix++){ const t=ix/(GX-1); if (t>=1||s>=lam(t)){ Gtab[iy*GX+ix]=1; continue; }
      for (let it=0;it<60;it++){ const f=Fser(z[0],z[1],false), d=Fser(z[0],z[1],true); const er=f[0]-t, ei=f[1]-s, dd=d[0]*d[0]+d[1]*d[1];
        let sr=(er*d[0]+ei*d[1])/dd, si=(ei*d[0]-er*d[1])/dd; const st=Math.hypot(sr,si); if (st>0.2){ sr*=0.2/st; si*=0.2/st; }
        z=[z[0]-sr,z[1]-si]; const rr=Math.hypot(z[0],z[1]); if (rr>0.999999){ z=[z[0]*0.999999/rr,z[1]*0.999999/rr]; } if (st<1e-12) break; }
      Gtab[iy*GX+ix]=Math.hypot(z[0],z[1]); if (ix===0) row=z.slice(); } }
  Gready=true; }
function Gat(t,s){ t=Math.abs(t); s=Math.abs(s); if (t>=1||s>=lam(t)) return null; const fx=t*(GX-1), fy=Math.min(s/LAM0,1)*(GY-1), ix=Math.min(Math.floor(fx),GX-2), iy=Math.min(Math.floor(fy),GY-2), a=fx-ix, b=fy-iy;
  const g=(i,j)=>Gtab[j*GX+i]; return Math.min(1,(1-a)*(1-b)*g(ix,iy)+a*(1-b)*g(ix+1,iy)+(1-a)*b*g(ix,iy+1)+a*b*g(ix+1,iy+1)); }
// the radial density of S_{J,k} (the-limit.html, caption of fig-S) on the torus: r[a*NTH+b] is the fraction of the radial slice at theta = (theta_a, theta_b) that lies in S_{J,k}
const NTH=160, NS=6;
const SPTS=[]; for (let i=0;i<NS;i++) for (let j=0;j<NS;j++){ if (i+j<=NS-1) SPTS.push([(i+1/3)/NS,(j+1/3)/NS]); if (i+j<=NS-2) SPTS.push([(i+2/3)/NS,(j+2/3)/NS]); }
const SVAL=[]; for (let i=0;i<NS;i++) SVAL.push((i+1/3)/NS,(i+2/3)/NS);
const SIDX=SPTS.map(([a,b])=>[SVAL.findIndex(v=>Math.abs(v-a)<1e-12),SVAL.findIndex(v=>Math.abs(v-b)<1e-12)]);
const THV=Array.from({length:NTH},(_,a)=>-PI+(a+0.5)*2*PI/NTH);
function density(JJ,k){ if (!Gready) buildG();
  const M=inv2(B,JJ[0],JJ[1]), oth=B.map((r,l)=>l).filter(l=>l!==JJ[0]&&l!==JJ[1]);
  const FT=SVAL.map(s=>{ const r=Math.pow(s,1/(2*k)); return THV.map(th=>Fser(r*Math.cos(th),r*Math.sin(th),false)); });
  const out=new Float64Array(NTH*NTH);
  for (let a=0;a<NTH;a++) for (let b=0;b<NTH;b++){ let n=0;
    for (let p=0;p<SPTS.length;p++){ const [v1,v2]=SIDX[p], w1=FT[v1][a], w2=FT[v2][b]; const x=M.apply(w1[0],w2[0]), y=M.apply(w1[1],w2[1]); let acc=SPTS[p][0]+SPTS[p][1], ok=true;
      for (const l of oth){ const g=Gat(B[l][0]*x[0]+B[l][1]*x[1], B[l][0]*y[0]+B[l][1]*y[1]); if (g===null){ ok=false; break; } acc+=Math.pow(g,2*k); if (acc>=1){ ok=false; break; } }
      if (ok&&acc<1) n++; }
    out[a*NTH+b]=n/SPTS.length; }
  return out; }

// ---------- bodies, as in Figure 3 ----------
const r3=Math.sqrt(3)/2;
const BODIES={
  square:   [[1,0],[0,1]],
  hexagon:  [[1,0],[0.5,r3],[-0.5,r3]],
  octagon:  [[1,0],[Math.SQRT1_2,Math.SQRT1_2],[0,1],[-Math.SQRT1_2,Math.SQRT1_2]],
};
const dot=(a,b)=>a[0]*b[0]+a[1]*b[1];
function hull(pts){ const P=pts.slice().sort((p,q)=>p[0]-q[0]||p[1]-q[1]); const cross=(o,a,b)=>(a[0]-o[0])*(b[1]-o[1])-(a[1]-o[1])*(b[0]-o[0]); const lo=[],up=[]; for(const p of P){ while(lo.length>=2&&cross(lo[lo.length-2],lo[lo.length-1],p)<=0) lo.pop(); lo.push(p);} for(let i=P.length-1;i>=0;i--){ const p=P[i]; while(up.length>=2&&cross(up[up.length-2],up[up.length-1],p)<=0) up.pop(); up.push(p);} lo.pop(); up.pop(); return lo.concat(up); }
function area(poly){ let a=0; for(let i=0;i<poly.length;i++){ const p=poly[i], q=poly[(i+1)%poly.length]; a+=p[0]*q[1]-q[0]*p[1]; } return Math.abs(a)/2; }
function randomBody(){ for (let tries=0; tries<200; tries++){ const rows=[]; const base=Math.random()*0.3; for(let j=0;j<4;j++){ const th=base+j*PI/4+(Math.random()-0.5)*0.5, r=0.7+0.6*Math.random(); rows.push([r*Math.cos(th), r*Math.sin(th)]); }
    const pts=rows.concat(rows.map(b=>[-b[0],-b[1]])); if (hull(pts).length===8) return rows; } return BODIES.octagon; }
function randomParallelogram(){ const t1=Math.random()*PI, t2=t1+PI/4+Math.random()*PI/2; const r1=0.7+0.6*Math.random(), r2=0.7+0.6*Math.random(); return [[r1*Math.cos(t1),r1*Math.sin(t1)],[r2*Math.cos(t2),r2*Math.sin(t2)]]; }
function inv2(B,i,j){ const a=B[i][0],b=B[i][1],c=B[j][0],d=B[j][1], det=a*d-b*c; return {det, apply:(u,v)=>[(d*u-b*v)/det, (-c*u+a*v)/det]}; }
// vertices of the strip body {x : |<b_l,x>| <= 1}
function stripVerts(B){ const V=[]; for (let i=0;i<B.length;i++) for (let j=i+1;j<B.length;j++){ const M=inv2(B,i,j); if (Math.abs(M.det)<1e-12) continue; for (const ei of [1,-1]) for (const ej of [1,-1]){ const X=M.apply(ei,ej); if (B.every(b=>Math.abs(dot(b,X))<=1+1e-9)) V.push(X); } }
  return hull(V); }

// ---------- state ----------
const EPS=[[1,1],[1,-1],[-1,1],[-1,-1]], ECOL=['--s1','--s2','--s2','--s1'];
const sgn=(e)=>e>0?'+':'−';
let B=BODIES.hexagon, J=[0,1], Kv=[], Kpol=[], M=null, others=[], hover=null, cols=null;
function feasAt(q1,q2,e1,e2){ // is (J,eps) feasible at x = B_J^{-1} q ?
  const x=M.apply(q1,q2); for (const k of others) if (Math.abs(dot(B[k],x))>1+1e-9) return false;
  const y=M.apply(e1*lam(q1),e2*lam(q2)); for (const k of others) if (Math.abs(dot(B[k],y))>lam(dot(B[k],x))+1e-9) return false; return true; }
const inK=(x)=>B.every(b=>Math.abs(dot(b,x))<=1+1e-9);
// torus coordinates: theta = eps*pi*(1-q)/2 mod 2pi, and back
const toTheta=(qv,e)=>e*PI*(1-qv)/2;
const fromTheta=(th)=>[1-2*Math.abs(th)/PI, th>=0?1:-1];

const KS=[1,2,3,4,6,10,20,Infinity]; let K=Infinity, gen=0; const dcache=new Map();
function dens(JJ){ const key=gen+'|'+JJ.join()+'|'+K; if (!dcache.has(key)) dcache.set(key,density(JJ,K)); return dcache.get(key); }
function setBody(rows){ gen++; B=rows; Kv=stripVerts(B); Kpol=hull(B.concat(B.map(b=>[-b[0],-b[1]]))); J=[0,1]; buildJButtons(); setJ([0,1]); }
function pairs(){ const out=[]; for (let i=0;i<B.length;i++) for (let j=i+1;j<B.length;j++) if (Math.abs(inv2(B,i,j).det)>1e-12) out.push([i,j]); return out; }
function buildJButtons(){ const host=q('jbtns'); host.innerHTML=''; for (const [i,j] of pairs()){ const b=document.createElement('button'); b.type='button'; b.textContent='J = {'+(i+1)+', '+(j+1)+'}'; b.dataset.j=i+','+j; b.addEventListener('click',()=>setJ([i,j])); host.appendChild(b); } }
function setJ(JJ){ J=JJ; M=inv2(B,J[0],J[1]); others=B.map((r,k)=>k).filter(k=>k!==J[0]&&k!==J[1]);
  root.querySelectorAll('[data-id="jbtns"] button').forEach(b=>b.setAttribute('aria-pressed', b.dataset.j===J.join(',')?'true':'false'));
  { const v=Kv.reduce((p,c)=>Math.hypot(c[0],c[1])>Math.hypot(p[0],p[1])?c:p); const x0=[0.55*v[0]+0.1*v[1],0.55*v[1]-0.1*v[0]]; hover={q:[dot(B[J[0]],x0),dot(B[J[1]],x0)]}; }
  rasterize(); readout(); draw(); }

function readout(){
  setHTML(q('leg'), '<div class="f3-eps">'+EPS.slice(0,2).map(([e1,e2],n)=>'<span><i class="f3-sw" style="background:var('+ECOL[n]+')"></i>$\\varepsilon=('+sgn(e1)+','+sgn(e2)+'),\\,('+sgn(-e1)+','+sgn(-e2)+')$</span>').join('')+'</div><span class="f3-row">'+EPS.slice(0,2).map(([e1,e2],n)=>{ const k=(a,b)=>'K_{\\{'+(J[0]+1)+','+(J[1]+1)+'\\},('+sgn(a)+','+sgn(b)+')}'; return '<i class="f3-sw" style="background:var('+ECOL[n]+')"></i>$'+k(e1,e2)+'='+k(-e1,-e2)+'$'; }).join('<br>')+'</span><span class="f3-row">dashed: the lines $\\langle b_j,y\\rangle=\\pm\\lambda(\\langle b_j,x\\rangle)$, $j\\in J$<br>points: '+'$\\langle b_j,y\\rangle=\\varepsilon_j\\lambda(\\langle b_j,x\\rangle)$, filled if $y\\in P_x$'+'</span>'); }

// ---------- panels: logical size 360 x 360; rasters cached per (body, J, theme) ----------
const SZ=360, RES=()=>Math.min(3,Math.max(1,Math.ceil(window.devicePixelRatio||1)));
const canv={X:q('cvX'),T:q('cvT'),R:q('cvR')}, cvY=q('cvY'), ras={};
let SX=100, Pv=[]; // x-plane scale and the parallelogram B_J^{-1}([-1,1]^J)
const PX=(x)=>[180+SX*x[0],180-SX*x[1]];
const QSUB={side:140, origin:([e1,e2])=>[e1>0?30:190, e2>0?200:50]}; // sub-square of sign pattern eps: top-left corner
const QP=(qv,eps)=>{ const [x0,y0]=QSUB.origin(eps); return [x0+(qv[0]+1)/2*QSUB.side, y0+(1-qv[1])/2*QSUB.side]; };
const TP=(th)=>[45+(th[0]+PI)/(2*PI)*290, 345-(th[1]+PI)/(2*PI)*290];
function rasterize(){
  ras.Rkey=null;
  cols={fg:rgb(css('--fg')), eps:ECOL.map(c=>rgb(css(c)))};
  Pv=[[1,1],[1,-1],[-1,-1],[-1,1]].map(([u,v])=>M.apply(u,v));
  // one scale for all J: fit every parallelogram B_J^{-1}([-1,1]^J), but at most 1.5 times K, so that the x- and y-planes do not zoom when J changes
  { const rad=(V)=>Math.max(...V.map(p=>Math.hypot(p[0],p[1]))), rK=rad(Kv); let r=rK; for (const [i,j] of pairs()){ const Mij=inv2(B,i,j); r=Math.max(r,rad([[1,1],[1,-1]].map(([u,v])=>Mij.apply(u,v)))); } SX=150/Math.min(r,1.5*rK); }
  const P=RES(), W=SZ*P, mk=()=>{ const c=document.createElement('canvas'); c.width=W; c.height=W; return c; };
  // x-plane: alpha grows with the number of feasible sign patterns
  { const c=mk(), ctx=c.getContext('2d'), im=ctx.createImageData(W,W), d=im.data;
    for (let py=0;py<W;py++) for (let px=0;px<W;px++){ const x=[((px+0.5)/P-180)/SX,(180-(py+0.5)/P)/SX]; if (!inK(x)) continue; const q1=dot(B[J[0]],x), q2=dot(B[J[1]],x); const on=[]; EPS.forEach(([e1,e2],n)=>{ if (n<2&&feasAt(q1,q2,e1,e2)) on.push(n); }); if (!on.length) continue; const c=cols.eps[on[Math.floor((px+py)/(8*P))%on.length]], o=4*(py*W+px); d[o]=c[0]; d[o+1]=c[1]; d[o+2]=c[2]; d[o+3]=115; }
    ctx.putImageData(im,0,0); ras.X=c; }
  // torus
  { const c=mk(), ctx=c.getContext('2d'), im=ctx.createImageData(W,W), d=im.data; const cnt=[0,0,0,0], sx=[0,0,0,0], sy=[0,0,0,0];
    for (let py=55*P;py<345*P;py++) for (let px=45*P;px<335*P;px++){ const th1=((px+0.5)/P-45)/290*2*PI-PI, th2=(345-(py+0.5)/P)/290*2*PI-PI; const [q1,e1]=fromTheta(th1), [q2,e2]=fromTheta(th2); if (!feasAt(q1,q2,e1,e2)) continue; const n=EPS.findIndex(e=>e[0]===e1&&e[1]===e2), col=cols.eps[n]; cnt[n]++; sx[n]+=px/P; sy[n]+=py/P; const o=4*(py*W+px); d[o]=col[0]; d[o+1]=col[1]; d[o+2]=col[2]; d[o+3]=115; }
    if (K!==Infinity){ d.fill(0); const D=dens(J), at=(a,b)=>D[((a+NTH)%NTH)*NTH+(b+NTH)%NTH];
      // bilinear interpolation of the opacity between the grid points THV, periodic in both arguments
      for (let py=55*P;py<345*P;py++) for (let px=45*P;px<335*P;px++){ const th1=((px+0.5)/P-45)/290*2*PI-PI, th2=(345-(py+0.5)/P)/290*2*PI-PI;
        const u=(th1+PI)/(2*PI)*NTH-0.5, v=(th2+PI)/(2*PI)*NTH-0.5, a=Math.floor(u), b=Math.floor(v), fu=u-a, fv=v-b;
        const r=(1-fu)*(1-fv)*at(a,b)+fu*(1-fv)*at(a+1,b)+(1-fu)*fv*at(a,b+1)+fu*fv*at(a+1,b+1); if (!r) continue;
        const n=EPS.findIndex(e=>e[0]===(th1>=0?1:-1)&&e[1]===(th2>=0?1:-1)), col=cols.eps[n]; const o=4*(py*W+px); d[o]=col[0]; d[o+1]=col[1]; d[o+2]=col[2]; d[o+3]=Math.round(115*r); } }
    ctx.putImageData(im,0,0); ras.T=c; const best=cnt.indexOf(Math.max(...cnt)); ras.Tlab=cnt[best]?[sx[best]/cnt[best],sy[best]/cnt[best]]:null; }
}
function ctx2d(c){ const dpr=window.devicePixelRatio||1; if (c.width!==SZ*dpr){ c.width=SZ*dpr; c.height=SZ*dpr; } const ctx=c.getContext('2d'); ctx.setTransform(dpr,0,0,dpr,0,0); ctx.clearRect(0,0,SZ,SZ); ctx.font='15px system-ui, sans-serif'; return ctx; }
function poly(ctx,pts,stroke,fill,width,dash){ ctx.beginPath(); pts.forEach((p,i)=>i?ctx.lineTo(p[0],p[1]):ctx.moveTo(p[0],p[1])); ctx.closePath(); if (fill){ ctx.fillStyle=fill; ctx.fill(); } if (stroke){ ctx.strokeStyle=stroke; ctx.lineWidth=width||1; ctx.setLineDash(dash||[]); ctx.stroke(); ctx.setLineDash([]); } }
function mark(ctx,p,col,filled,r){ ctx.beginPath(); ctx.arc(p[0],p[1],r||5,0,2*PI); ctx.fillStyle=filled?col:css('--surface'); ctx.fill(); ctx.strokeStyle=col; ctx.lineWidth=2; ctx.stroke(); }
const sub=(n)=>String(n).replace(/\d/g,d=>'₀₁₂₃₄₅₆₇₈₉'[d]);
function draw(){
  const fg=css('--fg'), muted=css('--muted'), rule=css('--rule');
  const hq=hover&&hover.q, hx=hq&&M.apply(hq[0],hq[1]);
  // ---- y-plane: L_x, the lines <b_j,y> = +-lambda(<b_j,x>) for j in J, and the points y_{J,eps}(x)
  { const ctx=ctx2d(cvY), SY=SX/lam(0), PY=(y)=>[180+SY*y[0],180-SY*y[1]];
    ctx.strokeStyle=rule; ctx.lineWidth=1; ctx.beginPath(); ctx.moveTo(0,180); ctx.lineTo(SZ,180); ctx.moveTo(180,0); ctx.lineTo(180,SZ); ctx.stroke();
    if (hx && inK(hx)){
      const w=B.map(b=>lam(dot(b,hx)));
      // L_x: the feasible pairwise intersections of the lines <b_i,y> = +-w_i
      const V=[]; for (let i=0;i<B.length;i++) for (let j=i+1;j<B.length;j++){ const Mij=inv2(B,i,j); if (Math.abs(Mij.det)<1e-12) continue;
        for (const ei of [1,-1]) for (const ej of [1,-1]){ const y=Mij.apply(ei*w[i],ej*w[j]); if (B.every((b,l)=>Math.abs(dot(b,y))<=w[l]+1e-9)) V.push(y); } }
      const L=hull(V);
      if (L.length>=3) poly(ctx,L.map(PY),fg,rgba(rgb(fg),0.07),1.4);
      ctx.setLineDash([5,4]); ctx.strokeStyle=muted; ctx.lineWidth=1;
      for (const j of J){ const b=B[j], n2=dot(b,b), t=[-b[1],b[0]]; for (const e of [1,-1]){ const p0=[e*w[j]*b[0]/n2,e*w[j]*b[1]/n2], A1=PY([p0[0]-4*t[0],p0[1]-4*t[1]]), A2=PY([p0[0]+4*t[0],p0[1]+4*t[1]]); ctx.beginPath(); ctx.moveTo(A1[0],A1[1]); ctx.lineTo(A2[0],A2[1]); ctx.stroke(); } }
      ctx.setLineDash([]);

      EPS.forEach((eps,n)=>{ const y=M.apply(eps[0]*w[J[0]],eps[1]*w[J[1]]); const f=others.every(k=>Math.abs(dot(B[k],y))<=w[k]+1e-9); const big=hover.eps&&hover.eps[0]===eps[0]&&hover.eps[1]===eps[1]; mark(ctx,PY(y),css(ECOL[n]),f,big?7:5.5); });
    } else { ctx.fillStyle=muted; ctx.textAlign='center'; ctx.fillText('x ∉ K',180,180-10); }
  }
  // ---- x-plane
  { const ctx=ctx2d(canv.X);
    ctx.strokeStyle=rule; ctx.lineWidth=1; ctx.beginPath(); ctx.moveTo(0,180); ctx.lineTo(SZ,180); ctx.moveTo(180,0); ctx.lineTo(180,SZ); ctx.stroke();
    ctx.drawImage(ras.X,0,0,SZ,SZ);
    poly(ctx,Pv.map(PX),muted,null,1,[4,3]);
    poly(ctx,Kv.map(PX),fg,null,1.5);
    { const t=Kv.map(PX).reduce((a,p)=>p[1]>a[1]?p:a); ctx.fillStyle=fg; ctx.textAlign='left'; ctx.font='italic 19px "Times New Roman", serif'; ctx.fillText('K',t[0]+6,t[1]+17); ctx.font='15px system-ui, sans-serif'; }
    // facet labels b_l, on the facets that exist
    ctx.fillStyle=fg; ctx.textAlign='center';
    // each b_l as an arrow normal to its facet, from the facet's midpoint; label at the tip
    B.forEach((b,l)=>{ let mid=null; for (let i=0;i<Kv.length;i++){ const P=Kv[i], Q=Kv[(i+1)%Kv.length]; if (Math.abs(dot(b,P)-1)<1e-7&&Math.abs(dot(b,Q)-1)<1e-7) mid=[(P[0]+Q[0])/2,(P[1]+Q[1])/2]; } if (!mid) return;
      const n=Math.hypot(b[0],b[1]), u=[b[0]/n,-b[1]/n], p0=PX(mid), p1=[p0[0]+28*u[0],p0[1]+28*u[1]], col=(l===J[0]||l===J[1])?fg:muted;
      ctx.strokeStyle=col; ctx.fillStyle=col; ctx.lineWidth=1.3; ctx.beginPath(); ctx.moveTo(p0[0],p0[1]); ctx.lineTo(p1[0],p1[1]); ctx.stroke();
      const w=[-u[1],u[0]]; ctx.beginPath(); ctx.moveTo(p1[0]+3*u[0],p1[1]+3*u[1]); ctx.lineTo(p1[0]-5*u[0]+4*w[0],p1[1]-5*u[1]+4*w[1]); ctx.lineTo(p1[0]-5*u[0]-4*w[0],p1[1]-5*u[1]-4*w[1]); ctx.closePath(); ctx.fill();
      ctx.textAlign='center'; ctx.fillText('b'+sub(l+1),p1[0]+14*u[0],p1[1]+14*u[1]+5); });
    if (hx){ mark(ctx,PX(hx),fg,true,5); ctx.fillStyle=fg; ctx.textAlign='left'; ctx.font='italic 19px "Times New Roman", serif'; const p=PX(hx); ctx.fillText('x',p[0]+9,p[1]-6); }
  }
  // ---- torus
  { const ctx=ctx2d(canv.T);
    ctx.drawImage(ras.T,0,0,SZ,SZ);
    ctx.strokeStyle=rule; ctx.lineWidth=1; ctx.beginPath(); ctx.moveTo(190,55); ctx.lineTo(190,345); ctx.moveTo(45,200); ctx.lineTo(335,200); ctx.stroke();
    poly(ctx,[[45,55],[335,55],[335,345],[45,345]],fg,null,1.2);
    const BJ=(x)=>[dot(B[J[0]],x),dot(B[J[1]],x)]; const KQ=hull(Kv.map(BJ));
    EPS.forEach((eps,n)=>{ poly(ctx,KQ.map(p=>TP([toTheta(p[0],eps[0]),toTheta(p[1],eps[1])])),muted,null,1,[4,3]);
      if (hq && Math.abs(hq[0])<=1 && Math.abs(hq[1])<=1){ const f=feasAt(hq[0],hq[1],eps[0],eps[1]); const big=hover.eps&&hover.eps[0]===eps[0]&&hover.eps[1]===eps[1]; mark(ctx,TP([toTheta(hq[0],eps[0]),toTheta(hq[1],eps[1])]),css(ECOL[n]),f,big?6:4.5); } });
    ctx.fillStyle=muted; ctx.textAlign='center'; ctx.font='15px system-ui, sans-serif';
    ctx.fillText('−π',45,357); ctx.fillText('0',190,357); ctx.fillText('π',335,357); ctx.fillText('θ'+sub(1),262,357);
    ctx.textAlign='right'; ctx.fillText('0',40,204); ctx.fillText('π',40,59); ctx.fillText('−π',40,349); ctx.save(); ctx.translate(12,200); ctx.rotate(-PI/2); ctx.textAlign='center'; ctx.fillText('θ'+sub(2),0,4); ctx.restore();
  }
  // ---- moduli: the radial slice at the highlighted arguments theta
  if (canv.R) { const ctx=ctx2d(canv.R), O=[60,320], R0=250;
    let eps=hover&&hover.eps, th=null;
    if (hq && Math.abs(hq[0])<=1 && Math.abs(hq[1])<=1){ if (!eps) eps=EPS.find(e=>feasAt(hq[0],hq[1],e[0],e[1]))||EPS[0]; th=[toTheta(hq[0],eps[0]),toTheta(hq[1],eps[1])]; }
    if (th){ const n=EPS.findIndex(e=>e[0]===eps[0]&&e[1]===eps[1]), col=cols.eps[n], P=RES(), N=R0*P;
      const key=gen+'|'+J.join()+'|'+K+'|'+P+'|'+th.map(t=>t.toFixed(4)).join();
      if (ras.Rkey!==key){ const W=SZ*P, c=document.createElement('canvas'); c.width=W; c.height=W; const cx=c.getContext('2d'), im=cx.createImageData(W,W), d=im.data;
        let F1=null, F2=null; if (K!==Infinity){ if (!Gready) buildG(); F1=[]; F2=[]; for (let i=0;i<N;i++){ const r=Math.pow((i+0.5)/N,1/K); F1.push(Fser(r*Math.cos(th[0]),r*Math.sin(th[0]),false)); F2.push(Fser(r*Math.cos(th[1]),r*Math.sin(th[1]),false)); } }
        const inf=K===Infinity&&feasAt(hq[0],hq[1],eps[0],eps[1]);
        // the pixel (O0*P+i, O1*P-1-k) has moduli ((i+0.5)/N, (k+0.5)/N)
        for (let i=0;i<N;i++) for (let k=0;k<N;k++){ const r1=(i+0.5)/N, r2=(k+0.5)/N, s2=r1*r1+r2*r2; if (s2>=1) continue; let ok=inf;
          if (K!==Infinity){ const x=M.apply(F1[i][0],F2[k][0]), y=M.apply(F1[i][1],F2[k][1]); let acc=s2; ok=true;
            for (const l of others){ const g=Gat(B[l][0]*x[0]+B[l][1]*x[1], B[l][0]*y[0]+B[l][1]*y[1]); if (g===null){ ok=false; break; } acc+=Math.pow(g,2*K); if (acc>=1){ ok=false; break; } } }
          if (!ok) continue; const o=4*((O[1]*P-1-k)*W+O[0]*P+i); d[o]=col[0]; d[o+1]=col[1]; d[o+2]=col[2]; d[o+3]=115; }
        cx.putImageData(im,0,0); ras.R=c; ras.Rkey=key; }
      ctx.drawImage(ras.R,0,0,SZ,SZ); }
    ctx.strokeStyle=rule; ctx.lineWidth=1; ctx.beginPath(); ctx.moveTo(O[0],O[1]); ctx.lineTo(O[0]+R0+15,O[1]); ctx.moveTo(O[0],O[1]); ctx.lineTo(O[0],O[1]-R0-15); ctx.stroke();
    ctx.strokeStyle=fg; ctx.lineWidth=1.2; ctx.beginPath(); ctx.arc(O[0],O[1],R0,-PI/2,0); ctx.stroke();
    ctx.fillStyle=muted; ctx.textAlign='center'; ctx.font='15px system-ui, sans-serif'; ctx.fillText('0',O[0]-8,O[1]+16); ctx.fillText('1',O[0]+R0,O[1]+16); ctx.fillText('|w'+sub(J[0]+1)+'|',O[0]+R0/2,O[1]+22);
    ctx.textAlign='right'; ctx.fillText('1',O[0]-6,O[1]-R0+5); ctx.save(); ctx.translate(O[0]-22,O[1]-R0/2); ctx.rotate(-PI/2); ctx.textAlign='center'; ctx.fillText('|w'+sub(J[1]+1)+'|',0,4); ctx.restore();
  }
}
// ---------- pointer: follow a point through the three pictures ----------
function logical(c,ev){ const r=c.getBoundingClientRect(); return [(ev.clientX-r.left)*SZ/r.width,(ev.clientY-r.top)*SZ/r.height]; }
let queued=false; const schedule=()=>{ if (queued) return; queued=true; requestAnimationFrame(()=>{ queued=false; draw(); }); };
function drag(c,fn){ c.addEventListener('pointerdown',(ev)=>{ c.setPointerCapture(ev.pointerId); fn(ev); }); c.addEventListener('pointermove',(ev)=>{ if (ev.buttons&1) fn(ev); }); }
drag(canv.X,(ev)=>{ const [px,py]=logical(canv.X,ev); const x=[(px-180)/SX,(180-py)/SX]; if (!inK(x)) return; hover={q:[dot(B[J[0]],x),dot(B[J[1]],x)]}; schedule(); });
drag(canv.T,(ev)=>{ const [px,py]=logical(canv.T,ev); if (px>=45&&px<=335&&py>=55&&py<=345){ const [q1,e1]=fromTheta((px-45)/290*2*PI-PI), [q2,e2]=fromTheta((345-py)/290*2*PI-PI); hover={q:[q1,q2],eps:[e1,e2]}; } schedule(); });
root.querySelectorAll('button[data-body]').forEach(b=>b.addEventListener('click',()=>{ const n=b.getAttribute('data-body'); setBody(n==='random'?randomBody():(n==='parallelogram'?randomParallelogram():BODIES[n])); root.querySelectorAll('button[data-body]').forEach(bb=>bb.setAttribute('aria-pressed',bb===b?'true':'false')); }));
q('ks').addEventListener('input',(ev)=>{ K=KS[+ev.target.value]; setHTML(q('tlab'),K===Infinity?'$S_J$: phases':'$S_{J,'+K+'}$: phases'); setHTML(q('rlab'),K===Infinity?'$S_J$: moduli':'$S_{J,'+K+'}$: moduli'); setHTML(q('kv'),K===Infinity?'$\\infty$':String(K)); rasterize(); readout(); draw(); });
setBody(BODIES.hexagon); root.querySelector('button[data-body="hexagon"]').setAttribute('aria-pressed','true');
onTheme(()=>{ rasterize(); readout(); draw(); });
}
