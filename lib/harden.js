// Diagrams are styled by the stylesheet. This copies the essentials onto the elements too, so they
// stay legible where the stylesheet is dropped (reader modes, copy and paste, feed readers).
/* eslint-disable */
  const rgb = c => { const m = (c || '').match(/-?[\d.]+/g); if (!m) return null; const v = m.slice(0, 3).map(Number); return /^color\(/.test(c) ? v.map(x => x * 255) : v; };
  const grey = c => { const v = rgb(c); return !v || Math.max(...v) - Math.min(...v) < 30; };
  function hardenSvg(svg) {
    const els = [...svg.querySelectorAll('rect,circle,ellipse,path,line,polyline,polygon,text')];
    const want = els.map(n => {
      const cs = getComputedStyle(n), text = n.tagName === 'text', o = {};
      if (text) { o.fill = grey(cs.fill) ? 'currentColor' : cs.fill; o['font-size'] = cs.fontSize; }
      else {
        const noStroke = cs.stroke === 'none';
        o.fill = cs.fill === 'none' ? 'none' : grey(cs.fill) ? (noStroke ? 'currentColor' : 'none') : cs.fill;
        o.stroke = noStroke ? 'none' : grey(cs.stroke) ? 'currentColor' : cs.stroke;
        o['stroke-width'] = cs.strokeWidth;
      }
      return [cs.fill, cs.stroke, o];
    });
    els.forEach((n, k) => { const o = want[k][2]; for (const a in o) if (!n.hasAttribute(a)) { n.setAttribute(a, o[a]); n.dataset.h = (n.dataset.h || '') + a + ' '; } if (n.tagName === 'text') n.style.fontSize = o['font-size']; });
    // An attribute must never change what the stylesheet draws: undo any that did.
    els.forEach((n, k) => { if (!n.dataset.h) return; const cs = getComputedStyle(n); if (cs.fill !== want[k][0] || cs.stroke !== want[k][1]) n.dataset.h.trim().split(' ').forEach(a => { if (a !== 'font-size') n.removeAttribute(a); }); });
  }
  let hardenT = 0;
export function harden(root) { try { root.querySelectorAll('svg').forEach(hardenSvg); } catch (e) { /* cosmetic only */ } }
