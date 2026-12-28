function figSimplices(){ const dv = { container: document.getElementById("fig-simplices")||document.createElement("div") };
// The fiber of Omega-bar over x and the simplices Delta_{J,eps} in K polar: in dimension 2 in #fig-simplices
// and in dimension 3 in #fig-simplices-3d (fibers.html). Either container may be missing.
// Mahler proof whiteboard. Convention: D = {t + iv : |t| <= 1, |v| <= lambda(t)} contains (-1,1); z = x + iy.
// Needs the Dataview plugin with "Enable JavaScript Queries" switched on.
// SIZE: the figure is at most DEFAULT_WIDTH pixels wide, and shrinks with the page.
const DEFAULT_WIDTH = 1080;
const FIG_KEY = 'mahler-fig-3-simplices-2d-3d';
const root = dv.container;
root.classList.add('mfig-root');
const PI = Math.PI, NS = 'http://www.w3.org/2000/svg';
function el(tag, attrs, parent){ const e=document.createElementNS(NS, tag); for (const k in attrs) e.setAttribute(k, attrs[k]); if (parent) parent.appendChild(e); return e; }
function txt(parent, x, y, s, cls, anchor){ const t=el('text',{x:x,y:y,'class':cls||'svgtext','text-anchor':anchor||'start'},parent); t.textContent=s; return t; }

// ---------- LaTeX: $…$ in labels goes through Obsidian's MathJax (so preamble.sty applies); plain text if unavailable ----------
const OBS=(()=>{ try { return require('obsidian'); } catch(e){ return null; } })();
let mathFlush=false;
// typeset each TeX string once and hand out clones: the 2D figure redraws its labels on every pointer move
const texCache=new Map();
function texNode(tex){
  const hit=texCache.get(tex); if (hit) return hit.cloneNode(true);
  if (OBS && OBS.renderMath){ try { const m=OBS.renderMath(tex,false);
    if (!mathFlush){ mathFlush=true; Promise.resolve().then(()=>{ mathFlush=false; try { OBS.finishRenderMath(); } catch(e){} }); }
    texCache.set(tex,m.cloneNode(true)); return m; } catch(e){} }
  const s=document.createElement('span'); s.textContent=tex; return s; }
// replace every $…$ in the text under node by rendered math
function mathify(node){ const tw=document.createTreeWalker(node, NodeFilter.SHOW_TEXT); const hits=[]; while (tw.nextNode()) if (tw.currentNode.nodeValue.includes('$')) hits.push(tw.currentNode);
  for (const t of hits){ const parts=t.nodeValue.split(/\$([^$]+)\$/); if (parts.length<2) continue; const frag=document.createDocumentFragment();
    parts.forEach((p,i)=>{ if (i%2) frag.appendChild(texNode(p)); else if (p) frag.appendChild(document.createTextNode(p)); }); t.parentNode.replaceChild(frag,t); }
  return node; }
function setHTML(node, html){ node.innerHTML=html; return mathify(node); }
// an SVG label with math: (x,y) is the baseline point, anchor as for <text>
function texLabel(parent, x, y, s, cls, anchor, color, bold){ const W=320, H=24; anchor=anchor||'start';
  const fo=el('foreignObject',{x:anchor==='middle'?x-W/2:(anchor==='end'?x-W:x), y:y-17, width:W, height:H, 'class':'mfig-tex'},parent);
  const d=document.createElement('div'); d.className='mfig-texbox '+(cls||'svgtext'); d.style.textAlign=anchor==='middle'?'center':(anchor==='end'?'right':'left');
  if (color) d.style.color=color; if (bold) d.style.fontWeight='600'; d.textContent=s; fo.appendChild(mathify(d)); return fo; }

// ---------- shared styles; colours follow the Obsidian theme ----------
const style=document.createElement('style');
style.textContent=`
.mfig-root { --s1:#2a78d6; --s2:#eb6834; --s3:#1baf7a; --s4:#eda100; --s5:#e87ba4; --s6:#4a3aa7; --lx:#c9d6e6; --flush:#2a78d6; --sunk:#eb6834; --hullc:#8a3fb8; --ok:#1d8a5a; --warn:#b4521c; }
.theme-dark .mfig-root { --s1:#3987e5; --s2:#d95926; --s3:#199e70; --s4:#c98500; --s5:#d55181; --s6:#9085e9; --lx:#3b4a5e; --flush:#3987e5; --sunk:#d95926; --hullc:#c38ae8; --ok:#4cc08a; --warn:#f08a4b; }
.mfig-root .mfig-box { margin:0 auto; }
.mfig-root .mfig-controls { display:flex; flex-wrap:wrap; gap:.4rem .6rem; align-items:center; font-size:.85em; margin:.25rem 0 .45rem; }
.mfig-root .mfig-controls button { font-size:.9em; padding:.2rem .55rem; cursor:pointer; }
.mfig-root .mfig-controls button[aria-pressed="true"] { outline:2px solid var(--interactive-accent); }
.mfig-root .mfig-controls label { display:inline-flex; align-items:center; gap:.3rem; }
.mfig-root .mfig-controls input[type=range] { width:7rem; }
.mfig-root .mfig-two { display:grid; grid-template-columns:1fr 1fr; gap:.5rem; align-items:start; }
.mfig-root .mfig-box.narrow .mfig-two { grid-template-columns:1fr; }
.mfig-root svg.fig, .mfig-root canvas.fig { box-sizing:border-box; width:100%; height:auto; display:block; background:var(--background-primary); border:1px solid var(--background-modifier-border); border-radius:4px; user-select:none; -webkit-user-select:none; }
.mfig-root canvas.fig { aspect-ratio:1/1; touch-action:none; cursor:grab; }
.mfig-root .svgtext { font-family:var(--font-interface, sans-serif); font-size:12px; fill:var(--text-normal); }
.mfig-root .svgmuted { font-family:var(--font-interface, sans-serif); font-size:11px; fill:var(--text-muted); }
.mfig-root .readout { display:grid; grid-template-columns:repeat(auto-fit, minmax(9rem, 1fr)); gap:.25rem .9rem; margin-top:.35rem; font-size:.8em; font-variant-numeric:tabular-nums; }
.mfig-root .readout > div { min-width:0; overflow-wrap:anywhere; }
.mfig-root .k { color:var(--text-muted); }
.mfig-root .legend { display:flex; flex-wrap:wrap; gap:.3rem .9rem; font-size:.78em; color:var(--text-muted); margin:.25rem 0; }
.mfig-root .legend .sw { display:inline-block; width:14px; height:3px; vertical-align:middle; margin-right:.35rem; border-radius:2px; }
`;
document.head.appendChild(style);
// Colours are read from the page body (always attached) and a fixed palette, never from this block's own
// element: Dataview runs the code before the block is attached, when the block's styles do not resolve yet.
const TOKENS={'--fg':'--text-normal','--muted':'--text-muted','--rule':'--background-modifier-border','--accent':'--interactive-accent','--card':'--background-secondary','--surface':'--background-primary','--bg':'--background-primary'};
const PALETTE={
  light:{'--s1':'#2a78d6','--s2':'#eb6834','--s3':'#1baf7a','--s4':'#eda100','--s5':'#e87ba4','--s6':'#4a3aa7','--lx':'#c9d6e6','--flush':'#2a78d6','--sunk':'#eb6834','--hullc':'#8a3fb8','--ok':'#1d8a5a','--warn':'#b4521c',
          '--fg':'#222222','--muted':'#777777','--rule':'#dddddd','--accent':'#5b6bd5','--card':'#f2f2f2','--surface':'#ffffff','--bg':'#ffffff'},
  dark:{'--s1':'#3987e5','--s2':'#d95926','--s3':'#199e70','--s4':'#c98500','--s5':'#d55181','--s6':'#9085e9','--lx':'#3b4a5e','--flush':'#3987e5','--sunk':'#d95926','--hullc':'#c38ae8','--ok':'#4cc08a','--warn':'#f08a4b',
          '--fg':'#dcddde','--muted':'#999999','--rule':'#3a3a3a','--accent':'#8a7cf0','--card':'#262626','--surface':'#1e1e1e','--bg':'#1e1e1e'} };
const isDark=()=>document.body.classList.contains('theme-dark');
function css(name){
  const pal=PALETTE[isDark()?'dark':'light'];
  if (TOKENS[name]){ const v=getComputedStyle(document.body).getPropertyValue(TOKENS[name]).trim(); if (v) return v; }
  return pal[name]||'#888888';
}

// ---------- the box that sets the figure's width ----------
const box=document.createElement('div'); box.className='mfig-box'; root.appendChild(box);
box.style.maxWidth=DEFAULT_WIDTH+'px';
// the d = 3 figure lives in its own container, further down the page
const root3=document.getElementById('fig-simplices-3d')||document.createElement('div'); root3.classList.add('mfig-root');
const box3=document.createElement('div'); box3.className='mfig-box'; root3.appendChild(box3);
box3.style.maxWidth=DEFAULT_WIDTH+'px';
const q=(id)=>root.querySelector('[data-id="'+id+'"]')||root3.querySelector('[data-id="'+id+'"]');
function setupBox(){
  // keep clicks and drags inside the figure from reaching the Obsidian editor (Live Preview)
  for (const r of [root,root3]) for (const ev of ['mousedown','pointerdown','touchstart']) r.addEventListener(ev,(e)=>e.stopPropagation());
  for (const b of [box,box3]) new ResizeObserver(()=>b.classList.toggle('narrow', b.clientWidth<440)).observe(b);
}
// redraw only when Obsidian switches between light and dark; stop watching once this block is gone
function onTheme(fn){ let dark=isDark(), seen=false; const mo=new MutationObserver(()=>{ if (root.isConnected) seen=true; else if (seen){ mo.disconnect(); return; } const d=isDark(); if (d!==dark){ dark=d; fn(); } }); mo.observe(document.body,{attributes:true,attributeFilter:['class']}); }

const style3=document.createElement('style');
style3.textContent=`
.mfig-root .t3-view { position:relative; min-width:0; }
.mfig-root .t3-vlabel { position:absolute; left:.5rem; top:.35rem; font-size:.95em; color:var(--text-muted); pointer-events:none; }
.mfig-root .t3-vlabel.r { left:auto; right:.5rem; }
.mfig-root .val { font-variant-numeric:tabular-nums; min-width:2.6rem; display:inline-block; }
.mfig-root .t3-msg { color:var(--text-muted); font-size:.8em; min-height:1.1em; }
.mfig-root .t3-legend { position:absolute; left:.5rem; bottom:.4rem; display:flex; flex-wrap:wrap; gap:.25rem .9rem; font-size:1em; color:var(--text-muted); pointer-events:none; }
.mfig-root .t3-sw { display:inline-block; width:1rem; height:1rem; border-radius:2px; vertical-align:-2px; margin-right:.4rem; }
.mfig-root .t3-status { display:flex; flex-wrap:wrap; gap:.35rem; margin-top:.45rem; }
.mfig-root .t3-pill { display:inline-block; font-size:.75em; padding:.02rem .45rem; border-radius:999px; border:1px solid currentColor; }
.mfig-root .t3-pill.ok { color:var(--ok); } .mfig-root .t3-pill.warn { color:var(--warn); }
.mfig-root .t3-read { display:grid; grid-template-columns:repeat(auto-fit, minmax(11rem, 1fr)); gap:.25rem .9rem; font-size:.8em; margin-top:.5rem; font-variant-numeric:tabular-nums; }
.mfig-root .t3-read > div { min-width:0; overflow-wrap:anywhere; }
.mfig-root .t3-x { display:grid; grid-template-columns:auto auto minmax(6rem,1fr) 3rem auto; gap:.15rem .6rem; align-items:center; font-size:.85em; margin:.35rem 0 .5rem; }
.mfig-root .t3-x .t3-xhead { grid-row:1/4; grid-column:1; font-size:1.2em; padding-right:.2rem; border-right:2px solid var(--background-modifier-border); align-self:stretch; display:flex; align-items:center; }
.mfig-root .t3-x input[type=range] { width:100%; }
.mfig-root .t3-x .t3-xbtns { grid-row:1/4; grid-column:5; display:flex; flex-direction:column; gap:.35rem; justify-content:center; }
.mfig-root .t3-x .t3-xbtns button { font-size:.9em; padding:.2rem .7rem; cursor:pointer; }
.mfig-root .t3-x .t3-xbtns button[aria-pressed="true"] { outline:2px solid var(--interactive-accent); }
.mfig-root .t3-sel { min-height:1.6em; margin:.5rem 0 .2rem; font-size:.95em; }
.mfig-root .t3-sel i { display:inline-block; width:.8em; height:.8em; border-radius:50%; margin-right:.45em; vertical-align:-1px; }
.mfig-root .t3-sel .k { font-size:.9em; }
.mfig-root foreignObject.mfig-tex { overflow:visible; pointer-events:none; }
.mfig-root .mfig-texbox { line-height:24px; white-space:nowrap; color:var(--text-normal); }
.mfig-root .mfig-texbox.svgmuted { color:var(--text-muted); }
.mfig-root .mfig-texbox.svgcap { font-family:var(--font-interface, sans-serif); font-size:15px; color:var(--text-muted); }
`;
document.head.appendChild(style3);

const styleDim=document.createElement('style');
styleDim.textContent=`
.mfig-root .mfig-dim { display:flex; justify-content:center; margin:.2rem 0 .6rem; }
.mfig-root .mfig-dim button { font-size:1.05em; padding:.4rem 1.2rem; cursor:pointer; border:1px solid var(--background-modifier-border); background:var(--background-primary); color:var(--text-normal); }
.mfig-root .mfig-dim button:first-child { border-radius:6px 0 0 6px; }
.mfig-root .mfig-dim button:last-child { border-radius:0 6px 6px 0; border-left:none; }
.mfig-root .mfig-dim button[aria-pressed="true"] { background:var(--interactive-accent); color:var(--text-on-accent, #fff); border-color:var(--interactive-accent); }
`;
document.head.appendChild(styleDim);
box.insertAdjacentHTML('beforeend',`<div data-id="pane2"><div class="mfig-controls"><span>Body:</span>
  <button type="button" data-body="square">square</button>
  <button type="button" data-body="parallelogram">random parallelogram</button>
  <button type="button" data-body="hexagon">hexagon (paper's example)</button>
  <button type="button" data-body="octagon">octagon</button>
  <button type="button" data-body="random">random</button>
  <span class="k">Drag $x$ on the left.</span>
</div>
<div class="legend" data-id="legB"></div>
<div class="mfig-two">
  <svg class="fig" data-id="svgB1" viewBox="0 0 360 360" role="img" aria-description="Primal plane: the body K, the point x, the fiber of Omega-bar over x and its candidate vertices"></svg>
  <svg class="fig" data-id="svgB2" viewBox="0 0 360 360" role="img" aria-description="Dual plane: K polar, with the feasible simplices filled and the uncovered part hatched"></svg>
</div></div>
<div data-id="pane3"><div class="mfig-controls"><span>Body:</span>
  <button type="button" data-id="bt-cube" data-body3="cube">cube</button>
  <button type="button" data-id="bt-octahedron" data-body3="octahedron">octahedron</button>
  <button type="button" data-id="bt-rhombdodec" data-body3="rhombdodec">rhombic dodecahedron</button>
  <button type="button" data-id="bt-cubocta" data-body3="cubocta">cuboctahedron</button>
  <button type="button" data-id="bt-random" data-body3="random">random (5 rows)</button>
</div>
<div class="t3-x">
  <span class="t3-xhead">$x$</span>
  <span class="k">direction</span><input type="range" data-id="sAz" min="-180" max="180" step="1" value="92"><span class="val" data-id="vAz"></span>
  <span class="k">tilt</span><input type="range" data-id="sEl" min="-90" max="90" step="1" value="30"><span class="val" data-id="vEl"></span>
  <span class="k">way to $\\partial K$</span><input type="range" data-id="sFr" min="0" max="0.99" step="0.01" value="0.9"><span class="val" data-id="vFr"></span>
  <div class="t3-xbtns"><button type="button" data-id="btRand">random&nbsp;$x$</button><button type="button" data-id="btTour" aria-pressed="false">tour</button><button type="button" data-id="btView">reset view</button></div>
</div>
<div class="mfig-controls">
  <label >explode <input type="range" data-id="sEx" min="0" max="0.6" step="0.02" value="0"></label>
  <label><input type="checkbox" data-id="chLink" checked> link cameras</label>
  <label><input type="checkbox" data-id="chSigns"> show the signs $\\varepsilon$</label>
  <label><input type="checkbox" data-id="chB"> show the labels $\\pm b_j$</label>
</div>
<div class="mfig-two t3-views">
  <div class="t3-view"><canvas class="fig" data-id="cvL" aria-description="Dual view: the body K, the point x and the polytope P_x"></canvas><div class="t3-vlabel">$x$, $K$</div><div class="t3-vlabel r">dual</div><div class="t3-legend" data-id="legend"></div></div>
  <div class="t3-view"><canvas class="fig" data-id="cvR" aria-description="Primal view: K polar with the simplices Delta_{J,eps}"></canvas><div class="t3-vlabel">$K^\\circ$</div><div class="t3-vlabel r">primal</div><div class="t3-legend" data-id="legendR"></div></div>
</div>
<div class="t3-sel" data-id="selJ"></div></div>`);
// the d = 3 pane is a separate figure: move it into its own container
box3.appendChild(q('pane3'));
setupBox(); mathify(box); mathify(box3);

// ---------- the lens half-height lambda(t): lambda'(t) = -(2/pi) artanh(sin(pi t/2)), lambda(1) = 0 ----------
const NT=801, lamTab=new Float64Array(NT), SUBS=48;
const dl=(s)=>{ const x=Math.sin(PI*s/2); return (2/PI)*0.5*Math.log((1+x)/(1-x)); };
lamTab[NT-1]=0;
for (let n=NT-2;n>=0;n--){ const ns=n>NT-6?SUBS*400:SUBS; const a=n/(NT-1), h=1/((NT-1)*ns); let s=0; for (let k=0;k<ns;k++) s+=dl(a+(k+0.5)*h); lamTab[n]=lamTab[n+1]+s*h; }
function lam(t){ t=Math.abs(t); if (t>=1) return 0; const x=t*(NT-1), i=Math.floor(x), f=x-i; return lamTab[i]*(1-f)+lamTab[Math.min(i+1,NT-1)]*f; }

// ---------- d = 2: the figure ----------
  (function(){
    const s1=q('svgB1'), s2=q('svgB2'), leg=q('legB'); if(!s1||!s2) return;
    const r3=Math.sqrt(3)/2;
    const BODIES={
      square:   [[1,0],[0,1]],
      hexagon:  [[1,0],[0.5,r3],[-0.5,r3]],
      octagon:  [[1,0],[Math.SQRT1_2,Math.SQRT1_2],[0,1],[-Math.SQRT1_2,Math.SQRT1_2]],
      irregular:[[1,0],[0.35,0.95],[-0.55,0.8],[-0.9,0.25]],
    };
    function randomBody(){ // 4 rows, resampled until every ±b_j is a vertex of conv{±b_j} (no redundant strip), as in the paper's setting
      for (let tries=0; tries<200; tries++){ const rows=[]; const base=Math.random()*0.3; for(let j=0;j<4;j++){ const th=base+j*PI/4+(Math.random()-0.5)*0.5, r=0.7+0.6*Math.random(); rows.push([r*Math.cos(th), r*Math.sin(th)]); }
        const pts=rows.concat(rows.map(b=>[-b[0],-b[1]])); const H=hull(pts); if (H.length===8) return rows; }
      return BODIES.octagon; }
    function randomParallelogram(){ const t1=Math.random()*PI, t2=t1+PI/4+Math.random()*PI/2; const r1=0.7+0.6*Math.random(), r2=0.7+0.6*Math.random(); return [[r1*Math.cos(t1),r1*Math.sin(t1)],[r2*Math.cos(t2),r2*Math.sin(t2)]]; }
    const palette=['--s1','--s2','--s3','--s4','--s5','--s6'];
    const dot=(a,b)=>a[0]*b[0]+a[1]*b[1];
    let B=BODIES.hexagon, bodyName='hexagon', Xp=[0.9,0.9/Math.sqrt(3)];
    const C={cx:180,cy:180}; let S1=118, S2=118;
    const PX1=(p)=>[C.cx+S1*p[0], C.cy-S1*p[1]], PX2=(p)=>[C.cx+S2*p[0], C.cy-S2*p[1]];
    function pairs(){ const out=[]; for(let i=0;i<B.length;i++) for(let j=i+1;j<B.length;j++) out.push([i,j]); return out; }
    function solve(i,j,ri,rj){ const a=B[i][0],b=B[i][1],c=B[j][0],d=B[j][1], det=a*d-b*c; return [( d*ri-b*rj)/det, (-c*ri+a*rj)/det]; }
    function hull(pts){ const P=pts.slice().sort((p,q)=>p[0]-q[0]||p[1]-q[1]); const cross=(o,a,b)=>(a[0]-o[0])*(b[1]-o[1])-(a[1]-o[1])*(b[0]-o[0]); const lo=[],up=[]; for(const p of P){ while(lo.length>=2&&cross(lo[lo.length-2],lo[lo.length-1],p)<=0) lo.pop(); lo.push(p);} for(let i=P.length-1;i>=0;i--){ const p=P[i]; while(up.length>=2&&cross(up[up.length-2],up[up.length-1],p)<=0) up.pop(); up.push(p);} lo.pop(); up.pop(); return lo.concat(up); }
    function area(poly){ let a=0; for(let i=0;i<poly.length;i++){ const p=poly[i], q=poly[(i+1)%poly.length]; a+=p[0]*q[1]-q[0]*p[1]; } return Math.abs(a)/2; }
    function stripPoly(w){ const cands=[]; pairs().forEach(([i,j],bi)=>{ const D=Math.abs(B[i][0]*B[j][1]-B[i][1]*B[j][0]); for (const ei of [1,-1]) for (const ej of [1,-1]){ const Y=solve(i,j,ei*w[i],ej*w[j]); let feas=true; for(let k=0;k<B.length;k++){ if(k===i||k===j) continue; if(Math.abs(dot(B[k],Y))>w[k]+1e-9){ feas=false; break; } } cands.push({Y,bi,i,j,ei,ej,feas,D}); } });
      const verts=cands.filter(c=>c.feas).map(c=>c.Y).sort((p,q)=>Math.atan2(p[1],p[0])-Math.atan2(q[1],q[0]));
      return {cands, verts}; }
    const polyD=(pts,PX)=>pts.map((p,i)=>{const q=PX(p); return (i?'L':'M')+q[0].toFixed(2)+' '+q[1].toFixed(2);}).join(' ')+' Z';
    const sgn=(e)=>e>0?'+':'\u2212';
    const sub=(n)=>String(n).replace(/\d/g,d=>'\u2080\u2081\u2082\u2083\u2084\u2085\u2086\u2087\u2088\u2089'[d]);
    const tag=(c)=>sgn(c.ei)+'b'+sub(c.i+1)+', '+sgn(c.ej)+'b'+sub(c.j+1);
    // labels that move with x are plain SVG text (italic serif letters, Unicode subscripts), not typeset math:
    // a MathJax label is an HTML subtree in a foreignObject, too heavy to recreate on every frame of a drag
    function svgLabel(parent, x, y, segs, cls, anchor, color, bold){ const t=el('text',{x:x,y:y,'class':cls||'svgtext','text-anchor':anchor||'start'},parent);
      if (color) t.style.fill=color; if (bold) t.style.fontWeight='600';
      for (const [s,it] of segs){ const sp=el('tspan',{},t); sp.textContent=s; if (it){ sp.style.fontStyle='italic'; sp.style.fontFamily='"Times New Roman", Times, serif'; sp.style.fontSize='1.2em'; } }
      return t; }
    // the selected candidate (J,eps) = ({i,j},(ei,ej)): its two lines and its simplex are highlighted
    let sel=null, hits=[], dualHits=[];
    const sameC=(c,s)=>s&&c.i===s.i&&c.j===s.j&&c.ei===s.ei&&c.ej===s.ej;
    let A, Apolar;
    function setBody(rows,name){ B=rows; bodyName=name; sel=null; A=stripPoly(B.map(()=>1)).verts; Apolar=hull(B.concat(B.map(b=>[-b[0],-b[1]])));
      S1=150/Math.max(...A.map(p=>Math.hypot(p[0],p[1]))); S2=150/Math.max(...Apolar.map(p=>Math.hypot(p[0],p[1])));
      setHTML(leg, pairs().map(([i,j],bi)=>'<span><i class="sw" style="background:var('+palette[bi%palette.length]+')"></i>$J=\\{'+(i+1)+','+(j+1)+'\\}$</span>').join(''));
      Xp=clampIn(Xp); }
    function firstVertex(){ return A.slice().sort((p,q)=>{ const ap=(Math.atan2(p[1],p[0])+2*PI)%(2*PI), aq=(Math.atan2(q[1],q[0])+2*PI)%(2*PI); return ap-aq; })[0]; }
    // Layers: what depends only on the body and theme is drawn once (buildStatic); a drag redraws only the
    // layers that depend on x (build), at most once per animation frame.
    let g1, g2, g2top, cols;
    function buildStatic(){
      const fg=css('--fg'), muted=css('--muted'), rule=css('--rule'), surf=css('--surface'), card=css('--card');
      // triangle fill = 35% of the basis colour over the background, precomputed so each triangle is one opaque path
      const cx=document.createElement('canvas').getContext('2d'); const rgb=(c)=>{ cx.fillStyle='#000'; cx.fillStyle=c; const v=cx.fillStyle; return v[0]==='#'?[1,3,5].map(i=>parseInt(v.slice(i,i+2),16)):v.match(/[\d.]+/g).slice(0,3).map(Number); };
      const mix=(c,a)=>{ const p=rgb(c), q=rgb(surf); return 'rgb('+p.map((x,i)=>Math.round(a*x+(1-a)*q[i])).join(',')+')'; };
      const pal=palette.map(css);
      cols={fg,muted,rule,surf,card,pal,tint:pal.map(c=>mix(c,0.35))};
      s1.innerHTML=''; s2.innerHTML='';
      el('line',{x1:0,y1:C.cy,x2:360,y2:C.cy,stroke:rule},s1); el('line',{x1:C.cx,y1:0,x2:C.cx,y2:360,stroke:rule},s1);
      el('path',{d:polyD(A,PX1),fill:'none',stroke:fg,'stroke-width':1.5},s1);
      const a0=PX1(A[0]); texLabel(s1,a0[0]+6,a0[1]-6,'$K$','svgtext');
      { const d1=el('defs',{},s1); const mk=el('marker',{id:'mfigArrB1',viewBox:'0 0 10 10',refX:'9',refY:'5',markerWidth:'6',markerHeight:'6',orient:'auto'},d1); el('path',{d:'M0 0 L10 5 L0 10 z',fill:fg},mk); }
      B.forEach((b,j)=>{ const n=Math.hypot(b[0],b[1]); const foot=[b[0]/n/n, b[1]/n/n]; if (B.some(bb=>Math.abs(dot(bb,foot))>1+1e-9)) return; /* strip j is redundant: no facet, no arrow */ const L=32/S1; const tip=[foot[0]+b[0]/n*L, foot[1]+b[1]/n*L]; const p0=PX1(foot), p1=PX1(tip);
        el('line',{x1:p0[0],y1:p0[1],x2:p1[0],y2:p1[1],stroke:fg,'stroke-width':1.3,'marker-end':'url(#mfigArrB1)'},s1);
        const lp=PX1([tip[0]+b[0]/n*(12/S1), tip[1]+b[1]/n*(12/S1)]); texLabel(s1,lp[0],lp[1]+4,'$b_{'+(j+1)+'}$','svgtext','middle'); });
      texLabel(s1,10,22,'$x$, $K$','svgcap'); texLabel(s1,350,22,'primal','svgcap','end');
      g1=el('g',{},s1);
      const defs=el('defs',{},s2); const pat=el('pattern',{id:'mfigHatchB',width:'7',height:'7',patternUnits:'userSpaceOnUse',patternTransform:'rotate(45)'},defs); el('line',{x1:0,y1:0,x2:0,y2:7,stroke:muted,'stroke-width':1.2},pat);
      el('line',{x1:0,y1:C.cy,x2:360,y2:C.cy,stroke:rule},s2); el('line',{x1:C.cx,y1:0,x2:C.cx,y2:360,stroke:rule},s2);
      el('path',{d:polyD(Apolar,PX2),fill:'url(#mfigHatchB)',stroke:fg,'stroke-width':1.5},s2);
      g2=el('g',{},s2); g2top=el('g',{},s2);
      B.forEach((b,j)=>{ for (const e of [1,-1]){ const n=Math.hypot(b[0],b[1]); const q=PX2([e*b[0]*(1+0.13/n),e*b[1]*(1+0.13/n)]); texLabel(g2top,q[0],q[1]+4,'${'+(e>0?'+':'-')+'}b_{'+(j+1)+'}$','svgtext','middle'); } });
      el('circle',{cx:C.cx,cy:C.cy,r:3,fill:fg},g2top);
      texLabel(g2top,10,22,'$K^\\circ$','svgcap'); texLabel(g2top,350,22,'dual','svgcap','end');
    }
    function build(){
      const {fg,muted,surf,card,pal,tint}=cols, s1=g1, s2=g2;
      g1.replaceChildren(); g2.replaceChildren();
      const w=B.map(b=>lam(dot(b,Xp)));
      const {cands,verts}=stripPoly(w);
      if (!sel || !cands.some(c=>sameC(c,sel))){ const f=cands.find(c=>c.feas); sel=f?{i:f.i,j:f.j,ei:f.ei,ej:f.ej}:null; }
      if (verts.length>=3) el('path',{d:polyD(verts,PX1),fill:card,stroke:fg,'stroke-width':1.2},s1);
      // the line <b_j,y> = e w_j, extended across the panel
      const lineEnds=(j,e)=>{ const n=B[j], nn=Math.hypot(n[0],n[1]); const c=e*w[j]/nn/nn; const t=[-n[1],n[0]]; const p0=[n[0]*c,n[1]*c]; return [PX1([p0[0]-t[0]*2,p0[1]-t[1]*2]), PX1([p0[0]+t[0]*2,p0[1]+t[1]*2])]; };
      B.forEach((n,j)=>{ for (const e of [1,-1]){ const [a,b]=lineEnds(j,e); el('line',{x1:a[0],y1:a[1],x2:b[0],y2:b[1],stroke:muted,'stroke-width':1,'stroke-dasharray':'2 4',opacity:0.7},s1); } });
      const sc=cands.find(c=>sameC(c,sel));
      if (sc){ const col=pal[sc.bi%pal.length]; for (const [j,e] of [[sc.i,sc.ei],[sc.j,sc.ej]]){ const [a,b]=lineEnds(j,e); el('line',{x1:a[0],y1:a[1],x2:b[0],y2:b[1],stroke:col,'stroke-width':1.5},s1); } }
      hits=[];
      for (const c of cands){ const q=PX1(c.Y); if (Math.abs(q[0]-180)>175||Math.abs(q[1]-180)>175) continue; hits.push({q,c}); const col=pal[c.bi%pal.length]; if (c.feas) el('circle',{cx:q[0],cy:q[1],r:5,fill:col,stroke:surf,'stroke-width':1.5},s1); else el('circle',{cx:q[0],cy:q[1],r:5,fill:surf,stroke:col,'stroke-width':2},s1);
        const dir=Math.hypot(c.Y[0],c.Y[1])>1e-9?[c.Y[0]/Math.hypot(c.Y[0],c.Y[1]),c.Y[1]/Math.hypot(c.Y[0],c.Y[1])]:[1,0], anc=dir[0]<-0.3?'end':(dir[0]>0.3?'start':'middle');
        if (c===sc) el('circle',{cx:q[0],cy:q[1],r:9,fill:'none',stroke:col,'stroke-width':1.5},s1);
        svgLabel(s1,q[0]+12*dir[0],q[1]-12*dir[1]+4,[[sgn(c.ei)+sgn(c.ej),0]],'svgmuted',anc,col,c===sc); }
      const xq=PX1(Xp); el('circle',{cx:xq[0],cy:xq[1],r:7,fill:fg,stroke:surf,'stroke-width':2},s1); svgLabel(s1,xq[0]+10,xq[1]-8,[['x',1]]);

      const triOf=(c)=>[[0,0],[c.ei*B[c.i][0],c.ei*B[c.i][1]],[c.ej*B[c.j][0],c.ej*B[c.j][1]]];
      dualHits=[];
      for (const c of cands){ if(!c.feas) continue; const tri=triOf(c); const col=pal[c.bi%pal.length]; dualHits.push({t:tri.map(PX2),c});
        el('path',{d:polyD(tri,PX2),fill:tint[c.bi%pal.length],stroke:col,'stroke-width':1.2},s2);
        if (c===sc) continue;
        const cen=PX2([(tri[1][0]+tri[2][0])/3,(tri[1][1]+tri[2][1])/3]); svgLabel(s2,cen[0],cen[1]+4,[[sgn(c.ei)+sgn(c.ej),0]],'svgmuted','middle',col); }
      if (sc){ const tri=triOf(sc), col=pal[sc.bi%pal.length];
        el('path',{d:polyD(tri,PX2),fill:'none',stroke:col,'stroke-width':2.5,'stroke-dasharray':sc.feas?'none':'6 4'},s2);
        for (const v of tri){ const q=PX2(v); el('circle',{cx:q[0],cy:q[1],r:4,fill:col,stroke:surf,'stroke-width':1.5},s2); }
        const cen=PX2([(tri[1][0]+tri[2][0])/3,(tri[1][1]+tri[2][1])/3]); svgLabel(s2,cen[0],cen[1]+4,[[sgn(sc.ei)+sgn(sc.ej),0]],'svgmuted','middle',col,true); }
    }
    function clampIn(p){ let m=0; for (const b of B) m=Math.max(m,Math.abs(dot(b,p))); return m>=0.995 ? [p[0]*0.995/m, p[1]*0.995/m] : p; }
    function fromEvent(ev){ const r=s1.getBoundingClientRect(); const x=(ev.clientX-r.left)*360/r.width, y=(ev.clientY-r.top)*360/r.height; return clampIn([(x-C.cx)/S1, (C.cy-y)/S1]); }
    let dragging=false, queued=false;
    const schedule=()=>{ if (queued) return; queued=true; requestAnimationFrame(()=>{ queued=false; build(); }); };
    const rebuild=()=>{ buildStatic(); build(); };
    // pressing on a candidate (left) or on a shaded simplex (right) selects it; pressing anywhere else on the left moves x
    const svgPt=(svg,ev)=>{ const r=svg.getBoundingClientRect(); return [(ev.clientX-r.left)*360/r.width, (ev.clientY-r.top)*360/r.height]; };
    const hitAt=(p)=>hits.find(h=>Math.hypot(h.q[0]-p[0],h.q[1]-p[1])<=10);
    const inTri=(p,[a,b,c])=>{ const s=(u,v,w)=>(v[0]-u[0])*(w[1]-u[1])-(v[1]-u[1])*(w[0]-u[0]); const d1=s(a,b,p), d2=s(b,c,p), d3=s(c,a,p); return !((d1<0||d2<0||d3<0)&&(d1>0||d2>0||d3>0)); };
    const dualAt=(p)=>dualHits.find(h=>inTri(p,h.t));
    const select=(c)=>{ sel={i:c.i,j:c.j,ei:c.ei,ej:c.ej}; schedule(); };
    s1.addEventListener('pointerdown',(ev)=>{ ev.preventDefault(); const h=hitAt(svgPt(s1,ev)); if (h){ select(h.c); return; }
      dragging=true; s1.setPointerCapture(ev.pointerId); Xp=fromEvent(ev); schedule(); });
    s1.addEventListener('pointermove',(ev)=>{ if(!dragging){ s1.style.cursor=hitAt(svgPt(s1,ev))?'pointer':'crosshair'; return; } ev.preventDefault(); Xp=fromEvent(ev); schedule(); });
    s2.addEventListener('pointerdown',(ev)=>{ const h=dualAt(svgPt(s2,ev)); if (h){ ev.preventDefault(); select(h.c); } });
    s2.addEventListener('pointermove',(ev)=>{ s2.style.cursor=dualAt(svgPt(s2,ev))?'pointer':'default'; });
    s1.addEventListener('pointerup',()=>{ dragging=false; }); s1.addEventListener('pointercancel',()=>{ dragging=false; });
    s1.style.touchAction='none'; s1.style.cursor='crosshair';
    root.querySelectorAll('button[data-body]').forEach(b=>b.addEventListener('click',()=>{ const n=b.getAttribute('data-body'); setBody(n==='random'?randomBody():(n==='parallelogram'?randomParallelogram():BODIES[n]), n); rebuild(); }));
    setBody(BODIES.hexagon,'hexagon'); rebuild();
    onTheme(rebuild);
  })();

// ---------- d = 3: geometry core ----------
/* ---------- Figure 3b: geometry core ---------- */
/* ---------- geometry core: lens half-height, strip polytopes, feasible tetrahedra, hulls, volumes ---------- */
const G = (function(){
  const PI = Math.PI;
  // lambda(t) = Im F(e^{i theta}) where Re F(e^{i theta}) = t; same series as the planar whiteboard
  // closed form of the derivative: lambda'(t) = -(2/pi) artanh(sin(pi t/2)), and lambda(1) = 0;
  // integrate backward from t = 1 with a fine midpoint rule (the log singularity at t = 1 is integrable)
  const NT = 801, lamTab = new Float64Array(NT), SUBS = 48;
  const dl = (s)=>{ const x=Math.sin(PI*s/2); return (2/PI)*0.5*Math.log((1+x)/(1-x)); };
  lamTab[NT-1]=0;
  for (let n=NT-2;n>=0;n--){ const ns=n>NT-6?SUBS*400:SUBS; const a=n/(NT-1), h=1/((NT-1)*ns); let s=0; for (let q=0;q<ns;q++) s+=dl(a+(q+0.5)*h); lamTab[n]=lamTab[n+1]+s*h; }
  function lam(t){ t=Math.abs(t); if (t>=1) return 0; const x=t*(NT-1), i=Math.floor(x), f=x-i; return lamTab[i]*(1-f)+lamTab[Math.min(i+1,NT-1)]*f; }

  const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
  const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1], a[2]*b[0]-a[0]*b[2], a[0]*b[1]-a[1]*b[0]];
  const sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]];
  const add=(a,b)=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]];
  const scl=(a,s)=>[a[0]*s,a[1]*s,a[2]*s];
  const nrm=(a)=>Math.hypot(a[0],a[1],a[2]);
  const det3=(a,b,c)=>dot(a,cross(b,c));
  function solve3(a,b,c,r){ const D=det3(a,b,c), bc=cross(b,c), ca=cross(c,a), ab=cross(a,b);
    return [(r[0]*bc[0]+r[1]*ca[0]+r[2]*ab[0])/D, (r[0]*bc[1]+r[1]*ca[1]+r[2]*ab[1])/D, (r[0]*bc[2]+r[1]*ca[2]+r[2]*ab[2])/D]; }

  // fixed generic perturbation of the right-hand sides: decides ties at vertices where more than 3 facets meet
  const PERT=[0.4142,0.7320,0.2360,0.6457,0.3166,0.6055,0.1231,0.8730,0.4721,0.3589,0.5826,0.2915].map(x=>1+1e-7*x);

  // for each basis I = {i,j,k}: Y = r_i c0 + r_j c1 + r_k c2, and b_l . Y = sum_q r_q K[l][q] for every other row l
  function triples(B){ const out=[]; const m=B.length;
    for (let i=0;i<m;i++) for (let j=i+1;j<m;j++) for (let k=j+1;k<m;k++){ const Ds=det3(B[i],B[j],B[k]); if (Math.abs(Ds)<=1e-10) continue;
      const c0=scl(cross(B[j],B[k]),1/Ds), c1=scl(cross(B[k],B[i]),1/Ds), c2=scl(cross(B[i],B[j]),1/Ds);
      const others=[], K=[]; for (let l=0;l<m;l++){ if (l===i||l===j||l===k) continue; others.push(l); K.push(dot(B[l],c0),dot(B[l],c1),dot(B[l],c2)); }
      out.push({i,j,k,D:Math.abs(Ds),c0,c1,c2,others,K:Float64Array.from(K)}); }
    return out; }

  // feasible (I, eps): the three hyperplanes eps_i b_i . Y = w_i meet at a vertex of {|b_l . Y| <= w_l}
  // L_x is symmetric, so (I, eps) is feasible iff (I, -eps) is: test 4 sign patterns and record both
  function feasible(B, w, TR, countOnly){ TR = TR || triples(B); const wp=w.map((x,l)=>x*PERT[l%PERT.length]); const out=[]; let covered=0;
    for (const T of TR){ const {i,j,k,K,others}=T; const n=others.length;
      for (let s=0;s<4;s++){ const r0=wp[i], r1=(s&1)?-wp[j]:wp[j], r2=(s&2)?-wp[k]:wp[k]; let ok=true;
        for (let q=0;q<n;q++){ const v=r0*K[3*q]+r1*K[3*q+1]+r2*K[3*q+2]; if (v>=wp[others[q]]||-v>=wp[others[q]]){ ok=false; break; } }
        if (!ok) continue; covered+=T.D/3;
        if (countOnly) continue;
        const e1=(s&1)?-1:1, e2=(s&2)?-1:1; const a=w[i], b=e1*w[j], c=e2*w[k];
        const Y=[a*T.c0[0]+b*T.c1[0]+c*T.c2[0], a*T.c0[1]+b*T.c1[1]+c*T.c2[1], a*T.c0[2]+b*T.c1[2]+c*T.c2[2]];
        out.push({I:[i,j,k], e:[1,e1,e2], Y, D:T.D}, {I:[i,j,k], e:[-1,-e1,-e2], Y:[-Y[0],-Y[1],-Y[2]], D:T.D}); } }
    out.covered=covered; return countOnly?covered:out; }

  function dedupe(pts, tol){ const out=[]; for (const p of pts){ if (!out.some(q=>Math.abs(q[0]-p[0])<tol&&Math.abs(q[1]-p[1])<tol&&Math.abs(q[2]-p[2])<tol)) out.push(p); } return out; }

  // convex hull of a small point set (brute force over triples); faces as ordered polygons with outward unit normal n and offset h
  function hull(ptsIn){ const P=dedupe(ptsIn, 1e-9); const N=P.length; let sc=0; for (const p of P) sc=Math.max(sc,nrm(p)); const eps=1e-8*Math.max(sc,1e-6);
    const faces=[]; const seen=[];
    for (let i=0;i<N;i++) for (let j=i+1;j<N;j++) for (let k=j+1;k<N;k++){
      let n=cross(sub(P[j],P[i]),sub(P[k],P[i])); const L=nrm(n); if (L<1e-12*sc*sc) continue; n=scl(n,1/L); let h=dot(n,P[i]);
      let pos=false, neg=false; for (let l=0;l<N;l++){ const d=dot(n,P[l])-h; if (d>eps) pos=true; else if (d<-eps) neg=true; if (pos&&neg) break; }
      if (pos&&neg) continue; if (pos){ n=scl(n,-1); h=-h; }
      if (seen.some(f=>Math.abs(f.h-h)<eps && nrm(sub(f.n,n))<1e-7)) continue;
      const on=[]; for (let l=0;l<N;l++) if (Math.abs(dot(n,P[l])-h)<=eps) on.push(l);
      const c=on.reduce((a,l)=>add(a,scl(P[l],1/on.length)),[0,0,0]);
      const u0=sub(P[on[0]],c); const u=scl(u0,1/nrm(u0)); const v=cross(n,u);
      on.sort((a,b)=>{ const pa=sub(P[a],c), pb=sub(P[b],c); return Math.atan2(dot(pa,v),dot(pa,u))-Math.atan2(dot(pb,v),dot(pb,u)); });
      let area=0; for (let q=0;q<on.length;q++){ const a=sub(P[on[q]],c), b=sub(P[on[(q+1)%on.length]],c); area+=dot(cross(a,b),n)/2; }
      const f={idx:on, n, h, c, area}; faces.push(f); seen.push(f); }
    let vol=0; for (const f of faces) vol+=f.h*f.area/3;
    const edges=[]; const ek=new Set(); for (const f of faces) for (let q=0;q<f.idx.length;q++){ const a=f.idx[q], b=f.idx[(q+1)%f.idx.length]; const key=Math.min(a,b)+'_'+Math.max(a,b); if (!ek.has(key)){ ek.add(key); edges.push([a,b]); } }
    return {pts:P, faces, edges, vol, eps}; }

  // A = {|b_j . x| <= 1}; radial function along a unit direction
  const radial=(B,u)=>1/Math.max(...B.map(b=>Math.abs(dot(b,u))));

  // everything at one X
  function atX(B, X, TR, Ahull){ const w=B.map(b=>lam(dot(b,X))); const F=feasible(B,w,TR);
    const covered=F.covered;
    const Lpts=dedupe(F.map(f=>f.Y),1e-9);
    const V=dedupe(F.flatMap(f=>f.I.map((i,q)=>scl(B[i],f.e[q]))),1e-9);
    const VH=hull(V);
    // outer triangle of each tetrahedron: flush with a facet of K polar, or sunken inside it
    for (const f of F){ f.P=f.I.map((i,q)=>scl(B[i],f.e[q])); f.flush=Ahull.faces.some(fc=>f.P.every(p=>Math.abs(dot(fc.n,p)-fc.h)<=Ahull.eps*10)); }
    return {w, F, covered, Lpts, V, VH}; }

  function setup(B){ const TR=triples(B); const Apol=hull(B.concat(B.map(b=>scl(b,-1))));
    const Avert=dedupe(feasible(B,B.map(()=>1),TR).map(f=>f.Y),1e-9); const A=hull(Avert);
    let R=0; for (const p of Avert) R=Math.max(R,nrm(p));
    return {B, TR, Apol, A, R}; }

  // Monte Carlo over x uniform in K: estimate S = (3!/4^3) \Vol(K) E|Sigma_x|
  function monteCarlo(S, N, rng){ rng=rng||Math.random; const {B,TR,R}=S; let n=0, s1=0, s2=0, tries=0;
    while (n<N && tries<N*40){ tries++; const X=[(2*rng()-1)*R,(2*rng()-1)*R,(2*rng()-1)*R]; if (B.some(b=>Math.abs(dot(b,X))>=1)) continue;
      const w=B.map(b=>lam(dot(b,X))); const c=feasible(B,w,TR,true); n++; s1+=c; s2+=c*c; }
    const mean=s1/n, sd=Math.sqrt(Math.max(0,s2/n-mean*mean)); const k=6/64*S.A.vol;
    return {n, meanFrac:mean/S.Apol.vol, Sest:k*mean, Serr:k*sd/Math.sqrt(n)}; }

  return {lam, dot, cross, sub, add, scl, nrm, hull, feasible, triples, radial, atX, setup, monteCarlo, dedupe};
})();

// ---------- d = 3: views and controls ----------
(function(){
  const PI=Math.PI, $=(id)=>q(id), figRoot=box3;
  const {dot,scl,nrm,add}=G;
  const hh=0.5;
  const BODIES={
    cube:{name:'cube', B:[[1,0,0],[0,1,0],[0,0,1]]},
    octahedron:{name:'octahedron', B:[[1,1,1],[1,1,-1],[1,-1,1],[-1,1,1]]},
    rhombdodec:{name:'rhombic dodecahedron', B:[[1,1,0],[1,-1,0],[1,0,1],[1,0,-1],[0,1,1],[0,1,-1]]},
    cubocta:{name:'cuboctahedron', B:[[1,0,0],[0,1,0],[0,0,1],[hh,hh,hh],[hh,hh,-hh],[hh,-hh,hh],[-hh,hh,hh]]},
  };
  function randomRows(){
    for (let t=0;t<500;t++){ const rows=[];
      while (rows.length<5){ const z=2*Math.random()-1, a=2*PI*Math.random(), r=Math.sqrt(1-z*z); const v=[r*Math.cos(a),r*Math.sin(a),z];
        if (rows.every(b=>Math.abs(dot(b,v))<Math.cos(20*PI/180))) rows.push(v); }
      const S=G.setup(rows); if (S.R<2.6 && S.A.faces.length>=8) return rows; }
    return BODIES.rhombdodec.B; }

  // ---------- state ----------
  let bodyKey='cubocta', S=null, X=[0,0,0], res=null;
  let explode=0, link=true, signs=false, showB=false, touring=false;
  // the selected J, as the string of keyJ, or null
  let sel=null, colJ=new Map();
  const keyJ=(I)=>'{'+I.map(i=>i+1).join(',')+'}', keyE=(e)=>e.map(x=>x>0?'+':'\u2212').join('');
  const isLit=(f)=>sel===null||keyJ(f.I)===sel;

  // ---------- canvas 3D views ----------
  // World-space primitives are built once per change (draw); each frame only projects them (paint).
  // Convex bodies show front faces only (back-face culling), so they need no depth sorting among themselves.
  // Layers are drawn in order; inside a layer, items are depth-sorted. Convex cages (A, K polar, conv V_x)
  // draw hidden edges in the bottom layer and visible edges on top: everything else lies inside them.
  // any CSS colour (hex, rgb, hsl, named) -> [r,g,b], via a 1x1 canvas
  const pctx=document.createElement('canvas').getContext('2d', {willReadFrequently:true}); pctx.canvas.width=pctx.canvas.height=1;
  const hex2rgb=(c)=>{ pctx.clearRect(0,0,1,1); pctx.fillStyle='#000'; pctx.fillStyle=c; pctx.fillRect(0,0,1,1); const d=pctx.getImageData(0,0,1,1).data; return [d[0],d[1],d[2]]; };
  const col=(name)=>hex2rgb(css(name));
  const mix=(a,b,t)=>a.map((x,i)=>x+(b[i]-x)*t);
  // n colours, each as far as possible in OKLab from the ones before it
  function distinct(n){ const lab=([r,g,b])=>{ const f=(c)=>{ c/=255; return c<=0.04045?c/12.92:Math.pow((c+0.055)/1.055,2.4); }; r=f(r); g=f(g); b=f(b);
      const l=Math.cbrt(0.4122214708*r+0.5363325363*g+0.0514459929*b), m=Math.cbrt(0.2119034982*r+0.6806995451*g+0.1073969566*b), s=Math.cbrt(0.0883024619*r+0.2817188376*g+0.6299787005*b);
      return [0.2104542553*l+0.793617785*m-0.0040720468*s, 1.9779984951*l-2.428592205*m+0.4505937099*s, 0.0259040371*l+0.7827717662*m-0.808675766*s]; };
    const cand=[[42,120,214]]; for (let h=0;h<36;h++) for (const s of [0.45,0.65]) for (const l of [0.35,0.48,0.62]) cand.push(hsl(h/36,s,l));
    const P=cand.map(c=>({c,l:lab(c),d:Infinity})).filter((x,i)=>!i||(x.l[0]>0.45&&x.l[0]<0.82));
    const out=[]; let pick=P[0]; while (out.length<n){ out.push(pick.c); for (const x of P) x.d=Math.min(x.d,nrm(G.sub(x.l,pick.l))); pick=P.reduce((a,x)=>x.d>a.d?x:a); }
    return out; }
  function hsl(hh,s,l){ const a=s*Math.min(l,1-l); const f=(n)=>{ const k=(n+hh*12)%12; return l-a*Math.max(-1,Math.min(k-3,9-k,1)); }; return [255*f(0),255*f(8),255*f(4)]; }
  const rgba=(c,a)=>'rgba('+(c[0]|0)+','+(c[1]|0)+','+(c[2]|0)+','+a+')';
  function makeView(canvas){ const ctx=canvas.getContext('2d'); if (!ctx) return null; return {canvas, ctx, theta:0.75, phi:1.12, dist:4, R:1, prims:[]}; }
  const VL=makeView($('cvL')), VR=makeView($('cvR')); const ok3=!!(VL&&VR);
  const FOV=32*PI/180, TANF=Math.tan(FOV/2);

  function paint(v){ const c=v.canvas, ctx=v.ctx; const dpr=Math.min(window.devicePixelRatio||1,2); const W=c.clientWidth||300; const PW=Math.round(W*dpr);
    if (c.width!==PW){ c.width=PW; c.height=PW; }
    ctx.setTransform(dpr,0,0,dpr,0,0); ctx.clearRect(0,0,W,W); ctx.lineCap='round'; ctx.lineJoin='round';
    const sp=Math.sin(v.phi); const C=[v.dist*sp*Math.cos(v.theta), v.dist*sp*Math.sin(v.theta), v.dist*Math.cos(v.phi)];
    const fx=-C[0]/v.dist, fy=-C[1]/v.dist, fz=-C[2]/v.dist;
    let rx=fy, ry=-fx, rl=Math.hypot(rx,ry); if (rl<1e-9){ rx=1; ry=0; rl=1; } rx/=rl; ry/=rl;           // r = f x (0,0,1)
    const ux2=ry*fz, uy2=-rx*fz, uz=rx*fy-ry*fx;                                                       // u = r x f  (r has no z part)
    const foc=(W/2)/TANF, h2=W/2;
    const proj=(p)=>{ const qx=p[0]-C[0], qy=p[1]-C[1], qz=p[2]-C[2]; const z=qx*fx+qy*fy+qz*fz; return [h2+foc*(qx*rx+qy*ry)/z, h2-foc*(qx*ux2+qy*uy2+qz*uz)/z, z]; };
    // light from upper-left-front, in world coordinates
    let Lx=0.45*rx+0.75*ux2-0.55*fx, Ly=0.45*ry+0.75*uy2-0.55*fy, Lz=0.75*uz-0.55*fz; const Ll=Math.hypot(Lx,Ly,Lz); Lx/=Ll; Ly/=Ll; Lz/=Ll;
    const shade=(n)=>Math.min(1.1, 0.74+0.36*Math.max(0,n[0]*Lx+n[1]*Ly+n[2]*Lz));
    const frontCache=new Map(); const front=(H)=>{ let fr=frontCache.get(H); if (!fr){ fr=H.faces.map(fc=>dot(fc.n,C)-fc.h>1e-9); frontCache.set(H,fr); } return fr; };
    const hitsBody=(X,H)=>{ let t0=0,t1=1; const d=[C[0]-X[0],C[1]-X[1],C[2]-X[2]]; for (const fc of H.faces){ const num=fc.h-dot(fc.n,X), den=dot(fc.n,d); if (Math.abs(den)<1e-12){ if (num<0) return false; continue; } const t=num/den; if (den<0){ if (t>t0) t0=t; } else { if (t<t1) t1=t; } if (t0>t1) return false; } return true; };
    const items=[];
    for (const pr of v.prims){ const layer=pr.layer||0;
      if (pr.t==='seg'){ const A=proj(pr.p0), B=proj(pr.p1); if (A[2]>0.01&&B[2]>0.01) items.push({k:0,layer,z:(A[2]+B[2])/2,A,B,st:pr.st,w:pr.w,dash:pr.dash}); }
      else if (pr.t==='faint'){ for (const P of pr.polys){ const Q=P.map(proj); if (Q.every(q=>q[2]>0.01)) items.push({k:1,layer,z:0,Q,fill:pr.fill}); } }
      else if (pr.t==='body'){ const fr=front(pr.H); pr.H.faces.forEach((fc,fi)=>{ if (!fr[fi]) return; const Q=fc.idx.map(i=>proj(pr.H.pts[i])); if (Q.some(q=>q[2]<=0.01)) return; let z=0; for (const q of Q) z+=q[2];
          items.push({k:1,layer,z:z/Q.length,Q,fill:rgba(pr.c.map(x=>x*shade(fc.n)),1),stroke:pr.est,w:pr.ew}); }); }
      else if (pr.t==='cage'){ const fr=front(pr.H); for (const [i1,i2,fa,fb] of pr.H.adj){ const vis=fr[fa]||fr[fb]; if (vis!==pr.front) continue; const A=proj(pr.H.pts[i1]), B=proj(pr.H.pts[i2]); if (A[2]>0.01&&B[2]>0.01) items.push({k:0,layer,z:(A[2]+B[2])/2,A,B,st:pr.st,w:pr.w,dash:pr.front?null:pr.dash}); } }
      else if (pr.t==='tri'){ // faces of the tetrahedra: outward normal precomputed; culled when facing away
        if ((C[0]-pr.p[0][0])*pr.n[0]+(C[1]-pr.p[0][1])*pr.n[1]+(C[2]-pr.p[0][2])*pr.n[2]<=0) continue;
        const fill=rgba(pr.c.map(x=>x*shade(pr.n)),1);
        for (const T of pr.pieces){ const Q=[proj(T[0]),proj(T[1]),proj(T[2])]; if (Q[0][2]<=0.01||Q[1][2]<=0.01||Q[2][2]<=0.01) continue;
          items.push({k:2,f:pr.f,layer,z:(Q[0][2]+Q[1][2]+Q[2][2])/3,Q,fill,sides:T.sides,seams:T.seams,est:pr.est,w:pr.ew,grp:pr.grp}); } }
      else if (pr.t==='ball'){ let lay=layer;
        if (pr.on){ const fr=front(pr.on.H); if (!pr.on.faces.some(fi=>fr[fi])) continue; }
        if (pr.behind && hitsBody(pr.p,pr.behind.H)) lay=pr.behind.layer;
        const P=proj(pr.p); if (P[2]<=0.01) continue; items.push({k:3,f:pr.f,layer:lay,z:P[2],P,rad:Math.max(2.5,foc*pr.r/P[2]),fill:pr.fill,st:pr.st}); }
      else if (pr.t==='text'){ if (W<220) continue; const fr=front(pr.on.H); if (!pr.on.faces.some(fi=>fr[fi])) continue; // outward from the image of 0
        const P=proj(pr.p); if (P[2]>0.01) items.push({k:4,layer:pr.layer,z:P[2],P,s:pr.s,size:pr.size,st:pr.st,halo:pr.halo,gap:pr.gap+(pr.r?foc*pr.r/P[2]:0)}); } }
    // exploded tetrahedra are disjoint convex solids: order them whole, by separating planes, and give their faces that depth
    const groups=[...new Set(items.filter(it=>it.grp).map(it=>it.grp))];
    if (groups.length>1){ const rank=depthOrder(groups,C); for (const it of items) if (it.grp) it.z=groups.length-rank.get(it.grp); }
    items.sort((a,b)=>(a.layer-b.layer)||(b.z-a.z));
    v.hits=items.filter(it=>it.f);
    for (const it of items){
      if (it.k===0){ ctx.beginPath(); ctx.moveTo(it.A[0],it.A[1]); ctx.lineTo(it.B[0],it.B[1]); ctx.strokeStyle=it.st; ctx.lineWidth=it.w; if (it.dash) ctx.setLineDash(it.dash); ctx.stroke(); if (it.dash) ctx.setLineDash([]); }
      else if (it.k===1){ const Q=it.Q; ctx.beginPath(); ctx.moveTo(Q[0][0],Q[0][1]); for (let i=1;i<Q.length;i++) ctx.lineTo(Q[i][0],Q[i][1]); ctx.closePath(); ctx.fillStyle=it.fill; ctx.fill(); if (it.stroke){ ctx.strokeStyle=it.stroke; ctx.lineWidth=it.w; ctx.stroke(); } }
      else if (it.k===2){ const Q=it.Q; ctx.beginPath(); ctx.moveTo(Q[0][0],Q[0][1]); ctx.lineTo(Q[1][0],Q[1][1]); ctx.lineTo(Q[2][0],Q[2][1]); ctx.closePath(); ctx.fillStyle=it.fill; ctx.fill();
        if (it.seams.length){ ctx.strokeStyle=it.fill; ctx.lineWidth=0.8; ctx.beginPath(); for (const [x,y] of it.seams){ ctx.moveTo(Q[x][0],Q[x][1]); ctx.lineTo(Q[y][0],Q[y][1]); } ctx.stroke(); }
        if (it.sides.length){ ctx.strokeStyle=it.est; ctx.lineWidth=it.w; ctx.beginPath(); for (const [x,y] of it.sides){ ctx.moveTo(Q[x][0],Q[x][1]); ctx.lineTo(Q[y][0],Q[y][1]); } ctx.stroke(); } }
      else if (it.k===4){ const dx=it.P[0]-h2, dy=it.P[1]-h2, l=Math.hypot(dx,dy)||1; const signs=/^[+\u2212]+$/.test(it.s); ctx.font=signs?'600 '+it.size+'px Arial, sans-serif':it.size+'px "Times New Roman", Times, serif'; if ('letterSpacing' in ctx) ctx.letterSpacing=signs?'2px':'0px'; ctx.textAlign='center'; ctx.textBaseline='middle';
        const tw=ctx.measureText(it.s).width/2, x=it.P[0]+dx/l*(it.gap+tw), y=it.P[1]+dy/l*(it.gap+it.size*0.4);
        ctx.strokeStyle=it.halo; ctx.lineWidth=3; ctx.strokeText(it.s,x,y); ctx.fillStyle=it.st; ctx.fillText(it.s,x,y); }
      else { ctx.beginPath(); ctx.arc(it.P[0],it.P[1],it.rad,0,2*PI); ctx.fillStyle=it.fill; ctx.fill(); ctx.lineWidth=1.3; ctx.strokeStyle=it.st; ctx.stroke(); } } }

  // two disjoint tetrahedra (4 vertices each) have a separating axis among the face normals and the edge-edge crosses;
  // returns 1 if B is on the camera's side of the separating plane, -1 if A is, 0 if none was found
  const TF=[[0,1,2],[0,1,3],[0,2,3],[1,2,3]], TE=[[0,1],[0,2],[0,3],[1,2],[1,3],[2,3]];
  function sepOrder(A,B,C){ const ax=[];
    for (const V of [A,B]) for (const [i,j,k] of TF) ax.push(G.cross(G.sub(V[j],V[i]),G.sub(V[k],V[i])));
    for (const [i,j] of TE) for (const [k,l] of TE) ax.push(G.cross(G.sub(A[j],A[i]),G.sub(B[l],B[k])));
    let best=null;
    for (const n of ax){ const L=nrm(n); if (L<1e-12) continue; let a0=Infinity,a1=-Infinity,b0=Infinity,b1=-Infinity;
      for (const p of A){ const t=dot(n,p); if (t<a0) a0=t; if (t>a1) a1=t; } for (const p of B){ const t=dot(n,p); if (t<b0) b0=t; if (t>b1) b1=t; }
      const g1=b0-a1, g2=a0-b1, gap=Math.max(g1,g2)/L; if (gap<=1e-9 || (best&&gap<=best.gap)) continue;
      const c=dot(n,C); best={gap, r: g1>=g2 ? (c>(a1+b0)/2?1:-1) : (c>(b1+a0)/2?-1:1)}; }
    return best?best.r:0; }
  // painter's order (Map group -> rank, 0 drawn first): topological sort of "is behind", farthest first among the free ones
  function depthOrder(gs,C){ const n=gs.length, after=gs.map(()=>[]), indeg=new Array(n).fill(0);
    const dist=gs.map(g=>{ const c=scl(add(add(g.V[0],g.V[1]),add(g.V[2],g.V[3])),0.25); return nrm(G.sub(c,C)); });
    for (let i=0;i<n;i++) for (let j=i+1;j<n;j++){ const r=sepOrder(gs[i].V,gs[j].V,C); if (r>0){ after[i].push(j); indeg[j]++; } else if (r<0){ after[j].push(i); indeg[i]++; } }
    const done=new Array(n).fill(false), rank=new Map();
    for (let k=0;k<n;k++){ let pick=-1;
      for (let i=0;i<n;i++) if (!done[i]&&indeg[i]===0&&(pick<0||dist[i]>dist[pick])) pick=i;
      if (pick<0) for (let i=0;i<n;i++) if (!done[i]&&(pick<0||dist[i]>dist[pick])) pick=i;   // a cycle: fall back to distance
      done[pick]=true; rank.set(gs[pick],k); for (const j of after[pick]) indeg[j]--; }
    return rank; }

  let pending=false;
  function render(now){ if (!ok3) return; if (now){ paint(VL); paint(VR); return; } if (pending) return; pending=true; requestAnimationFrame(()=>{ pending=false; paint(VL); paint(VR); }); }
  // a click on a vertex of P_x or on a simplex selects its J; a click elsewhere, or on the selected J, removes the selection
  function hitAt(v,e){ const r=v.canvas.getBoundingClientRect(), x=e.clientX-r.left, y=e.clientY-r.top; let f=null, d=Infinity;
    for (const it of v.hits||[]){
      if (it.k===3){ const h=Math.hypot(it.P[0]-x,it.P[1]-y); if (h<Math.max(it.rad+3,10)&&h<d){ d=h; f=it.f; } }
      else { const s=(a,b)=>(b[0]-a[0])*(y-a[1])-(b[1]-a[1])*(x-a[0]), [a,b,c]=it.Q, u=[s(a,b),s(b,c),s(c,a)]; if (u.every(t=>t>=0)||u.every(t=>t<=0)) f=it.f; } }
    return f; }
  function pick(v,e){ const f=hitAt(v,e), J=f&&keyJ(f.I); if (!f&&sel===null) return; sel=!f||sel===J?null:J; showSel(); draw(); }
  function attachOrbit(v, other){
    let drag=null, tap=null;
    v.canvas.addEventListener('pointerdown',(e)=>{ drag={x:e.clientX,y:e.clientY};
      tap=v.canvas.closest('.mob-pip')&&!v.canvas.closest('.mob-main')?null:drag; /* a tap on a small picture only enlarges it */ try { v.canvas.setPointerCapture(e.pointerId); } catch(err){} stopTour(); });
    v.canvas.addEventListener('pointermove',(e)=>{ if(!drag){ v.canvas.style.cursor=hitAt(v,e)?'pointer':''; return; } const dx=e.clientX-drag.x, dy=e.clientY-drag.y; drag={x:e.clientX,y:e.clientY};
      v.theta-=dx*0.009; v.phi=Math.min(PI-0.05,Math.max(0.05,v.phi-dy*0.009)); if (link){ other.theta=v.theta; other.phi=v.phi; } render(); });
    const end=()=>{ drag=null; }; v.canvas.addEventListener('pointerup',(e)=>{ const t=tap; tap=null; end(); if (t&&Math.hypot(e.clientX-t.x,e.clientY-t.y)<5) pick(v,e); }); v.canvas.addEventListener('pointercancel',end);
    v.canvas.addEventListener('wheel',(e)=>{ e.preventDefault(); const k=Math.exp(e.deltaY*0.0012); v.dist=Math.min(v.R*9,Math.max(v.R*1.6,v.dist*k)); if (link){ other.dist=other.R*v.dist/v.R; } render(); },{passive:false});
  }
  if (ok3){ attachOrbit(VL,VR); attachOrbit(VR,VL); }

  // edge -> its two faces, for cages
  function withAdj(H){ if (H.adj) return H; const m=new Map(); H.faces.forEach((fc,fi)=>{ for (let q=0;q<fc.idx.length;q++){ const a=fc.idx[q], b=fc.idx[(q+1)%fc.idx.length]; const key=a<b?a+'_'+b:b+'_'+a; const e=m.get(key); if (e) e.push(fi); else m.set(key,[Math.min(a,b),Math.max(a,b),fi]); } });
    H.adj=[...m.values()].map(e=>[e[0],e[1],e[2],e.length>3?e[3]:e[2]]); return H; }
  // a tetrahedron face: outward normal (away from the tetrahedron's centroid) and its pieces;
  // pieces only matter where front faces of different tetrahedra overlap (dents, explode)
  function tetFace(p, ref, c, m, est, ew, edges){ let n=G.cross(G.sub(p[1],p[0]),G.sub(p[2],p[0])); const L=nrm(n); n=scl(n,1/L); if (dot(n,G.sub(p[0],ref))<0) n=scl(n,-1);
    const d1=G.sub(p[1],p[0]), d2=G.sub(p[2],p[0]); const at=(i,j)=>add(p[0],add(scl(d1,i/m),scl(d2,j/m)));
    const onSide=(A,B)=>{ if (A[1]===0&&B[1]===0) return edges[0]; if (A[0]+A[1]===m&&B[0]+B[1]===m) return edges[1]; if (A[0]===0&&B[0]===0) return edges[2]; return false; };
    const pieces=[]; const add1=(T)=>{ const pts=T.map(([i,j])=>at(i,j)); pts.sides=[]; pts.seams=[]; for (const [x,y] of [[0,1],[1,2],[2,0]]) (onSide(T[x],T[y])?pts.sides:pts.seams).push([x,y]); pieces.push(pts); };
    for (let i=0;i<m;i++) for (let j=0;j<m-i;j++){ add1([[i,j],[i+1,j],[i,j+1]]); if (i+j<m-1) add1([[i+1,j],[i+1,j+1],[i,j+1]]); }
    return {t:'tri', p, n, c, pieces, est, ew, layer:1}; }
  const hullPolys=(H)=>H.faces.map(fc=>fc.idx.map(i=>H.pts[i]));
  const seg=(p0,p1,c,al,w)=>({t:'seg',p0,p1,st:rgba(c,al),w,layer:0});
  function axes(R){ const L=R*1.25; return [[[-L,0,0],[L,0,0]],[[0,-L,0],[0,L,0]],[[0,0,-L],[0,0,L]]]; }

  function draw(){
    if (!ok3) return;
    const fg=col('--fg'), rule=col('--rule'), surf=col('--surface'), muted=col('--muted'), lx=col('--lx');
    // ---- left: A (cage), X, L_x
    const R=S.R, L=[]; VL.R=R;
    for (const [a,b] of axes(R)) L.push(seg(a,b,rule,1,1));
    L.push({t:'faint',polys:hullPolys(S.A),fill:rgba(fg,0.03),layer:0});
    L.push({t:'cage',H:withAdj(S.A),front:false,st:rgba(muted,0.55),w:0.9,dash:[3,3],layer:0});
    const LH=G.hull(res.Lpts);
    if (LH.faces.length){
      L.push({t:'body',H:LH,c:col('--lx'),est:rgba(fg,0.85),ew:1,layer:1});
      const tol=1e-7*Math.max(R,1e-6);
      for (const f of res.F){ const faces=[]; LH.faces.forEach((fc,fi)=>{ if (Math.abs(dot(fc.n,f.Y)-fc.h)<=tol) faces.push(fi); });
        const lit=isLit(f), on={H:LH,faces}, r=(sel!==null&&lit?0.04:0.028)*R;
        L.push({t:'ball',f,p:f.Y,r,fill:rgba(lit?colJ.get(keyJ(f.I)):mix(colJ.get(keyJ(f.I)),lx,0.8),1),st:rgba(surf,0.95),layer:2,on});
        if (signs&&lit) L.push({t:'text',p:f.Y,s:keyE(f.e),size:sel!==null?16:13,st:rgba(colJ.get(keyJ(f.I)),1),halo:rgba(surf,0.85),r,gap:2,layer:4,on}); }
      L.push({t:'ball',p:X,r:0.045*R,fill:rgba(fg,1),st:rgba(surf,0.95),layer:2,behind:{H:LH,layer:0}});
    } else L.push({t:'ball',p:X,r:0.045*R,fill:rgba(fg,1),st:rgba(surf,0.95),layer:2});
    L.push({t:'cage',H:S.A,front:true,st:rgba(fg,0.75),w:1.1,layer:3});
    VL.prims=L;
    // ---- right: K polar (cage), Sigma_x, conv V_x
    const Rp=Math.max(...S.B.map(nrm)), Rt=[]; VR.R=Rp;
    for (const [a,b] of axes(Rp)) Rt.push(seg(a,b,rule,1,1));
    Rt.push({t:'faint',polys:hullPolys(S.Apol),fill:rgba(fg,0.025),layer:0});
    Rt.push({t:'cage',H:withAdj(S.Apol),front:false,st:rgba(muted,0.55),w:0.9,dash:[3,3],layer:0});
    Rt.push({t:'ball',p:[0,0,0],r:0.022*Rp,fill:rgba(fg,1),st:rgba(surf,0.95),layer:0});
    const m=explode>0?2:3, est=rgba(surf,0.75);
    for (const fa of res.F){ const c0=colJ.get(keyJ(fa.I)), c=isLit(fa)?c0:mix(c0,surf,0.8); const cen=scl(add(add(fa.P[0],fa.P[1]),fa.P[2]),1/3); const off=scl(cen,explode); const P=fa.P.map(q=>add(q,off));
      const ref=scl(add(add(add(P[0],P[1]),P[2]),off),0.25);
      const grp=explode>0?{V:[off,P[0],P[1],P[2]]}:null;
      const tf=tetFace(P,ref,c,m,est,1,[true,true,true]); tf.grp=grp; tf.f=fa; Rt.push(tf);
      if (explode>0){ const dc=c.map(x=>x*0.72); for (const [x,y] of [[0,1],[1,2],[2,0]]){ const sf=tetFace([off,P[x],P[y]],ref,dc,2,rgba(surf,0.5),0.8,[true,true,true]); sf.grp=grp; sf.f=fa; Rt.push(sf); } } }
    // exploded pieces leave K polar, so its cage goes behind them and the hull outline is hidden
    Rt.push({t:'cage',H:S.Apol,front:true,st:rgba(fg,0.8),w:1.1,layer:explode>0?0:3});
    // the points b_j and -b_j that lie on the boundary of K polar
    if (showB) S.B.forEach((b,j)=>{ for (const e of [1,-1]){ const p=scl(b,e), faces=[]; S.Apol.faces.forEach((fc,fi)=>{ if (Math.abs(dot(fc.n,p)-fc.h)<=S.Apol.eps*10) faces.push(fi); });
      if (faces.length) Rt.push({t:'text',p,s:(e>0?'':'\u2212')+'b'+String.fromCharCode(0x2081+j),size:17,st:rgba(fg,1),halo:rgba(surf,0.85),gap:4,layer:4,on:{H:S.Apol,faces}}); } });
    VR.prims=Rt;
    render(true);
  }

  function aimAtDent(){ if (!ok3||!res) return false; const key=(q)=>q.map(x=>x.toFixed(6)).join(',');
    const tris=new Set(res.F.map(fa=>fa.P.map(key).sort().join('|')));
    let best=null; for (const fc of res.VH.faces){ const pts=fc.idx.map(i=>res.VH.pts[i]);
      const covered = pts.length===3 ? tris.has(pts.map(key).sort().join('|')) : false;
      if (!covered){ const gap=fc.area; if (!best||gap>best.gap) best={gap, c:fc.c, n:fc.n}; } }
    if (!best) return false; const d=add(scl(best.n,0.8),scl(best.c,0.6/(nrm(best.c)||1))); const L=nrm(d);
    const th=Math.atan2(d[1],d[0]), ph=Math.acos(Math.max(-1,Math.min(1,d[2]/L)));
    VR.theta=th; VR.phi=Math.min(PI-0.2,Math.max(0.2,ph)); if (link){ VL.theta=VR.theta; VL.phi=VR.phi; } render(); return true; }

  // ---------- X parametrization ----------
  function readX(){ const az=+$('sAz').value*PI/180, el=+$('sEl').value*PI/180, fr=+$('sFr').value;
    const u=[Math.cos(el)*Math.cos(az), Math.cos(el)*Math.sin(az), Math.sin(el)]; return scl(u, fr*G.radial(S.B,u)); }
  function writeX(v){ const L=nrm(v); if (L<1e-12){ $('sFr').value=0; } else { const u=scl(v,1/L); $('sAz').value=Math.round(Math.atan2(u[1],u[0])*180/PI); $('sEl').value=Math.round(Math.asin(Math.max(-1,Math.min(1,u[2])))*180/PI); $('sFr').value=Math.min(0.99,L/G.radial(S.B,u)).toFixed(2); } }
  function labels(){ $('vAz').textContent=Math.round($('sAz').value)+'°'; $('vEl').textContent=Math.round($('sEl').value)+'°'; $('vFr').textContent=(+$('sFr').value).toFixed(2); }

  let upPending=false; function scheduleUpdate(){ if (upPending) return; upPending=true; requestAnimationFrame(()=>{ upPending=false; update(); }); }

  // ---------- readouts ----------
  const f3=(x)=>(x<0?'−':'')+Math.abs(x).toFixed(3);
  function update(){
    labels(); X=readX(); res=G.atX(S.B,X,S.TR,S.Apol);
    draw(); }

  function setColours(){ const names=[...new Set(S.TR.map(T=>keyJ([T.i,T.j,T.k])))], cs=distinct(names.length); colJ=new Map(names.map((n,i)=>[n,cs[i]])); }
  function showSel(){ setHTML($('selJ'), sel===null?'<span class="k">Click a vertex of $P_x$ or a simplex to select $J$.</span>'
    :'<i style="background:'+rgba(colJ.get(sel),1)+'"></i>$J=\\'+sel.replace('}','\\}')+'$'); }

  function setLegend(){ setHTML($('legend'),'<span><i class="t3-sw" style="background:var(--lx)"></i>$P_x$</span>');
    // the simplices have the colours of their vertices: a striped swatch
    setHTML($('legendR'),'<span><i class="t3-sw" style="background:linear-gradient(135deg,var(--s1) 0 25%,var(--s2) 25% 50%,var(--s3) 50% 75%,var(--s4) 75%)"></i>$B_J^*\\Delta_{J,\\varepsilon}$ with $K_{J,\\varepsilon}\\ni x$</span>'); }

  function setBody(key){ bodyKey=key; const B = key==='random'?randomRows():BODIES[key].B; S=G.setup(B); sel=null; setColours(); showSel();
    figRoot.querySelectorAll('button[data-body3]').forEach(b=>b.setAttribute('aria-pressed', b.dataset.body3===key?'true':'false'));
    if (ok3){ VL.R=S.R; VR.R=Math.max(...S.B.map(nrm)); VL.dist=VL.R*4.1; VR.dist=VR.R*4.1; } }

  // ---------- tour ----------
  let tourT=0, raf=0, tourAt=0, tourAz=0;
  function stepTour(now){ if(!touring) return; const d=now&&tourAt?Math.min(now-tourAt,100)*0.02:0; tourAt=now||0; tourT+=d; tourAz+=0.6*d; if (tourAz>180) tourAz-=360; $('sAz').value=tourAz.toFixed(2); $('sEl').value=(35*Math.sin(tourT/140)).toFixed(2); update(); raf=requestAnimationFrame(stepTour); }
  function stopTour(){ if(!touring) return; touring=false; cancelAnimationFrame(raf); $('btTour').setAttribute('aria-pressed','false'); }

  // ---------- wiring ----------
  figRoot.querySelectorAll('button[data-body3]').forEach(b=>b.addEventListener('click',()=>{ stopTour(); const keep=[+$('sAz').value,+$('sEl').value,+$('sFr').value]; setBody(b.dataset.body3); update(); }));
  for (const id of ['sAz','sEl','sFr']) $(id).addEventListener('input',()=>{ stopTour(); scheduleUpdate(); });
  $('btRand').addEventListener('click',()=>{ stopTour(); let v; do { v=[(2*Math.random()-1)*S.R,(2*Math.random()-1)*S.R,(2*Math.random()-1)*S.R]; } while (S.B.some(b=>Math.abs(dot(b,v))>=0.99)); writeX(v); update(); });
  $('btView').addEventListener('click',()=>{ stopTour(); if (!ok3) return; for (const v of [VL,VR]){ v.theta=0.75; v.phi=1.12; v.dist=v.R*4.1; } render(); });
  $('btTour').addEventListener('click',()=>{ if (touring){ stopTour(); return; } touring=true; $('btTour').setAttribute('aria-pressed','true'); if (+$('sFr').value<0.3) $('sFr').value=0.85; for (const id of ['sAz','sEl']) $(id).step='any'; tourAz=+$('sAz').value; tourT=140*Math.asin(Math.max(-1,Math.min(1,$('sEl').value/35))); stepTour(); });
  $('sEx').addEventListener('input',()=>{ explode=+$('sEx').value; if (!upPending){ upPending=true; requestAnimationFrame(()=>{ upPending=false; draw(); }); } });
  showB=$('chB').checked; $('chB').addEventListener('change',(e)=>{ showB=e.target.checked; draw(); });
  signs=$('chSigns').checked; $('chSigns').addEventListener('change',(e)=>{ signs=e.target.checked; draw(); });
  $('chLink').addEventListener('change',(e)=>{ link=e.target.checked; if (link && ok3){ VR.theta=VL.theta; VR.phi=VL.phi; VR.dist=VR.R*VL.dist/VL.R; render(); } });
  if (window.ResizeObserver && ok3){ const ro=new ResizeObserver(()=>render()); ro.observe($('cvL')); ro.observe($('cvR')); }
  window.addEventListener('resize',render);
  onTheme(()=>{ setLegend(); draw(); });

  // ---------- start: cuboctahedron at a point where Sigma_x is not convex ----------
  setBody('cubocta'); $('sAz').value=92; $('sEl').value=30; $('sFr').value=0.9; setLegend(); update(); aimAtDent();
})();
}
