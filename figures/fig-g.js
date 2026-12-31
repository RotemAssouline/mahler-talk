function figG(){
// The map h = g^{-1} and the domain D = h(unit disc) of the-limit.html, in #fig-g: the unit disc (left) and D (right).
// The marked points of the circle are equally spaced, and so are the real parts of their images. The curves are the circles |zeta| = 1/2, 4/5, 1
// and the radii through the marked points, and their images.
const root=document.getElementById('fig-g'); if (!root) return;
const PI=Math.PI, NS='http://www.w3.org/2000/svg', R=140, C=180, N=8;
const PALETTE={ light:{'--up':'#2a78d6','--dn':'#eb6834'}, dark:{'--up':'#3987e5','--dn':'#d95926'} };
const css=(n)=>PALETTE[document.body.classList.contains('theme-dark')?'dark':'light'][n]||getComputedStyle(document.body).getPropertyValue(n).trim()||'#888888';
function el(tag, attrs, parent){ const e=document.createElementNS(NS, tag); for (const k in attrs) e.setAttribute(k, attrs[k]); parent.appendChild(e); return e; }
function label(p, x, y, s, italic, anchor){ const t=el('text',{x,y,'text-anchor':anchor||'middle'},p); t.style.cssText=(italic?'font:italic 17px':'font:16px')+' "Times New Roman",Times,serif;fill:'+css('--text-normal'); t.textContent=s; }
// F(s e^{ia}) = h(s e^{ia}) = (8/pi^2) sum_j s^(2j+1) e^{i(2j+1)a} / (2j+1)^2
function F(s, a){ let x=0, y=0, p=s; for (let n=1; n<800&&p>1e-9; n+=2, p*=s*s){ x+=p*Math.cos(n*a)/(n*n); y+=p*Math.sin(n*a)/(n*n); } return [8/(PI*PI)*x, 8/(PI*PI)*y]; }
const style=document.createElement('style');
style.textContent=`
#fig-g { display:grid; grid-template-columns:1fr 1fr; gap:.4rem; max-width:600px; margin:0 auto; }
#fig-g svg { box-sizing:border-box; width:100%; height:auto; display:block; background:var(--background-primary); border:1px solid var(--background-modifier-border); border-radius:4px; }
`;
document.head.appendChild(style);
root.innerHTML='<svg viewBox="0 0 360 360" role="img" aria-label="The unit disc with circles and radii"></svg><svg viewBox="0 0 360 360" role="img" aria-label="The domain D with the images of these curves under the inverse of g"></svg>';
const [sR,sD]=root.querySelectorAll('svg');
// the point s e^{ia} of the disc, and its image in D
const inD=(s,a)=>{ const [x,y]=F(s,a); return [C+R*x, C-R*y]; }, inDisc=(s,a)=>[C+R*s*Math.cos(a), C-R*s*Math.sin(a)];
const path=(P,close)=>'M'+P.map((p)=>p[0].toFixed(2)+' '+p[1].toFixed(2)).join('L')+(close?'Z':'');
const range=(n,f)=>Array.from({length:n+1},(_,i)=>f(i/n));
function draw(){
  const fg=css('--text-normal'), muted=css('--text-muted'), surf=css('--background-primary');
  for (const [s,at] of [[sR,inDisc],[sD,inD]]){
    s.replaceChildren();
    // first the upper halves, then their images under zeta -> -zeta
    for (const [c,shift] of [[css('--up'),0],[css('--dn'),PI]]){
      const arc=(r)=>range(120,(q)=>at(r,shift+PI*q));
      el('path',{d:path(arc(1),true),fill:c,'fill-opacity':0.13},s);
      for (const r of [0.5,0.8,1]) el('path',{d:path(arc(r)),fill:'none',stroke:c,'stroke-width':r===1?2:1.2},s);
      for (let j=1;j<N;j++){ const a=shift+PI*j/N;
        el('path',{d:path(range(40,(r)=>at(r,a))),fill:'none',stroke:c,'stroke-width':1,'stroke-opacity':0.6},s); }
    }
    if (s===sD){ // vertical lines through the marked points
      for (let j=1;j<N;j++){ const p=at(1,PI*j/N); el('path',{d:`M${p[0]} ${p[1]}V${2*C-p[1]}`,stroke:muted,'stroke-width':1,'stroke-dasharray':'3 4'},s); }
    }
    el('path',{d:`M${C-R} ${C}H${C+R}`,stroke:fg,'stroke-width':1},s);
    for (const [c,shift] of [[css('--up'),0],[css('--dn'),PI]]) for (let j=1;j<N;j++){ const p=at(1,shift+PI*j/N);
      el('circle',{cx:p[0],cy:p[1],r:4.2,fill:c,stroke:surf,'stroke-width':1.5},s); }
  }
  for (const s of [sR,sD]){ label(s,C+R+14,C+5,'1'); label(s,C-R-16,C+5,'−1'); }
  label(sR,42,44,'𝔻'); label(sD,C+78,C-90,'D',true);
}
draw();
new MutationObserver(draw).observe(document.body,{attributes:true,attributeFilter:['class']});
}
