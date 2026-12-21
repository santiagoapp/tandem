// Algorithm and delivery visuals: data-structure lab, sorting, sliding window, grid search,
// Dijkstra, test-first kits that really run, the verified loop, branches, deploy strategies.
(function () {
  const D = window.PATH_DEMOS, flow = window.PATH_FLOW, V = window.PATH_VIS;
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const n = (id, x, y, label, sub, w) => ({ id, x, y, label, sub, w: w || 124 });
  const e = (from, to, label, extra) => Object.assign({ id: from + '-' + to, from, to, label }, extra || {});
  const s = (title, text, nodes, edges, log, show) => ({ title, text, nodes, edges, log, show });
  const box = (x, y, w, h, t, on, sub) => `<rect class="box${on ? ' on' : ''}" x="${x}" y="${y}" width="${w}" height="${h}" rx="7"/><text text-anchor="middle" x="${x + w / 2}" y="${y + h / 2 + (sub ? -1 : 4)}">${esc(t)}</text>${sub ? `<text class="sub" text-anchor="middle" x="${x + w / 2}" y="${y + h / 2 + 12}">${esc(sub)}</text>` : ''}`;
  const ln = (x1, y1, x2, y2, on) => `<line class="edge${on ? ' on' : ''}" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}"/>`;
  // plays a list of frames; the last frame is the settled state
  function player(draw, ms) {
    let t = null;
    return { run(frames) { clearInterval(t); let i = 0; draw(frames[0]); if (frames.length < 2) return; t = setInterval(() => { i++; draw(frames[i]); if (i >= frames.length - 1) clearInterval(t); }, ms || 600); }, stop() { clearInterval(t); } };
  }

  // ---- data structure lab ---------------------------------------------------
  D.dsLab = el => {
    const bstFrom = vals => { let r = null; vals.forEach(v => { r = ins(r, v); }); return r; };
    function ins(t, v) { if (!t) return { v, l: null, r: null }; if (v < t.v) t.l = ins(t.l, v); else if (v > t.v) t.r = ins(t.r, v); return t; }
    const S = { arr: [4, 8, 15, 16, 23], stack: [3, 7], queue: [5, 2, 9], list: [12, 7, 30], bst: bstFrom([50, 30, 70, 20, 40, 60]), heap: [2, 5, 3, 9, 8] };
    const T = [
      { id: 'arr', name: 'Arreglo', ops: [['read', 'Leer índice'], ['insert', 'Insertar en índice'], ['append', 'Agregar al final'], ['remove', 'Quitar índice']], idx: true,
        uses: 'Se usa para: casi todo. Listas de filas, pixeles, los caracteres de una cadena. Leer por posición es instantáneo; insertar en cualquier lugar que no sea el final obliga a mover todo lo que viene después.', cost: 'leer O(1) · agregar al final O(1) · insertar o quitar en el medio O(n)' },
      { id: 'stack', name: 'Pila', ops: [['push', 'Apilar (push)'], ['pop', 'Desapilar (pop)'], ['peek', 'Ver el tope (peek)']],
        uses: 'Se usa para: el historial de deshacer, el botón de retroceso, la pila de llamadas de todo programa en ejecución, comprobar que los paréntesis cierran. El último en entrar es el primero en salir.', cost: 'push O(1) · pop O(1) · peek O(1)' },
      { id: 'queue', name: 'Cola', ops: [['enq', 'Encolar'], ['deq', 'Desencolar']],
        uses: 'Se usa para: trabajos en segundo plano, colas de impresión, solicitudes que esperan a un servidor, búsqueda en anchura. El primero en entrar es el primero en salir, así que nadie espera para siempre.', cost: 'encolar O(1) · desencolar O(1)' },
      { id: 'list', name: 'Lista enlazada', ops: [['addh', 'Agregar a la cabeza'], ['find', 'Buscar valor'], ['del', 'Quitar valor']],
        uses: 'Se usa para: el interior de las colas y de las cachés LRU, y donde sea que insertes y quites en los extremos todo el tiempo. Cada nodo solo conoce al siguiente, así que no se puede saltar a la posición 5.', cost: 'agregar a la cabeza O(1) · buscar O(n) · quitar una vez encontrado O(1)' },
      { id: 'bst', name: 'Árbol de búsqueda', ops: [['tins', 'Insertar'], ['tfind', 'Buscar'], ['walk', 'Recorrer en orden'], ['stick', 'Insertar 1 a 5 en orden'], ['bal', 'Reiniciar']],
        uses: 'Se usa para: índices de bases de datos (como árboles B), mapas ordenados, autocompletado. Lo menor va a la izquierda y lo mayor a la derecha, así que cada comparación descarta la mitad del árbol, siempre que el árbol se mantenga frondoso.', cost: 'buscar, insertar O(log n) si está balanceado · O(n) si degenera en un palo' },
      { id: 'heap', name: 'Heap', ops: [['hins', 'Insertar'], ['hpop', 'Sacar el menor']],
        uses: 'Se usa para: colas de prioridad, planificadores, "los 10 mejores de un millón", el camino más corto de Dijkstra. El elemento menor siempre está arriba, y el árbol vive dentro de un arreglo común.', cost: 'ver el menor O(1) · insertar O(log n) · sacar el menor O(log n)' }
    ];
    let tab = 0;
    el.innerHTML = `<div class="hd">Laboratorio de estructuras de datos</div><div class="ctl seg">${T.map((t, k) => `<button class="btn" data-tab="${k}">${t.name}</button>`).join('')}</div>
      <div class="scroll"><svg class="dg" viewBox="0 0 720 236" role="img" aria-label="Dibujo de la estructura de datos seleccionada"></svg></div>
      <div class="cap" aria-live="polite"></div>
      <div class="ctl"><label>Valor <input type="number" data-v value="42" style="width:76px"></label><label data-il>Índice <input type="number" data-i value="1" min="0" style="width:60px"></label><span data-ops class="ctl"></span></div>
      <p class="uses"></p>`;
    const svg = el.querySelector('svg'), cap = el.querySelector('.cap');
    const copy = o => JSON.parse(JSON.stringify(o));
    const R = {
      arr(a, h) { let o = ''; for (let i = 0; i < 8; i++) { const x = 44 + i * 80; o += a[i] === undefined || a[i] === null ? `<rect class="frame" x="${x}" y="80" width="70" height="50" rx="7"/>` : box(x, 80, 70, 50, a[i], h.on && h.on.includes(i)); o += `<text class="sub" text-anchor="middle" x="${x + 35}" y="150">[${i}]</text>`; } return o + `<text class="sub" x="44" y="66">un solo bloque de memoria, 8 casillas</text>`; },
      stack(a, h) { let o = `<text class="sub" text-anchor="middle" x="360" y="228">fondo</text>`; a.forEach((v, i) => { o += box(300, 180 - i * 34, 120, 30, v, h.on && h.on.includes(i)); }); if (a.length) o += `<text class="sub" x="432" y="${200 - (a.length - 1) * 34}">← tope: el único elemento que puedes tocar</text>`; return o; },
      queue(a, h) { let o = ''; a.forEach((v, i) => { o += box(60 + i * 78, 90, 70, 50, v, h.on && h.on.includes(i)); }); if (a.length) o += `<text class="sub" text-anchor="middle" x="95" y="160">frente: sale primero</text><text class="sub" text-anchor="middle" x="${95 + (a.length - 1) * 78}" y="78">final: aquí se entra</text>`; return o + `<defs><marker id="qa" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path class="mk" d="M0 0L10 5L0 10z"/></marker></defs><line class="edge" x1="690" y1="115" x2="${70 + a.length * 78}" y2="115" marker-end="url(#qa)"/>`; },
      list(a, h) { let o = `<defs><marker id="la" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path class="mk" d="M0 0L10 5L0 10z"/></marker></defs><text class="sub" x="30" y="78">cabeza</text>`; a.forEach((v, i) => { const x = 30 + i * 112; o += box(x, 90, 72, 46, v, h.on && h.on.includes(i), 'sig. →'); o += `<line class="edge" x1="${x + 72}" y1="113" x2="${x + 105}" y2="113" marker-end="url(#la)"/>`; }); return o + `<text class="sub" x="${36 + a.length * 112}" y="117">null</text>`; },
      bst(t, h) { let o = '', k = ''; (function go(nd, lo, hi, d, px, py) { if (!nd) return; const x = (lo + hi) / 2, y = 22 + d * 46; if (px !== null) k += ln(px, py + 13, x, y - 13, h.on && h.on.includes(nd.v)); o += box(x - 22, y - 14, 44, 28, nd.v, h.on && h.on.includes(nd.v)); go(nd.l, lo, x, d + 1, x, y); go(nd.r, x, hi, d + 1, x, y); })(t, 10, 710, 0, null, null); return k + o; },
      heap(a, h) { let o = '', k = ''; const pos = i => { const d = Math.floor(Math.log2(i + 1)), c = i - (2 ** d - 1), wd = 480 / 2 ** d; return [120 + wd * (c + 0.5), 24 + d * 48]; };
        a.forEach((v, i) => { const [x, y] = pos(i); if (i) { const [px, py] = pos((i - 1) >> 1); k += ln(px, py + 13, x, y - 13, false); } o += box(x - 22, y - 14, 44, 28, v, h.on && h.on.includes(i)); });
        a.forEach((v, i) => { o += box(150 + i * 60, 184, 54, 30, v, h.on && h.on.includes(i)); o += `<text class="sub" text-anchor="middle" x="${177 + i * 60}" y="230">${i}</text>`; });
        return k + o + `<text class="sub" x="150" y="174">el mismo heap, guardado como arreglo</text>`; }
    };
    const P = player(f => { svg.innerHTML = R[T[tab].id](f.s, f.h || {}); cap.innerHTML = `<b>${esc(f.t)}</b>${f.m || ''}`; }, 650);
    const fr = (st, on, t, m) => ({ s: copy(st), h: { on }, t, m });
    function depth(t) { return t ? 1 + Math.max(depth(t.l), depth(t.r)) : 0; }
    function act(op) {
      const v = +el.querySelector('[data-v]').value || 0, ix = Math.max(0, +el.querySelector('[data-i]').value || 0), F = [];
      const a = S.arr, st = S.stack, q = S.queue, L = S.list, h = S.heap;
      if (op === 'read') { if (ix >= a.length) F.push(fr(a, [], 'No hay nada ahí', `El índice ${ix} está más allá del final. En la mayoría de los lenguajes esto es un error; en C es un agujero de seguridad.`)); else F.push(fr(a, [ix], `arr[${ix}] es ${a[ix]}`, 'La computadora salta directo a inicio + índice × tamaño. Un solo paso, tenga el arreglo 5 elementos o 5 millones. Eso es O(1).')); }
      if (op === 'append') { if (a.length >= 8) F.push(fr(a, [], 'Lleno', 'Un arreglo real reservaría ahora un bloque más grande y copiaría todo, y por eso agregar al final es O(1) "casi siempre".')); else { a.push(v); F.push(fr(a, [a.length - 1], `Se agregó ${v} al final`, 'El final está libre, así que nada se mueve. O(1).')); } }
      if (op === 'insert') { if (a.length >= 8) F.push(fr(a, [], 'Lleno', 'No queda ninguna casilla libre. Quita algo primero.')); else { const at = Math.min(ix, a.length); a.push(null); for (let j = a.length - 1; j > at; j--) { a[j] = a[j - 1]; a[j - 1] = null; F.push(fr(a, [j], `Hacer lugar: desplazar hacia [${j}]`, 'Todo lo que está después del hueco se mueve un lugar a la derecha, de a un elemento.')); } a[at] = v; F.push(fr(a, [at], `Se insertó ${v} en [${at}]. Movimientos: ${a.length - 1 - at}`, 'Inserta al frente de un millón de elementos y se mueve un millón de elementos. Eso es O(n), y por eso "insertar en la posición 0 dentro de un bucle" es un bug clásico de lentitud.')); } }
      if (op === 'remove') { if (ix >= a.length) F.push(fr(a, [], 'No hay nada ahí', 'Índice fuera de rango.')); else { const moves = a.length - 1 - ix; a[ix] = null; F.push(fr(a, [ix], `Se quitó [${ix}]`, 'Eso deja un hueco.')); for (let j = ix; j < a.length - 1; j++) { a[j] = a[j + 1]; a[j + 1] = null; F.push(fr(a, [j], `Cerrar el hueco: desplazar hacia [${j}]`, '')); } a.pop(); F.push(fr(a, [], `Listo. Movimientos: ${moves}`, 'Quitar del final no cuesta nada. Quitar del frente mueve todo. O(n).')); } }
      if (op === 'push') { if (st.length >= 6) F.push(fr(st, [], 'Desbordamiento de pila (stack overflow)', 'Una pila de llamadas real también tiene un límite. Una recursión sin freno lo alcanza, y de ahí viene el nombre del famoso error.')); else { st.push(v); F.push(fr(st, [st.length - 1], `Se apiló ${v}`, 'Los elementos nuevos siempre van arriba. O(1).')); } }
      if (op === 'pop') { if (!st.length) F.push(fr(st, [], 'Vacía', 'Desapilar de una pila vacía es un error. El buen código lo comprueba antes.')); else { F.push(fr(st, [st.length - 1], `Pop saca ${st[st.length - 1]}`, 'Solo puede salir el tope: el último en entrar es el primero en salir.')); st.pop(); F.push(fr(st, [], 'Desapilado', 'Así funciona exactamente deshacer: cada acción se apila, y Ctrl+Z desapila la más reciente.')); } }
      if (op === 'peek') F.push(fr(st, st.length ? [st.length - 1] : [], st.length ? `El tope es ${st[st.length - 1]}` : 'Vacía', 'Peek mira sin quitar.'));
      if (op === 'enq') { if (q.length >= 8) F.push(fr(q, [], 'La cola está llena', 'Una cola con límite le pone freno a quien produce el trabajo. Es una ventaja, no un defecto: se llama contrapresión (backpressure).')); else { q.push(v); F.push(fr(q, [q.length - 1], `${v} entra por el final`, 'O(1). Va a esperar su turno.')); } }
      if (op === 'deq') { if (!q.length) F.push(fr(q, [], 'Vacía', 'Un worker que le pide trabajo a una cola vacía simplemente espera.')); else { F.push(fr(q, [0], `Se atiende a ${q[0]}`, 'El que más esperó pasa primero: el primero en entrar es el primero en salir.')); q.shift(); F.push(fr(q, [], 'Desencolado', 'Todos avanzan un lugar. Una cola de trabajos hace esto todo el día: las solicitudes web encolan trabajo y los workers lo desencolan.')); } }
      if (op === 'addh') { if (L.length >= 6) F.push(fr(L, [], 'Suficientes nodos para esta pantalla', 'Quita uno primero.')); else { L.unshift(v); F.push(fr(L, [0], `${v} es la nueva cabeza`, 'Crea un nodo, apúntalo a la cabeza anterior y mueve la etiqueta de cabeza. Dos cambios de puntero, ningún desplazamiento. O(1). Compáralo con insertar al frente de un arreglo.')); } }
      if (op === 'find' || op === 'del') { let hit = -1; for (let i = 0; i < L.length; i++) { F.push(fr(L, [i], `¿${L[i]} es igual a ${v}?`, i === 0 ? 'Una lista no tiene índice. Empiezas en la cabeza y sigues las flechas.' : 'Sigue la flecha hasta el nodo siguiente.')); if (L[i] === v) { hit = i; break; } }
        if (hit < 0) F.push(fr(L, [], `${v} no está en la lista`, `Hubo que revisar los ${L.length} nodos para estar seguros. O(n).`)); else if (op === 'find') F.push(fr(L, [hit], `Encontrado tras ${hit + 1} paso${hit ? 's' : ''}`, 'En el peor caso recorres la lista entera. O(n).')); else { L.splice(hit, 1); F.push(fr(L, [], `Se desenlazó ${v}`, 'Quitar es un solo cambio de puntero: el nodo anterior ahora apunta al que le sigue. Lo caro fue encontrarlo.')); } }
      if (op === 'tins' || op === 'tfind') { const path = []; let t = S.bst, found = false; while (t) { path.push(t.v); if (v === t.v) { found = true; break; } F.push(fr(S.bst, path.slice(), `${v} ${v < t.v ? '<' : '>'} ${t.v}: ve a la ${v < t.v ? 'izquierda' : 'derecha'}`, 'Una comparación, y la mitad de lo que queda está descartada.')); t = v < t.v ? t.l : t.r; }
        if (op === 'tfind') F.push(fr(S.bst, found ? path : [], found ? `Se encontró ${v} en ${path.length} paso${path.length > 1 ? 's' : ''}` : `${v} no está en el árbol`, `Niveles que tiene el árbol: ${depth(S.bst)}. Ese es el máximo de comparaciones que necesita cualquier búsqueda.`));
        else if (found) F.push(fr(S.bst, path, `${v} ya está ahí`, 'Un árbol de búsqueda usado como conjunto ignora los duplicados.'));
        else if (path.length >= 5) F.push(fr(S.bst, path, 'Esta rama tiene cinco niveles de profundidad', 'Mira la forma. Si se convirtió en un palo, cada búsqueda lo recorre entero. Presiona Reiniciar e inserta en un orden mezclado.'));
        else { S.bst = ins(S.bst, v); F.push(fr(S.bst, path.concat(v), `Se insertó ${v} como hoja nueva`, `Costó ${path.length} ${path.length === 1 ? 'comparación' : 'comparaciones'}.`)); } }
      if (op === 'walk') { const seen = []; (function go(t) { if (!t) return; go(t.l); seen.push(t.v); F.push(fr(S.bst, seen.slice(), 'Subárbol izquierdo, luego el nodo, luego el derecho', 'Visitados hasta ahora: ' + seen.join(', ') + '. El recorrido en orden lee un árbol de búsqueda ya ordenado, sin costo extra.')); go(t.r); })(S.bst); }
      if (op === 'stick') { S.bst = null; [1, 2, 3, 4, 5].forEach(x => { S.bst = ins(S.bst, x); F.push(fr(S.bst, [x], `Insertar ${x}`, 'Cada valor nuevo es mayor que todos los anteriores, así que siempre va a la derecha.')); }); F.push(fr(S.bst, [], 'Un palo, no un árbol', 'Una entrada ordenada convierte un árbol de búsqueda simple en una lista enlazada: O(n) para todo. Las bases de datos y las bibliotecas estándar usan árboles autobalanceados (árboles B, árboles rojo-negro) para que esto no pueda pasar. Esos los usas; no los escribes.')); }
      if (op === 'bal') { S.bst = bstFrom([50, 30, 70, 20, 40, 60]); F.push(fr(S.bst, [], 'Balanceado otra vez', 'Seis valores, tres niveles.')); }
      if (op === 'hins') { if (h.length >= 7) F.push(fr(h, [], 'Con siete alcanza para esta pantalla', 'Saca primero el menor.')); else { h.push(v); let i = h.length - 1; F.push(fr(h, [i], `${v} entra en la siguiente casilla libre`, 'Fila de abajo, primer hueco desde la izquierda: así el árbol queda compacto, y eso es lo que le permite vivir en un arreglo.')); while (i > 0) { const p = (i - 1) >> 1; if (h[p] <= h[i]) break; F.push(fr(h, [i, p], `${h[i]} es menor que su padre ${h[p]}: intercambiar`, 'Esto se llama "sift up" (subir el elemento). El padre de la casilla i es la casilla (i − 1) ÷ 2, redondeando hacia abajo.')); [h[p], h[i]] = [h[i], h[p]]; i = p; } F.push(fr(h, [i], 'Regla del heap restablecida', 'Todo padre es menor que sus hijos. Como mucho un intercambio por nivel: O(log n).')); } }
      if (op === 'hpop') { if (!h.length) F.push(fr(h, [], 'Vacío', '')); else { const top = h[0]; F.push(fr(h, [0], `El menor es ${top}, siempre arriba`, 'Leerlo es O(1).')); const last = h.pop(); if (h.length) { h[0] = last; F.push(fr(h, [0], `Mover el último elemento (${last}) arriba`, 'La forma sigue compacta, pero ahora el orden está mal.')); let i = 0; for (;;) { const l = 2 * i + 1, r = l + 1; let m = i; if (l < h.length && h[l] < h[m]) m = l; if (r < h.length && h[r] < h[m]) m = r; if (m === i) break; F.push(fr(h, [i, m], `${h[i]} es mayor que su hijo ${h[m]}: intercambiar con el hijo menor`, 'Esto se llama "sift down" (bajar el elemento).')); [h[m], h[i]] = [h[i], h[m]]; i = m; } } F.push(fr(h, [], `Se sacó ${top}. Regla del heap restablecida`, 'Saca el menor una y otra vez y los elementos salen ordenados. Eso es heapsort, y así es como un planificador siempre sabe qué se ejecuta después.')); } }
      if (F.length) P.run(F);
    }
    function show() {
      const t = T[tab];
      el.querySelectorAll('[data-tab]').forEach((b, k) => b.setAttribute('aria-pressed', k === tab));
      el.querySelector('[data-ops]').innerHTML = t.ops.map(o => `<button class="btn" data-op="${o[0]}">${o[1]}</button>`).join('');
      el.querySelector('[data-il]').style.display = t.idx ? '' : 'none';
      el.querySelector('.uses').innerHTML = `${esc(t.uses)}<br><span class="mono">${esc(t.cost)}</span>`;
      P.run([{ s: copy(S[t.id]), h: {}, t: t.name, m: 'Escribe un valor y presiona una operación. Fíjate cuántas cosas tienen que moverse.' }]);
    }
    el.addEventListener('click', ev => { const b = ev.target.closest('button'); if (!b) return; if (b.dataset.tab) { tab = +b.dataset.tab; show(); } else if (b.dataset.op) act(b.dataset.op); });
    show();
    return () => P.stop();
  };

  // ---- sorting ----------------------------------------------------------------
  D.sortViz = el => {
    const N = 16, ALG = {
      bubble: ['Ordenamiento burbuja', 'Compara vecinos, intercámbialos si están desordenados, repite. O(n²). Nadie lo usa en producción; está aquí porque es el más fácil de seguir con la vista y el mejor punto de comparación para los demás.'],
      insertion: ['Ordenamiento por inserción', 'Toma el siguiente elemento y deslízalo a la izquierda hasta su lugar, como al ordenar una mano de cartas. O(n²) en general, pero casi lineal con datos casi ordenados, y por eso las bibliotecas reales cambian a él para los tramos pequeños.'],
      merge: ['Merge sort', 'Divide a la mitad, ordena cada mitad, mezcla las dos mitades ordenadas. Siempre O(n log n) y estable (los elementos iguales conservan su orden). Variantes suyas ordenan tus arreglos en Python, Java y JavaScript.'],
      quick: ['Quicksort', 'Elige un pivote, mueve los menores a la izquierda y los mayores a la derecha, repite en cada lado. O(n log n) en promedio, sin memoria extra, muy rápido en la práctica. Un mal pivote con una entrada ya ordenada lo degrada a O(n²).']
    };
    let alg = 'bubble', base = [], frames = [], i = 0, timer = null;
    const shuffle = kind => { base = Array.from({ length: N }, (_, k) => k + 1); if (kind === 'rev') base.reverse(); else if (kind === 'near') { [base[3], base[4]] = [base[4], base[3]]; [base[10], base[12]] = [base[12], base[10]]; } else for (let k = N - 1; k > 0; k--) { const j = Math.floor(Math.random() * (k + 1)); [base[k], base[j]] = [base[j], base[k]]; } };
    function build() {
      const a = base.slice(); let c = 0, w = 0; frames = [];
      const f = (cmp, extra, note) => frames.push(Object.assign({ a: a.slice(), cmp: cmp || [], c, w, note }, extra || {}));
      f([], {}, 'Sin ordenar.');
      if (alg === 'bubble') for (let end = N - 1; end > 0; end--) { let sw = false; for (let j = 0; j < end; j++) { c++; if (a[j] > a[j + 1]) { [a[j], a[j + 1]] = [a[j + 1], a[j]]; w += 2; sw = true; } f([j, j + 1], { done: end + 1 }, 'La barra más grande sin ordenar sube como burbuja hacia la derecha.'); } if (!sw) break; }
      if (alg === 'insertion') for (let k = 1; k < N; k++) { let j = k; while (j > 0) { c++; if (a[j - 1] <= a[j]) { f([j - 1, j], { range: [0, k] }, 'Ya está en su lugar: deja de deslizar.'); break; } [a[j - 1], a[j]] = [a[j], a[j - 1]]; w += 2; f([j - 1, j], { range: [0, k] }, 'Desliza a la izquierda hasta que la barra de la izquierda sea menor.'); j--; } }
      if (alg === 'merge') (function ms(lo, hi) { if (hi - lo < 1) return; const mid = (lo + hi) >> 1; ms(lo, mid); ms(mid + 1, hi); const L = a.slice(lo, mid + 1), R = a.slice(mid + 1, hi + 1); let x = 0, y = 0, k = lo; while (x < L.length || y < R.length) { if (y >= R.length || (x < L.length && (c++, L[x] <= R[y]))) a[k] = L[x++]; else a[k] = R[y++]; w++; f([k], { range: [lo, hi] }, `Mezclando dos tramos ordenados en las posiciones ${lo} a ${hi}.`); k++; } })(0, N - 1);
      if (alg === 'quick') (function qs(lo, hi) { if (lo >= hi) return; const p = a[hi]; let m = lo; for (let j = lo; j < hi; j++) { c++; if (a[j] < p) { [a[m], a[j]] = [a[j], a[m]]; w += 2; m++; } f([j, m], { range: [lo, hi], pivot: hi }, `El pivote es la última barra de esta sección. Las barras menores pasan a su izquierda.`); } [a[m], a[hi]] = [a[hi], a[m]]; w += 2; f([m], { range: [lo, hi], pivot: m }, 'El pivote cae en su posición final.'); qs(lo, m - 1); qs(m + 1, hi); })(0, N - 1);
      f([], { done: 0, all: true }, 'Ordenado.'); i = 0;
    }
    el.innerHTML = `<div class="hd">Ordenar, barra por barra</div><div class="ctl seg">${Object.keys(ALG).map(k => `<button class="btn" data-alg="${k}">${ALG[k][0]}</button>`).join('')}</div>
      <div class="scroll"><svg class="dg" viewBox="0 0 720 220" role="img" aria-label="Barras que se van ordenando"></svg></div><div class="cap" aria-live="polite"></div>
      <div class="ctl"><button class="btn" data-a="prev">Atrás</button><button class="btn primary" data-a="next">Paso</button><button class="btn" data-a="play">Reproducir</button>
      <button class="btn" data-in="rand">Mezclar</button><button class="btn" data-in="near">Casi ordenado</button><button class="btn" data-in="rev">Invertido</button><output></output></div>`;
    const svg = el.querySelector('svg'), cap = el.querySelector('.cap'), out = el.querySelector('output');
    function draw() {
      const f = frames[i]; let o = '';
      if (f.range) o += `<rect class="frame" x="${28 + f.range[0] * 42}" y="6" width="${(f.range[1] - f.range[0] + 1) * 42 - 4}" height="206" rx="8"/>`;
      f.a.forEach((v, k) => { const h = 12 + v * 11, cls = f.all || (f.done && k >= f.done) ? 'bar ok' : f.pivot === k ? 'bar pv' : f.cmp.includes(k) ? 'bar cmp' : 'bar'; o += `<rect class="${cls}" x="${32 + k * 42}" y="${206 - h}" width="30" height="${h}" rx="4"/><text class="sub" text-anchor="middle" x="${47 + k * 42}" y="${200 - h}">${v}</text>`; });
      svg.innerHTML = o;
      cap.innerHTML = `<b>${ALG[alg][0]}: ${esc(f.note)}</b>${ALG[alg][1]}`;
      out.textContent = `paso ${i} / ${frames.length - 1} · ${f.c} comparaciones · ${f.w} escrituras`;
      el.querySelectorAll('[data-alg]').forEach(b => b.setAttribute('aria-pressed', b.dataset.alg === alg));
    }
    const stop = () => { clearInterval(timer); timer = null; el.querySelector('[data-a=play]').textContent = 'Reproducir'; };
    el.addEventListener('click', ev => { const b = ev.target.closest('button'); if (!b) return;
      if (b.dataset.alg) { stop(); alg = b.dataset.alg; build(); }
      if (b.dataset.in) { stop(); shuffle(b.dataset.in); build(); }
      if (b.dataset.a === 'prev') { stop(); i = Math.max(0, i - 1); }
      if (b.dataset.a === 'next') { stop(); i = Math.min(frames.length - 1, i + 1); }
      if (b.dataset.a === 'play') { if (timer) { stop(); return; } if (i >= frames.length - 1) i = 0; b.textContent = 'Pausa'; timer = setInterval(() => { if (i >= frames.length - 1) { stop(); return; } i++; draw(); }, 110); }
      draw(); });
    shuffle('rand'); build(); draw();
    return stop;
  };

  // ---- sliding window ---------------------------------------------------------
  D.slideWin = el => {
    let str = 'pwwkewabc', frames = [], i = 0, timer = null;
    function build() { frames = []; let l = 0, best = [0, 0]; const seen = new Set();
      frames.push({ l: 0, r: -1, best, note: 'Encuentra el tramo más largo sin caracteres repetidos.', why: 'La forma lenta revisa todos los tramos posibles: son O(n²). La ventana visita cada carácter dos veces como mucho.' });
      for (let r = 0; r < str.length; r++) { while (seen.has(str[r])) { frames.push({ l, r, best, clash: r, note: `"${str[r]}" ya está en la ventana`, why: 'Achica desde la izquierda hasta que el duplicado salga. El borde derecho nunca retrocede.' }); seen.delete(str[l]); l++; }
        seen.add(str[r]); if (r - l + 1 > best[1] - best[0]) best = [l, r + 1]; frames.push({ l, r, best, note: `Toma "${str[r]}". La ventana es "${str.slice(l, r + 1)}"`, why: `El más largo hasta ahora: "${str.slice(best[0], best[1])}" (${best[1] - best[0]}).` }); }
      frames.push({ l: best[0], r: best[1] - 1, best, end: true, note: `Respuesta: "${str.slice(best[0], best[1])}", longitud ${best[1] - best[0]}`, why: 'Una sola pasada. La misma forma resuelve "los 5 minutos con más actividad de un log", el límite de solicitudes del último minuto y los promedios móviles de un gráfico.' }); i = 0; }
    el.innerHTML = `<div class="hd">Ventana deslizante</div><div class="scroll"><svg class="dg" viewBox="0 0 720 130" role="img" aria-label="Una ventana que se desliza sobre una cadena"></svg></div><div class="cap" aria-live="polite"></div>
      <div class="ctl"><label>Tu texto <input type="text" data-s value="${str}" maxlength="14" style="width:170px"></label><button class="btn" data-a="prev">Atrás</button><button class="btn primary" data-a="next">Paso</button><button class="btn" data-a="play">Reproducir</button><output></output></div>`;
    const svg = el.querySelector('svg'), cap = el.querySelector('.cap'), out = el.querySelector('output');
    function draw() { const f = frames[i]; let o = ''; const x0 = 360 - str.length * 24;
      [...str].forEach((c, k) => { o += box(x0 + k * 48, 44, 42, 42, c, k >= f.l && k <= f.r) + `<text class="sub" text-anchor="middle" x="${x0 + k * 48 + 21}" y="104">${k}</text>`; });
      if (f.r >= f.l) o += `<rect class="win" x="${x0 + f.l * 48 - 5}" y="36" width="${(f.r - f.l + 1) * 48 + 4}" height="58" rx="10"/><text class="sub" text-anchor="middle" x="${x0 + f.l * 48 + 21}" y="26">izq.</text><text class="sub" text-anchor="middle" x="${x0 + f.r * 48 + 21}" y="${f.r === f.l ? 122 : 26}">der.</text>`;
      svg.innerHTML = o; cap.innerHTML = `<b>${esc(f.note)}</b>${esc(f.why)}`; out.textContent = `${i} / ${frames.length - 1}`; }
    const stop = () => { clearInterval(timer); timer = null; el.querySelector('[data-a=play]').textContent = 'Reproducir'; };
    el.addEventListener('click', ev => { const a = ev.target.dataset && ev.target.dataset.a; if (!a) return;
      if (a === 'prev') { stop(); i = Math.max(0, i - 1); } if (a === 'next') { stop(); i = Math.min(frames.length - 1, i + 1); }
      if (a === 'play') { if (timer) { stop(); return; } if (i >= frames.length - 1) i = 0; ev.target.textContent = 'Pausa'; timer = setInterval(() => { if (i >= frames.length - 1) { stop(); return; } i++; draw(); }, 800); }
      draw(); });
    el.querySelector('[data-s]').addEventListener('input', ev => { stop(); str = (ev.target.value || 'a').slice(0, 14); build(); draw(); });
    build(); draw(); return stop;
  };

  // ---- grid search --------------------------------------------------------------
  D.gridPath = el => {
    const W = 18, H = 9, C = 38, A = 4 * W + 1, B = 4 * W + 16; let walls = new Set(), timer = null;
    const preset = () => { walls = new Set(); for (let y = 1; y < 8; y++) if (y !== 6) walls.add(y * W + 6); for (let y = 0; y < 7; y++) if (y !== 2) walls.add(y * W + 11); };
    el.innerHTML = `<div class="hd">Encontrar una ruta: en anchura contra en profundidad</div><div class="scroll"><svg class="dg grid" viewBox="0 0 ${W * C + 4} ${H * C + 4}" role="img" aria-label="Una cuadrícula con paredes, un inicio y una meta"></svg></div><div class="cap" aria-live="polite"></div>
      <div class="ctl"><button class="btn primary" data-a="bfs">Ejecutar en anchura</button><button class="btn" data-a="dfs">Ejecutar en profundidad</button><button class="btn" data-a="clear">Borrar paredes</button><button class="btn" data-a="reset">Restablecer paredes</button><output></output></div>`;
    const svg = el.querySelector('svg'), cap = el.querySelector('.cap'), out = el.querySelector('output');
    let cells = [];
    function base() { let o = ''; for (let k = 0; k < W * H; k++) o += `<rect data-c="${k}" class="gc${walls.has(k) ? ' wall' : ''}${k === A ? ' a' : ''}${k === B ? ' b' : ''}" x="${2 + (k % W) * C}" y="${2 + Math.floor(k / W) * C}" width="${C - 2}" height="${C - 2}" rx="5"/>`;
      o += `<text text-anchor="middle" x="${2 + (A % W) * C + 18}" y="${2 + 4 * C + 23}">A</text><text text-anchor="middle" x="${2 + (B % W) * C + 18}" y="${2 + 4 * C + 23}">B</text>`; svg.innerHTML = o; cells = [...svg.querySelectorAll('rect')]; }
    const nb = k => { const x = k % W, y = Math.floor(k / W), r = []; if (x < W - 1) r.push(k + 1); if (y < H - 1) r.push(k + W); if (x > 0) r.push(k - 1); if (y > 0) r.push(k - W); return r.filter(q => !walls.has(q)); };
    function run(kind) { clearInterval(timer); base(); const prev = new Map([[A, -1]]), order = [], bag = [A]; let found = false;
      while (bag.length) { const cur = kind === 'bfs' ? bag.shift() : bag.pop(); if (kind === 'dfs') { if (order.includes(cur)) continue; } order.push(cur); if (cur === B) { found = true; break; }
        for (const q of nb(cur)) { if (kind === 'bfs') { if (!prev.has(q)) { prev.set(q, cur); bag.push(q); } } else if (!order.includes(q)) { prev.set(q, cur); bag.push(q); } } }
      const path = []; if (found) for (let k = B; k !== -1; k = prev.get(k)) path.unshift(k);
      let t = 0; cap.innerHTML = kind === 'bfs' ? '<b>En anchura: una cola</b>Explora todo lo que está a un paso, luego a dos, luego a tres, como una onda en el agua. La primera vez que toca B, no puede existir una ruta más corta.' : '<b>En profundidad: una pila</b>Sigue un pasillo hasta donde llegue y solo retrocede cuando queda atascada. Encuentra <em>una</em> ruta con poca memoria, y no tiene idea de si esa ruta es corta.';
      timer = setInterval(() => { for (let z = 0; z < 3 && t < order.length; z++, t++) { const k = order[t]; if (k !== A && k !== B) cells[k].setAttribute('class', 'gc seen'); }
        out.textContent = `${Math.min(t, order.length)} casillas exploradas`;
        if (t >= order.length) { clearInterval(timer); path.forEach(k => { if (k !== A && k !== B) cells[k].setAttribute('class', 'gc path'); }); out.textContent = found ? `${order.length} casillas exploradas · la ruta tiene ${path.length - 1} pasos` : 'Sin ruta: B está encerrada entre paredes'; } }, 40); }
    el.addEventListener('click', ev => { const a = ev.target.dataset && ev.target.dataset.a, c = ev.target.dataset && ev.target.dataset.c;
      if (c !== undefined) { const k = +c; if (k === A || k === B) return; clearInterval(timer); walls.has(k) ? walls.delete(k) : walls.add(k); base(); out.textContent = ''; return; }
      if (a === 'bfs' || a === 'dfs') run(a); if (a === 'clear') { clearInterval(timer); walls = new Set(); base(); } if (a === 'reset') { clearInterval(timer); preset(); base(); } });
    preset(); base(); cap.innerHTML = '<b>Haz clic en las casillas para poner o quitar paredes</b>Después ejecuta las dos búsquedas en el mismo laberinto y compara el largo de la ruta y cuánto exploró cada una. Los mapas, los personajes de un juego, los paquetes de red y "quién está a tres conexiones de distancia" son todos este mismo problema.';
    return () => clearInterval(timer);
  };

  // ---- Dijkstra ---------------------------------------------------------------
  D.dijkstra = el => {
    const P = { A: [60, 120], B: [220, 40], C: [220, 200], D: [420, 40], E: [420, 200], F: [600, 120] };
    const E = [['A', 'B', 4], ['A', 'C', 2], ['C', 'B', 1], ['B', 'D', 5], ['C', 'E', 10], ['D', 'E', 2], ['D', 'F', 6], ['E', 'F', 3]];
    const frames = []; (function () { const dist = { A: 0 }, prev = {}, done = [], pq = [['A', 0]];
      const f = (cur, edge, t, m) => frames.push({ cur, edge, dist: Object.assign({}, dist), prev: Object.assign({}, prev), done: done.slice(), pq: pq.map(x => x.slice()), t, m });
      f(null, null, 'La ruta más barata de A a F', 'Cada camino tiene un costo: minutos, dinero, latencia. La búsqueda en anchura cuenta saltos, así que elegiría A-B-D-F (tres saltos, costo 15). Dijkstra mantiene una cola de prioridad de lugares, ordenados por el costo más bajo conocido para llegar a cada uno.');
      while (pq.length) { pq.sort((a, b) => a[1] - b[1]); const [u, d] = pq.shift(); if (done.includes(u)) continue; done.push(u);
        f(u, null, `Toma el lugar pendiente más barato: ${u} (costo ${d})`, `Nada más barato puede llegar a ${u} después, porque todos los demás candidatos ya cuestan al menos lo mismo. Así que ${u} queda definitivo.`);
        if (u === 'F') break;
        E.forEach(([a, b, w]) => { const v = a === u ? b : b === u ? a : null; if (!v || done.includes(v)) return; const nd = d + w;
          if (dist[v] === undefined || nd < dist[v]) { const old = dist[v]; dist[v] = nd; prev[v] = u; pq.push([v, nd]); f(u, [a, b], `${u} → ${v} cuesta ${d} + ${w} = ${nd}`, old === undefined ? `Primera forma conocida de llegar a ${v}. Ponlo en la cola.` : `Mejor que el ${old} que teníamos. Actualízalo. Este paso se llama relajar una arista.`); }
          else f(u, [a, b], `${u} → ${v} costaría ${nd}`, `Ya llegamos a ${v} por ${dist[v]}. Se ignora.`); }); }
      const path = []; for (let k = 'F'; k; k = prev[k]) path.unshift(k);
      frames.push({ cur: 'F', path, dist: Object.assign({}, dist), prev, done, pq: [], t: `La ruta más barata: ${path.join(' → ')}, costo ${dist.F}`, m: 'Cinco saltos, y más barata que la ruta de tres saltos. La usan los mapas, el enrutamiento de redes y todo lo que pregunte "la forma más barata de ir de aquí a allá". Necesita costos que nunca sean negativos, y un heap para la cola: O((V + E) log V).' }); })();
    let i = 0, timer = null;
    el.innerHTML = `<div class="hd">El camino más corto de Dijkstra</div><div class="scroll"><svg class="dg" viewBox="0 0 680 240" role="img" aria-label="Un grafo con pesos y seis lugares"></svg></div><div class="cap" aria-live="polite"></div>
      <div class="scroll"><table class="dtab"></table></div>
      <div class="ctl"><button class="btn" data-a="prev">Atrás</button><button class="btn primary" data-a="next">Siguiente paso</button><button class="btn" data-a="play">Reproducir</button><output></output></div>`;
    const svg = el.querySelector('svg'), cap = el.querySelector('.cap'), tab = el.querySelector('table'), out = el.querySelector('output');
    function draw() { const f = frames[i]; let o = '';
      E.forEach(([a, b, w]) => { const on = (f.edge && f.edge[0] === a && f.edge[1] === b) || (f.path && Math.abs(f.path.indexOf(a) - f.path.indexOf(b)) === 1 && f.path.includes(a) && f.path.includes(b)); o += ln(P[a][0], P[a][1], P[b][0], P[b][1], on) + `<text class="elabel${on ? ' on' : ''}" text-anchor="middle" x="${(P[a][0] + P[b][0]) / 2 + (P[a][0] === P[b][0] ? 12 : 0)}" y="${(P[a][1] + P[b][1]) / 2 - 7}">${w}</text>`; });
      Object.keys(P).forEach(k => { o += box(P[k][0] - 24, P[k][1] - 20, 48, 40, k, k === f.cur || (f.path && f.path.includes(k)), f.dist[k] === undefined ? '∞' : String(f.dist[k])); });
      svg.innerHTML = o; cap.innerHTML = `<b>${esc(f.t)}</b>${esc(f.m)}`;
      tab.innerHTML = `<tr><th>Lugar</th>${Object.keys(P).map(k => `<th>${k}</th>`).join('')}<th>Cola, primero lo más barato</th></tr><tr><td>Menor costo conocido</td>${Object.keys(P).map(k => `<td class="${f.done.includes(k) ? 'fin' : ''}">${f.dist[k] === undefined ? '∞' : f.dist[k]}${f.done.includes(k) ? ' ✓' : ''}</td>`).join('')}<td class="mono">${f.pq.slice().sort((a, b) => a[1] - b[1]).map(x => x[0] + ':' + x[1]).join('  ') || '—'}</td></tr>`;
      out.textContent = `${i + 1} / ${frames.length}`; }
    const stop = () => { clearInterval(timer); timer = null; el.querySelector('[data-a=play]').textContent = 'Reproducir'; };
    el.addEventListener('click', ev => { const a = ev.target.dataset && ev.target.dataset.a; if (!a) return;
      if (a === 'prev') { stop(); i = Math.max(0, i - 1); } if (a === 'next') { stop(); i = Math.min(frames.length - 1, i + 1); }
      if (a === 'play') { if (timer) { stop(); return; } if (i >= frames.length - 1) i = 0; ev.target.textContent = 'Pausa'; timer = setInterval(() => { if (i >= frames.length - 1) { stop(); return; } i++; draw(); }, 1800); }
      draw(); });
    draw(); return stop;
  };

  // ---- test-first kits: the tests really run, in this page ------------------
  const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
  const K = window.PATH_KITS = {
    bsearch: { name: 'Búsqueda binaria', uses: [['Índices de bases de datos', 'encontrar una fila entre mil millones en unos 30 pasos'], ['git bisect', 'encontrar el commit que rompió el build'], ['Autocompletado y diccionarios', 'la primera palabra que empieza con "pre"'], ['Cualquier frontera de sí o no', 'el tamaño de subida más grande que el servidor todavía acepta']],
      prompt: 'Implement binarySearch(sortedArray, target) in JavaScript. Return the index of target, or -1 if it is absent. The array is sorted ascending and may be empty.\n\nBefore writing the function, write the tests: empty array, one element (present and absent), target at the first and last index, target smaller and larger than everything, and a property test that compares against indexOf for 200 random sorted arrays. Show me the tests failing, then implement. Do not change the tests afterwards.',
      v1: function binarySearch(a, t) {
        let lo = 0, hi = a.length - 1;
        while (lo < hi) {            // stops one step too early
          const mid = (lo + hi) >> 1;
          if (a[mid] === t) return mid;
          if (a[mid] < t) lo = mid + 1; else hi = mid - 1;
        }
        return -1;
      },
      v2: function binarySearch(a, t) {
        let lo = 0, hi = a.length - 1;
        while (lo <= hi) {
          const mid = (lo + hi) >> 1;
          if (a[mid] === t) return mid;
          if (a[mid] < t) lo = mid + 1; else hi = mid - 1;
        }
        return -1;
      },
      bug: 'La condición del bucle es lo < hi, así que cuando el rango se reduce a un solo elemento, ese elemento nunca se revisa. Pruébalo a mano con [1, 3, 5, 7, 9] buscando el 5 y funciona, y justamente por eso sobrevive a una comprobación manual rápida.',
      tests: [['finds a value in the middle', f => f([1, 3, 5, 7, 9], 5) === 2], ['empty array returns -1', f => f([], 4) === -1], ['single element, present', f => f([4], 4) === 0], ['finds the last element', f => f([1, 3, 5, 7], 7) === 3], ['finds the first element', f => f([1, 3, 5, 7], 1) === 0], ['absent value returns -1', f => f([1, 3, 5, 7], 4) === -1],
        ['agrees with indexOf on 200 random arrays', f => { for (let r = 0; r < 200; r++) { const a = [...new Set(Array.from({ length: r % 12 }, (_, k) => (k * 7 + r * 3) % 23))].sort((x, y) => x - y); for (let t = 0; t < 24; t++) if (f(a, t) !== a.indexOf(t)) return false; } return true; }]] },
    mergesort: { name: 'Merge sort', uses: [['El sort integrado de tu lenguaje', 'Python, Java y JavaScript usan ordenamientos basados en mezcla'], ['Ordenar una tabla por dos columnas', 'necesita un ordenamiento estable: ordena por nombre, luego por fecha'], ['Archivos que no caben en memoria', 'ordena por partes y luego mézclalas'], ['Mezclar dos flujos ordenados', 'líneas de tiempo, logs de dos servidores']],
      prompt: 'Implement mergeSort(items, key) in JavaScript: returns a new array sorted ascending by key(item), and must be stable (items with equal keys keep their original order). Do not use Array.prototype.sort.\n\nTests first: empty, one item, already sorted, reversed, duplicates, a stability test with records that share a key, a check that the input is not modified, and a comparison against the built-in sort on 100 random arrays.',
      v1: function mergeSort(xs, key) {
        if (xs.length < 2) return xs.slice();
        const mid = xs.length >> 1;
        const L = mergeSort(xs.slice(0, mid), key), R = mergeSort(xs.slice(mid), key);
        const out = []; let i = 0, j = 0;
        while (i < L.length && j < R.length)
          out.push(key(L[i]) < key(R[j]) ? L[i++] : R[j++]);   // ties take from the right
        return out.concat(L.slice(i), R.slice(j));
      },
      v2: function mergeSort(xs, key) {
        if (xs.length < 2) return xs.slice();
        const mid = xs.length >> 1;
        const L = mergeSort(xs.slice(0, mid), key), R = mergeSort(xs.slice(mid), key);
        const out = []; let i = 0, j = 0;
        while (i < L.length && j < R.length)
          out.push(key(L[i]) <= key(R[j]) ? L[i++] : R[j++]);
        return out.concat(L.slice(i), R.slice(j));
      },
      bug: 'En un empate toma el elemento de la mitad derecha, así que los elementos iguales cambian de orden. Los números igual salen ordenados, así que una prueba que solo ordena números no puede verlo. La prueba de estabilidad sí.',
      tests: [['sorts numbers', f => same(f([3, 1, 2], x => x), [1, 2, 3])], ['empty and single', f => same(f([], x => x), []) && same(f([7], x => x), [7])], ['handles duplicates', f => same(f([2, 1, 2, 1], x => x), [1, 1, 2, 2])], ['does not modify the input', f => { const a = [3, 1, 2]; f(a, x => x); return same(a, [3, 1, 2]); }],
        ['is stable: equal keys keep their order', f => same(f([{ n: 'Ana', d: 2 }, { n: 'Bo', d: 1 }, { n: 'Cy', d: 2 }, { n: 'Di', d: 1 }], x => x.d).map(x => x.n), ['Bo', 'Di', 'Ana', 'Cy'])],
        ['agrees with the built-in sort on 100 arrays', f => { for (let r = 0; r < 100; r++) { const a = Array.from({ length: r % 15 }, (_, k) => (k * 11 + r * 5) % 17); if (!same(f(a, x => x), a.slice().sort((x, y) => x - y))) return false; } return true; }]] },
    twosum: { name: 'Búsqueda en un mapa hash', uses: [['Quitar duplicados', '¿ya vi este correo antes?'], ['Unir dos listas', 'asociar pedidos con clientes por id'], ['Cachés', 'buscar un resultado ya calculado por su entrada'], ['Contar', 'cuántas veces aparece cada palabra']],
      prompt: 'Implement pairWithSum(numbers, target) in JavaScript: return the indices [i, j] (i < j) of two different elements that add up to target, or null. It must run in one pass, O(n), using a Map.\n\nTests first: a simple hit, no hit, negative numbers, the same value used twice ([3, 3] with target 6), and the trap where one element is exactly half the target ([3, 1] with target 6 must be null).',
      v1: function pairWithSum(nums, target) {
        const seen = new Map();
        nums.forEach((x, i) => seen.set(x, i));          // fills the map first
        for (let i = 0; i < nums.length; i++) {
          const j = seen.get(target - nums[i]);
          if (j !== undefined) return [Math.min(i, j), Math.max(i, j)];
        }
        return null;
      },
      v2: function pairWithSum(nums, target) {
        const seen = new Map();
        for (let i = 0; i < nums.length; i++) {
          const j = seen.get(target - nums[i]);
          if (j !== undefined) return [j, i];
          seen.set(nums[i], i);
        }
        return null;
      },
      bug: 'Llena el mapa antes de buscar, así que un elemento puede emparejarse consigo mismo: [3, 1] con target 6 devuelve [0, 0]. Revisar antes de insertar lo corrige y lo convierte en una verdadera pasada única.',
      tests: [['finds a pair', f => same(f([2, 7, 11, 15], 9), [0, 1])], ['returns null when there is none', f => f([1, 2, 3], 99) === null], ['works with negatives', f => same(f([-4, 10, 4], 0), [0, 2])], ['two equal values', f => same(f([3, 3], 6), [0, 1])], ['never pairs an element with itself', f => f([3, 1], 6) === null]] },
    brackets: { name: 'Pila: paréntesis que cierran', uses: [['Compiladores y linters', '¿cada { tiene su cierre?'], ['Editores', 'resaltar el paréntesis que hace pareja'], ['Deshacer y rehacer', 'dos pilas'], ['Analizar HTML, JSON, matemáticas', 'todo lo que esté anidado']],
      prompt: 'Implement isBalanced(text) in JavaScript: true if every (, [ and { is closed by the right bracket in the right order. Ignore all other characters.\n\nTests first: empty string, simple pairs, nested, wrong order "(]", a closer with nothing open ")", an opener never closed "((", and real code with other characters in it.',
      v1: function isBalanced(text) {
        const pair = { ')': '(', ']': '[', '}': '{' }, stack = [];
        for (const c of text) {
          if ('([{'.includes(c)) stack.push(c);
          else if (pair[c] && stack.pop() !== pair[c]) return false;
        }
        return true;                 // forgets what is still open
      },
      v2: function isBalanced(text) {
        const pair = { ')': '(', ']': '[', '}': '{' }, stack = [];
        for (const c of text) {
          if ('([{'.includes(c)) stack.push(c);
          else if (pair[c] && stack.pop() !== pair[c]) return false;
        }
        return stack.length === 0;
      },
      bug: 'Devuelve true al final sin comprobar que la pila esté vacía, así que "((" pasa. Olvidarse del estado que quedó pendiente es el bug más común con pilas.',
      tests: [['empty string is balanced', f => f('') === true], ['simple pairs', f => f('()[]{}') === true], ['nested', f => f('{[()]}') === true], ['wrong order', f => f('(]') === false], ['closer with nothing open', f => f(')') === false], ['opener never closed', f => f('((') === false], ['real code', f => f('if (a[0]) { run(b); }') === true]] },
    window: { name: 'Ventana deslizante', uses: [['Límite de solicitudes', 'solicitudes en los últimos 60 segundos'], ['Monitoreo', 'tasa de errores de los últimos 5 minutos'], ['Gráficos', 'promedios móviles'], ['Texto', 'el tramo más largo sin repeticiones']],
      prompt: 'Implement longestUnique(text) in JavaScript: the length of the longest substring with no repeated character, in O(n) with a sliding window.\n\nTests first: empty string, all the same character, all different, a repeat at the start, and "abba" (the left edge must never move backwards).',
      v1: function longestUnique(text) {
        const last = new Map(); let left = 0, best = 0;
        for (let r = 0; r < text.length; r++) {
          if (last.has(text[r])) left = last.get(text[r]) + 1;   // can jump backwards
          last.set(text[r], r);
          best = Math.max(best, r - left + 1);
        }
        return best;
      },
      v2: function longestUnique(text) {
        const last = new Map(); let left = 0, best = 0;
        for (let r = 0; r < text.length; r++) {
          if (last.has(text[r])) left = Math.max(left, last.get(text[r]) + 1);
          last.set(text[r], r);
          best = Math.max(best, r - left + 1);
        }
        return best;
      },
      bug: 'Con "abba", cuando llega la segunda "a" el borde izquierdo salta de vuelta al índice 1, más atrás de donde ya estaba, y la ventana incluye por error las dos "b". Es el bug de manual de la ventana deslizante, y "abba" es la prueba de manual para detectarlo.',
      tests: [['empty string', f => f('') === 0], ['all the same', f => f('aaaa') === 1], ['all different', f => f('abcd') === 4], ['classic example', f => f('abcabcbb') === 3], ['left edge never moves back', f => f('abba') === 2], ['longer case', f => f('pwwkewabc') === 6]] },
    bfs: { name: 'Camino más corto con búsqueda en anchura', uses: [['Mapas y juegos', 'la menor cantidad de movimientos de A a B'], ['Grafos sociales', '¿a cuántas conexiones de distancia?'], ['Rastreadores web', 'páginas a 3 clics o menos'], ['Sistemas de build', '¿qué depende de este módulo?']],
      prompt: 'Implement shortestHops(graph, from, to) in JavaScript, where graph is an object mapping a node to an array of neighbours. Return the smallest number of edges between from and to, or -1 if unreachable. Use breadth-first search with a queue.\n\nTests first: from equals to (0), direct neighbour (1), a graph with a short and a long route, a cycle (must terminate), and an unreachable node.',
      v1: function shortestHops(graph, from, to) {
        const stack = [[from, 0]], seen = new Set([from]);
        while (stack.length) {
          const [node, d] = stack.pop();          // pop takes the newest: depth-first
          if (node === to) return d;
          for (const nb of graph[node] || [])
            if (!seen.has(nb)) { seen.add(nb); stack.push([nb, d + 1]); }
        }
        return -1;
      },
      v2: function shortestHops(graph, from, to) {
        const queue = [[from, 0]], seen = new Set([from]);
        while (queue.length) {
          const [node, d] = queue.shift();
          if (node === to) return d;
          for (const nb of graph[node] || [])
            if (!seen.has(nb)) { seen.add(nb); queue.push([nb, d + 1]); }
        }
        return -1;
      },
      bug: 'Una sola palabra: pop() en lugar de shift(). Eso convierte la cola en una pila y la búsqueda en una búsqueda en profundidad, que encuentra una ruta pero no la más corta. Pasa todas las pruebas en las que existe una sola ruta.',
      tests: [['same node is 0 hops', f => f({ a: ['b'], b: ['a'] }, 'a', 'a') === 0], ['direct neighbour', f => f({ a: ['b'], b: ['a'] }, 'a', 'b') === 1], ['unreachable', f => f({ a: ['b'], b: ['a'], z: [] }, 'a', 'z') === -1], ['cycle terminates', f => f({ a: ['b'], b: ['c'], c: ['a'] }, 'a', 'c') === 2],
        ['picks the short route over the long one', f => f({ a: ['e', 'b'], b: ['c'], c: ['d'], d: ['e'], e: [] }, 'a', 'e') === 1 && f({ s: ['x', 'p'], p: ['q'], q: ['t'], x: ['t'], t: [] }, 's', 't') === 2]] },
    topk: { name: 'Heap: los k mayores', uses: [['Tablas de posiciones', 'los 10 mejores entre 5 millones de jugadores'], ['Resultados de búsqueda', 'las 20 mejores coincidencias'], ['Planificadores', 'qué trabajo se ejecuta después'], ['Monitoreo', 'las 5 solicitudes más lentas de esta hora']],
      prompt: 'Implement topK(numbers, k) in JavaScript: the k largest values, largest first. Do not sort the whole input; keep a min-heap of size k so it works on a stream too large to hold in memory.\n\nTests first: k of 0, k larger than the input, duplicates, negative numbers, and a comparison with sort-and-slice on 100 random arrays.',
      v1: function topK(nums, k) {
        const heap = [];                           // kept sorted ascending, heap[0] is smallest
        for (const x of nums) {
          if (heap.length < k) { heap.push(x); heap.sort((a, b) => a - b); }
          else if (x > heap[0]) { heap[0] = x; }   // replaces but does not restore order
        }
        return heap.sort((a, b) => b - a);
      },
      v2: function topK(nums, k) {
        const heap = [];
        for (const x of nums) {
          if (heap.length < k) { heap.push(x); heap.sort((a, b) => a - b); }
          else if (k > 0 && x > heap[0]) { heap[0] = x; heap.sort((a, b) => a - b); }
        }
        return heap.sort((a, b) => b - a);
      },
      bug: 'Después de reemplazar el menor no restablece el orden, así que heap[0] deja de ser el menor y un valor posterior expulsa al elemento equivocado. (Un heap real haría sift down en O(log k); aquí el sort ocupa ese lugar para que el ejemplo sea corto.)',
      tests: [['three largest', f => same(f([5, 1, 9, 3, 7], 3), [9, 7, 5])], ['k of 0', f => same(f([1, 2], 0), [])], ['k larger than input', f => same(f([2, 1], 5), [2, 1])], ['duplicates', f => same(f([4, 4, 4, 1], 2), [4, 4])], ['negatives', f => same(f([-5, -1, -3], 2), [-1, -3])],
        ['agrees with sort-and-slice on 100 arrays', f => { for (let r = 0; r < 100; r++) { const a = Array.from({ length: 4 + r % 14 }, (_, q) => (q * 13 + r * 7) % 31), k = 1 + r % 4; if (!same(f(a, k), a.slice().sort((x, y) => y - x).slice(0, k))) return false; } return true; }]] },
    coins: { name: 'Programación dinámica: la menor cantidad de monedas', uses: [['Dar cambio', 'y cualquier "menor cantidad de pasos para llegar a un total"'], ['Herramientas de diff', 'la edición más pequeña entre dos archivos'], ['Corrector ortográfico', 'distancia de edición entre palabras'], ['Planificación', 'el mejor valor dentro de un presupuesto']],
      prompt: 'Implement fewestCoins(coins, amount) in JavaScript: the smallest number of coins that add up to amount, or -1 if impossible. Coins may be reused. Use bottom-up dynamic programming.\n\nTests first: amount 0, a single coin, an impossible amount, and coins [1, 3, 4] with amount 6, where taking the biggest coin first gives the wrong answer.',
      v1: function fewestCoins(coins, amount) {
        let count = 0;                           // greedy: always the biggest coin that fits
        for (const c of coins.slice().sort((a, b) => b - a))
          while (amount >= c) { amount -= c; count++; }
        return amount === 0 ? count : -1;
      },
      v2: function fewestCoins(coins, amount) {
        const best = Array(amount + 1).fill(Infinity);
        best[0] = 0;
        for (let a = 1; a <= amount; a++)
          for (const c of coins)
            if (c <= a && best[a - c] + 1 < best[a]) best[a] = best[a - c] + 1;
        return best[amount] === Infinity ? -1 : best[amount];
      },
      bug: 'El modelo escribió una solución voraz (greedy). Lo voraz acierta con las monedas comunes y falla en general: con las monedas 1, 3, 4 y el monto 6 toma 4 + 1 + 1 (tres monedas) cuando 3 + 3 son dos. Un algoritmo verosímil que acierta en los ejemplos obvios es el tipo de bug más difícil de ver leyendo el código.',
      tests: [['amount 0 needs no coins', f => f([1, 2], 0) === 0], ['ordinary coins', f => f([1, 5, 10, 25], 30) === 2], ['impossible amount', f => f([5, 10], 3) === -1], ['greedy gives the wrong answer here', f => f([1, 3, 4], 6) === 2], ['greedy dead-ends here', f => f([4, 3], 6) === 2]] },
    lru: { name: 'Caché LRU', uses: [['Cachés del navegador y de la CDN', 'conservar lo que se usó hace poco y soltar el resto'], ['Buffer pools de bases de datos', 'qué páginas se quedan en memoria'], ['Memoizar llamadas lentas', 'con un tope para que la memoria no crezca sin fin'], ['Aplicaciones con LLM', 'guardar en caché embeddings y respuestas repetidas']],
      prompt: 'Implement makeLRU(capacity) in JavaScript, returning { get(key), set(key, value) }. When full, set evicts the least recently used key. Both get and set count as use. get returns undefined for a missing key. Both operations must be O(1); you may rely on Map keeping insertion order.\n\nTests first: basic get and set, eviction of the oldest, a get that saves a key from eviction, and overwriting an existing key (must not evict anything and must refresh it).',
      v1: function makeLRU(capacity) {
        const m = new Map();
        return {
          get(k) { return m.get(k); },               // reading does not count as use
          set(k, v) {
            if (m.size >= capacity && !m.has(k)) m.delete(m.keys().next().value);
            m.delete(k); m.set(k, v);
          }
        };
      },
      v2: function makeLRU(capacity) {
        const m = new Map();
        return {
          get(k) { if (!m.has(k)) return undefined; const v = m.get(k); m.delete(k); m.set(k, v); return v; },
          set(k, v) {
            if (m.size >= capacity && !m.has(k)) m.delete(m.keys().next().value);
            m.delete(k); m.set(k, v);
          }
        };
      },
      bug: 'get no marca la clave como usada recientemente, así que esto es una caché FIFO (el primero en entrar es el primero en salir) con etiqueta de LRU. Guarda, expulsa, se ve bien en una demo, y tira a la basura tu entrada más usada.',
      tests: [['stores and returns', f => { const c = f(2); c.set('a', 1); return c.get('a') === 1 && c.get('zz') === undefined; }], ['evicts the oldest', f => { const c = f(2); c.set('a', 1); c.set('b', 2); c.set('c', 3); return c.get('a') === undefined && c.get('c') === 3; }],
        ['a read saves a key from eviction', f => { const c = f(2); c.set('a', 1); c.set('b', 2); c.get('a'); c.set('c', 3); return c.get('a') === 1 && c.get('b') === undefined; }],
        ['overwriting refreshes and evicts nothing', f => { const c = f(2); c.set('a', 1); c.set('b', 2); c.set('a', 9); c.set('c', 3); return c.get('a') === 9 && c.get('b') === undefined; }]] },
    dijkstra: { name: 'Dijkstra', uses: [['Mapas', 'la ruta más rápida, no la de menos giros'], ['Enrutamiento de redes', 'el camino de menor latencia entre centros de datos'], ['Logística', 'la ruta de envío más barata'], ['Juegos', 'costo de movimiento sobre terreno variado']],
      prompt: 'Implement cheapest(graph, from, to) in JavaScript, where graph maps a node to an array of [neighbour, cost] pairs and costs are never negative. Return the lowest total cost, or Infinity if unreachable. Use Dijkstra\'s algorithm.\n\nTests first: from equals to, a single edge, unreachable, and a graph where the route with the fewest edges is NOT the cheapest. Also assert that the function throws on a negative cost.',
      v1: function cheapest(graph, from, to) {
        const queue = [[from, 0]], seen = new Set([from]);
        while (queue.length) {
          const [node, cost] = queue.shift();        // plain queue: breadth-first, ignores cost
          if (node === to) return cost;
          for (const [nb, w] of graph[node] || [])
            if (!seen.has(nb)) { seen.add(nb); queue.push([nb, cost + w]); }
        }
        return Infinity;
      },
      v2: function cheapest(graph, from, to) {
        const dist = { [from]: 0 }, done = new Set(), queue = [[from, 0]];
        while (queue.length) {
          queue.sort((a, b) => a[1] - b[1]);
          const [node, cost] = queue.shift();
          if (done.has(node)) continue;
          done.add(node);
          if (node === to) return cost;
          for (const [nb, w] of graph[node] || []) {
            if (w < 0) throw new Error('negative cost');
            if (dist[nb] === undefined || cost + w < dist[nb]) { dist[nb] = cost + w; queue.push([nb, dist[nb]]); }
          }
        }
        return Infinity;
      },
      bug: 'Es una búsqueda en anchura que va sumando los costos por el camino. Devuelve el costo de la ruta con menos aristas, que es correcto cada vez que esa ruta resulta ser también la más barata. Además nunca rechaza los costos negativos.',
      tests: [['same node costs 0', f => f({ a: [] }, 'a', 'a') === 0], ['single edge', f => f({ a: [['b', 4]], b: [] }, 'a', 'b') === 4], ['unreachable is Infinity', f => f({ a: [], b: [] }, 'a', 'b') === Infinity],
        ['cheapest is not the fewest edges', f => f({ a: [['f', 15], ['c', 2]], c: [['b', 1]], b: [['f', 3]], f: [] }, 'a', 'f') === 6],
        ['rejects a negative cost', f => { try { f({ a: [['b', -1]], b: [] }, 'a', 'b'); return false; } catch (err) { return true; } }]] }
  };
  const src = fn => { const lines = fn.toString().split('\n'); const pad = Math.min(...lines.slice(1).filter(l => l.trim()).map(l => l.match(/^ */)[0].length)); return lines.map((l, k) => k ? l.slice(pad) : l).join('\n'); };
  D.kit = el => {
    const k = K[el.dataset.key]; if (!k) { el.remove(); return; }
    let ver = 'v1', timer = null, ran = false;
    el.classList.add('kit');
    el.innerHTML = `<div class="hd">Constrúyelo con IA, con las pruebas primero · ${esc(k.name)}</div>
      <div class="kuses">${k.uses.map(u => `<div><b>${esc(u[0])}</b><span>${esc(u[1])}</span></div>`).join('')}</div>
      <div class="prompt"><div class="prompt-bar"><span>1 · El prompt: pruebas antes que código</span><button class="btn copy" data-copy>Copiar</button></div><pre>${esc(k.prompt)}</pre></div>
      <div class="kgrid"><div><h5 data-ih></h5><pre class="kcode" data-impl></pre></div>
      <div><h5>3 · Las pruebas, ejecutándose en esta página</h5><ul class="ktests">${k.tests.map(t => `<li><i></i><span>${esc(t[0])}</span></li>`).join('')}</ul></div></div>
      <div class="cap" aria-live="polite"></div>
      <div class="ctl"><button class="btn primary" data-a="run">Ejecutar las pruebas</button><button class="btn" data-a="fix" disabled>Aplicar la corrección y volver a ejecutar</button><button class="btn" data-a="src">Mostrar el código de las pruebas</button><output></output></div>
      <pre class="kcode" data-tsrc hidden>${esc(k.tests.map(t => `test(${JSON.stringify(t[0])}, ${t[1].toString()});`).join('\n'))}</pre>`;
    const cap = el.querySelector('.cap'), out = el.querySelector('output'), lis = [...el.querySelectorAll('.ktests li')];
    function paint() { el.querySelector('[data-ih]').textContent = ver === 'v1' ? '2 · Lo que el modelo escribió primero' : '2 · Después de la corrección'; el.querySelector('[data-impl]').textContent = src(k[ver]); }
    function run() { clearInterval(timer); lis.forEach(li => { li.className = ''; }); let i = 0, pass = 0; out.textContent = 'ejecutando…';
      const one = () => { if (i >= k.tests.length) { clearInterval(timer); ran = true; const all = pass === k.tests.length; out.textContent = `pasaron ${pass} de ${k.tests.length}`;
          cap.innerHTML = all ? (ver === 'v2' ? '<b>Todo en verde, y ahora significa algo</b>Las pruebas se escribieron antes que el código y primero fallaron, así que pasarlas es evidencia. Tu parte fue el prompt y la lista de casos. Deja las pruebas en el repositorio: protegen esta función del próximo cambio, lo haga quien lo haga.' : '<b>Todo en verde</b>')
            : `<b>${k.tests.length - pass} prueba${k.tests.length - pass > 1 ? 's' : ''} sin pasar: el código parecía correcto y no lo era</b>${esc(k.bug)}`;
          el.querySelector('[data-a=fix]').disabled = all; return; }
        let ok = false; try { ok = k.tests[i][1](k[ver]) === true; } catch (err) { ok = false; }
        lis[i].className = ok ? 'ok' : 'no'; if (ok) pass++; i++; };
      timer = setInterval(one, 260); one(); }
    el.addEventListener('click', ev => { const a = ev.target.dataset && ev.target.dataset.a; if (!a) return;
      if (a === 'run') run();
      if (a === 'fix') { ver = 'v2'; paint(); run(); }
      if (a === 'src') { const p = el.querySelector('[data-tsrc]'); p.hidden = !p.hidden; ev.target.textContent = p.hidden ? 'Mostrar el código de las pruebas' : 'Ocultar el código de las pruebas'; } });
    paint(); cap.innerHTML = '<b>Primero lee el código. ¿Lo aprobarías?</b>Después ejecuta las pruebas. Son reales: la función de la izquierda se ejecuta contra cada caso en tu navegador.';
    return () => clearInterval(timer);
  };

  // ---- the verified loop ------------------------------------------------------
  const LOOP = [
    ['Spec', 0, 'required', 'Tú escribes lo que se quiere', 'Para quién es, cómo se ve "terminado" en forma de afirmaciones comprobables, y qué queda fuera del alcance. Ningún modelo puede aportar esto, porque es una decisión sobre lo que tú quieres.', 'Una especificación corta en el repositorio'],
    ['Plan', 1, '', 'El agente propone un plan', 'Lee el código y enumera los archivos que va a cambiar, las pruebas que va a escribir y lo que no está claro. Todavía no se editó nada.', 'Un plan que puedes leer en dos minutos'],
    ['Contrato', 0, 'required', 'Tú apruebas el plan y las pruebas', 'El agente redacta pruebas a partir de tu especificación y te las muestra fallando. Tú compruebas que describan lo que pediste. De aquí en adelante son de solo lectura para el agente: son el contrato.', 'Pruebas que fallan, con commit y bloqueadas'],
    ['Construc.', 1, '', 'El agente implementa', 'Escribe código y ejecuta las pruebas en bucle hasta que pasan, en commits pequeños. Aquí puede trabajar solo porque pasar o fallar no admite ambigüedad.', 'Commits pequeños, pruebas que pasan en local'],
    ['Controles', 2, '', 'El pipeline verifica todo de nuevo', 'En una máquina limpia: pruebas, tipos, lint, escaneos de dependencias y de secretos, y un guardián que falla si se borraron o debilitaron pruebas. No se confía en la palabra de nadie, tampoco en la del agente.', 'Una ejecución del pipeline en verde, enlazada al commit'],
    ['Revisión IA', 1, '', 'Un segundo modelo revisa el diff', 'Una sesión nueva, que nunca vio la tarea, busca bugs, agujeros de seguridad y atajos. No comparte ninguna de las suposiciones del primer agente.', 'Comentarios de revisión en el pull request'],
    ['Revisión', 0, 'by risk', 'Tú revisas lo que podría hacer daño', 'Línea por línea para el inicio de sesión, el dinero, los datos personales y todo lo que no se pueda deshacer. Una lectura rápida para el resto. Aquí es donde tu atención rinde más.', 'Tu aprobación en el pull request'],
    ['Lanzam.', 2, '', 'Lanzamiento por etapas', 'Un entorno de preview para la branch, luego el 5% del tráfico, luego todos, con rollback automático si suben los errores.', 'Un registro del despliegue y un camino de vuelta'],
    ['Observ.', 2, '', 'Producción dice la verdad', 'Las tasas de error, la latencia y la métrica de producto se vigilan contra un objetivo. Para las funcionalidades con IA, las evaluaciones (evals) corren sobre tráfico real.', 'Dashboards y alertas'],
    ['Decisión', 0, 'required', 'Tú decides qué sigue', 'Conservar, cambiar o quitar. Lo que haya salido mal se convierte en una prueba nueva o en una línea nueva en el archivo de instrucciones del agente, así que el ciclo se vuelve más estricto en cada vuelta.', 'Una decisión, y una regla agregada']
  ];
  D.aiCycle = el => {
    let i = 0, timer = null; const X = k => 92 + k * 66, Y = l => 60 + l * 62, LN = ['Tú', 'Agente de IA', 'Automatización'];
    el.innerHTML = `<div class="hd">El ciclo verificado: un ciclo de desarrollo en el que puedes confiar</div>
      <p class="goal">Generar código es rápido y barato, así que ahora el ciclo se organiza alrededor de la prueba de que funciona. Cada etapa deja evidencia que la siguiente comprueba. Una persona es obligatoria en tres puntos y revisa según el riesgo en un cuarto.</p>
      <div class="scroll"><svg class="dg" viewBox="0 0 760 244" role="img" aria-label="Diez etapas en tres carriles: tú, el agente de IA y la automatización"></svg></div>
      <div class="cap" aria-live="polite"></div>
      <div class="ctl"><button class="btn" data-a="prev">Atrás</button><button class="btn primary" data-a="next">Siguiente etapa</button><button class="btn" data-a="play">Reproducir</button><output></output></div>`;
    const svg = el.querySelector('svg'), cap = el.querySelector('.cap'), out = el.querySelector('output');
    function draw() { let o = `<defs><marker id="cya" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path class="mk" d="M0 0L10 5L0 10z"/></marker></defs>`;
      LN.forEach((t, l) => { o += `<rect class="frame" x="6" y="${Y(l) - 26}" width="748" height="52" rx="10"/><text class="sub" x="14" y="${Y(l) + 4}">${t}</text>`; });
      LOOP.forEach((st, k) => { if (k < LOOP.length - 1) { const nx = LOOP[k + 1]; o += `<line class="edge${k === i - 1 ? ' on' : ''}" x1="${X(k) + (st[1] === nx[1] ? 31 : 0)}" y1="${Y(st[1]) + (st[1] === nx[1] ? 0 : nx[1] > st[1] ? 17 : -17)}" x2="${X(k + 1) - (st[1] === nx[1] ? 34 : 12)}" y2="${Y(nx[1]) + (st[1] === nx[1] ? 0 : nx[1] > st[1] ? -21 : 21)}" marker-end="url(#cya)"/>`; } });
      LOOP.forEach((st, k) => { o += `<rect class="box${k === i ? ' on' : ''}${st[2] ? ' hum' : ''}" x="${X(k) - 31}" y="${Y(st[1]) - 17}" width="62" height="34" rx="8"/><text text-anchor="middle" class="sub" x="${X(k)}" y="${Y(st[1]) + 4}">${st[0]}</text>`; });
      o += `<path class="edge" d="M${X(9)} ${Y(0) - 17} V10 H${X(0)} V${Y(0) - 21}" marker-end="url(#cya)"/><text class="sub" text-anchor="middle" x="400" y="26">lo que aprendiste se vuelve una prueba nueva o una regla nueva</text>`;
      svg.innerHTML = o; const st = LOOP[i];
      cap.innerHTML = `<b>${i + 1}. ${esc(st[3])}</b>${esc(st[4])}<span class="evi"><span class="pill${st[2] ? ' solid' : ''}">${st[2] === 'required' ? 'Persona obligatoria' : st[2] ? 'Persona, según el riesgo' : st[1] === 1 ? 'Lo hace la IA' : 'Automatizado'}</span> Evidencia que queda: ${esc(st[5])}</span>`;
      out.textContent = `${i + 1} / ${LOOP.length}`; el.querySelector('[data-a=prev]').disabled = i === 0; el.querySelector('[data-a=next]').disabled = i === LOOP.length - 1; }
    const stop = () => { clearInterval(timer); timer = null; el.querySelector('[data-a=play]').textContent = 'Reproducir'; };
    el.addEventListener('click', ev => { const a = ev.target.dataset && ev.target.dataset.a; if (!a) return;
      if (a === 'prev') { stop(); i = Math.max(0, i - 1); } if (a === 'next') { stop(); i = Math.min(LOOP.length - 1, i + 1); }
      if (a === 'play') { if (timer) { stop(); return; } if (i >= LOOP.length - 1) i = 0; ev.target.textContent = 'Pausa'; timer = setInterval(() => { if (i >= LOOP.length - 1) { stop(); return; } i++; draw(); }, 4200); }
      draw(); });
    draw(); return stop;
  };

  // ---- feature branches ---------------------------------------------------------
  D.branchFlow = el => {
    const ST = [
      ['main siempre se puede lanzar', 'Cada commit de main pasó el pipeline y podría ir a producción ahora mismo. Todo lo demás en esta lección existe para que eso siga siendo cierto.'],
      ['Abre una branch para un solo cambio pequeño', '<code>git switch -c feat/payment-links</code>. Una branch es una copia privada del historial. Una branch por tarea y, cuando hay agentes trabajando en paralelo, una branch (o worktree) por agente.'],
      ['Haz commits en pasos pequeños', 'Tú o el agente hacen commit a medida que cada pieza funciona. Los commits pequeños son fáciles de revisar y fáciles de deshacer.'],
      ['Haz push y abre un pull request', 'El pull request es la propuesta: "haz merge de esto en main". Abrirlo pone en marcha dos cosas automáticamente: el pipeline, y un entorno de preview con su propia URL.'],
      ['Mientras tanto, main avanza', 'Alguien del equipo hizo merge de algo. Cuanto más vive tu branch, más se aleja y peor será el conflicto cuando llegue. Trae main a tu branch todos los días.'],
      ['Trae main y resuelve el conflicto', 'Dos cambios tocaron las mismas líneas. Git se detiene y pregunta. Un agente puede proponer la resolución; tú la lees, porque un merge equivocado compila perfectamente.'],
      ['Las verificaciones pasan, la revisión aprueba', 'Pipeline en verde, una revisión por IA en frío y una aprobación humana proporcional al riesgo. La protección de branches hace que main rechace todo lo que no tenga estas tres cosas.'],
      ['Merge, despliegue, borrar la branch', 'Un único commit (squash) llega a main, el pipeline corre otra vez y lo despliega. La branch se borra. Vida total: idealmente menos de dos días. Las funcionalidades sin terminar se esconden detrás de un flag en lugar de vivir en una branch larga.']
    ];
    let i = 0, timer = null;
    el.innerHTML = `<div class="hd">Un cambio, de la branch a main</div><div class="scroll"><svg class="dg" viewBox="0 0 740 210" role="img" aria-label="Un historial de git con una línea main y una branch de funcionalidad"></svg></div><div class="cap" aria-live="polite"></div>
      <div class="ctl"><button class="btn" data-a="prev">Atrás</button><button class="btn primary" data-a="next">Siguiente paso</button><button class="btn" data-a="play">Reproducir</button><output></output></div>`;
    const svg = el.querySelector('svg'), cap = el.querySelector('.cap'), out = el.querySelector('output');
    const dot = (x, y, t, on, cls) => `<circle class="cm${on ? ' on' : ''}${cls ? ' ' + cls : ''}" cx="${x}" cy="${y}" r="11"/>${t ? `<text class="sub" text-anchor="middle" x="${x}" y="${y + (y < 100 ? -18 : 26)}">${t}</text>` : ''}`;
    function draw() { let o = `<text x="14" y="64">main</text><line class="edge" x1="70" y1="60" x2="${i >= 7 ? 700 : i >= 4 ? 470 : 240}" y2="60"/>`;
      o += dot(100, 60, 'a1', false) + dot(200, 60, 'a2', i === 0);
      if (i >= 4) o += dot(430, 60, 'colega', i === 4);
      if (i >= 1) { o += `<text x="14" y="154">feat/links</text><path class="edge${i === 1 ? ' on' : ''}" d="M200 71 C 200 150, 240 150, 280 150"/><line class="edge" x1="280" y1="150" x2="${i >= 5 ? 560 : i >= 2 ? 390 : 290}" y2="150"/>`; }
      if (i >= 2) o += dot(300, 150, 'pruebas', i === 2) + dot(380, 150, 'código', i === 2);
      if (i >= 3 && i < 7) o += `<rect class="box${i === 3 || i === 6 ? ' on' : ''}" x="596" y="118" width="134" height="64" rx="8"/><text text-anchor="middle" x="663" y="138">Pull request</text><text class="sub" text-anchor="middle" x="663" y="154">pipeline: ${i >= 6 ? 'pasó ✓' : i === 5 ? 'otra vez' : 'en curso'}</text><text class="sub" text-anchor="middle" x="663" y="170">${i >= 6 ? 'aprobado ✓' : 'preview-142.app'}</text>`;
      if (i >= 5) o += `<path class="edge${i === 5 ? ' on' : ''}" d="M430 71 C 430 130, 470 150, 500 150"/>` + dot(520, 150, 'merge main', i === 5);
      if (i >= 7) o += `<path class="edge on" d="M531 150 C 590 150, 600 60, 629 60"/>` + dot(640, 60, 'squash', true) + `<text class="sub" text-anchor="middle" x="640" y="92">desplegado</text>`;
      svg.innerHTML = o; cap.innerHTML = `<b>${esc(ST[i][0])}</b>${ST[i][1]}`; out.textContent = `${i + 1} / ${ST.length}`;
      el.querySelector('[data-a=prev]').disabled = i === 0; el.querySelector('[data-a=next]').disabled = i === ST.length - 1; }
    const stop = () => { clearInterval(timer); timer = null; el.querySelector('[data-a=play]').textContent = 'Reproducir'; };
    el.addEventListener('click', ev => { const a = ev.target.dataset && ev.target.dataset.a; if (!a) return;
      if (a === 'prev') { stop(); i = Math.max(0, i - 1); } if (a === 'next') { stop(); i = Math.min(ST.length - 1, i + 1); }
      if (a === 'play') { if (timer) { stop(); return; } if (i >= ST.length - 1) i = 0; ev.target.textContent = 'Pausa'; timer = setInterval(() => { if (i >= ST.length - 1) { stop(); return; } i++; draw(); }, 3200); }
      draw(); });
    draw(); return stop;
  };

  // ---- deploy strategies ----------------------------------------------------
  D.deployViz = el => {
    const o6 = 'oooooo', F = (srv, pct, err, t, m, idle) => ({ srv, pct, err, t, m, idle });
    const PLAN = {
      rolling: { name: 'Rolling', good: [F(o6, 0, 0, 'Versión 1 en seis servidores', 'Todo el tráfico va a la versión anterior.'), F('nnoooo', 33, 0, 'Reemplazar dos', 'Se sacan dos servidores, se actualizan y se vuelven a poner cuando pasan su health check.'), F('nnnnoo', 67, 0, 'Reemplazar dos más', 'Lo viejo y lo nuevo corren lado a lado, así que la versión nueva tiene que funcionar con el esquema anterior de la base de datos, y al revés.'), F('nnnnnn', 100, 0, 'Listo', 'No hacen falta servidores extra ni hay tiempo de inactividad. Es la opción por defecto en la mayoría de las plataformas.')],
        bad: [F(o6, 0, 0, 'Versión 1 en seis servidores', 'Todo el tráfico va a la versión anterior.'), F('nnoooo', 33, 33, 'Reemplazar dos: aparecen errores', 'Un tercio de las solicitudes llega ahora a la versión rota.'), F('oooooo', 0, 0, 'Fallan los health checks, el despliegue se revierte', 'La plataforma se detiene y vuelve a poner la versión anterior. Cerca de un tercio de los usuarios vio errores durante unos minutos.')] },
      bluegreen: { name: 'Blue-green', good: [F(o6, 0, 0, 'Blue está en vivo', 'Seis servidores con la versión 1.', 'xxxxxx'), F(o6, 0, 0, 'Levantar green al lado', 'Un segundo conjunto completo con la versión 2, que no recibe usuarios. Ejecuta smoke tests contra él.', 'nnnnnn'), F('nnnnnn', 100, 0, 'Accionar el cambio', 'El balanceador de carga manda a todos a green en un solo movimiento.', 'oooooo'), F('nnnnnn', 100, 0, 'Conservar blue una hora', 'Si algo se ve mal, volver atrás toma segundos. Costo: el doble de servidores durante el lanzamiento.', 'oooooo')],
        bad: [F(o6, 0, 0, 'Blue está en vivo', 'Seis servidores con la versión 1.', 'xxxxxx'), F(o6, 0, 0, 'Levantar green al lado', 'Los smoke tests pasan. El bug solo aparece con tráfico real.', 'nnnnnn'), F('nnnnnn', 100, 100, 'Cambio: a todos les toca el bug', 'Todos los usuarios quedan afectados a la vez. Esa es la debilidad de un cambio de golpe.', 'oooooo'), F(o6, 0, 0, 'Volver atrás', 'Segundos después todos están otra vez en blue. Recuperación rápida, pero nadie se salvó.', 'nnnnnn')] },
      canary: { name: 'Canary', good: [F(o6, 0, 0, 'Versión 1 en todos lados', ''), F('nooooo', 5, 0, 'Un servidor, 5% del tráfico', 'Una porción pequeña de usuarios reales recibe la versión 2. Su tasa de errores y su latencia se comparan con las del resto.'), F('nnnooo', 50, 0, 'Las métricas se ven iguales: ampliar', 'La promoción es automática cuando el canary está tan sano como la línea base.'), F('nnnnnn', 100, 0, 'Todos', 'Más lento que los otros, y el más seguro para todo lo que no puedas probar por completo de antemano.')],
        bad: [F(o6, 0, 0, 'Versión 1 en todos lados', ''), F('nooooo', 5, 5, 'Un servidor, 5% del tráfico: errores', 'La tasa de errores del canary está muy por encima de la línea base.'), F(o6, 0, 0, 'Rollback automático', 'El canary se retira sin que haya que despertar a nadie. Uno de cada veinte usuarios vio el bug, por poco tiempo. Por eso los equipos que despliegan muchas veces al día usan canaries.')] },
      flag: { name: 'Feature flag', good: [F('nnnnnn', 0, 0, 'El código nuevo está desplegado, pero apagado', 'La versión 2 está en todos los servidores, pero la funcionalidad nueva queda detrás de un flag apagado. Desplegar y lanzar son ahora dos actos separados.'), F('nnnnnn', 5, 0, 'Enciéndelo para el equipo, luego 5%', 'No hace falta desplegar: el servicio de flags decide por usuario.'), F('nnnnnn', 50, 0, 'La mitad de los usuarios', 'Puedes comparar las dos mitades, y eso es una prueba A/B gratis.'), F('nnnnnn', 100, 0, 'Todos, y después borra el flag', 'Los flags viejos son desorden que esconde bugs. Quítalos cuando la funcionalidad ya sea permanente.')],
        bad: [F('nnnnnn', 0, 0, 'El código nuevo está desplegado, pero apagado', 'Para los usuarios no cambió nada.'), F('nnnnnn', 5, 5, 'Encendido para el 5%: errores', 'La funcionalidad se comporta mal para los usuarios que la tienen.'), F('nnnnnn', 0, 0, 'Apagar el flag', 'Un clic, unos segundos, sin despliegue y sin rollback. La corrección sale después, detrás del mismo flag.')] }
    };
    let strat = 'canary', bad = false, i = 0, timer = null;
    el.innerHTML = `<div class="hd">Cuatro formas de lanzar una versión nueva</div><div class="ctl seg">${Object.keys(PLAN).map(k => `<button class="btn" data-s="${k}">${PLAN[k].name}</button>`).join('')}<label><input type="checkbox" data-bad> La versión nueva tiene un bug</label></div>
      <div class="scroll"><svg class="dg" viewBox="0 0 720 200" role="img" aria-label="Servidores con la versión anterior y la nueva, y la parte del tráfico que recibe cada una"></svg></div><div class="cap" aria-live="polite"></div>
      <div class="ctl"><button class="btn" data-a="prev">Atrás</button><button class="btn primary" data-a="next">Siguiente paso</button><button class="btn" data-a="play">Reproducir</button><output></output></div>`;
    const svg = el.querySelector('svg'), cap = el.querySelector('.cap'), out = el.querySelector('output');
    const fr = () => PLAN[strat][bad ? 'bad' : 'good'];
    function draw() { const f = fr()[i]; let o = `<text class="sub" x="20" y="24">servidores en vivo</text>`;
      [...f.srv].forEach((c, k) => { o += `<rect class="srv ${c === 'n' ? 'new' : 'old'}" x="${20 + k * 76}" y="34" width="66" height="44" rx="8"/><text text-anchor="middle" x="${53 + k * 76}" y="61">${c === 'n' ? 'v2' : 'v1'}</text>`; });
      if (f.idle) { o += `<text class="sub" x="500" y="24">${f.idle[0] === 'x' ? '' : 'en espera, sin tráfico'}</text>`; [...f.idle].forEach((c, k) => { if (c !== 'x') o += `<rect class="srv idle" x="${500 + (k % 3) * 70}" y="${34 + Math.floor(k / 3) * 26}" width="62" height="20" rx="5"/><text class="sub" text-anchor="middle" x="${531 + (k % 3) * 70}" y="${48 + Math.floor(k / 3) * 26}">${c === 'n' ? 'v2' : 'v1'}</text>`; }); }
      o += `<text class="sub" x="20" y="112">usuarios que llegan a la nueva ${strat === 'flag' ? 'funcionalidad' : 'versión'}: ${f.pct}%</text><rect class="srv old" x="20" y="120" width="680" height="18" rx="9"/><rect class="srv new" x="20" y="120" width="${6.8 * f.pct}" height="18" rx="9"/>`;
      o += `<text class="sub" x="20" y="166">solicitudes que fallan: ${f.err}%</text><rect class="srv old" x="20" y="174" width="680" height="14" rx="7"/><rect class="srv err" x="20" y="174" width="${6.8 * f.err}" height="14" rx="7"/>`;
      svg.innerHTML = o; cap.innerHTML = `<b>${esc(f.t)}</b>${esc(f.m)}`; out.textContent = `${i + 1} / ${fr().length}`;
      el.querySelectorAll('[data-s]').forEach(b => b.setAttribute('aria-pressed', b.dataset.s === strat));
      el.querySelector('[data-a=prev]').disabled = i === 0; el.querySelector('[data-a=next]').disabled = i === fr().length - 1; }
    const stop = () => { clearInterval(timer); timer = null; el.querySelector('[data-a=play]').textContent = 'Reproducir'; };
    el.addEventListener('click', ev => { const b = ev.target.closest('button'); if (!b) return; const a = b.dataset.a;
      if (b.dataset.s) { stop(); strat = b.dataset.s; i = 0; }
      if (a === 'prev') { stop(); i = Math.max(0, i - 1); } if (a === 'next') { stop(); i = Math.min(fr().length - 1, i + 1); }
      if (a === 'play') { if (timer) { stop(); return; } if (i >= fr().length - 1) i = 0; b.textContent = 'Pausa'; timer = setInterval(() => { if (i >= fr().length - 1) { stop(); return; } i++; draw(); }, 2400); }
      draw(); });
    el.querySelector('[data-bad]').addEventListener('change', ev => { stop(); bad = ev.target.checked; i = 0; draw(); });
    draw(); return stop;
  };

  // ---- step-through diagrams --------------------------------------------------
  D.vEnvs = el => flow(el, {
    w: 760, h: 240, label: 'Un cambio se promueve por los entornos local, pipeline, preview, staging y producción',
    nodes: [n('local', 14, 40, 'Local', 'tu máquina'), n('ci', 162, 40, 'Pipeline', 'máquina limpia'), n('prev', 310, 40, 'Preview', 'uno por branch'), n('stage', 458, 40, 'Staging', 'copia de producción'), n('prod', 606, 40, 'Producción', 'usuarios reales'),
      n('img', 162, 160, 'Un solo artefacto construido', 'la misma imagen en todo el recorrido', 270), n('cfg', 458, 160, 'Configuración', 'cambia según el entorno', 272)],
    edges: [e('local', 'ci', 'push'), e('ci', 'prev'), e('prev', 'stage', 'merge'), e('stage', 'prod', 'promover'), e('ci', 'img', 'construye')],
    steps: [
      s('Local: rápido y de mentira', 'Tu laptop, o un contenedor de desarrollo en la nube. La aplicación, una base de datos desechable con datos inventados, y stubs para todo lo que cueste dinero o envíe correos. Un solo comando debería levantarlo todo. Aquí también trabaja tu agente de código.', ['local']),
      s('El pipeline: una máquina limpia', 'Cada push se construye y se prueba desde cero en una máquina sin nada instalado. El "en mi máquina funciona" se resuelve aquí. El build produce un solo artefacto, por lo general una imagen de contenedor, etiquetado con el commit.', ['ci', 'img'], ['local-ci', 'ci-img']),
      s('Preview: uno por pull request', 'El pipeline despliega la branch en un entorno temporal con su propia URL y una base de datos vacía. Quienes revisan, quienes diseñan y el agente de revisión en frío hacen clic en lo real en lugar de imaginarlo a partir de un diff. Se destruye cuando se hace merge de la branch.', ['prev'], ['ci-prev']),
      s('Staging: un ensayo', 'Un entorno permanente con la misma forma que producción: los mismos servicios, el mismo código de infraestructura, datos realistas pero anonimizados. Aquí se ensayan las migraciones de base de datos y las integraciones riesgosas.', ['stage'], ['prev-stage']),
      s('Producción: usuarios reales, datos reales', 'Solo se llega por el pipeline, nunca a mano. Se lanza de forma gradual, vigilada y reversible.', ['prod'], ['stage-prod']),
      s('Promueve el mismo artefacto', 'La imagen que pasó en staging es exactamente la que corre en producción. Reconstruir en cada entorno significa que probaste algo distinto de lo que entregaste.', ['img']),
      s('Solo cambia la configuración', 'Dirección de la base de datos, claves de API, feature flags, nivel de log. Todo eso viene del entorno, nunca del código. Los secretos de producción viven en un gestor de secretos que ni tu laptop ni tu agente pueden leer.', ['cfg'])
    ]
  });
  D.vIac = el => flow(el, {
    w: 760, h: 240, label: 'Todo el ecosistema descrito en archivos del repositorio: contenedor, pipeline, infraestructura, y cómo se aplican los cambios en ellos',
    frames: [{ x: 8, y: 8, w: 232, h: 224, label: 'en tu repositorio' }],
    nodes: [n('dock', 24, 34, 'Dockerfile', 'cómo construir y ejecutar', 200), n('pipe', 24, 98, 'Archivo del pipeline', 'verificaciones y despliegue', 200), n('iac', 24, 162, 'Código de infraestructura', 'servidores, base de datos, DNS', 200),
      n('image', 310, 34, 'Imagen', 'en un registro', 150), n('run', 310, 98, 'Ejecución', 'en cada push', 150), n('plan', 310, 162, 'Plan', 'qué cambiaría', 150), n('envs', 560, 98, 'Entornos', 'preview, staging, producción', 190)],
    edges: [e('dock', 'image', 'build'), e('pipe', 'run'), e('iac', 'plan'), e('image', 'envs'), e('run', 'envs', 'despliega'), e('plan', 'envs', 'aplica')],
    steps: [
      s('Todo es un archivo que pasa por revisión', 'Si tus entornos se armaron a punta de clics en una consola de nube, nadie puede reproducirlos, revisar un cambio en ellos ni revertirlo. Descritos como archivos, tienen las mismas branches, pull requests e historial que tu código.', ['dock', 'pipe', 'iac']),
      s('Un contenedor: la aplicación y todo lo que necesita', 'Un Dockerfile enumera el sistema base, las dependencias y el comando de arranque. La imagen construida corre de forma idéntica en tu laptop, en el pipeline y en producción.', ['dock', 'image'], ['dock-image']),
      s('El pipeline como código', 'Un archivo dice qué corre en cada push: instalar, lint, verificar tipos, probar, construir la imagen, escanearla, desplegar un preview. Como está en el repositorio, cambiar las verificaciones es también un cambio que pasa por revisión.', ['pipe', 'run'], ['pipe-run']),
      s('Infraestructura como código', 'Herramientas como Terraform o Pulumi describen los servidores, la base de datos, la red y el DNS. <code>plan</code> muestra exactamente qué se crearía, cambiaría o destruiría antes de que pase nada.', ['iac', 'plan'], ['iac-plan']),
      s('Aplica a través del pipeline', 'Un cambio de infraestructura ya con merge lo aplica el pipeline, con sus propias credenciales. Staging y producción se construyen desde el mismo código con tamaños distintos, así que no pueden irse separando sin que nadie lo note.', ['plan', 'envs'], ['plan-envs', 'run-envs', 'image-envs']),
      s('Con un agente', 'Los agentes escriben bien Dockerfiles, archivos de pipeline y código de infraestructura, porque hay millones de ejemplos. Tú lees cada <code>plan</code> en persona antes de que se aplique: una línea que dice que una base de datos va a ser <em>reemplazada</em> (replaced) significa que sus datos se van a destruir. Y el agente nunca tiene las credenciales de producción. Las tiene el pipeline.', ['plan'])
    ]
  });
  D.vTddAi = el => flow(el, {
    w: 760, h: 240, label: 'El ciclo de pruebas primero con un modelo de IA: casos, pruebas que fallan, implementación, casos ocultos, comprobación por mutación',
    frames: [{ x: 8, y: 8, w: 744, h: 92, label: 'tú decides' }, { x: 8, y: 128, w: 744, h: 104, label: 'lo hace el modelo' }],
    nodes: [n('cases', 20, 36, 'Lista los casos', 'bordes, trampas, tamaños', 150), n('lock', 250, 36, 'Aprueba las pruebas', 'ahora de solo lectura', 150), n('hid', 480, 36, 'Casos ocultos', 'nunca los vio', 130), n('ok', 640, 36, 'Aceptar', null, 100),
      n('tests', 130, 160, 'Escribe pruebas', 'deben fallar', 140), n('impl', 330, 160, 'Implementa', 'hasta el verde', 140), n('mut', 530, 160, 'Rómpelo a propósito', 'las pruebas deben notarlo', 170)],
    edges: [e('cases', 'tests'), e('tests', 'lock'), e('lock', 'impl'), e('impl', 'hid'), e('hid', 'mut'), e('mut', 'ok')],
    steps: [
      s('1. Tú enumeras los casos', 'Antes de cualquier código: la entrada común, la entrada vacía, un solo elemento, duplicados, el tamaño más grande, y la trampa propia de este algoritmo. Esta lista es la parte que exige entender, y es corta.', ['cases']),
      s('2. El modelo escribe las pruebas, y fallan', 'Convierte tus casos en pruebas ejecutables y agrega una prueba de propiedades: comparar contra una versión lenta y evidentemente correcta en cientos de entradas aleatorias. Ejecútalas. Todo en rojo, porque no hay nada implementado.', ['tests'], ['cases-tests']),
      s('3. Tú las apruebas y las bloqueas', 'Lee las pruebas por encima: ¿dicen lo que quisiste decir? Haz commit y dile al modelo que son de solo lectura. Un modelo que puede editar las pruebas siempre puede llegar al verde.', ['lock'], ['tests-lock']),
      s('4. El modelo implementa hasta el verde', 'Ahora puede iterar por su cuenta. Que haya usado el algoritmo de manual o algo raro importa menos que antes, porque el comportamiento ya quedó fijado.', ['impl'], ['lock-impl']),
      s('5. Tú ejecutas casos que nunca vio', 'Guárdate dos o tres casos. Si el código pasa las pruebas visibles y falla las tuyas, se ajustó a las pruebas en lugar de resolver el problema.', ['hid'], ['impl-hid']),
      s('6. Rompe el código a propósito', 'Pídele al modelo que haga cinco ediciones pequeñas e incorrectas, una a la vez (<code>&lt;</code> por <code>&lt;=</code>, quitar una línea), y que ejecute las pruebas cada vez. Cada edición debería poner algo en rojo. Una edición que sobrevive muestra un hueco en tus pruebas.', ['mut'], ['hid-mut']),
      s('7. Acepta, y conserva las pruebas', 'Por último revisa el costo: mide el tiempo con 1,000, 10,000 y 100,000 elementos. Diez veces más entrada debería tardar unas diez veces más para O(n) y unas cien veces más para O(n²). Después haz merge del código y de las pruebas juntos.', ['ok'], ['mut-ok'])
    ]
  });
})();
