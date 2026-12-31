#!/usr/bin/env python3
"""Copies the figures of the note (folder "Mahler OAI", next to this one) into figures/, one page per figure.

    py scripts/figures.py

Run it again after a figure has changed in the note. Do not edit the files in figures/ by hand. Each page runs the
figure with the code and the style sheet of the note, and is shown in a frame on its slide in index.html.
"""
import os, re, shutil

HERE = os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
NOTE = os.path.join(HERE, '..', 'Mahler OAI')
OUT = os.path.join(HERE, 'figures')

# id of the figure in the note: (page of the note, script in assets/, code that draws it).
# Without a script, the figure is drawn by a script written in the page itself.
FIGURES = {
    'fig-cube': ('the-cube', 'fig-cube.js', 'figCube();'),
    'fig-Phi-W': ('polytopes', 'fig-phi-w.js', 'figPhiW();'),
    'fig-domain': ('fibers', None, None),
    'fig-Phi': ('fibers', 'fig-phi.js', 'figPhi();'),
    'fig-simplices-3d': ('fibers', 'fig-simplices.js', 'figSimplices();'),
    'fig-Psi-k': ('the-inequality', 'fig-phi-k.js', 'figPsiK();'),
    'fig-Phi-k': ('the-inequality', 'fig-phi-k.js', 'figPhiK();'),
    'fig-S': ('the-limit', 'fig-S.js', 'figS();'),
    'fig-balls': ('equality-case', None, None),
    'fig-khat': ('equality-case', None, None),
    'fig-past': ('equality-case', None, None),
}

# changes to the scripts of the note for the slides: (script, text in the note, text on the slides)
EDITS = [
    # W_J is not defined on the slides
    ('fig-phi-w.js', '<i>W</i><sub><i>J</i></sub>, |<i>w</i>| ≤ 1',
     'Ψ<sup>−1</sup>(<i>B<sub>J</sub></i>(<i>K</i>) × (ℝ<sup><i>J</i></sup>)*), |<i>w</i>| ≤ 1'),
    # larger panels: the buttons are above the panel of w, and the right column is wider
    ('fig-phi-w.js', '#fig-Phi-W .fw-box { max-width:940px; margin:0 auto; }',
     '#fig-Phi-W .fw-box { max-width:1060px; margin:0 auto; position:relative; }'),
    ('fig-phi-w.js', 'align-items:center; margin:0 0 .5rem;',
     'align-items:center; margin:0; position:absolute; z-index:1; left:0; top:51px; width:458px; zoom:.92;'),
    ('fig-phi-w.js', '#fig-Phi-W .fw-J { display:inline-flex; flex-wrap:wrap; gap:.35rem; align-items:center; margin-left:1rem; }',
     '#fig-Phi-W .fw-J { display:inline-flex; flex-wrap:wrap; gap:.35rem; align-items:center; margin-left:.8rem; }'),
    ('fig-phi-w.js', 'grid-template-columns:1fr 64px 1fr; row-gap:64px;',
     'grid-template-columns:422fr 48px 590fr; row-gap:34px;'),
    ('fig-phi-w.js', '#fig-Phi-W .fw-W { grid-column:1; grid-row:1; }',
     '#fig-Phi-W .fw-W { grid-column:1; grid-row:1 / 3; margin-top:117px; }'),
    # for |J| = 2, B_J(K) and the points p are drawn in the coordinate plane of J, in the cube and the octahedron
    ('fig-phi-w.js', "yawC=-0.55, pitchC=0.42;\r\n",
     "yawC=-0.55, pitchC=0.42, yawJ=-0.6, pitchJ=0.55;\r\n"),
    ('fig-phi-w.js', "const Y=cube?yawC:yaw, Pt=cube?pitchC:pitch,",
     "const pl=J.length<m, Y=pl?yawJ:cube?yawC:yaw, Pt=pl?pitchJ:cube?pitchC:pitch,"),
    ('fig-phi-w.js', "if (m===3) faceKer();",
     "if (m===3){ J=[0,1,2]; faceKer(); }"),
    ('fig-phi-w.js', "  if (J.length===2){\r\n",
     "  if (m===2){\r\n"),
    ('fig-phi-w.js', "const PC=V(182,88,true);",
     "const part=J.length<m, inJ=(v)=>v.map((c,j)=>J.includes(j)?c:0), PC=V(182,part?80:88,true);\r\n  if (part) el('path',{d:[[-1,-1],[1,-1],[1,1],[-1,1]].map((c,i)=>{ const v=[0,0,0]; v[J[0]]=c[0]; v[J[1]]=c[1]; const q=PC(v); return (i?'L':'M')+q[0]+' '+q[1]; }).join(' ')+' Z',fill:muted,'fill-opacity':0.1,stroke:muted,'stroke-width':1},sP);"),
    ('fig-phi-w.js', "const BK=Kv.map(p=>B.map(b=>dot(b,p)));",
     "const BK=Kv.map(p=>inJ(B.map(b=>dot(b,p)))); if (part){ const F=Kv.map(p=>PC(B.map(b=>dot(b,p)))); el('path',{d:F.map((q,i)=>(i?'L':'M')+q[0]+' '+q[1]).join(' ')+' Z',fill:muted,'fill-opacity':0.08,stroke:'none'},sP); F.forEach((q,i)=>{ const r=F[(i+1)%F.length]; el('line',{x1:q[0],y1:q[1],x2:r[0],y2:r[1],stroke:pal[facet(Kv[i],Kv[(i+1)%Kv.length])],'stroke-width':1.5,'stroke-opacity':0.4},sP); }); }"),
    ('fig-phi-w.js', "let j=0; for (let k=1;k<3;k++) if (Math.abs(mid[k])>Math.abs(mid[j])) j=k; line(PC,a,b,",
     "const j=facet(Kv[i],Kv[(i+1)%Kv.length]); line(PC,a,b,"),
    ('fig-phi-w.js', "{ const q=PC(xq);",
     "{ const q=PC(inJ(xq));"),
    ('fig-phi-w.js', "label(sP,q[0]+11,q[1]-9,[['B',1],['(',0],['x',1],[')',0]],20,'start');",
     "label(sP,q[0]+11,q[1]-9,part?[['B',1],['J',2],['(',0],['x',1],[')',0]]:[['B',1],['(',0],['x',1],[')',0]],20,'start');"),
    ('fig-phi-w.js', "const PO=V(548,138);",
     "const PO=V(548,138);\r\n  if (part) el('path',{d:[[1,0],[0,1],[-1,0],[0,-1]].map((c,i)=>{ const v=[0,0,0]; v[J[0]]=c[0]; v[J[1]]=c[1]; const q=PO(v); return (i?'L':'M')+q[0]+' '+q[1]; }).join(' ')+' Z',fill:muted,'fill-opacity':0.2,stroke:fg,'stroke-width':1.5},sP);"),
    ('fig-phi-w.js', "  { const n=FIB.n, a=n.map",
     "  if (!part){ const n=FIB.n, a=n.map"),
    ('fig-phi-w.js', "SEG=[PO(T(FIB.s0)),PO(T(FIB.s1))];",
     "if (!part) SEG=[PO(T(FIB.s0)),PO(T(FIB.s1))];"),
    ('fig-phi-w.js', "  line(PO,T(FIB.s0),T(FIB.s1),",
     "  if (!part) line(PO,T(FIB.s0),T(FIB.s1),"),
    ('fig-phi-w.js', "  { const q=PO([0,0,1]);",
     "  if (part){ label(sP,182,323,[['B',1],['J',2],['(',0],['K',1],[')',0]],20,'middle'); label(sP,548,323,[['Q',1],['° ∩ (ℝ',0]],18,'middle').appendChild(supJ()); }\r\n  { const q=PO([0,0,1]);"),
    ('fig-phi-w.js', "else if (J.length===3){ mode='rot';",
     "else if (m===3){ mode='rot';"),
    ('fig-phi-w.js', "yaw+=dx; yawC+=dx;",
     "yaw+=dx; yawC+=dx; yawJ+=dx;"),
    ('fig-phi-w.js', "pitchC=Math.max(-1.4,Math.min(1.4,pitchC+dy));",
     "pitchC=Math.max(-1.4,Math.min(1.4,pitchC+dy)); pitchJ=Math.max(-1.4,Math.min(1.4,pitchJ+dy));"),
    ('fig-phi-w.js', "sP.style.cursor=J.length===3?",
     "sP.style.cursor=m===3?"),
    ('fig-phi-w.js', "J.length===2?'Left: the square",
     "m===2?'Left: the square"),
    # the point of K polar is called xi
    ('fig-phi-w.js', "J.length<m?[['B',1],['J',2],['*(',0],['p',1],[')',0]]:[['B',1],['*(',0],['p',1],[')',0]],22,'start');",
     "[['ξ',1]],22,'start');"),
    ('fig-phi-w.js', "h(cK, 'Φ(<i>w</i>) = (<i>x</i>, <i>B</i>'+s+'*(<i>p</i>)) ∈ <i>K</i> × <i>K</i>°');",
     "h(cK, 'Φ(<i>w</i>) = (<i>x</i>, <i>ξ</i>) ∈ <i>K</i> × <i>K</i>°, <i>ξ</i> = <i>B</i>'+s+'*(<i>p</i>)');"),
    # wide enough for the buttons to fit in one row
    ('fig-phi.js', '#fig-Phi .fc-box { max-width:600px;', '#fig-Phi .fc-box { max-width:1060px;'),
    # only the view S, without the buttons that choose the view
    ('fig-phi.js', '#fig-Phi .fc-set { margin-left:.6rem; }',
     '#fig-Phi .fc-set, #fig-Phi [data-s] { display:none; }'),
    # the path with steps p_j b_j from 0 to xi is shown in the view S too
    ('fig-phi.js', "if (all){ el('rect',", "{ if (all) el('rect',"),
    # the panel of the coordinates of w is not shown
    ('fig-phi.js', '#fig-Phi svg[data-id="M"] { grid-column:1 / -1; }',
     '#fig-Phi svg[data-id="M"] { display:none; }'),
    # fig-S: only k = infinity (S_{J,k} is not defined on the slides); the buttons in one row, each legend above its picture,
    # and no picture of the moduli
    ('fig-S.js', "<div class=\"mfig-controls\"><span>$k$:</span>",
     "<div class=\"mfig-controls\" style=\"display:none\"><span>$k$:</span>"),
    ('fig-S.js', ".mfig-root .f3-legend .f3-sw { display:inline-block; width:.8rem; height:.8rem; vertical-align:-2px; margin-right:.3rem; border-radius:2px; }\n",
     ".mfig-root .f3-legend .f3-sw { display:inline-block; width:.8rem; height:.8rem; vertical-align:-2px; margin-right:.3rem; border-radius:2px; }\n"
     "#${ID}.f3-wide:not(.mob-fig) .mfig-box { display:block; width:auto; left:0; transform:none; }\n"
     "#${ID}.f3-wide:not(.mob-fig) .f3-side { display:flex; flex-wrap:wrap; column-gap:2.2rem; font-size:.8em; margin-bottom:.35rem; }\n"
     "#${ID}.f3-wide:not(.mob-fig) .f3-side .mfig-controls { flex-wrap:nowrap; white-space:nowrap; font-size:1.08em; }\n"
     "#${ID}.f3-wide:not(.mob-fig) .f3-side .mfig-controls .k { display:none; }\n"
     "#${ID}.f3-wide:not(.mob-fig) .f3-legend { flex-basis:100%; display:grid; grid-template-columns:1fr 1fr 1fr; gap:.5rem; align-items:end; line-height:1.5; font-size:.95em; }\n"
     "#${ID}.f3-wide:not(.mob-fig) .f3-eps { grid-column:3; grid-row:1; display:grid; grid-template-columns:auto auto; justify-content:start; column-gap:1.6rem; }\n"
     "#${ID}.f3-wide:not(.mob-fig) .f3-eps + .f3-row { font-size:1.2em; line-height:1.4; }\n"
     "#${ID}.f3-wide:not(.mob-fig) .f3-three { grid-template-columns:1fr 1fr 1fr; }\n"
     "#${ID}.f3-wide:not(.mob-fig) .f3-view:last-child { display:none; }\n"),
    ('fig-S.js', "setHTML(q('leg'), EPS.map(",
     "setHTML(q('leg'), '<div class=\"f3-eps\">'+EPS.slice(0,2).map("),
    ('fig-S.js', "+'<span class=\"f3-row\">grey (top left): '+'the number of $\\\\varepsilon$ with $x\\\\in K_{J,\\\\varepsilon}$: '+''+[0,2,4].map(n=>'<span style=\"white-space:nowrap\"><i class=\"f3-sw\" style=\"background:'+rgba(rgb(css('--fg')),0.12*n)+';border:1px solid '+css('--rule')+'\"></i>'+n+'</span>&ensp;').join('')",
     "+'</div><span class=\"f3-row\">'+EPS.slice(0,2).map(([e1,e2],n)=>{ const k=(a,b)=>'K_{\\\\{'+(J[0]+1)+','+(J[1]+1)+'\\\\},('+sgn(a)+','+sgn(b)+')}'; return '<i class=\"f3-sw\" style=\"background:var('+ECOL[n]+')\"></i>$'+k(e1,e2)+'='+k(-e1,-e2)+'$'; }).join('<br>')"),
    ('fig-S.js', 'data-id="tlab">$S_J$: phases<', 'data-id="tlab">$S_J$ (phases)<'),
    # eps and -eps have the same colour
    ('fig-S.js', "ECOL=['--s1','--s2','--s3','--s4'];",
     "ECOL=['--s1','--s2','--s2','--s1'];"),
    ('fig-S.js', "$\\\\varepsilon=('+sgn(e1)+','+sgn(e2)+')$</span>'",
     "$\\\\varepsilon=('+sgn(e1)+','+sgn(e2)+'),\\\\,('+sgn(-e1)+','+sgn(-e2)+')$</span>'"),
    # K striped in the colours of the eps with x in K_{J,eps}
    ('fig-S.js', "let n=0; for (const [e1,e2] of EPS) if (feasAt(q1,q2,e1,e2)) n++; if (!n) continue; const o=4*(py*W+px); d[o]=cols.fg[0]; d[o+1]=cols.fg[1]; d[o+2]=cols.fg[2]; d[o+3]=Math.round(255*0.12*n);",
     "const on=[]; EPS.forEach(([e1,e2],n)=>{ if (n<2&&feasAt(q1,q2,e1,e2)) on.push(n); }); if (!on.length) continue; const c=cols.eps[on[Math.floor((px+py)/(8*P))%on.length]], o=4*(py*W+px); d[o]=c[0]; d[o+1]=c[1]; d[o+2]=c[2]; d[o+3]=115;"),
    ('fig-S.js', ">top right: the lines ",
     ">dashed: the lines "),
    ('fig-S.js', "$j\\\\in J$ (dashed), and the points $y$ with '+'",
     "$j\\\\in J$<br>points: '+'"),
    ('fig-S.js', "$ for $j\\\\in J$, filled if $y",
     "$, filled if $y"),
    # larger pictures
    ('fig-simplices.js', 'const DEFAULT_WIDTH = 840;', 'const DEFAULT_WIDTH = 1080;'),
    # a slower tour, at a speed (12 degrees per second) that does not depend on the refresh rate of the screen
    ('fig-simplices.js', "let tourT=0, raf=0;",
     "let tourT=0, raf=0, tourAt=0, tourAz=0;"),
    ('fig-simplices.js', "function stepTour(){ if(!touring) return; tourT+=1; let az=+$('sAz').value+0.6; if (az>180) az-=360; $('sAz').value=az.toFixed(1); $('sEl').value=(35*Math.sin(tourT/140)).toFixed(1);",
     "function stepTour(now){ if(!touring) return; const d=now&&tourAt?Math.min(now-tourAt,100)*0.02:0; tourAt=now||0; tourT+=d; tourAz+=0.6*d; if (tourAz>180) tourAz-=360; $('sAz').value=tourAz.toFixed(2); $('sEl').value=(35*Math.sin(tourT/140)).toFixed(2);"),
    ('fig-simplices.js', "$('sFr').value=0.85; stepTour(); });",
     "$('sFr').value=0.85; for (const id of ['sAz','sEl']) $(id).step='any'; tourAz=+$('sAz').value; tourT=140*Math.asin(Math.max(-1,Math.min(1,$('sEl').value/35))); stepTour(); });"),
    ('fig-simplices.js', "$('vAz').textContent=$('sAz').value+'°'; $('vEl').textContent=$('sEl').value+'°';",
     "$('vAz').textContent=Math.round($('sAz').value)+'°'; $('vEl').textContent=Math.round($('sEl').value)+'°';"),
    # S is not defined on this slide
    ('fig-simplices.js', r'$\\{\\xi\\colon(x,\\xi)\\in\\Phi(S)\\}$', r'$B_J^*\\Delta_{J,\\varepsilon}$ with $K_{J,\\varepsilon}\\ni x$'),
    # smaller points and labels
    ('fig-phi.js', "t.style.fontSize=(size||12)+'px';",
     "t.style.fontSize=(size||12)*0.75+'px';"),
    ('fig-phi.js', "cy:q[1],r:9,fill:'none'",
     "cy:q[1],r:6.5,fill:'none'"),
    ('fig-phi.js', "cy:q[1],r:5,fill:vc",
     "cy:q[1],r:3.5,fill:vc"),
    ('fig-phi.js', "cy:xq[1],r:7,",
     "cy:xq[1],r:4.5,"),
    ('fig-phi.js', "cy:xr[1],r:7,",
     "cy:xr[1],r:4.5,"),
    ('fig-phi.js', "label(sL,xq[0]+12,xq[1]-8,",
     "label(sL,xq[0]+8,xq[1]-6,"),
    ('fig-phi.js', "label(sR,xr[0]+12,xr[1]-8,",
     "label(sR,xr[0]+8,xr[1]-6,"),
    ('fig-phi.js', "label(sL,q[0]+17*d[0],q[1]-17*d[1]+4,",
     "label(sL,q[0]+13*d[0],q[1]-13*d[1]+3,"),
]

PAGE = r'''<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<title>%(id)s</title>
<!-- made by scripts/figures.py from %(page)s.html of the note -->
<link rel="stylesheet" href="note.css">
<style>
html { overflow: hidden; }
body { max-width: none; margin: 0; padding: 0; }
.figure { margin: 0 auto; }
</style>
<script>
window.MathJax = {
  tex: { inlineMath: [['\\(', '\\)']], displayMath: [['\\[', '\\]']], tags: 'none', processEscapes: true,
         packages: {'[+]': ['ams', 'boldsymbol']} },
  options: { ignoreHtmlClass: 'figure', processHtmlClass: 'mathjax_process' }
};
// the frame is enlarged on the slide: draw the canvases at twice the resolution
Object.defineProperty(window, 'devicePixelRatio', { get: () => 2 });
// the keys go to the slides, also after a click in the figure
addEventListener('keydown', (e) => { if (e.ctrlKey || e.metaKey || e.altKey) return; e.preventDefault(); parent.postMessage({ slideKey: e.keyCode }, '*'); });
for (const n of ['click', 'change']) addEventListener(n, () => { if (document.activeElement) document.activeElement.blur(); });
</script>
<script src="note.js"></script>
%(script)s<script defer src="https://cdn.jsdelivr.net/npm/mathjax@3/es5/tex-chtml.js"></script>
</head>
<body>
%(body)s
<script>
%(code)s
</script>
</body>
</html>
'''


def read(name):
    with open(os.path.join(NOTE, name), encoding='utf-8') as h:
        return h.read()


def element(html, id):
    """The div with the given id."""
    start = html.index('<div class="figure', html.rindex('\n', 0, html.index(f'id="{id}"')))
    depth = 0
    for m in re.finditer(r'<(/?)div\b', html[start:]):
        depth += -1 if m[1] else 1
        if depth == 0:
            return html[start:start + m.end() + 1]


def own_code(html, id):
    """The function (function(){...})(); in the page that draws the figure, or '' if the figure is static."""
    m = re.search(r'''getElementById\(['"]%s['"]\)''' % id, html)
    if not m:
        return ''
    start = html.rindex('\n(function(){', 0, m.start()) + 1
    return html[start:html.index('\n})();', m.start()) + 6]


shutil.rmtree(OUT, ignore_errors=True)
os.makedirs(OUT)
for f in ['note.css', 'note.js'] + sorted({s for _, s, _ in FIGURES.values() if s}):
    shutil.copy(os.path.join(NOTE, 'assets', f), OUT)
for f, old, new in EDITS:
    with open(os.path.join(OUT, f), encoding='utf-8', newline='') as h:
        text = h.read()
    assert text.count(old) == 1, f'{f}: the text to replace has changed in the note'
    with open(os.path.join(OUT, f), 'w', encoding='utf-8', newline='') as h:
        h.write(text.replace(old, new))
for id, (page, script, code) in FIGURES.items():
    html = read(page + '.html')
    body = element(html, id).replace(' data-touch-gate', '')
    with open(os.path.join(OUT, id + '.html'), 'w', encoding='utf-8', newline='\n') as h:
        h.write(PAGE % {'id': id, 'page': page, 'body': body, 'code': code or own_code(html, id),
                        'script': f'<script src="{script}"></script>\n' if script else ''})
print(len(FIGURES), 'figures')
