function figCube(){
// The map Psi of the-cube.html for m = 1, in #fig-cube: the unit disc (left) and the square [-1,1]^2 (right).
// The grid circles |w|^2 = 1/4, 1/2, 3/4, 1 go to the segments t = +-|w|^2, the rays to vertical segments.
// The point w and its image (q,p) can both be dragged.
const root=document.getElementById('fig-cube'); if (!root) return;
const PI=Math.PI, NS='http://www.w3.org/2000/svg', R=140, C=180;
const PALETTE={ light:{'--up':'#2a78d6','--dn':'#eb6834'}, dark:{'--up':'#3987e5','--dn':'#d95926'} };
const css=(n)=>PALETTE[document.body.classList.contains('theme-dark')?'dark':'light'][n]||getComputedStyle(document.body).getPropertyValue(n).trim()||'#888888';
function el(tag, attrs, parent){ const e=document.createElementNS(NS, tag); for (const k in attrs) e.setAttribute(k, attrs[k]); parent.appendChild(e); return e; }
function label(p, x, y, s, color){ const t=el('text',{x,y,'text-anchor':'middle'},p); t.style.cssText='font:italic 17px "Times New Roman",Times,serif;fill:'+(color||css('--text-normal')); t.textContent=s; }
const style=document.createElement('style');
style.textContent=`
#fig-cube { display:grid; grid-template-columns:1fr 1fr; gap:.4rem; max-width:600px; margin:0 auto; }
#fig-cube svg { box-sizing:border-box; width:100%; height:auto; display:block; background:var(--background-primary); border:1px solid var(--background-modifier-border); border-radius:4px; user-select:none; -webkit-user-select:none; touch-action:none; cursor:crosshair; }
`;
document.head.appendChild(style);
root.innerHTML='<svg viewBox="0 0 360 360" role="img" aria-label="The unit disc with circles, rays and the point w"></svg><svg viewBox="0 0 360 360" role="img" aria-label="The square with the images of the circles and rays, and the point (q,p)"></svg>';
const [sL,sR]=root.querySelectorAll('svg');
let x=0.4, t=0.6; // the image of w
const angle=()=>Math.sign(t)*PI*(1-x)/2;
function draw(){
  const up=css('--up'), dn=css('--dn'), fg=css('--text-normal'), muted=css('--text-muted'), surf=css('--background-primary');
  sL.replaceChildren(); sR.replaceChildren();
  for (const e of [1,-1]){ const col=e>0?up:dn;
    el('path',{d:`M${C-R} ${C} A${R} ${R} 0 0 ${e>0?1:0} ${C+R} ${C} Z`,fill:col,'fill-opacity':0.15},sL);
    el('rect',{x:C-R,y:e>0?C-R:C,width:2*R,height:R,fill:col,'fill-opacity':0.15},sR);
    for (let k=1;k<=4;k++){ const r=R*Math.sqrt(k/4), y=C-e*R*k/4;
      el('path',{d:`M${C-r} ${C} A${r} ${r} 0 0 ${e>0?1:0} ${C+r} ${C}`,fill:'none',stroke:col,'stroke-width':k===4?1.8:1},sL);
      el('line',{x1:C-R,y1:y,x2:C+R,y2:y,stroke:col,'stroke-width':k===4?1.8:1},sR); }
    for (let k=1;k<6;k++){ const a=e*k*PI/6, u=C+R*(1-k/3);
      el('line',{x1:C,y1:C,x2:C+R*Math.cos(a),y2:C-R*Math.sin(a),stroke:col,'stroke-width':1},sL);
      el('line',{x1:u,y1:C,x2:u,y2:C-e*R,stroke:col,'stroke-width':1},sR); } }
  for (const s of [sL,sR]) el('line',{x1:C-R,y1:C,x2:C+R,y2:C,stroke:muted,'stroke-width':1.5,'stroke-dasharray':'5 4'},s);
  for (const u of [-1,1]) el('line',{x1:C+u*R,y1:C-R,x2:C+u*R,y2:C+R,stroke:muted,'stroke-width':1.2},sR);
  label(sR,C+R+14,C+5,'q'); label(sR,C,C-R-10,'p');
  const col=t>0?up:dn, a=angle(), r=R*Math.sqrt(Math.abs(t)), p=[C+r*Math.cos(a),C-r*Math.sin(a)], q=[C+R*x,C-R*t];
  el('circle',{cx:C,cy:C,r,fill:'none',stroke:fg,'stroke-width':1.2,'stroke-dasharray':'3 3'},sL);
  el('line',{x1:C,y1:C,x2:C+R*Math.cos(a),y2:C-R*Math.sin(a),stroke:col,'stroke-width':3},sL);
  el('line',{x1:C-R,y1:q[1],x2:C+R,y2:q[1],stroke:fg,'stroke-width':1.2,'stroke-dasharray':'3 3'},sR);
  el('line',{x1:C-R,y1:2*C-q[1],x2:C+R,y2:2*C-q[1],stroke:fg,'stroke-width':1.2,'stroke-dasharray':'3 3'},sR);
  el('line',{x1:q[0],y1:C,x2:q[0],y2:t>0?C-R:C+R,stroke:col,'stroke-width':3},sR);
  el('circle',{cx:p[0],cy:p[1],r:7,fill:fg,stroke:surf,'stroke-width':2},sL); label(sL,p[0]+15,p[1]-9,'w');
  el('circle',{cx:q[0],cy:q[1],r:7,fill:fg,stroke:surf,'stroke-width':2},sR); label(sR,q[0]+24,q[1]-9,'(q,p)');
}
const clampT=(v)=>(v<0?-1:1)*Math.min(1,Math.max(0.002,Math.abs(v)));
const clampX=(v)=>Math.max(-0.995,Math.min(0.995,v));
function drag(s,set){ let on=false; const go=(ev)=>{ const b=s.getBoundingClientRect(); set(((ev.clientX-b.left)*360/b.width-C)/R,(C-(ev.clientY-b.top)*360/b.height)/R); draw(); };
  s.addEventListener('pointerdown',(ev)=>{ ev.preventDefault(); on=true; s.setPointerCapture(ev.pointerId); go(ev); });
  s.addEventListener('pointermove',(ev)=>{ if (on) go(ev); });
  for (const n of ['pointerup','pointercancel']) s.addEventListener(n,()=>{ on=false; }); }
drag(sL,(u,v)=>{ t=clampT((v<0?-1:1)*(u*u+v*v)); x=clampX(1-2*Math.abs(Math.atan2(v,u))/PI); });
drag(sR,(u,v)=>{ x=clampX(u); t=clampT(v); });
draw();
new MutationObserver(draw).observe(document.body,{attributes:true,attributeFilter:['class']});
}
