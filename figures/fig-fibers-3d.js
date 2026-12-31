// The limit, as k tends to infinity, of the image of Phi_k over a point x of K, for n = 3, in #fig-fibers-3d of the-limit.html. Uses
// fiberGeometry() of fig-fibers-k.js. Here b_j is alpha_j. Left: K, the point x, and P = {y : x+iy in closure of Omega}. Right: K polar
// and the union of the simplices conv{0, e_i b_i, e_j b_j, e_l b_l}, one for each vertex of P.
// A simplex and the vertex of P have the colour of the vertex v of K with e_i b_i(v) = e_j b_j(v) = e_l b_l(v) = 1, i.e. of the face of K polar
// that contains the outer face of the simplex, and are grey if there is no such v. The faces are triangles, drawn with a depth buffer.
function figFibers3d(){
const root=document.getElementById('fig-fibers-3d'); if (!root) return;
const G=fiberGeometry(), {css,styles,onTheme}=G, W=300, H=310, r3=Math.sqrt(3)/2;
styles('fig-fibers-3d');
const BODIES={cube:[[1,0,0],[0,1,0],[0,0,1]],oct:[[1,1,1],[1,-1,1],[1,1,-1],[1,-1,-1]].map(b=>b.map(z=>z/2)),prism:[[1,0,0],[0.5,r3,0],[-0.5,r3,0],[0,0,1]],
  cubo:[[1,0,0],[0,1,0],[0,0,1],[0.5,0.5,0.5],[0.5,-0.5,0.5],[0.5,0.5,-0.5],[0.5,-0.5,-0.5]],rhombic:[[1,1,0],[1,-1,0],[1,0,1],[1,0,-1],[0,1,1],[0,1,-1]]};
root.innerHTML='<div class="sm-bar">K:<button data-b="cube">cube</button><button data-b="oct">octahedron</button><button data-b="prism">hexagonal prism</button><button data-b="cubo">cuboctahedron</button><button data-b="rhombic">rhombic dodecahedron</button>'+'</div><div class="sm-row"><canvas role="img" aria-label="K, the point x, and the set of y with x+iy in the closure of Omega"></canvas><canvas role="img" aria-label="K polar and the simplices"></canvas></div>';
const [cL,cR]=root.querySelectorAll('canvas');
for (const c of [cL,cR]) c.style.cssText=`box-sizing:border-box;width:100%;aspect-ratio:${W}/${H};display:block;border:1px solid var(--background-modifier-border);border-radius:4px;background:var(--background-primary);touch-action:none;cursor:grab`;
const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2], sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]], times=(t,a)=>[t*a[0],t*a[1],t*a[2]], neg=(a)=>[-a[0],-a[1],-a[2]], mid=(a,b)=>[(a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2];
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]], norm=(a)=>Math.hypot(a[0],a[1],a[2]), unit=(a)=>times(1/norm(a),a), dist=(a,b)=>norm(sub(a,b));
let B, corners, Kedges, Pedges, X, widths, vertices, left, right, SL, SR;
// the vertices of {y : |<b_j,y>| <= w_j}; a vertex Y has <b_j,Y> = e_j w_j for j in Y.J
function polytope(w){ const out=[], m=B.length;
  for (let i=0;i<m;i++) for (let j=i+1;j<m;j++) for (let l=j+1;l<m;l++){ const D=dot(B[i],cross(B[j],B[l])); if (Math.abs(D)<1e-9) continue; const c=[cross(B[j],B[l]),cross(B[l],B[i]),cross(B[i],B[j])];
    for (let s=0;s<8;s++){ const e=[s&1?-1:1,s&2?-1:1,s&4?-1:1], Y=[0,1,2].map(a=>(e[0]*w[i]*c[0][a]+e[1]*w[j]*c[1][a]+e[2]*w[l]*c[2][a])/D); if (B.every((b,q)=>q===i||q===j||q===l||Math.abs(dot(b,Y))<=w[q]+1e-9)){ Y.J=[i,j,l]; Y.e=e; out.push(Y); } } }
  return out; }
// the pairs of points on which two of the functions in F are maximal
function edges(V,F,w){ const out=[], on=V.map(v=>F.map((f,i)=>Math.abs(dot(f,v)-w[i])<1e-6)); for (let i=0;i<V.length;i++) for (let j=0;j<i;j++) if (dist(V[i],V[j])>1e-6&&F.filter((_,q)=>on[i][q]&&on[j][q]).length>1) out.push([V[i],V[j]]); return out; }
const both=(b)=>b.concat(b.map(neg));
function setBody(n){ B=BODIES[n]; for (const b of root.querySelectorAll('[data-b]')) b.classList.toggle('on',b.dataset.b===n);
  const V=[]; for (const v of polytope(B.map(()=>1))) if (!V.some(u=>dist(u,v)<1e-6)) V.push(v);
  corners=[]; for (const v of V) if (!corners.some(u=>dist(u.v,v)<1e-6)){ const c=corners.length/2; corners.push({v,c},{v:neg(v),c}); } // antipodal vertices have the same colour
  Kedges=edges(V,both(B),both(B).map(()=>1)); Pedges=edges(both(B),V,V.map(()=>1)); SL=128/Math.max(...V.map(norm)); SR=118/Math.max(...B.map(norm));
  X=n==='prism'?[0.07,0.99,0.3]:n==='cube'?[0.45,0.2,0.3]:n==='cubo'?[0.8,-0.76,0.22]:n==='rhombic'?[0.42,-0.4,0.35]:[0.42,0.2,0.27]; }
// at most 7 colours are needed, for the rhombic dodecahedron
const MORE='#22b8cf', GREY=7;
const colour=(Y)=>corners.find(({v})=>Y.J.every((j,n)=>Math.abs(Y.e[n]*dot(B[j],v)-1)<1e-6))?.c??GREY;
// a triangle P on the boundary of a solid that contains the point q, oriented by the outward normal; c is its colour
const face=(P,q,c)=>({P:dot(cross(sub(P[1],P[0]),sub(P[2],P[0])),sub(P[0],q))<0?[P[0],P[2],P[1]]:P,c});
function build(){ const O=[0,0,0]; left=[]; right=[];
  B.forEach((b,j)=>{ const F=vertices.filter(Y=>Math.abs(dot(b,Y)-widths[j])<1e-7); if (F.length<3) return; const c=times(1/F.length,F.reduce((p,q)=>[p[0]+q[0],p[1]+q[1],p[2]+q[2]])), u=unit(sub(F[0],c)), v=unit(cross(b,u)), a=(Y)=>Math.atan2(dot(sub(Y,c),v),dot(sub(Y,c),u)); F.sort((p,q)=>a(p)-a(q));
    F.forEach((p,i)=>{ const q=F[(i+1)%F.length]; if (dist(p,q)>1e-7) left.push(face([c,p,q],O,GREY),face([c,p,q].map(neg),O,GREY)); }); });
  const S=vertices.map(Y=>({V:Y.J.map((j,n)=>times(Y.e[n],B[j])),J:Y.J.map((j,n)=>(Y.e[n]>0?'+':'-')+j),c:colour(Y)})), count={}, sides=[[0,1],[1,2],[0,2]];
  for (const s of S) for (const [a,b] of sides){ const q=s.J[a]+s.J[b]; count[q]=(count[q]||0)+1; }
  for (const s of S){ const q=times(0.25,s.V.reduce((a,b)=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]])), put=(T)=>{ right.push({...face(T,q,s.c),line:true}); }; put(s.V);
    for (const [a,b] of sides) if (count[s.J[a]+s.J[b]]<2) put([O,s.V[a],s.V[b]]); } } // the other sides are between two simplices
function columns(){ widths=B.map((b,j)=>G.lambda(dot(b,X)+1e-4*(j+1)*(dot(b,X)<0?-1:1))); vertices=polytope(widths); build(); } // a small change of x, to avoid four planes through a point
// ---------- drawing ----------
let A=[1,0,0,0,1,0,0,0,1]; // the rows are the directions to the right, upwards and towards the viewer
const turn=(dx,dy)=>{ const c=Math.cos(dx), s=Math.sin(dx), e=Math.cos(dy), f=Math.sin(dy), r=(p,q,a,b)=>[0,1,2].map(i=>a*p[i]+b*q[i]); let x=A.slice(0,3), y=A.slice(3,6), z=A.slice(6); [x,z]=[r(x,z,c,s),r(z,x,c,-s)]; [y,z]=[r(y,z,e,-f),r(z,y,e,f)]; A=[...x,...y,...z]; };
A=[0.83,0.56,0, -0.2,0.3,0.933, 0.52,-0.77,0.36]; { const z=unit(A.slice(6)), x=unit(cross([0,0,1],z)); A=[...x,...cross(z,x),...z]; }
const rgb=(c)=>[1,3,5].map(i=>parseInt(c.slice(i,i+2),16));
const D=3, NX=W*D, NY=H*D, depth=new Float32Array(NX*NY), layer=document.createElement('canvas'); layer.width=NX; layer.height=NY;
const pen=layer.getContext('2d'), image=pen.createImageData(NX,NY), pixels=new Uint32Array(image.data.buffer);
// draws the faces that are turned to the viewer on the canvas layer; view gives the coordinates on the screen, to the right, downwards and towards the viewer
function render(faces,view,pal){ depth.fill(-Infinity); pixels.fill(0);
  for (const {P,c,line} of faces){ const p=view(P[0]), q=view(P[1]), r=view(P[2]), n=cross(sub(q,p),sub(r,p)), l=norm(n); if (l<1e-6||n[2]>=0) continue; // n is the inward normal, since the vertical coordinate points downwards
    const h=0.55+0.6*Math.max(0,(0.4*n[0]+0.62*n[1]-0.67*n[2])/l), [a,b,d]=pal[c].map(z=>Math.round(h<=1?z*h:z+(255-z)*(h-1)*2)), pack=(a,b,d)=>(255<<24|d<<16|b<<8|a)>>>0, colour=pack(a,b,d), dark=line?pack(a*0.55,b*0.55,d*0.55):colour;
    const x0=Math.max(0,Math.floor(D*Math.min(p[0],q[0],r[0]))), x1=Math.min(NX-1,Math.ceil(D*Math.max(p[0],q[0],r[0]))), y0=Math.max(0,Math.floor(D*Math.min(p[1],q[1],r[1]))), y1=Math.min(NY-1,Math.ceil(D*Math.max(p[1],q[1],r[1])));
    // the barycentric coordinates u, v of q and r are affine functions of the pixel
    const e=1/n[2], ux=(r[1]-p[1])*e/D, uy=-(r[0]-p[0])*e/D, vx=-(q[1]-p[1])*e/D, vy=(q[0]-p[0])*e/D, du=Math.hypot(ux,uy), dv=Math.hypot(vx,vy), dw=Math.hypot(ux+vx,uy+vy); // the change of 1-u-v, u and v over a pixel
    for (let y=y0;y<=y1;y++){ let u=ux*(x0-D*p[0])+uy*(y-D*p[1]), v=vx*(x0-D*p[0])+vy*(y-D*p[1]); for (let x=x0,i=y*NX+x0;x<=x1;x++,i++,u+=ux,v+=vx){ if (u<-1e-3||v<-1e-3||u+v>1.001) continue;
      const z=p[2]+u*(q[2]-p[2])+v*(r[2]-p[2]); if (z>depth[i]){ depth[i]=z; pixels[i]=u<du||v<dv||1-u-v<dw?dark:colour; } } } }
  pen.putImageData(image,0,0); }
function draw(){ const pal=[...G.palette(),MORE].map(rgb), fg=css('--text-normal'), surf=css('--background-primary'), ratio=3, solid=[...pal,[150,155,165]]; // the last one is GREY
  const view=(p,S)=>[W/2+S*(A[0]*p[0]+A[1]*p[1]+A[2]*p[2]),H/2-S*(A[3]*p[0]+A[4]*p[1]+A[5]*p[2]),S*(A[6]*p[0]+A[7]*p[1]+A[8]*p[2])];
  const show=(canvas,faces,S,E)=>{ const g=canvas.getContext('2d'); if (canvas.height!==H*ratio){ canvas.width=W*ratio; canvas.height=H*ratio; } g.setTransform(ratio,0,0,ratio,0,0); g.clearRect(0,0,W,H); g.lineJoin='round';
    const lines=(E,alpha)=>{ g.strokeStyle=fg; g.globalAlpha=alpha; g.lineWidth=1; g.beginPath(); for (const e of E){ const p=view(e[0],S), q=view(e[1],S); g.moveTo(p[0],p[1]); g.lineTo(q[0],q[1]); } g.stroke(); g.globalAlpha=1; };
    lines(E,0.55); render(faces,(p)=>view(p,S),solid); g.drawImage(layer,0,0,W,H);
    lines(E,0.25); return {g,lines}; };
  const text=(g,s,x,y)=>{ g.fillStyle=fg; g.font='italic 17px "Times New Roman",Times,serif'; g.textAlign='center'; g.fillText(s,x,y); };
  const disc=(g,p,r,fill,stroke,w)=>{ g.beginPath(); g.arc(p[0],p[1],r,0,7); g.fillStyle=fill; g.fill(); g.strokeStyle=stroke; g.lineWidth=w; g.stroke(); };
  { const {g,lines}=show(cL,left,SL,Kedges); for (const {v,c} of corners){ const p=view(v,SL); g.globalAlpha=p[2]>=0?1:0.45; disc(g,p,6,`rgb(${solid[c]})`,surf,1); } g.globalAlpha=1;
    lines(edges(vertices,both(B),widths.concat(widths)),0.7);
    for (const Y of vertices.map(Y=>({Y,p:view(Y,SL)})).sort((a,b)=>a.p[2]-b.p[2])){ g.globalAlpha=Y.p[2]>=0?1:0.35; disc(g,Y.p,4,`rgb(${solid[colour(Y.Y)]})`,surf,1); } g.globalAlpha=1;
    const x=view(X,SL); disc(g,x,6.5,surf,fg,2.5); text(g,'x',x[0]+14,x[1]-7); text(g,'K',W-20,24); }
  { const {g}=show(cR,right,SR,Pedges); B.forEach((b,j)=>{ for (const e of [1,-1]){ const p=view(times(e*1.15,b),SR); g.globalAlpha=p[2]>=-1e-6?1:0.45; text(g,(e<0?'−':'')+'α'+G.SUBSCRIPT(j+1),p[0],p[1]+5); } }); g.globalAlpha=1; text(g,'K°',W-20,24); } }
let moved=false, queued=false, last=null;
const run=(d)=>{ moved=moved||d; if (queued) return; queued=true; requestAnimationFrame(()=>{ queued=false; if (moved) columns(); moved=false; draw(); }); };
for (const c of [cL,cR]){ const at=(ev)=>{ const b=c.getBoundingClientRect(); return [(ev.clientX-b.left)*W/b.width,(ev.clientY-b.top)*H/b.height]; };
  c.addEventListener('pointerdown',(ev)=>{ ev.preventDefault(); c.setPointerCapture(ev.pointerId); const p=at(ev), x=[W/2+SL*dot(A.slice(0,3),X),H/2-SL*dot(A.slice(3,6),X)]; last={p,x:c===cL&&Math.hypot(p[0]-x[0],p[1]-x[1])<16}; });
  c.addEventListener('pointermove',(ev)=>{ if (!last) return; const p=at(ev), dx=p[0]-last.p[0], dy=p[1]-last.p[1]; last.p=p;
    if (!last.x){ turn(-dx*0.011,-dy*0.011); run(false); return; }
    // x moves in the plane parallel to the screen
    const y=[0,1,2].map(i=>X[i]+(dx*A[i]-dy*A[3+i])/SL), s=Math.max(1,Math.max(...B.map(b=>Math.abs(dot(b,y))))/0.96); X=times(1/s,y); run(true); });
  for (const n of ['pointerup','pointercancel']) c.addEventListener(n,()=>{ last=null; }); }
for (const b of root.querySelectorAll('[data-b]')) b.addEventListener('click',()=>{ setBody(b.dataset.b); run(true); });
setBody('prism');
// nothing is computed before the figure is near the screen
new IntersectionObserver((es,o)=>{ if (es.some(e=>e.isIntersecting)){ o.disconnect(); run(true); onTheme(()=>run(false)); } },{rootMargin:'300px'}).observe(root);
}
