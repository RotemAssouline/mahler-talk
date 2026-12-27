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
    # wide enough for the buttons to fit in one row
    ('fig-phi.js', '#fig-Phi .fc-box { max-width:600px;', '#fig-Phi .fc-box { max-width:1060px;'),
    ('fig-phi.js', '#fig-Phi .fc-fib input { width:8rem; }', '#fig-Phi .fc-fib input { width:6rem; }'),
    # the panel of the coordinates of w is not shown
    ('fig-phi.js', '#fig-Phi svg[data-id="M"] { grid-column:1 / -1; }',
     '#fig-Phi svg[data-id="M"] { display:none; }'),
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
