// Shared by all pages: figures, formulas on narrow screens, tables. Loaded in <head> after the MathJax configuration.
// A page with figures built by script defines runFigures() at its end; it is called once, when the page has loaded,
// without waiting for MathJax.
// shim for the figures' require('obsidian'): renderMath / finishRenderMath via MathJax. Until MathJax has typeset the
// page, renderMath returns a hidden placeholder <span class="tex-pending" data-tex="...">; when MathJax is ready, every
// placeholder in the page, and every one inserted later (the figures cache and clone rendered labels), is typeset.
let mathReady = false;
function typesetPending(nodes){
  let n = 0;
  for (const s of nodes){ if (!s.isConnected) continue; s.replaceWith(MathJax.tex2chtml(s.dataset.tex, {display:false})); n++; }
  if (n){ MathJax.startup.document.clear(); MathJax.startup.document.updateDocument(); }
}
function mathIsReady(){
  mathReady = true;
  typesetPending([...document.querySelectorAll('span.tex-pending')]);
  new MutationObserver((recs) => {
    const found = [];
    for (const r of recs) for (const a of r.addedNodes){
      if (a.nodeType !== 1) continue;
      if (a.matches('span.tex-pending')) found.push(a); else found.push(...a.querySelectorAll('span.tex-pending'));
    }
    typesetPending(found);
  }).observe(document.body, {childList: true, subtree: true});
}
window.require = function(name){
  if (name !== 'obsidian') throw new Error('no module ' + name);
  return {
    renderMath: function(tex){
      if (mathReady) return MathJax.tex2chtml(tex, {display:false});
      const s = document.createElement('span'); s.className = 'tex-pending'; s.dataset.tex = tex; s.textContent = tex; return s;
    },
    finishRenderMath: function(){ if (!mathReady) return; MathJax.startup.document.clear(); MathJax.startup.document.updateDocument(); }
  };
};
// placeholders are hidden while MathJax loads; if it never does (offline), the raw TeX is shown after 6 seconds
document.head.insertAdjacentHTML('beforeend', '<style>html:not(.tex-timeout) span.tex-pending{visibility:hidden}</style>');
setTimeout(() => document.documentElement.classList.add('tex-timeout'), 6000);
// Formulas too wide for the screen are shrunk to fit, to at most 75% of the normal size; display equations
// that are still too wide scroll horizontally. Formulas are never broken across lines.
function shrink(c, fits){
  // MathJax sets its own font-size on the container (to match the text's x-height); scale relative to it
  if (c.dataset.baseSize === undefined) c.dataset.baseSize = c.style.fontSize;
  const base = parseFloat(c.dataset.baseSize) || 100;
  c.style.fontSize = c.dataset.baseSize;
  // re-measure a few times: equation numbers and spacing do not scale exactly with the font size
  for (let f = 1, i = 0, r; i < 4 && f > 0.75 && (r = fits()) < 1; i++){
    f = Math.max(0.75, Math.floor(100 * f * r) / 100);
    c.style.fontSize = base * f + '%';
  }
}
function fitMath(scope){
  for (const c of (scope || document).querySelectorAll('mjx-container')){
    if (c.closest('svg, .figure')) continue;
    const m = c.closest('.math');
    if (m){ if (m.clientWidth) shrink(c, () => m.clientWidth / m.scrollWidth); continue; }
    // inline formula: compare with the width of the line
    const blk = c.parentElement.closest('p, li, td, th, dd, summary, div');
    if (!blk || !blk.clientWidth) continue;
    const cs = getComputedStyle(blk), avail = blk.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
    // (measure the inner mjx-math: the container itself can be narrower than its content)
    const inner = c.querySelector('mjx-math') || c;
    if (avail > 0) shrink(c, () => avail / Math.max(inner.getBoundingClientRect().width, c.getBoundingClientRect().width));
  }
}
let fitTimer;
window.addEventListener('resize', () => { clearTimeout(fitTimer); fitTimer = setTimeout(() => fitMath(), 150); });
document.addEventListener('toggle', (e) => { if (e.target.open) fitMath(e.target); }, true);
function startFigures(){ if (window.runFigures) window.runFigures(); }
window.MathJax.startup = { pageReady: function(){ return MathJax.startup.defaultPageReady().then(() => { fitMath(); mathIsReady(); }); } };
// when parsing ends ('interactive'), before the deferred MathJax script runs; DOMContentLoaded would wait for it
document.addEventListener('readystatechange', () => { if (document.readyState !== 'loading') startFigures(); });
// label the cells of each table with their column name, shown when the table is stacked on narrow screens
document.addEventListener('DOMContentLoaded', () => {
  for (const t of document.querySelectorAll('table.legend')) {
    const heads = [...t.querySelectorAll('thead th')].map((th) => th.textContent.trim());
    for (const tr of t.querySelectorAll('tbody tr'))
      [...tr.children].forEach((td, i) => { if (i > 0 && heads[i]) td.dataset.label = heads[i]; });
  }
});
document.addEventListener('DOMContentLoaded', () => {
// Touch screens: an inactive figure is covered by a veil (shown only for coarse pointers), so swipes over it scroll the page.
// Tapping the veil activates the figure; "Done" or a tap outside the figure deactivates it.
(function(){
  const figs=[...document.querySelectorAll('[data-touch-gate]')];
  const deactivate=(f)=>f.classList.remove('fig-active');
  for (const f of figs){
    const veil=document.createElement('div'); veil.className='fig-veil';
    veil.innerHTML='<div class="fig-veil-label">Tap to interact with the figure</div>';
    veil.addEventListener('click',()=>{ figs.forEach(deactivate); f.classList.add('fig-active'); });
    const layer=document.createElement('div'); layer.className='fig-done-layer';
    layer.innerHTML='<button type="button" class="fig-done">Done</button>';
    layer.querySelector('button').addEventListener('click',()=>deactivate(f));
    f.append(veil,layer);
  }
  document.addEventListener('pointerdown',(e)=>{ for (const f of figs) if (f.classList.contains('fig-active')&&!f.contains(e.target)) deactivate(f); },true);
})();
// Touch screens only: compact layouts for the figures #fig-simplices-3d and #fig-S, so the controls and the pictures fit on one screen.
// Rows of choice buttons become drop-down menus (the buttons stay in the page, hidden, and do the work);
// in #fig-simplices-3d the controls sit in a dock pinned to the bottom of the screen; #fig-S shows its four pictures as a 2x2 grid.
(function(){
  if (!matchMedia('(pointer: coarse)').matches || !document.querySelector('#fig-simplices-3d, #fig-S, #fig-S-limit')) return;
  // the figures are built by runFigures(), after MathJax has typeset the page
  const wait=setInterval(()=>{ if (window.runFigures&&runFigures.done){ clearInterval(wait); layout(); } },200);
  function layout(){
  // replace the buttons inside `host` by a <select>; re-reads the buttons whenever they change
  function toSelect(host, label){
    const wrap=document.createElement('span'); wrap.className='mob-select';
    const sel=document.createElement('select'); sel.setAttribute('aria-label',label);
    const again=document.createElement('button'); again.type='button'; again.className='mob-again'; again.textContent='↻'; again.title='new random choice';
    wrap.append(sel,again); host.before(wrap); host.classList.add('mob-hidden');
    const buttons=()=>[...host.querySelectorAll('button')];
    const sync=()=>{ const bs=buttons(); if (sel.options.length!==bs.length||bs.some((b,i)=>sel.options[i].text!==b.textContent)){
        sel.innerHTML=''; for (const b of bs){ const o=document.createElement('option'); o.text=b.textContent; sel.add(o); } }
      const i=bs.findIndex(b=>b.getAttribute('aria-pressed')==='true'); if (i>=0) sel.selectedIndex=i;
      again.hidden=!/random/i.test(sel.options[sel.selectedIndex]?.text||''); };
    sel.addEventListener('change',()=>{ buttons()[sel.selectedIndex]?.click(); sync(); });
    again.addEventListener('click',()=>{ buttons()[sel.selectedIndex]?.click(); });
    new MutationObserver(sync).observe(host,{subtree:true,childList:true,attributes:true,attributeFilter:['aria-pressed']});
    sync(); return wrap;
  }
  // one large picture, the others small; tapping a small picture swaps it with the large one
  function mainAndThumbs(container, kind){
    const items=[...container.children]; if (items.length<2) return;
    container.classList.add(kind); items[0].classList.add('mob-main');
    for (const it of items){ let st=null;
      it.addEventListener('pointerdown',(e)=>{ st=[e.clientX,e.clientY]; },true);
      it.addEventListener('pointerup',(e)=>{ if (st&&!it.classList.contains('mob-main')&&Math.hypot(e.clientX-st[0],e.clientY-st[1])<10){
          items.forEach(o=>o.classList.toggle('mob-main',o===it)); } st=null; },true); }
  }
  // `initial`: the data-body of the body shown at first, for figures whose buttons do not mark the current one
  const buttonsToSelect=(row,label,initial)=>{ const bh=document.createElement('span'); bh.style.display='contents';
    const bs=[...row.querySelectorAll('button')]; bs.forEach(b=>bh.appendChild(b)); row.firstElementChild.after(bh);
    const w=toSelect(bh,label); if (initial){ const i=bs.findIndex(b=>b.dataset.body===initial); if (i>=0){ w.firstChild.selectedIndex=i; } } };
  // Figure 2 (d = 2)
  const f2=document.getElementById('fig-simplices'), two=f2&&f2.querySelector('[data-id="pane2"] .mfig-two');
  if (two){ f2.classList.add('mob-fig');
    const row=f2.querySelector('[data-id="pane2"] .mfig-controls'); buttonsToSelect(row,'Body','hexagon');
    const hint=row.querySelector('.k'); if (hint) hint.textContent='Drag x in the primal picture; tap the small picture to enlarge it.';
    mainAndThumbs(two,'mob-thumbs'); }
  // Figure 3 (d = 3)
  const f3=document.getElementById('fig-simplices-3d');
  if (f3){ const views=f3.querySelector('.t3-views'), x=f3.querySelector('.t3-x');
    if (views&&x){ const pane=views.parentNode, body=x.previousElementSibling, extra=x.nextElementSibling;
      f3.classList.add('mob-fig');
      buttonsToSelect(body,'Body');
      const dock=document.createElement('div'); dock.className='mob-dock';
      dock.append(body,x,extra); pane.appendChild(dock);
      mainAndThumbs(views,'mob-pip'); } }
  // the set S
  for (const f5 of document.querySelectorAll('#fig-S, #fig-S-limit')){ f5.classList.add('mob-fig');
    const rows=f5.querySelectorAll('.mfig-controls');
    if (rows[0]) buttonsToSelect(rows[0],'Body');
    const jb=f5.querySelector('[data-id="jbtns"]'); if (jb) toSelect(jb,'Basis J');
    // the long legend goes below the pictures, folded
    const leg=f5.querySelector('[data-id="leg"]'), grid=f5.querySelector('.f3-three');
    if (leg&&grid){ const d=document.createElement('details'); d.className='mob-legend'; d.innerHTML='<summary>Legend</summary>'; grid.after(d); d.appendChild(leg); }
    const hint=f5.querySelector('.mfig-controls .k'); if (hint) hint.textContent='Tap or drag on K or on the torus; tap a small picture to enlarge it.';
    if (grid) mainAndThumbs(grid,'mob-thumbs'); }
  }
})();
});
