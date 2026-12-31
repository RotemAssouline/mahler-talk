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

# id of the figure in the note: (page of the note, scripts in assets/, code that draws it, style for the slide).
FIGURES = {
    'fig-g': ('the-limit', ['fig-g.js'], 'figG();', '#fig-g { max-width: 680px; }'),
    # not in the note: the commutative diagram drawn with figures, scripts/fig-diagram.js
    'fig-diagram': (None, ['fig-phi-k.js', 'fig-fibers-k.js', 'fig-diagram.js'], 'figDiagram();',
                    '#fig-diagram { max-width: 1180px; }'),
    'fig-fibers-k': ('the-limit', ['fig-phi-k.js', 'fig-fibers-k.js'], 'figFibersK();', ''),
    'fig-fibers-3d': ('the-limit', ['fig-phi-k.js', 'fig-fibers-k.js', 'fig-fibers-3d.js'], 'figFibers3d();',
                      '#fig-fibers-3d { max-width: 720px; }'),
    'fig-limit-translates': ('the-limit', [], '', '#fig-limit-translates svg { width: 440px; }'),
}
IMAGES = ['fibers-par.png', 'fibers-hex.png', 'fibers-hex-limit.png']
DIAGRAMS = {'diagram-Phi-k-limit': 'the-limit'}  # tikz-cd diagrams, saved as SVG

# changes to the scripts of the note for the slides: (script, text in the note, text on the slides)
EDITS = [
    ('fig-fibers-k.js', "href:'assets/fibers-'", "href:'fibers-'"),
    # a higher resolution, since the frame is enlarged on the slide
    ('fig-fibers-3d.js', 'const D=2,', 'const D=3,'),
    ('fig-fibers-3d.js', 'ratio=2,', 'ratio=3,'),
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
%(style)s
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


# the folder itself is kept: Dropbox may hold it for a moment after its deletion
os.makedirs(OUT, exist_ok=True)
for f in os.listdir(OUT):
    os.remove(os.path.join(OUT, f))
for f in ['note.css', 'note.js'] + IMAGES + sorted({f for _, scripts, _, _ in FIGURES.values() for f in scripts}):
    own = os.path.join(HERE, 'scripts', f)
    shutil.copy(own if os.path.exists(own) else os.path.join(NOTE, 'assets', f), OUT)
for f, old, new in EDITS:
    with open(os.path.join(OUT, f), encoding='utf-8', newline='') as h:
        text = h.read()
    assert text.count(old) == 1, f'{f}: the text to replace has changed in the note'
    with open(os.path.join(OUT, f), 'w', encoding='utf-8', newline='') as h:
        h.write(text.replace(old, new))
for id, (page, scripts, code, style) in FIGURES.items():
    body = f'<div id="{id}" class="figure"></div>'
    if page:
        body = re.sub(r' data-touch-gate(="")?', '', element(read(page + '.html'), id))
    with open(os.path.join(OUT, id + '.html'), 'w', encoding='utf-8', newline='\n') as h:
        h.write(PAGE % {'id': id, 'page': page, 'body': body, 'code': code, 'style': style,
                        'script': ''.join(f'<script src="{f}"></script>\n' for f in scripts)})
for id, page in DIAGRAMS.items():
    svg = re.search(r'data-src="diagrams/%s\.tex"[^>]*>(<svg.*?</svg>)' % id, read(page + '.html'), re.S)[1]
    with open(os.path.join(OUT, id + '.svg'), 'w', encoding='utf-8', newline='\n') as h:
        h.write(svg)
print(len(FIGURES), 'figures,', len(DIAGRAMS), 'diagram')
