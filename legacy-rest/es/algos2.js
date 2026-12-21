// More algorithm animations, with no code on screen: what each one does, what it costs,
// and when to choose it. Trie, union-find, topological sort, spanning tree, Bloom filter,
// consistent hashing, backtracking, edit distance, greedy scheduling, nearest neighbours,
// Merkle tree, and the chooser.
(function () {
  const D = window.PATH_DEMOS;
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const box = (x, y, w, h, t, on, sub, cls) => `<rect class="box${on ? ' on' : ''}${cls ? ' ' + cls : ''}" x="${x}" y="${y}" width="${w}" height="${h}" rx="7"/><text text-anchor="middle" x="${x + w / 2}" y="${y + h / 2 + (sub ? -1 : 4)}">${esc(t)}</text>${sub ? `<text class="sub" text-anchor="middle" x="${x + w / 2}" y="${y + h / 2 + 12}">${esc(sub)}</text>` : ''}`;
  const ln = (x1, y1, x2, y2, on, cls) => `<line class="edge${on ? ' on' : ''}${cls ? ' ' + cls : ''}" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}"/>`;
  const node = (x, y, t, on, cls) => `<circle class="tn${on ? ' on' : ''}${cls ? ' ' + cls : ''}" cx="${x}" cy="${y}" r="14"/><text text-anchor="middle" x="${x}" y="${y + 4}">${esc(t)}</text>`;
  const PAL = ['var(--l-core)', 'var(--l-build)', 'var(--l-ai)', 'var(--l-product)', 'var(--l-cap)', 'var(--l-sec)'];
  const hash = (str, seed) => { let x = seed >>> 0; for (const c of String(str)) x = (Math.imul(x, 31) + c.charCodeAt(0)) >>> 0; return x; };

  // a step-through: o.frames() returns [{svg, t, m}]
  function stepper(el, o) {
    let F = o.frames(), i = 0, timer = null;
    el.innerHTML = `<div class="hd">${esc(o.hd)}</div>${o.top || ''}<div class="scroll"><svg class="dg" viewBox="0 0 ${o.vb[0]} ${o.vb[1]}" role="img" aria-label="${esc(o.label)}"></svg></div><div class="cap" aria-live="polite"></div>
      <div class="ctl"><button class="btn" data-a="prev">Atrás</button><button class="btn primary" data-a="next">Siguiente paso</button><button class="btn" data-a="play">Reproducir</button><output></output></div>`;
    const svg = el.querySelector('svg'), cap = el.querySelector('.cap'), out = el.querySelector('output');
    const draw = () => { const f = F[i]; svg.innerHTML = f.svg; cap.innerHTML = `<b>${esc(f.t)}</b>${f.m || ''}`; out.textContent = `${i + 1} / ${F.length}`; el.querySelector('[data-a=prev]').disabled = i === 0; el.querySelector('[data-a=next]').disabled = i === F.length - 1; };
    const stop = () => { clearInterval(timer); timer = null; el.querySelector('[data-a=play]').textContent = 'Reproducir'; };
    el.addEventListener('click', ev => { const a = ev.target.dataset && ev.target.dataset.a; if (!a) return;
      if (a === 'prev') { stop(); i = Math.max(0, i - 1); } if (a === 'next') { stop(); i = Math.min(F.length - 1, i + 1); }
      if (a === 'play') { if (timer) { stop(); return; } if (i >= F.length - 1) i = 0; ev.target.textContent = 'Pausa'; timer = setInterval(() => { if (i >= F.length - 1) { stop(); return; } i++; draw(); }, o.ms || 1500); }
      draw(); });
    draw();
    return { stop, reset() { stop(); F = o.frames(); i = 0; draw(); } };
  }
  // lays out a tree by leaf order; kids(n) returns children
  function layout(root, kids) { const pos = new Map(); let leaf = 0; (function go(nd, d) { const ks = kids(nd); if (!ks.length) { pos.set(nd, [leaf++, d]); return; } ks.forEach(k => go(k, d + 1)); const xs = ks.map(k => pos.get(k)[0]); pos.set(nd, [(xs[0] + xs[xs.length - 1]) / 2, d]); })(root, 0); return { pos, leaves: leaf }; }

  // ---- trie -------------------------------------------------------------------
  D.trie = el => {
    let words = ['car', 'card', 'care', 'cat', 'do', 'dog', 'dot'], prefix = 'ca';
    el.innerHTML = `<div class="hd">Trie: palabras que comparten el comienzo</div><div class="scroll"><svg class="dg" viewBox="0 0 720 250" role="img" aria-label="Un árbol de letras donde cada camino desde arriba forma una palabra"></svg></div><div class="cap" aria-live="polite"></div>
      <div class="ctl"><label>Escribe un prefijo <input type="text" data-p value="ca" maxlength="6" style="width:110px"></label><label>Agrega una palabra <input type="text" data-w maxlength="6" placeholder="cart" style="width:110px"></label><button class="btn" data-a="add">Agregar</button><button class="btn" data-a="reset">Reiniciar</button></div>`;
    const svg = el.querySelector('svg'), cap = el.querySelector('.cap');
    function draw() {
      const root = { ch: '', c: {}, end: false }; words.forEach(w => { let t = root; for (const ch of w) t = t.c[ch] = t.c[ch] || { ch, c: {}, end: false }; t.end = true; });
      const { pos, leaves } = layout(root, nd => Object.keys(nd.c).sort().map(k => nd.c[k]));
      const XY = nd => { const p = pos.get(nd); return [30 + (p[0] + 0.5) * (660 / leaves), 20 + p[1] * 36]; };
      const path = new Set([root]); let t = root, ok = 0; for (const ch of prefix) { if (!t.c[ch]) { t = null; break; } t = t.c[ch]; path.add(t); ok++; }
      const found = []; if (t) (function go(nd, sofar) { if (nd.end) found.push(sofar); Object.keys(nd.c).sort().forEach(k => go(nd.c[k], sofar + k)); })(t, prefix);
      const under = new Set(); if (t) (function go(nd) { under.add(nd); Object.values(nd.c).forEach(go); })(t);
      let lines = '', dots = ''; (function go(nd) { const [x, y] = XY(nd); Object.values(nd.c).forEach(k => { const [kx, ky] = XY(k); lines += ln(x, y + 14, kx, ky - 14, path.has(k)); go(k); }); dots += node(x, y, nd === root ? '·' : nd.ch, path.has(nd), (nd.end ? 'end' : '') + (under.has(nd) && !path.has(nd) ? ' und' : '')); })(root);
      svg.innerHTML = lines + dots;
      cap.innerHTML = !prefix ? '<b>Cada camino desde arriba forma una palabra</b>Los anillos gruesos marcan dónde termina una palabra. "car", "card" y "care" comparten los nodos c, a, r, así que el comienzo común se guarda una sola vez.'
        : t ? `<b>"${esc(prefix)}" costó ${ok} paso${ok > 1 ? 's' : ''}: uno por letra</b>Todo lo que está debajo de ese nodo empieza con "${esc(prefix)}": ${found.slice(0, 8).map(esc).join(', ') || 'nada'}. La cantidad de pasos depende del largo de lo que escribiste, no de cuántas palabras hay guardadas. Con 300,000 nombres de productos seguiría siendo ${ok}.`
          : `<b>Ninguna palabra empieza con "${esc(prefix)}"</b>El recorrido se detuvo después de ${ok} letra${ok === 1 ? '' : 's'}, en la primera que no tenía rama. Una búsqueda sin resultado se resuelve tan rápido como un acierto.`;
    }
    el.querySelector('[data-p]').addEventListener('input', ev => { prefix = ev.target.value.toLowerCase().replace(/[^a-z]/g, ''); draw(); });
    el.addEventListener('click', ev => { const a = ev.target.dataset && ev.target.dataset.a; if (!a) return;
      if (a === 'add') { const w = el.querySelector('[data-w]').value.toLowerCase().replace(/[^a-z]/g, '').slice(0, 6); if (w && !words.includes(w) && words.length < 12) { words.push(w); prefix = w; el.querySelector('[data-p]').value = w; } el.querySelector('[data-w]').value = ''; }
      if (a === 'reset') { words = ['car', 'card', 'care', 'cat', 'do', 'dog', 'dot']; prefix = ''; el.querySelector('[data-p]').value = ''; }
      draw(); });
    draw();
  };

  // ---- union-find -------------------------------------------------------------
  D.unionFind = el => {
    const N = 8; let par, timer = null;
    const init = () => { par = Array.from({ length: N }, (_, k) => k); };
    const root = (p, x) => { while (p[x] !== x) x = p[x]; return x; };
    el.innerHTML = `<div class="hd">Union-find: ¿quiénes van juntos?</div><div class="scroll"><svg class="dg" viewBox="0 0 720 220" role="img" aria-label="Ocho elementos agrupados en árboles; cada árbol es un grupo"></svg></div><div class="cap" aria-live="polite"></div>
      <div class="ctl"><label>A <input type="number" data-x value="0" min="0" max="7" style="width:56px"></label><label>B <input type="number" data-y value="1" min="0" max="7" style="width:56px"></label>
      <button class="btn primary" data-a="union">Conectar A y B</button><button class="btn" data-a="same">¿Mismo grupo?</button><button class="btn" data-a="demo">Reproducir un ejemplo</button><button class="btn" data-a="reset">Reiniciar</button><output></output></div>`;
    const svg = el.querySelector('svg'), cap = el.querySelector('.cap'), out = el.querySelector('output');
    function draw(f) { const p = f.p, top = { id: -1 }, items = p.map((_, k) => ({ id: k }));
      const { pos, leaves } = layout(top, nd => items.filter(it => nd.id === -1 ? p[it.id] === it.id : p[it.id] === nd.id && it.id !== nd.id));
      const XY = it => { const q = pos.get(it); return [40 + (q[0] + 0.5) * (640 / leaves), 34 + (q[1] - 1) * 56]; };
      let o = '', k = ''; items.forEach(it => { const [x, y] = XY(it); if (p[it.id] !== it.id) { const [px, py] = XY(items[p[it.id]]); k += ln(x, y - 14, px, py + 14, f.hi.includes(it.id) && f.hi.includes(p[it.id])); } o += node(x, y, it.id, f.hi.includes(it.id), p[it.id] === it.id ? 'end' : ''); });
      svg.innerHTML = k + o; cap.innerHTML = `<b>${esc(f.t)}</b>${f.m || ''}`; out.textContent = `${p.filter((v, i) => v === i).length} grupo${p.filter((v, i) => v === i).length === 1 ? '' : 's'}`; }
    function run(F) { clearInterval(timer); let i = 0; draw(F[0]); if (F.length > 1) timer = setInterval(() => { i++; draw(F[i]); if (i >= F.length - 1) clearInterval(timer); }, 850); }
    const fr = (hi, t, m) => ({ p: par.slice(), hi, t, m });
    function find(x, F) { const path = [x]; let r = x; while (par[r] !== r) { r = par[r]; path.push(r); } F.push(fr(path, `¿En qué grupo está ${x}? Sigue las flechas hacia arriba${path.length > 1 ? ': ' + path.join(' → ') : ''}`, `El elemento de arriba, ${r}, es el nombre del grupo.`));
      if (path.length > 2) { path.forEach(n => { par[n] = r; }); F.push(fr(path, 'Atajo: apuntar todo lo que está en ese camino directo al de arriba', 'Esto es compresión de caminos. La próxima pregunta sobre cualquiera de estos toma un solo paso. Es lo que hace que union-find sea casi O(1) por operación, por grandes que se vuelvan los grupos.')); } return r; }
    function size(r) { return par.filter((_, k) => root(par, k) === r).length; }
    function union(a, b, F) { const ra = find(a, F), rb = find(b, F); if (ra === rb) { F.push(fr([a, b], `${a} y ${b} ya están en el mismo grupo`, 'No hay nada que hacer. En una red este enlace sería redundante; en el algoritmo de Kruskal crearía un ciclo y se omite.')); return; }
      const [big, small] = size(ra) >= size(rb) ? [ra, rb] : [rb, ra]; par[small] = big; F.push(fr([small, big], `Unir: colgar el grupo más chico debajo del más grande`, `Cambia una sola flecha y ahora ${size(big)} elementos comparten grupo. Colgar siempre el chico debajo del grande mantiene los árboles poco profundos.`)); }
    el.addEventListener('click', ev => { const a = ev.target.dataset && ev.target.dataset.a; if (!a) return; const x = Math.min(7, Math.max(0, +el.querySelector('[data-x]').value || 0)), y = Math.min(7, Math.max(0, +el.querySelector('[data-y]').value || 0)), F = [];
      if (a === 'union') union(x, y, F);
      if (a === 'same') { const rx = find(x, F), ry = find(y, F); F.push(fr([x, y, rx, ry], rx === ry ? `Sí: los dos llevan a ${rx}` : `No: ${x} lleva a ${rx}, ${y} lleva a ${ry}`, 'Dos búsquedas de grupo (find) y una comparación. No hace falta recorrer las conexiones, y de eso se trata.')); }
      if (a === 'demo') { init(); F.push(fr([], 'Ocho cuentas, sin vínculos conocidos', 'Ahora los vínculos llegan de a uno: "0 y 1 comparten un correo", "2 y 3 comparten un teléfono", y así.')); [[0, 1], [2, 3], [4, 5], [1, 3], [6, 7], [5, 7], [0, 7]].forEach(q => union(q[0], q[1], F)); F.push(fr([], 'Las ocho resultaron ser un solo grupo', 'Siete vínculos, cada uno resuelto en tiempo casi constante. Una búsqueda en el grafo después de cada vínculo nuevo habría vuelto a recorrer toda la red cada vez.')); }
      if (a === 'reset') { init(); F.push(fr([], 'Ocho elementos separados', 'Cada elemento empieza como su propio grupo de uno.')); }
      if (F.length) run(F); });
    init(); draw(fr([], 'Ocho elementos separados', 'Conecta pares y mira cómo se unen los grupos. Cada grupo es un árbol, y el elemento de arriba (anillo grueso) representa a todo el grupo.'));
    return () => clearInterval(timer);
  };

  // ---- topological sort ---------------------------------------------------
  D.topo = el => {
    const P = { install: [70, 110], lint: [240, 34], test: [240, 110], build: [240, 186], image: [420, 186], deploy: [610, 110] };
    const E = [['install', 'lint'], ['install', 'test'], ['install', 'build'], ['build', 'image'], ['lint', 'deploy'], ['test', 'deploy'], ['image', 'deploy']];
    return stepper(el, { hd: 'Ordenamiento topológico: un orden que respeta todas las dependencias', vb: [720, 240], label: 'Seis jobs de un pipeline con flechas que muestran cuál debe terminar antes que cuál', ms: 2200, frames() {
      const indeg = {}, done = [], F = []; Object.keys(P).forEach(k => { indeg[k] = E.filter(x => x[1] === k).length; });
      const pic = (cur, t, m) => { let o = `<defs><marker id="tpa" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path class="mk" d="M0 0L10 5L0 10z"/></marker></defs>`;
        E.forEach(([a, b]) => { const gone = done.includes(a); o += `<line class="edge${a === cur ? ' on' : ''}${gone && a !== cur ? ' faded' : ''}" x1="${P[a][0] + 50}" y1="${P[a][1]}" x2="${P[b][0] - 57}" y2="${P[b][1]}" marker-end="url(#tpa)"/>`; });
        Object.keys(P).forEach(k => { o += box(P[k][0] - 50, P[k][1] - 21, 100, 42, k, k === cur, done.includes(k) ? 'hecho: #' + (done.indexOf(k) + 1) : 'espera a ' + indeg[k], done.includes(k) && k !== cur ? 'dim' : ''); });
        F.push({ svg: o, t, m }); };
      pic(null, 'Seis jobs, siete flechas de "debe ir antes"', 'Cada caja muestra a cuántos jobs sin terminar sigue esperando. Todo lo que espera a 0 está libre para ejecutarse.');
      const ready = Object.keys(P).filter(k => indeg[k] === 0);
      while (ready.length) { const k = ready.shift(); done.push(k); const freed = []; E.forEach(([a, b]) => { if (a === k) { indeg[b]--; if (indeg[b] === 0) { ready.push(b); freed.push(b); } } });
        pic(k, `Ejecutar "${k}": no esperaba a nada`, `Tacha las flechas que salen de él. ${freed.length ? 'Eso libera a ' + freed.join(' y ') + '.' : 'Todavía no se libera nada nuevo.'}${ready.length > 1 ? ' ' + ready.join(', ') + ' ya están libres, así que un pipeline puede ejecutarlos en paralelo.' : ''}`); }
      pic(null, 'Orden: ' + done.join(' → '), 'Cada job se ejecutó después de todo aquello de lo que depende. Si algunos jobs hubieran quedado esperando para siempre, las flechas contienen un ciclo, y así es exactamente como las herramientas de build detectan una "dependencia circular". Costo: cada job y cada flecha se tocan una sola vez, O(V + E).');
      return F; } }).stop;
  };

  // ---- minimum spanning tree (Kruskal) ----------------------------------------
  D.mst = el => {
    const P = { A: [80, 60], B: [260, 34], C: [450, 60], D: [120, 190], E: [320, 170], F: [520, 196], G: [640, 100] };
    const E = [['A', 'B', 4], ['A', 'D', 3], ['B', 'C', 6], ['B', 'E', 2], ['D', 'E', 5], ['C', 'E', 4], ['C', 'G', 3], ['E', 'F', 7], ['F', 'G', 2], ['C', 'F', 5]];
    return stepper(el, { hd: 'Árbol de expansión mínima: conectar todo al menor costo', vb: [720, 230], label: 'Siete sitios y el costo de cada cable posible entre ellos', ms: 1900, frames() {
      const grp = {}, kept = [], skipped = [], F = []; Object.keys(P).forEach(k => { grp[k] = k; }); let total = 0;
      const pic = (cur, t, m) => { let o = ''; E.forEach(e => { const key = e[0] + e[1], k = kept.includes(key), s = skipped.includes(key); o += `<line class="edge${k ? ' on' : ''}${s ? ' faded' : ''}${cur === key && !k ? ' try' : ''}" x1="${P[e[0]][0]}" y1="${P[e[0]][1]}" x2="${P[e[1]][0]}" y2="${P[e[1]][1]}"/><text class="elabel${k ? ' on' : ''}" text-anchor="middle" x="${(P[e[0]][0] + P[e[1]][0]) / 2 + 9}" y="${(P[e[0]][1] + P[e[1]][1]) / 2 - 6}">${e[2]}</text>`; });
        const gs = [...new Set(Object.values(grp))]; Object.keys(P).forEach(k => { o += `<circle class="tn" style="fill:color-mix(in srgb, ${PAL[gs.indexOf(grp[k]) % 6]} 35%, var(--surface))" cx="${P[k][0]}" cy="${P[k][1]}" r="15"/><text text-anchor="middle" x="${P[k][0]}" y="${P[k][1] + 4}">${k}</text>`; });
        F.push({ svg: o, t, m }); };
      pic(null, 'Siete sitios, diez cables posibles, cada uno con su precio', 'Necesitas que desde cada sitio se pueda llegar a todos los demás, al menor costo posible. Cada color es un grupo de sitios ya conectados. Al principio cada sitio está solo.');
      E.slice().sort((a, b) => a[2] - b[2]).forEach(e => { const key = e[0] + e[1];
        if (grp[e[0]] === grp[e[1]]) { skipped.push(key); pic(key, `${e[0]}–${e[1]} (costo ${e[2]}): omitir`, 'Los dos extremos ya son del mismo color, así que están conectados. Este cable solo agregaría un ciclo. La pregunta "¿mismo grupo?" se responde con union-find.'); }
        else { const from = grp[e[1]], to = grp[e[0]]; Object.keys(grp).forEach(k => { if (grp[k] === from) grp[k] = to; }); kept.push(key); total += e[2]; pic(key, `${e[0]}–${e[1]} (costo ${e[2]}): tomarlo`, `Es el cable más barato que queda, y une dos grupos distintos. Total acumulado: ${total}.`); } });
      pic(null, `Listo: 6 cables, costo total ${total}`, 'Siete sitios siempre necesitan exactamente seis cables. Tomar cada vez el cable seguro más barato es un método voraz (greedy), y aquí está demostrado que lo voraz es óptimo. Costo: ordenar los cables, O(E log E). Se usa para tender redes y tuberías, y para agrupar elementos parecidos en clústeres.');
      return F; } }).stop;
  };

  // ---- Bloom filter -------------------------------------------------------------
  D.bloom = el => {
    const M = 24, seeds = [7, 131, 9173]; let bits, real, last = null;
    const pos = w => seeds.map(sd => hash(w, sd) % M);
    const init = () => { bits = Array(M).fill(0); real = new Set(); ['alice', 'bob', 'carol'].forEach(w => { real.add(w); pos(w).forEach(p => { bits[p] = 1; }); }); last = null; };
    el.innerHTML = `<div class="hd">Filtro de Bloom: "seguro que no" o "probablemente sí", casi sin memoria</div><div class="scroll"><svg class="dg" viewBox="0 0 720 120" role="img" aria-label="Una fila de 24 bits, algunos encendidos"></svg></div><div class="cap" aria-live="polite"></div>
      <div class="ctl"><label>Nombre <input type="text" data-w value="dave" maxlength="10" style="width:120px"></label><button class="btn primary" data-a="check">¿Está ocupado?</button><button class="btn" data-a="add">Registrarlo</button><button class="btn" data-a="fp">Buscar una falsa alarma</button><button class="btn" data-a="reset">Reiniciar</button><output></output></div>`;
    const svg = el.querySelector('svg'), cap = el.querySelector('.cap'), out = el.querySelector('output');
    function draw(t, m) { let o = ''; bits.forEach((b, k) => { const hit = last && last.includes(k); o += `<rect class="bit${b ? ' set' : ''}${hit ? (b ? ' hit' : ' miss') : ''}" x="${14 + k * 29}" y="40" width="25" height="36" rx="5"/><text text-anchor="middle" x="${26.5 + k * 29}" y="63">${b}</text><text class="sub" text-anchor="middle" x="${26.5 + k * 29}" y="94">${k}</text>`; });
      if (last) last.forEach((p, k) => { o += `<text class="sub" text-anchor="middle" x="${26.5 + p * 29}" y="${30 - (last.indexOf(p) !== k ? 12 : 0)}">h${k + 1}↓</text>`; });
      svg.innerHTML = o; cap.innerHTML = `<b>${esc(t)}</b>${m}`; out.textContent = `${real.size} nombres guardados en ${M} bits`; }
    el.addEventListener('click', ev => { const a = ev.target.dataset && ev.target.dataset.a; if (!a) return; let w = (el.querySelector('[data-w]').value || 'x').toLowerCase();
      if (a === 'reset') { init(); draw('Tres nombres registrados: alice, bob, carol', 'Cada nombre encendió tres bits, elegidos por tres funciones hash distintas. Los nombres en sí no se guardan en ningún lado.'); return; }
      if (a === 'fp') { const pool = ['dave', 'erin', 'frank', 'grace', 'heidi', 'ivan', 'judy', 'mallory', 'nina', 'oscar', 'peggy', 'quinn', 'rupert', 'sybil', 'trent', 'uma', 'victor', 'wendy', 'xena', 'yuri', 'zed', 'kim', 'lee', 'max', 'noor', 'omar', 'pia', 'raj', 'sam', 'tia']; const hit = pool.find(n => !real.has(n) && pos(n).every(p => bits[p])); if (!hit) { last = null; draw('Todavía ninguna falsa alarma entre otros 30 nombres', 'El filtro todavía está casi vacío. Registra algunos nombres más y vuelve a intentar: a medida que los bits se llenan, las coincidencias se vuelven probables.'); return; } w = hit; el.querySelector('[data-w]').value = w; }
      last = pos(w);
      if (a === 'add') { real.add(w); last.forEach(p => { bits[p] = 1; }); draw(`"${w}" registrado: los bits ${last.join(', ')} están encendidos`, 'Agregar cuesta tres cálculos de hash y tres escrituras de bit, sea cual sea el tamaño del filtro. Nunca se puede quitar nada, porque otros nombres pueden compartir esos bits.'); return; }
      const all = last.every(p => bits[p]);
      draw(all ? (real.has(w) ? `"${w}": probablemente ocupado (y lo está)` : `"${w}": probablemente ocupado, pero nunca lo estuvo. Una falsa alarma`) : `"${w}": seguro que no está ocupado`,
        all ? (real.has(w) ? `Los tres bits (${last.join(', ')}) están encendidos. El filtro dice "probablemente", así que ahora el sistema hace la consulta real, más lenta, para confirmar.` : `Resulta que sus tres bits (${last.join(', ')}) fueron encendidos por otros nombres. El filtro no puede distinguirlo. Este es el precio: una tasa pequeña de falsos "sí". Nunca da un falso "no".`)
          : `Al menos uno de sus bits (${last.filter(p => !bits[p]).join(', ')}) está apagado. Si el nombre se hubiera agregado, ese bit estaría encendido. Así que la respuesta es segura, y la base de datos ni se tocó.`); });
    init(); draw('Tres nombres registrados: alice, bob, carol', 'Cada nombre encendió tres bits, elegidos por tres funciones hash distintas. Pregunta si un nombre está ocupado, después registra algunos y busca una falsa alarma.');
  };

  // ---- consistent hashing ------------------------------------------------------
  D.ring = el => {
    const SA = [20, 140, 260, 80, 200, 320], KA = [5, 35, 60, 95, 120, 150, 185, 215, 240, 275, 300, 335]; let n = 3, moved = [], msg = null;
    const owner = (k, cnt) => { const act = SA.slice(0, cnt).map((a, i) => [a, i]).sort((x, y) => x[0] - y[0]); return (act.find(s => s[0] >= KA[k]) || act[0])[1]; };
    const modOwner = (k, cnt) => (k * 7 + 3) % cnt;
    el.innerHTML = `<div class="hd">Hashing consistente: agregar un servidor sin reacomodar todo</div><div class="scroll"><svg class="dg" viewBox="0 0 720 250" role="img" aria-label="Servidores y claves ubicados sobre un anillo; cada clave pertenece al siguiente servidor en sentido horario"></svg></div><div class="cap" aria-live="polite"></div>
      <div class="ctl"><button class="btn primary" data-a="add">Agregar un servidor</button><button class="btn" data-a="del">Quitar un servidor</button><output></output></div>`;
    const svg = el.querySelector('svg'), cap = el.querySelector('.cap'), out = el.querySelector('output');
    const xy = (deg, r) => [190 + r * Math.sin(deg * Math.PI / 180), 125 - r * Math.cos(deg * Math.PI / 180)];
    function draw() { let o = `<circle class="frame" cx="190" cy="125" r="92"/>`;
      KA.forEach((a, k) => { const [x, y] = xy(a, 92), ow = owner(k, n); o += `<circle class="kdot${moved.includes(k) ? ' mv' : ''}" style="fill:${PAL[ow]}" cx="${x}" cy="${y}" r="7"/>`; });
      SA.slice(0, n).forEach((a, i) => { const [x, y] = xy(a, 92), [tx, ty] = xy(a, 116); o += `<rect class="srvn" style="fill:${PAL[i]}" x="${x - 11}" y="${y - 11}" width="22" height="22" rx="5"/><text text-anchor="middle" x="${tx}" y="${ty + 4}">S${i + 1}</text>`; });
      o += `<text x="390" y="34">claves por servidor</text>`; SA.slice(0, n).forEach((_, i) => { const c = KA.filter((__, k) => owner(k, n) === i).length; o += `<rect class="srvn" style="fill:${PAL[i]}" x="390" y="${48 + i * 28}" width="${14 + c * 22}" height="18" rx="5"/><text class="sub" x="${412 + c * 22}" y="${61 + i * 28}">S${i + 1}: ${c}</text>`; });
      o += `<text class="sub" x="390" y="218">cada punto es un elemento en caché;</text><text class="sub" x="390" y="234">pertenece al siguiente servidor en sentido horario</text>`;
      svg.innerHTML = o; cap.innerHTML = msg || '<b>Doce elementos en caché, tres servidores</b>Tanto los servidores como las claves se ubican por hash sobre el mismo anillo. Una clave pertenece al primer servidor que encuentras yendo en sentido horario. Agrega o quita un servidor y cuenta cuántas claves cambian de dueño.'; out.textContent = `${n} servidores`; }
    el.addEventListener('click', ev => { const a = ev.target.dataset && ev.target.dataset.a; if (!a) return; const old = n; if (a === 'add' && n < 6) n++; if (a === 'del' && n > 2) n--; if (n === old) return;
      moved = KA.map((_, k) => k).filter(k => owner(k, old) !== owner(k, n)); const naive = KA.filter((_, k) => modOwner(k, old) !== modOwner(k, n)).length;
      msg = `<b>${n > old ? 'Se agregó S' + n : 'Se quitó S' + old}: se movieron ${moved.length} de 12 claves</b>Solo las claves del arco contiguo al cambio encontraron dueño nuevo (marcadas con un anillo). Con el esquema obvio, "número de clave módulo cantidad de servidores", pasar de ${old} a ${n} servidores habría movido <strong>${naive} de 12</strong>, vaciando de golpe la mayor parte de la caché y mandando ese tráfico a la base de datos. Los sistemas reales ubican cada servidor en muchos puntos del anillo para emparejar la carga.`; draw(); });
    draw();
  };

  // ---- backtracking ---------------------------------------------------------
  D.queens = el => stepper(el, { hd: 'Backtracking: probar, chocar con un callejón sin salida, deshacer, probar lo siguiente', vb: [720, 236], label: 'Un tablero de seis por seis donde se colocan reinas fila por fila', ms: 170, frames() {
    const N = 6, cols = [], F = []; let tries = 0, backs = 0;
    const clash = (r, c) => cols.findIndex((cc, rr) => cc === c || Math.abs(cc - c) === Math.abs(rr - r));
    const pic = (tr, bad, t, m) => { let o = ''; for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) { const q = cols[r] === c, isTry = tr && tr[0] === r && tr[1] === c; o += `<rect class="sq${(r + c) % 2 ? ' dk' : ''}${isTry ? (bad ? ' bad' : ' good') : ''}${tr && bad && tr[2] === r && q ? ' bad' : ''}" x="${250 + c * 36}" y="${10 + r * 36}" width="36" height="36"/>${q || isTry ? `<text class="qn" text-anchor="middle" x="${268 + c * 36}" y="${35 + r * 36}">♛</text>` : ''}`; }
      o += `<text class="sub" x="20" y="40">colocaciones probadas: ${tries}</text><text class="sub" x="20" y="60">veces que retrocedió: ${backs}</text><text class="sub" x="500" y="40">todos los tableros posibles:</text><text class="sub" x="500" y="60">46,656</text>`; F.push({ svg: o, t, m }); };
    pic(null, false, 'Coloca seis reinas de modo que ninguna ataque a otra', 'Una reina por fila. Avanza fila por fila: pon una reina en la primera columna segura; si una fila no tiene columna segura, vuelve atrás y mueve la reina anterior.');
    (function solve(r) { if (r === N) return true; for (let c = 0; c < N; c++) { tries++; const k = clash(r, c); if (k >= 0) { pic([r, c, k], true, `Fila ${r + 1}, columna ${c + 1}: atacada`, 'Se rechaza de inmediato, junto con todos los tableros que habrían empezado así. Cortar ramas enteras desde temprano se llama poda.'); continue; }
        cols[r] = c; pic([r, c], false, `Fila ${r + 1}, columna ${c + 1}: segura, seguir`, 'Consérvala de forma provisional y prueba la fila siguiente.'); if (solve(r + 1)) return true; cols.pop(); backs++; pic(null, false, `Callejón sin salida debajo de la fila ${r + 1}: retira esa reina`, 'Ninguna columna funcionó más abajo, así que esta elección estaba mal. Deshazla y prueba la columna siguiente.'); } return false; })(0);
    pic(null, false, `Resuelto tras ${tries} colocaciones en lugar de 46,656 tableros`, 'El backtracking es prueba y error organizado, con un deshacer. Resuelve sudokus, horarios, distribución de asientos y conflictos de versiones entre dependencias. El peor caso sigue siendo exponencial, así que sirve para problemas donde la mayoría de las elecciones equivocadas fallan rápido. Para problemas grandes de planificación le entregas las reglas a un solver de restricciones, que hace esto de forma mucho más inteligente.');
    return F; } }).stop;

  // ---- edit distance ----------------------------------------------------------
  D.editDist = el => {
    let a = 'kitten', b = 'sitting';
    const st = stepper(el, { hd: 'Distancia de edición: ¿qué tan distintas son dos palabras?', vb: [720, 262], label: 'Una tabla que se llena celda por celda; cada celda es el costo de convertir el comienzo de una palabra en el comienzo de la otra', ms: 260,
      top: `<div class="ctl"><label>De <input type="text" data-s="a" value="kitten" maxlength="7" style="width:110px"></label><label>a <input type="text" data-s="b" value="sitting" maxlength="7" style="width:110px"></label></div>`,
      frames() { const n = a.length, m = b.length, T = Array.from({ length: n + 1 }, (_, i) => Array.from({ length: m + 1 }, (_, j) => i === 0 ? j : j === 0 ? i : null)), F = [], cw = 46, ch = 28, x0 = 360 - (m + 2) * cw / 2;
        const pic = (ci, cj, path, t, mm) => { let o = ''; for (let j = 0; j <= m; j++) o += `<text text-anchor="middle" x="${x0 + (j + 1.5) * cw}" y="20">${j ? esc(b[j - 1]) : '∅'}</text>`;
          for (let i = 0; i <= n; i++) { o += `<text text-anchor="middle" x="${x0 + cw / 2}" y="${48 + i * ch}">${i ? esc(a[i - 1]) : '∅'}</text>`; for (let j = 0; j <= m; j++) { const cur = i === ci && j === cj, src = ci !== null && ((i === ci - 1 && j === cj) || (i === ci && j === cj - 1) || (i === ci - 1 && j === cj - 1)), onp = path && path.some(p => p[0] === i && p[1] === j);
            o += `<rect class="dp${cur || onp ? ' cur' : src ? ' src' : ''}" x="${x0 + (j + 1) * cw + 2}" y="${30 + i * ch}" width="${cw - 4}" height="${ch - 4}" rx="5"/><text text-anchor="middle" x="${x0 + (j + 1.5) * cw}" y="${47 + i * ch}">${T[i][j] === null ? '' : T[i][j]}</text>`; } } F.push({ svg: o, t, m: mm }); };
        pic(null, null, null, `Convierte "${a}" en "${b}" con la menor cantidad de ediciones de una letra`, 'Una edición es insertar, borrar o reemplazar una letra. La fila de arriba y la columna izquierda son fáciles: convertir nada en "sit" toma tres inserciones. Todas las demás celdas se calculan a partir de tres vecinas que ya están a la vista.');
        for (let i = 1; i <= n; i++) for (let j = 1; j <= m; j++) { const same = a[i - 1] === b[j - 1], d = T[i - 1][j - 1] + (same ? 0 : 1), up = T[i - 1][j] + 1, lf = T[i][j - 1] + 1; T[i][j] = Math.min(d, up, lf);
          pic(i, j, null, `"${a.slice(0, i)}" → "${b.slice(0, j)}" cuesta ${T[i][j]}`, same ? `Las letras coinciden (${esc(a[i - 1])}), así que copia la vecina diagonal sin costo.` : `Las letras son distintas. La más barata entre: reemplazar (diagonal ${T[i - 1][j - 1]} + 1), borrar (arriba ${T[i - 1][j]} + 1), insertar (izquierda ${T[i][j - 1]} + 1).`); }
        const path = []; let i = n, j = m; while (i > 0 || j > 0) { path.push([i, j]); if (i > 0 && j > 0 && T[i][j] === T[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)) { i--; j--; } else if (i > 0 && T[i][j] === T[i - 1][j] + 1) i--; else j--; } path.push([0, 0]);
        pic(null, null, path, `Respuesta: ${T[n][m]} ${T[n][m] === 1 ? 'edición' : 'ediciones'}`, `La celda de abajo a la derecha es la respuesta, y el rastro resaltado de vuelta hasta la esquina es la lista real de ediciones. La tabla tiene ${n} × ${m} celdas y cada una costó un trabajo constante: O(n·m). Así eligen sus sugerencias los correctores ortográficos, así alinea dos archivos <code>git diff</code>, y así se comparan secuencias de ADN. Es programación dinámica: cada celda reutiliza respuestas de problemas más pequeños.`);
        return F; } });
    el.querySelectorAll('[data-s]').forEach(inp => inp.addEventListener('input', () => { const v = inp.value.toLowerCase().replace(/[^a-z]/g, '').slice(0, 7) || 'a'; if (inp.dataset.s === 'a') a = v; else b = v; st.reset(); }));
    return st.stop;
  };

  // ---- greedy interval scheduling -------------------------------------------
  D.intervals = el => stepper(el, { hd: 'Voraz (greedy): la mayor cantidad de reuniones en una sala', vb: [720, 236], label: 'Ocho solicitudes de reunión dibujadas como barras sobre una línea de tiempo', ms: 1800, frames() {
    const M = [['A', 0, 9], ['B', 1, 3], ['C', 2, 5], ['D', 4, 7], ['E', 6, 9], ['F', 8, 10], ['G', 5, 8], ['H', 9, 12]], F = [], took = [], skip = []; let end = -1;
    const pic = (cur, t, m) => { let o = ''; for (let h = 0; h <= 12; h++) o += `<line class="tick" x1="${70 + h * 50}" y1="14" x2="${70 + h * 50}" y2="212"/><text class="sub" text-anchor="middle" x="${70 + h * 50}" y="228">${h + 8}:00</text>`;
      M.forEach((q, k) => { o += `<rect class="iv${took.includes(q[0]) ? ' take' : skip.includes(q[0]) ? ' skip' : ''}${cur === q[0] ? ' cur' : ''}" x="${70 + q[1] * 50}" y="${18 + k * 24}" width="${(q[2] - q[1]) * 50}" height="19" rx="6"/><text x="${52}" y="${32 + k * 24}">${q[0]}</text>`; });
      if (end >= 0) o += `<line class="edge on" x1="${70 + end * 50}" y1="10" x2="${70 + end * 50}" y2="214"/>`; F.push({ svg: o, t, m }); };
    pic(null, 'Ocho solicitudes para una sola sala. Acepta tantas como puedas', 'Probar todas las combinaciones significa 256 posibilidades para ocho reuniones y más de un millón para veinte. Hay una regla que acierta en una sola pasada.');
    M.slice().sort((x, y) => x[2] - y[2]).forEach(q => { if (q[1] >= end) { took.push(q[0]); end = q[2]; pic(q[0], `${q[0]} es la que termina antes entre las que quedan: aceptar`, `La sala queda ocupada hasta las ${end + 8}:00. Elegir lo que libera la sala más pronto deja la mayor cantidad de tiempo para las demás.`); } else { skip.push(q[0]); pic(q[0], `${q[0]} empieza antes de que la sala quede libre: rechazar`, 'Se superpone con una reunión ya aceptada.'); } });
    pic(null, `Aceptadas ${took.length}: ${took.join(', ')}`, 'Ordenar por hora de fin, y luego una pasada: O(n log n). Empezar en cambio por la solicitud más temprana habría aceptado A, que bloquea la sala toda la mañana y deja lugar para solo dos reuniones. Los métodos voraces son rápidos y simples, y son correctos solo cuando alguien demostró la regla. Dar cambio con monedas de valores raros es el caso clásico en el que la regla voraz falla.');
    return F; } }).stop;

  // ---- nearest neighbours -------------------------------------------------------
  D.knn = el => {
    const pts = [], names = ['preguntas de reembolsos', 'preguntas de entregas', 'problemas de acceso', 'preguntas de facturación'], cen = [[150, 70], [470, 60], [210, 185], [560, 180]]; let sd = 11; const rnd = () => { sd = (sd * 1103515245 + 12345) % 2147483648; return sd / 2147483648; };
    cen.forEach((c, g) => { for (let k = 0; k < 11; k++) pts.push([c[0] + (rnd() - 0.5) * 190, c[1] + (rnd() - 0.5) * 100, g]); });
    let q = [300, 120], idx = false; const CS = 100;
    el.innerHTML = `<div class="hd">Vecinos más cercanos: encontrar cosas que significan algo parecido</div><div class="scroll"><svg class="dg" viewBox="0 0 720 250" role="img" aria-label="Cuarenta y cuatro puntos en cuatro grupos; al hacer clic se ubica una pregunta y se encuentran los tres puntos más cercanos" style="cursor:crosshair"></svg></div><div class="cap" aria-live="polite"></div>
      <div class="ctl"><label><input type="checkbox" data-idx> Usar un índice (búsqueda aproximada)</label><output></output></div>`;
    const svg = el.querySelector('svg'), cap = el.querySelector('.cap'), out = el.querySelector('output');
    const d2 = p => (p[0] - q[0]) ** 2 + (p[1] - q[1]) ** 2;
    function draw() { const cx = Math.floor(q[0] / CS), cy = Math.floor(q[1] / CS), inCell = p => Math.abs(Math.floor(p[0] / CS) - cx) <= 1 && Math.abs(Math.floor(p[1] / CS) - cy) <= 1;
      const cand = idx ? pts.filter(inCell) : pts, best = cand.slice().sort((x, y) => d2(x) - d2(y)).slice(0, 3), truth = pts.slice().sort((x, y) => d2(x) - d2(y)).slice(0, 3), missed = truth.filter(p => !best.includes(p)).length;
      let o = ''; if (idx) { for (let gx = 0; gx < 8; gx++) for (let gy = 0; gy < 3; gy++) o += `<rect class="cell${Math.abs(gx - cx) <= 1 && Math.abs(gy - cy) <= 1 ? ' in' : ''}" x="${gx * CS}" y="${gy * CS}" width="${CS}" height="${CS}"/>`; }
      best.forEach(p => { o += ln(q[0], q[1], p[0], p[1], true); });
      pts.forEach(p => { o += `<circle class="kdot${best.includes(p) ? ' mv' : ''}${idx && !inCell(p) ? ' off' : ''}" style="fill:${PAL[p[2]]}" cx="${p[0]}" cy="${p[1]}" r="6"/>`; });
      cen.forEach((c, g) => { o += `<text class="sub halo" text-anchor="middle" x="${c[0]}" y="${g < 2 ? 13 : 245}">${names[g]}</text>`; });
      o += `<circle class="qpt" cx="${q[0]}" cy="${q[1]}" r="9"/><text class="sub halo" x="${q[0] + 13}" y="${q[1] - 10}">pregunta nueva</text>`;
      svg.innerHTML = o; const votes = best.map(p => p[2]), top = votes.sort((x, y) => votes.filter(v => v === y).length - votes.filter(v => v === x).length)[0];
      cap.innerHTML = idx ? `<b>Índice: se comparó con ${cand.length} de ${pts.length} elementos${missed ? ', y se le escapó ' + missed + ' vecino' + (missed > 1 ? 's reales' : ' real') : ''}</b>El espacio se corta en regiones de antemano y solo se busca en las regiones cercanas a la pregunta. ${missed ? 'Había un elemento más cercano justo al otro lado del borde de una región. Eso significa "aproximada": cambias un poco de exactitud por muchísima velocidad.' : 'La misma respuesta que la búsqueda completa, por una fracción del trabajo.'} Los índices reales (HNSW, IVF) aplican esta idea en cientos de dimensiones y buscan entre millones de elementos en milisegundos.`
        : `<b>Búsqueda completa: se comparó con los ${pts.length} elementos. Los más cercanos son sobre todo ${best.length ? names[top] : '—'}</b>Cada punto es un documento convertido en números (un embedding), de modo que los significados parecidos quedan cerca. Encontrar los puntos más cercanos es como funcionan la búsqueda semántica, las recomendaciones y la recuperación de contexto para las respuestas de una IA. Revisar todos los elementos es exacto y O(n) por pregunta: está bien para diez mil elementos, es demasiado lento para diez millones. Haz clic en cualquier lugar para mover la pregunta.`;
      out.textContent = `${cand.length} cálculos de distancia`; }
    svg.addEventListener('click', ev => { const r = svg.getBoundingClientRect(); if (!r.width || ev.clientX === undefined) return; q = [(ev.clientX - r.left) * 720 / r.width, (ev.clientY - r.top) * 250 / r.height]; draw(); });
    el.querySelector('[data-idx]').addEventListener('change', ev => { idx = ev.target.checked; draw(); });
    draw();
  };

  // ---- Merkle tree ----------------------------------------------------------
  D.merkle = el => {
    const ver = [1, 1, 1, 1, 1, 1, 1, 1]; let hot = [], timer = null, msg = null;
    const hx = s2 => ('000' + (hash(s2, 5381) % 65536).toString(16)).slice(-4);
    el.innerHTML = `<div class="hd">Árbol de Merkle: una sola huella para toda una pila de datos</div><div class="scroll"><svg class="dg" viewBox="0 0 720 240" role="img" aria-label="Ocho bloques de datos abajo, con huellas que se combinan de a pares hasta llegar a una sola raíz" style="cursor:pointer"></svg></div><div class="cap" aria-live="polite"></div>
      <div class="ctl"><span>Haz clic en cualquier bloque de abajo para cambiar su contenido.</span><output></output></div>`;
    const svg = el.querySelector('svg'), cap = el.querySelector('.cap'), out = el.querySelector('output');
    function levels() { const L = [ver.map((v, k) => hx('block' + k + 'v' + v))]; while (L[L.length - 1].length > 1) { const p = L[L.length - 1]; L.push(p.filter((_, k) => k % 2 === 0).map((h, k) => hx(h + p[2 * k + 1]))); } return L; }
    function draw() { const L = levels(); let o = '', k = ''; const X = (lv, i) => 45 + (i + 0.5) * (630 / L[lv].length), Y = lv => 200 - lv * 52;
      L.forEach((row, lv) => row.forEach((h, i) => { if (lv < L.length - 1) k += ln(X(lv, i), Y(lv) - 16, X(lv + 1, i >> 1), Y(lv + 1) + 16, hot.some(q => q[0] === lv && q[1] === i)); o += `<g data-b="${lv === 0 ? i : ''}">${box(X(lv, i) - 34, Y(lv) - 16, 68, 32, h, hot.some(q => q[0] === lv && q[1] === i), lv === 0 ? 'bloque ' + (i + 1) : lv === L.length - 1 ? 'raíz' : null)}</g>`; }));
      svg.innerHTML = k + o; out.textContent = `raíz ${L[L.length - 1][0]}`;
      cap.innerHTML = msg || '<b>Ocho bloques de datos, una sola huella raíz</b>A cada bloque se le calcula un hash: una huella corta. Las huellas se combinan con hash de a pares, y esas otra vez, hasta que queda una sola. Si dos copias de los datos tienen la misma raíz, todos los bloques son idénticos, y comparaste 4 caracteres en lugar de gigabytes.'; }
    svg.addEventListener('click', ev => { const g = ev.target.closest && ev.target.closest('g[data-b]'); if (!g || g.dataset.b === '') return; const i = +g.dataset.b; ver[i]++; clearInterval(timer); let lv = 0; hot = [[0, i]];
      msg = `<b>El bloque ${i + 1} cambió, así que cambió su huella</b>Ahora mira cómo el cambio viaja hacia arriba.`; draw();
      timer = setInterval(() => { lv++; hot.push([lv, i >> lv]); if (lv >= 3) { clearInterval(timer); msg = `<b>La raíz es distinta: algo cambió</b>Solo se recalcularon 4 de las 15 huellas, una por nivel: O(log n). Para encontrar <em>qué</em> bloque difiere entre dos copias, compara los hijos desde la raíz hacia abajo y sigue el lado que difiere: otra vez unos log n pasos. Git usa esto para saber qué cambió entre commits, los gestores de paquetes para verificar descargas, y las blockchains para demostrar que una transacción está en un bloque.`; } draw(); }, 700); });
    draw(); return () => clearInterval(timer);
  };

  // ---- the chooser ----------------------------------------------------------
  const PICK = window.PATH_PICKS = [
    ['Buscar algo por su clave exacta', 'Tabla hash', 'O(1) en promedio', 'El tiempo de búsqueda no crece con los datos.', 'No tiene orden: no puede responder "todo lo que está entre A y F".', 'hash'],
    ['Encontrar un valor o un umbral en datos ordenados', 'Búsqueda binaria', 'O(log n)', 'Cada paso descarta la mitad de lo que queda.', 'Los datos ya tienen que estar ordenados.', 'search'],
    ['Mantener datos ordenados mientras cambian; consultar rangos', 'Árbol balanceado (índice B-tree)', 'O(log n)', 'Insertar, buscar y "el siguiente mayor" siguen siendo rápidos.', 'Más lento que una tabla hash para búsquedas exactas simples.', 'structures'],
    ['Obtener siempre lo más urgente, o los k mayores', 'Heap (cola de prioridad)', 'O(log n) por actualización', 'El mejor elemento siempre está arriba.', 'No puede buscar rápido un elemento cualquiera.', 'graphs'],
    ['Autocompletar, o cualquier cosa por prefijo', 'Trie', 'O(largo del prefijo)', 'La velocidad depende de lo que se escribió, no de cuántas palabras existen.', 'Usa más memoria que una lista simple de palabras.', 'strings'],
    ['Medir qué tan distintos son dos textos', 'Distancia de edición (programación dinámica)', 'O(n·m)', 'Da la menor cantidad de ediciones y también las ediciones.', 'Demasiado lenta para comparar contra millones de cadenas una por una.', 'strings'],
    ['El mejor tramo de una secuencia, o "los últimos N minutos"', 'Ventana deslizante', 'O(n)', 'Cada elemento entra y sale de la ventana una sola vez.', 'Necesita una regla que diga cuándo la ventana debe achicarse.', 'window'],
    ['La menor cantidad de pasos de A a B', 'Búsqueda en anchura', 'O(V + E)', 'Explora en anillos, así que la primera llegada es la más corta.', 'Ignora los costos: todos los pasos cuentan igual.', 'paths'],
    ['La ruta más barata cuando los pasos tienen costos distintos', 'Dijkstra (A* con una pista)', 'O((V + E) log V)', 'Siempre extiende la ruta más barata conocida.', 'Los costos no pueden ser negativos.', 'paths'],
    ['¿Estos dos están conectados, mientras siguen llegando vínculos?', 'Union-find', 'casi O(1) por operación', 'Une grupos sin tener que volver a buscar nunca.', 'No puede volver a dividir un grupo.', 'sets'],
    ['Conectar todo al menor costo total', 'Árbol de expansión mínima', 'O(E log E)', 'Está demostrado que tomar primero el enlace seguro más barato es óptimo.', 'No da las rutas más cortas entre pares.', 'sets'],
    ['Poner tareas en un orden que respete las dependencias', 'Ordenamiento topológico', 'O(V + E)', 'Además detecta dependencias circulares.', 'Solo funciona cuando no hay ciclos.', 'order'],
    ['Elegir la mayor cantidad de cosas que no se superponen', 'Método voraz por fin más temprano', 'O(n log n)', 'Un ordenamiento y una pasada.', 'Las reglas voraces solo son seguras cuando están demostradas para ese problema.', 'order'],
    ['Cumplir un conjunto de reglas probando posibilidades', 'Backtracking (o un solver de restricciones)', 'exponencial en el peor caso', 'Abandona un camino equivocado apenas se rompe una regla.', 'Igual puede explotar en problemas grandes y con pocas restricciones.', 'order'],
    ['El mismo subproblema vuelve a aparecer una y otra vez', 'Programación dinámica (memoización)', 'la cantidad de subproblemas distintos', 'Cada subproblema se resuelve una vez y se recuerda.', 'Necesita memoria para la tabla.', 'patterns'],
    ['"¿Ya vi esto antes?" con muy poca memoria', 'Filtro de Bloom', 'O(k) hashes, unos pocos bits por elemento', 'Nunca da un falso "no".', 'Una tasa pequeña de falsos "sí"; no se puede quitar nada.', 'scale'],
    ['Repartir datos entre servidores que entran y salen', 'Hashing consistente', 'O(log n) para ubicar una clave', 'Un cambio de servidor mueve solo las claves de sus vecinos.', 'Necesita muchos puntos virtuales por servidor para balancear la carga.', 'scale'],
    ['Detectar qué cambió en un conjunto de datos grande', 'Árbol de Merkle', 'O(log n) por cambio', 'Una sola huella raíz representa todo.', 'Cada escritura actualiza un camino de huellas.', 'scale'],
    ['Encontrar cosas con significado parecido', 'Índice vectorial (vecinos más cercanos)', 'cerca de O(log n), aproximado', 'Busca entre millones de embeddings en milisegundos.', 'Aproximado: se le puede escapar un vecino real.', 'scale'],
    ['Evitar que una caché crezca sin límite', 'Caché LRU', 'O(1)', 'Expulsa lo que lleva más tiempo sin usarse.', 'No encaja bien cuando se piden elementos viejos al azar.', 'aitdd']
  ];
  D.chooser = el => {
    let i = 0, all = false;
    el.innerHTML = `<div class="hd">¿Qué necesitas hacer?</div><div class="chips">${PICK.map((p, k) => `<button class="btn chip" data-k="${k}">${esc(p[0])}</button>`).join('')}</div><div class="pickcard" aria-live="polite"></div>
      <div class="ctl"><button class="btn" data-a="all">Mostrar todo el mapa como tabla</button></div><div class="tablewrap" data-t hidden><table class="plan"><tr><th>Cuando necesitas…</th><th>Elige</th><th>Costo</th><th>Cuidado</th></tr>${PICK.map(p => `<tr><td>${esc(p[0])}</td><td><b>${esc(p[1])}</b></td><td class="mono">${esc(p[2])}</td><td>${esc(p[4])}</td></tr>`).join('')}</table></div>`;
    const card = el.querySelector('.pickcard');
    function draw() { const p = PICK[i]; el.querySelectorAll('[data-k]').forEach((b, k) => b.setAttribute('aria-pressed', k === i));
      card.innerHTML = `<div><span class="eyebrow">Elige</span><b class="pk">${esc(p[1])}</b><span class="mono">${esc(p[2])}</span></div><div><span class="eyebrow">Por qué encaja</span><p>${esc(p[3])}</p></div><div><span class="eyebrow">Cuidado</span><p>${esc(p[4])}</p></div>
        <div><span class="eyebrow">Dile al agente</span><p>"Para esto usa${esc(/^[AEIOU]/.test(p[1]) && !/^Union/.test(p[1]) ? ':' : ':')} ${esc(p[1].toLowerCase().replace(/ \(.*\)/, ''))}. Su costo debe seguir siendo ${esc(p[2])} a medida que crecen los datos; agrega una prueba que falle si no es así."</p></div>
        <a href="#" data-jump="l-${p[5]}">Verlo animado →</a>`; }
    el.addEventListener('click', ev => { const b = ev.target.closest('button'); if (!b) return; if (b.dataset.k) { i = +b.dataset.k; draw(); } if (b.dataset.a === 'all') { all = !all; el.querySelector('[data-t]').hidden = !all; b.textContent = all ? 'Ocultar la tabla' : 'Mostrar todo el mapa como tabla'; } });
    draw();
  };
})();
