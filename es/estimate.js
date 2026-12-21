// Estimating a project under the cycle: time, cost and assets from a count of slices by risk tier.
// All per-stage figures are planning assumptions, stated on the page, and meant to be replaced by a team's own measurements.
(function () {
  const D = window.PATH_DEMOS || (window.PATH_DEMOS = {});
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const STG = ['Spec', 'Plan', 'Contrato', 'Construcción', 'Controles', 'Revisión IA', 'Revisión', 'Lanzamiento', 'Observación', 'Decisión'];
  const ROLE = { O: 'Responsable del resultado', B: 'Constructor', V: 'Verificador', S: 'Custodio' };

  // Per tier, per stage: minutes of machine time, minutes of attention by role, minutes waiting for a person (working hours).
  // [machine, {role: minutes}, wait]
  const T = [
    { name: 'Nivel 0', label: 'rutinario', eg: 'Una página de documentación interna', model: 1, dec: 0,
      st: [[1, { B: 5 }, 0], [0, {}, 0], [0, {}, 0], [5, {}, 0], [5, {}, 0], [0, {}, 0], [0, { V: 2 }, 0], [2, {}, 0], [0, {}, 0], [0, {}, 0]] },
    { name: 'Nivel 1', label: 'ordinario', eg: 'Un filtro nuevo en la lista de facturas', model: 8, dec: 0.5,
      st: [[2, { O: 10, B: 25 }, 0], [3, { B: 5 }, 0], [5, { V: 15 }, 20], [20, {}, 0], [8, {}, 0], [5, { V: 10 }, 0], [0, { V: 20 }, 120], [15, { B: 5 }, 0], [0, {}, 0], [0, { O: 5, B: 5 }, 0]] },
    { name: 'Nivel 2', label: 'sensible', eg: 'Un límite diario de retiros más alto para negocios verificados', model: 30, dec: 1.5,
      st: [[3, { O: 20, B: 60, V: 10 }, 0], [5, { B: 10, S: 5 }, 30], [8, { V: 45 }, 60], [40, {}, 0], [12, {}, 0], [10, { V: 20, B: 5 }, 0], [0, { V: 90 }, 240], [180, { B: 10, S: 5 }, 0], [0, {}, 0], [0, { O: 10, B: 10 }, 0]] },
    { name: 'Nivel 3', label: 'irreversible', eg: 'Una nueva versión del contrato de pagos en la blockchain', model: 120, dec: 3,
      st: [[5, { O: 60, B: 150, V: 30 }, 0], [10, { B: 30, S: 30 }, 120], [15, { V: 120 }, 240], [90, {}, 0], [20, {}, 0], [20, { V: 45, B: 15 }, 0], [0, { V: 240, B: 240 }, 480], [240, { B: 60, S: 60 }, 480], [0, {}, 0], [0, { O: 30, B: 30 }, 0]] }
  ];
  // Why each stage costs what it does. Shown on the page so a manager can disagree with a specific line.
  const WHY = [
    ['Spec', 'La escribe una persona; el agente solo ataca el borrador. Esta es la etapa que, según el experimento en vivo, decide el resultado, así que no es el lugar para ahorrar tiempo.', 'Supuesto. No se encontró ninguna medición publicada del tiempo dedicado a especificaciones para agentes. Esta es la línea menos segura.'],
    ['Plan', 'El agente coordinador lee el código y corta el trabajo. Una persona lee un plan de dos minutos. El trabajo sensible espera a que el Custodio mire los accesos o las dependencias nuevos.', 'Supuesto'],
    ['Contrato', 'Un agente redacta las pruebas en minutos. Una persona debe leer cada una, porque las pruebas son la definición de terminado. La espera es por que esa persona esté libre.', 'Supuesto'],
    ['Construcción', 'De uno a tres paquetes, cada uno dimensionado en alrededor de una hora de trabajo humano experto, que los agentes terminan en minutos. Corren uno tras otro cuando comparten archivos.', 'Medido: un agente de código tardó una mediana de 13 minutos en una tarea del tamaño de un issue, y 18 en el cuartil más lento (AIDev, 2025)'],
    ['Controles', 'Una ejecución completa del pipeline en una máquina limpia, más escaneos de seguridad en el trabajo sensible.', 'Medido: la mediana de una ejecución de pipeline es de unos 2 minutos y un cambio lanzado requiere unas 5 ejecuciones (CircleCI, 2026)'],
    ['Revisión por IA', 'Una revisión en frío hecha por un segundo modelo toma minutos. Una persona lee los hallazgos y responde cada uno.', 'Supuesto'],
    ['Revisión', 'Una persona lee con cuidado como máximo unas 400 líneas cambiadas por hora, y la atención cae después de una hora. Los paquetes sensibles tienen un tope de 200 líneas para que esto quepa en una sentada. La espera es la cola por un revisor, y suele ser el número individual más grande.', 'Velocidad de lectura: SmartBear y Cisco, 2006, nunca replicado. Espera: medida, ver la comparación más abajo'],
    ['Lanzamiento', 'Escalonado: una vista previa, una pequeña parte del tráfico, luego todos, con tiempo para observar entre pasos. El trabajo irreversible añade un ensayo.', 'Supuesto. Las empresas grandes publican periodos de observación de horas a días; un producto pequeño puede ir más rápido'],
    ['Observación', 'Continua y automática. Su costo está en la carga semanal y en la línea de herramientas, no en cada cambio.', 'Por diseño'],
    ['Decisión', 'Una mirada breve al número y a los hallazgos.', 'Supuesto']
  ];
  const BENCH = [
    ['Espera por un revisor', '2 horas para una entrega ordinaria, 4 para una sensible', 'Un pull request típico se toma en menos de una hora. Los escritos por agentes esperan mucho más: 17.6 horas en el cuartil más lento, frente a 3.4 en el trabajo sin asistencia.', 'LinearB, 2026, 8.1 millones de pull requests'],
    ['Una segunda ronda', '20% de las entregas', 'Entre 8 y 16% de los cambios fallan o necesitan retrabajo en el equipo mediano. Solo entre un tercio y cuatro quintos de los pull requests escritos por agentes llegan a fusionarse.', 'DORA, 2025; LinearB, 2026; AIDev, 2025'],
    ['Tiempo de construcción del agente', '20 minutos para una entrega ordinaria', 'Una mediana de 13 minutos por tarea del tamaño de un issue.', 'AIDev, 2025'],
    ['Velocidad de lectura en revisión', 'Como máximo 400 líneas cambiadas en una sentada', 'Con 200 a 400 líneas por revisión y sesiones de menos de una hora se encuentra la mayoría de los defectos.', 'SmartBear y Cisco, 2006'],
    ['De principio a fin', 'Unas 5 horas hábiles para una entrega ordinaria', 'Una cuarta parte de los equipos lanza un cambio en menos de un día. La mediana está entre un día y una semana.', 'DORA, 2025'],
    ['Gasto en modelos', '$8 para una entrega ordinaria, $30 sensible, $120 irreversible', 'Unos $13 por desarrollador por día activo con un agente. Las configuraciones con varios agentes usan aproximadamente entre 2 y 7 veces los tokens de un solo agente.', 'Documentación de Anthropic, 2025 y 2026'],
    ['Una hora-persona', '$60', 'Con todas las cargas incluidas: unos $93 en Estados Unidos, de $45 a $75 en Europa occidental, de $40 a $60 en América Latina.', 'Derivado de estadísticas salariales nacionales, 2025'],
    ['Herramientas', '$1,200 al mes', 'De $215 a $295 al mes para un equipo austero de cinco, de $800 a $1,600 con uso intensivo de agentes.', 'Precios de lista, diciembre de 2026'],
    ['Una auditoría externa', '$40,000 y 15 días hábiles', 'De $25,000 a $100,000 y de 2 a 12 semanas para una auditoría típica de contrato inteligente.', 'Guías publicadas por firmas de auditoría, 2026'],
    ['Tiempo para escribir una especificación', '35 minutos ordinaria, 90 sensible', 'No se encontró nada.', '']
  ];
  const sum = (t, f) => t.st.reduce((a, s) => a + f(s), 0);
  const att = s => Object.values(s[1]).reduce((a, b) => a + b, 0);
  const per = t => ({ m: sum(t, s => s[0]), a: sum(t, att), w: sum(t, s => s[2]), role: Object.fromEntries(Object.keys(ROLE).map(r => [r, sum(t, s => s[1][r] || 0)])) });
  const dur = m => m >= 2880 ? (Math.round(m / 480 * 2) / 2) + ' días hábiles' : m >= 90 ? (Math.round(m / 30) / 2) + ' h' : Math.round(m) + ' min';
  const money = v => '$' + (v >= 10000 ? Math.round(v / 1000) + 'k' : Math.round(v).toLocaleString('en-US'));

  // ---- one turn of the cycle, by tier
  D.cycleTime = el => {
    let k = 2;
    el.innerHTML = `<div class="hd">A dónde va el tiempo en una vuelta del ciclo</div>
      <p class="goal">En cada cambio corren tres relojes: las máquinas trabajando, la atención de una persona, y el tiempo que se pasa esperando a una persona. Elige un nivel y compáralos, etapa por etapa.</p>
      <div class="ctl wrap">${T.map((t, j) => `<button class="btn" data-k="${j}">${t.name} · ${t.label}</button>`).join('')}</div>
      <p class="legend"><span><i class="lg t1"></i>máquinas trabajando</span><span><i class="lg t2"></i>atención de una persona</span><span><i class="lg t3"></i>esperando a una persona</span></p>
      <div class="ctime" role="table" aria-label="Minutos por etapa"></div><div class="cap" aria-live="polite"></div>`;
    const rows = el.querySelector('.ctime'), cap = el.querySelector('.cap');
    function draw() { const t = T[k], p = per(t), max = Math.max(...t.st.map(s => s[0] + att(s) + s[2]), 1);
      rows.innerHTML = t.st.map((s, j) => { const r = [s[0], att(s), s[2]], who = Object.keys(s[1]).map(x => ROLE[x]).join(', ');
        return `<div class="r" role="row"><b>${j + 1} ${STG[j]}</b><span class="tr">${r.map((v, q) => v ? `<i class="t${q + 1}" style="width:${Math.max(1.2, v / max * 100).toFixed(1)}%"></i>` : '').join('')}</span><span class="n"${who ? ` title="${esc(who)}"` : ''}>${j === 8 ? 'continuo' : r[0] + r[1] + r[2] ? r.map((v, q) => v ? `<em class="t${q + 1}">${dur(v)}</em>` : '').join('') : 'no hace falta'}</span></div>`; }).join('');
      const work = p.m + p.a, all = work + p.w;
      cap.innerHTML = `<b>${esc(t.eg)}</b>Máquinas: <strong>${dur(p.m)}</strong>. Atención de las personas: <strong>${dur(p.a)}</strong>. Esperando a una persona: <strong>${dur(p.w)}</strong>. Las personas son el ${Math.round(p.a / work * 100)}% del trabajo, y las personas más la espera son el ${Math.round((p.a + p.w) / all * 100)}% del tiempo transcurrido.
        <span class="evi">Por sombrero: ${Object.keys(ROLE).filter(r => p.role[r]).map(r => `${ROLE[r]} ${dur(p.role[r])}`).join(' · ')}. Hacer al agente el doble de rápido ahorraría ${dur(p.m / 2)} de ${dur(all)}. Estos son supuestos de planificación, no mediciones. <a href="#estimate/s5">Mira en qué se basa cada etapa.</a></span>`;
      el.querySelectorAll('[data-k]').forEach((b, j) => { b.classList.toggle('primary', j === k); b.setAttribute('aria-pressed', j === k); }); }
    el.addEventListener('click', ev => { const b = ev.target.closest && ev.target.closest('[data-k]'); if (!b) return; k = +b.dataset.k; draw(); });
    draw();
  };

  // ---- the estimator
  const PRESETS = [
    ['Una funcionalidad', 'Enlaces de pago: una apuesta de dos semanas', { n0: 4, n1: 9, n2: 4, n3: 0, fresh: false }],
    ['Un primer lanzamiento', 'El neobanco hasta sus primeros clientes reales', { n0: 25, n1: 60, n2: 30, n3: 2, fresh: true }],
    ['Un sitio de contenido', 'Páginas de ayuda y un sitio de marketing', { n0: 12, n1: 14, n2: 1, n3: 0, fresh: true }]
  ];
  // Everything a manager can change. [key, label, min, max, step, default, unit]
  const IN = [
    ['n0', 'Entregas de Nivel 0: documentación interna', 0, 60, 1, 4, ''], ['n1', 'Entregas de Nivel 1: funcionalidades y correcciones ordinarias', 0, 120, 1, 9, ''], ['n2', 'Entregas de Nivel 2: inicio de sesión, dinero, datos personales', 0, 60, 1, 4, ''], ['n3', 'Entregas de Nivel 3: no se pueden deshacer', 0, 8, 1, 0, ''],
    ['people', 'Personas en la célula', 1, 5, 1, 3, ''], ['focus', 'Horas de concentración por persona por día', 2, 7, 0.5, 5, ' h'], ['rate', 'Costo de una hora-persona', 20, 200, 5, 60, '$'],
    ['rework', 'Entregas que necesitan una segunda ronda', 0, 70, 5, 20, '%'], ['waitx', 'Cuánto tiempo hacen esperar las personas al trabajo', 25, 800, 25, 100, '%'], ['modelx', 'Gasto en modelos frente al valor por defecto', 25, 400, 25, 100, '%'],
    ['tools', 'Herramientas por mes: pipeline, hosting, monitoreo, licencias de agentes', 0, 5000, 100, 1200, '$'], ['audit', 'Auditoría externa por entrega de Nivel 3', 0, 150000, 5000, 40000, '$'], ['auditd', 'Días hábiles que toma una auditoría externa', 0, 60, 1, 15, '']
  ];
  const OVERHEAD = 2.5, WATCH = 2, SETUP = 40, COOL = 1.25, REDO = 0.5; // hours per person per week of rhythm; Steward hours per week on the watch; hours to set up a new product; cool-down; share of a slice repeated on rework
  function calc(v, o) {
    o = o || {}; const n = [v.n0, v.n1, v.n2, v.n3], rw = Math.min(0.9, (v.rework / 100) * (o.rw || 1)), wx = (v.waitx / 100) * (o.wx || 1), mx = o.mx || 1, ppl = v.people + (o.plus || 0);
    let mach = 0, attn = 0, wait = 0, model = 0, lead = 0, slices = 0; const role = { O: 0, B: 0, V: 0, S: 0 };
    T.forEach((t, k) => { const p = per(t), f = n[k] * (1 + rw * REDO); slices += n[k];
      mach += f * p.m * mx; attn += f * (p.a + t.dec * 5); wait += f * (p.w + t.dec * 60) * wx; model += n[k] * (1 + rw) * t.model * (v.modelx / 100);
      Object.keys(role).forEach(r => { role[r] += f * p.role[r]; }); role.O += f * t.dec * 5;
      lead += f * (p.m * mx + p.a + (p.w + t.dec * 60) * wx); });
    const setup = v.fresh ? SETUP * 60 : 0; attn += setup; role.S += setup;
    const capDay = ppl * Math.max(0.5, v.focus - OVERHEAD / 5) * 60 - WATCH * 60 / 5;     // minutes of slice work the pod can give per day
    const byPeople = attn / Math.max(30, capDay), byFlow = lead / (480 * 2 * ppl);       // two slices in flight per person
    const days = Math.max(Math.max(byPeople, byFlow) * COOL, v.n3 ? v.auditd + 3 : 0), weeks = days / 5;
    const ohHours = weeks * (ppl * OVERHEAD + WATCH), hours = attn / 60 + ohHours;
    const cost = { people: hours * v.rate, model, tools: v.tools * weeks / 4.35, audit: v.n3 * v.audit };
    const pod = ppl * 40 * weeks * v.rate;
    return { pod, slices, mach, attn, wait, role, days, weeks, hours, cost, total: cost.people + cost.model + cost.tools + cost.audit, bound: byPeople >= byFlow ? 'people' : 'flow', byPeople, byFlow, ppl };
  }
  D.estimate = el => {
    const v = { fresh: false }; IN.forEach(x => v[x[0]] = x[5]);
    const grp = [['El trabajo', IN.slice(0, 4)], ['La célula', IN.slice(4, 7)], ['Cómo va', IN.slice(7, 10)], ['Otros costos', IN.slice(10)]];
    el.innerHTML = `<div class="hd">Estimar un proyecto</div>
      <p class="goal">Cuenta el trabajo como entregas verticales por nivel de riesgo, describe la célula, y lee el tiempo, el costo y lo que necesitas. Una entrega vertical es un cambio comprobable que llega a los usuarios. Parte de un ejemplo, y luego cambia cualquier número.</p>
      <div class="ctl wrap">${PRESETS.map((p, k) => `<button class="btn" data-p="${k}" title="${esc(p[1])}">${esc(p[0])}</button>`).join('')}<label><input type="checkbox" data-fresh> Un producto nuevo: todavía sin pipeline ni entornos</label></div>
      ${grp.map(g => `<h4 class="esth">${g[0]}</h4><div class="sliders">${g[1].map(x => `<label for="es-${x[0]}">${x[1]}<output></output><input type="range" id="es-${x[0]}" data-f="${x[0]}" min="${x[2]}" max="${x[3]}" step="${x[4]}" value="${x[5]}"></label>`).join('')}</div>`).join('')}
      <div class="estout" aria-live="polite"></div>`;
    const out = el.querySelector('.estout');
    function draw() {
      IN.forEach(x => { const i = el.querySelector('#es-' + x[0]); i.value = v[x[0]]; i.previousElementSibling.textContent = x[6] === '$' ? '$' + v[x[0]].toLocaleString('en-US') : v[x[0]] + x[6]; });
      el.querySelector('[data-fresh]').checked = v.fresh;
      const r = calc(v), lo = calc(v, { rw: 0.5, wx: 0.5 }), hi = calc(v, { rw: 2, wx: 2 });
      const wk = x => x.weeks < 1 ? Math.max(1, Math.round(x.days)) + ' días' : (Math.round(x.weeks * 2) / 2) + ' semanas';
      const warn = [];
      if (v.people === 1 && (v.n2 || v.n3)) warn.push('Una sola persona no puede lanzar Nivel 2 sobre datos de otras personas ni ningún Nivel 3: ambos necesitan a un segundo humano, y un modelo no cuenta. Añade una persona o quita esas entregas.');
      if (v.people === 2 && v.n3) warn.push('El Nivel 3 necesita dos personas y un revisor externo. Con una célula de dos, ambas quedan ocupadas en cada entrega de ese tipo.');
      if (r.role.V / r.attn > 0.45 && v.people > 1) warn.push('Casi la mitad de toda la atención es del Verificador. Si una sola persona lleva ese sombrero, es el cuello de botella: planifica primero las horas de revisión.');
      if (!r.slices) warn.push('Añade al menos una entrega.');
      const sens = [['Agentes el doble de rápidos', calc(v, { mx: 0.5 })], ['Las personas responden el doble de rápido', calc(v, { wx: 0.5 })], ['La mitad de retrabajo', calc(v, { rw: 0.5 })], ['Una persona más', calc(v, { plus: 1 })]].map(s => [s[0], r.days - s[1].days, r.total - s[1].total]);
      const smax = Math.max(...sens.map(s => Math.abs(s[1])), 0.1), bets = Math.ceil(r.weeks / 4), c = r.cost;
      const roleRows = Object.keys(ROLE).map(k => [ROLE[k], r.role[k] / 60]).filter(x => x[1] > 0.05);
      out.innerHTML = `<div class="stats est"><div><b>${wk(r)}</b><small>de calendario, lo probable. ${wk(lo)} si va bien, ${wk(hi)} si no</small></div><div><b>${money(r.total)}</b><small>lo probable. De ${money(lo.total)} a ${money(hi.total)}</small></div><div><b>${Math.round(r.hours)} h</b><small>de atención de personas, ${Math.round(r.mach / 60)} h de tiempo de máquina</small></div><div><b>${bets}</b><small>apuesta${bets > 1 ? 's' : ''} de cuatro semanas, con enfriamiento</small></div></div>
        ${warn.map(w => `<p class="verdict warn">${esc(w)}</p>`).join('')}
        <div class="cap"><b>Lo que lo limita: ${r.bound === 'people' ? 'la atención de las personas' : 'la espera'}</b>${r.bound === 'people' ? `La célula puede dedicar unas ${Math.round((r.ppl * Math.max(0.5, v.focus - OVERHEAD / 5) * 60 - WATCH * 12) / 60)} horas al día a las entregas, y el trabajo necesita ${Math.round(r.attn / 60)}. Los agentes esperan a las personas, nunca al revés.` : `Hay horas suficientes, pero las entregas se quedan en colas. Con dos entregas en curso por persona, la espera marca el ritmo.`} Las máquinas representan el ${Math.round(r.mach / (r.mach + r.attn) * 100)}% del tiempo de trabajo y el ${Math.round(c.model / r.total * 100)}% del costo.</div>
        <div class="estgrid"><div><h5>A dónde va el dinero</h5><div class="tablewrap"><table class="plan"><tr><td>Personas, ${Math.round(r.hours)} h a $${v.rate}</td><td class="num">${money(c.people)}</td></tr><tr><td>Modelos, ${r.slices} entregas</td><td class="num">${money(c.model)}</td></tr><tr><td>Herramientas, ${(r.weeks / 4.35).toFixed(1)} meses</td><td class="num">${money(c.tools)}</td></tr>${v.n3 ? `<tr><td>Auditorías externas, ${v.n3}</td><td class="num">${money(c.audit)}</td></tr>` : ''}<tr><td><b>Total</b></td><td class="num"><b>${money(r.total)}</b></td></tr><tr><td>Por entrega</td><td class="num">${r.slices ? money(r.total / r.slices) : ''}</td></tr><tr><td class="src">Si la célula no hace nada más durante todo el periodo, su salario es</td><td class="num src">${money(r.pod)}</td></tr></table></div></div>
          <div><h5>De quién son las horas</h5><div class="tablewrap"><table class="plan">${roleRows.map(x => `<tr><td>${x[0]}</td><td class="num">${Math.round(x[1])} h</td></tr>`).join('')}<tr><td>Ritmo y la guardia</td><td class="num">${Math.round(r.hours - r.attn / 60)} h</td></tr></table></div></div></div>
        <h5 class="esth">Qué lo acortaría</h5><div class="ctime">${sens.map(s => `<div class="r"><b>${esc(s[0])}</b><span class="tr"><i class="t2" style="width:${Math.max(0, s[1] / smax * 100).toFixed(1)}%"></i></span><span class="n">${s[1] > 0.2 ? 'ahorra ' + (Math.round(s[1] * 2) / 2) + ' días' : 'casi nada'}${s[2] < -1 ? ', cuesta ' + money(-s[2]) + ' más' : s[2] > 1 ? ', ' + money(s[2]) + ' menos' : ''}</span></div>`).join('')}</div>
        <h5 class="esth">Lo que necesitas tener</h5><ul class="plain assets">${assets(v, r).map(a => `<li><strong>${a[0]}:</strong> ${a[1]}</li>`).join('')}</ul>`;
    }
    const assets = (v, r) => [
      ['Personas', `${v.people}, que cubren cuatro sombreros: Responsable del resultado, Constructor, Verificador, Custodio.${v.n2 || v.n3 ? ' El Constructor y el Verificador de una entrega sensible son personas distintas.' : ''}`],
      ['Agentes', `Un agente coordinador, un explorador, un redactor de pruebas, hasta ${v.people * 2} agentes constructores a la vez (dos entregas en curso por persona), y un agente revisor sobre un modelo distinto al de los constructores.`],
      ['Dos proveedores de modelos', 'Uno para construir, uno para la revisión en frío, cada uno aprobado para los datos que va a ver.'],
      ['Un pipeline', `Pruebas, tipos, escaneos y una protección contra pruebas debilitadas, en una máquina limpia.${v.fresh ? ' Todavía no está construido: se incluye alrededor de una semana hábil del tiempo del Custodio.' : ''}`],
      ['Entornos', 'Una copia por cambio, una copia de staging, y producción con lanzamiento escalonado y reversión.'],
      ['El papel', 'Una apuesta, una especificación por entrega, el registro de ejecución, el registro de hallazgos y los inventarios.']
    ].concat(v.n2 || v.n3 ? [['Para el trabajo sensible', 'Pruebas de casos de abuso ejecutadas desde fuera, notas de amenazas, y flags para lanzar primero al 5%.']] : [])
      .concat(v.n3 ? [['Para el trabajo irreversible', `Un entorno de ensayo, un tope y una pausa, y un auditor externo para ${v.n3} entrega${v.n3 > 1 ? 's' : ''}. Resérvalo al inicio: una auditoría toma unos ${v.auditd} días hábiles y corre en paralelo con el resto del trabajo.`]] : []);
    el.addEventListener('input', ev => { const t = ev.target; if (t.dataset.f) v[t.dataset.f] = +t.value; if (t.hasAttribute('data-fresh')) v.fresh = t.checked; draw(); });
    el.addEventListener('click', ev => { const b = ev.target.closest && ev.target.closest('[data-p]'); if (!b) return; Object.assign(v, PRESETS[+b.dataset.p][2]); draw(); });
    draw();
  };

  window.PATH_EST = { T, calc, per,
    html() {
      const row = (t) => { const p = per(t); return `<tr><td><b>${t.name}</b> · ${t.label}<br><span class="src">${esc(t.eg)}</span></td><td class="num">${dur(p.m)}</td><td class="num">${dur(p.a)}</td><td class="num">${dur(p.w)}</td><td class="num">${dur(p.m + p.a + p.w)}</td><td class="num">$${t.model}</td></tr>`; };
      return `<div class="col wide" style="--line:var(--signal)">
      <header class="st-head"><div class="meta"><span class="pill solid">Estimar un proyecto</span><span class="pill">Parte 2 del estándar</span><span class="pill">nuevo en la versión 2.2</span><span class="pill">supuestos de planificación, no mediciones</span></div>
        <h1>Cuánto tiempo, cuánto dinero, y qué necesitas</h1><p class="lede">Los agentes hicieron rápida la construcción, así que un proyecto ya no se dimensiona por cuánto código necesita. Se dimensiona por cuántas decisiones y revisiones deben hacer las personas, y por qué tan riesgosos son los cambios. Esta página convierte un conteo de cambios en tiempo, costo y una lista de lo que debe estar listo.</p></header>
      <section class="block"><h2><small>La unidad</small>Cuenta entregas verticales, no líneas ni puntos de historia</h2>
        <div class="prose" style="max-width:760px"><p>Una <strong>entrega vertical</strong> es un cambio comprobable que llega a los usuarios: una especificación, un conjunto de pruebas aprobadas, de uno a tres paquetes de trabajo de agentes. Para contarlas, enumera lo que el producto debe hacer como afirmaciones que alguien podría comprobar, y dale a cada una su propia entrega, salvo que dos sean trivialmente el mismo cambio. Luego ordénalas según lo que tocan.</p></div>
        <div class="tablewrap"><table class="plan"><tr><th>Una entrega vertical</th><th>Máquinas</th><th>Atención de personas</th><th>Espera</th><th>De principio a fin</th><th>Gasto en modelos</th></tr>${T.map(row).join('')}</table></div>
        <p class="src" style="max-width:760px">"De principio a fin" está en horas hábiles, con ocho por día. La espera es el tiempo que un cambio queda detenido hasta que una persona está libre para decidir o revisar. La auditoría externa del Nivel 3 se añade por separado en el estimador, y corre en paralelo con el resto del trabajo.</p></section>
      <section class="block"><h2><small>El estimador</small>De un conteo de entregas verticales a un plan</h2><figure class="demo" data-demo="estimate"></figure></section>
      <section class="block"><h2><small>Una vuelta</small>A dónde va el tiempo, etapa por etapa</h2><figure class="demo" data-demo="cycleTime"></figure></section>
      <section class="block" style="max-width:760px"><h2><small>Cómo leerlo</small>Cinco cosas que dicen los números</h2>
        <div class="prose"><ul><li><strong>Las personas marcan el ritmo.</strong> En todos los ejemplos, las máquinas son una parte pequeña del tiempo de trabajo y un pequeño porcentaje del costo. Un modelo más rápido no cambia casi nada.</li>
        <li><strong>El riesgo fija el precio.</strong> Una entrega sensible requiere unas cuatro veces la atención de una ordinaria, y una irreversible unas tres veces eso otra vez. Bajar un cambio de nivel por diseño, por ejemplo haciéndolo reversible, es el mayor ahorro disponible.</li>
        <li><strong>El Verificador es el sombrero escaso.</strong> Leer pruebas y revisar según el nivel es aproximadamente la mitad de toda la atención. Planifica un proyecto a partir de las horas de revisión, no de las horas de construcción.</li>
        <li><strong>La espera es gratis y es cara.</strong> No cuesta salario y cuesta la mayor parte del calendario. Responder rápido las solicitudes de decisión y las revisiones acorta un proyecto más que añadir una persona.</li>
        <li><strong>La fecha es fija, el alcance no.</strong> Con este método una apuesta tiene una duración fija. Usa la estimación para decidir cuántas entregas caben, y cuando no quepan recorta entregas, nunca las comprobaciones.</li></ul></div></section>
      <section class="block"><h2><small>La base</small>Los supuestos, etapa por etapa</h2>
        <p style="max-width:760px">Todas las cifras de arriba salen de esta tabla y de los minutos por etapa del diagrama. Si no estás de acuerdo con una línea, sabes qué número cambiar.</p>
        <div class="tablewrap"><table class="plan"><tr><th>Etapa</th><th>Por qué toma lo que toma</th><th>Base</th></tr>${WHY.map(w => `<tr><td><b>${w[0]}</b></td><td>${esc(w[1])}</td><td class="src">${esc(w[2])}</td></tr>`).join('')}</table></div>
        <div class="tablewrap"><table class="plan"><tr><th>También se cuenta</th><th>Valor</th><th>Por qué</th></tr>
          <tr><td><b>Retrabajo</b></td><td>Una segunda ronda repite la mitad del trabajo de una entrega</td><td>La construcción, los controles y las dos revisiones corren de nuevo; la especificación y las pruebas en general se mantienen.</td></tr>
          <tr><td><b>Solicitudes de decisión</b></td><td>0.5, 1.5 y 3 por entrega para los Niveles 1 a 3; cinco minutos para responder, una hora de espera</td><td>El agente coordinador se detiene y pregunta. Más de tres en una entrega la devuelven a Especificación.</td></tr>
          <tr><td><b>Ritmo</b></td><td>${OVERHEAD} horas por persona por semana</td><td>El reporte escrito, la demo y los números semanales, la revisión del método en cada apuesta.</td></tr>
          <tr><td><b>La guardia</b></td><td>${WATCH} horas por semana del Custodio</td><td>Los inventarios, los accesos, los parches y los ensayos no se detienen mientras corre un proyecto.</td></tr>
          <tr><td><b>Enfriamiento</b></td><td>Una quinta parte de cada apuesta</td><td>El método lo reserva, así que el calendario es una cuarta parte más largo que el trabajo.</td></tr>
          <tr><td><b>En curso</b></td><td>Dos entregas por persona</td><td>El límite del método. Pone un tope a cuánta espera puede solaparse.</td></tr>
          <tr><td><b>Un producto nuevo</b></td><td>${SETUP} horas de preparación</td><td>Pipeline, entornos, archivo de reglas e inventarios antes de la primera entrega.</td></tr>
          <tr><td><b>El rango</b></td><td>La mitad y el doble</td><td>"Va bien" reduce a la mitad el retrabajo y la espera; "no va bien" duplica ambos.</td></tr></table></div></section>
      <section class="block"><h2><small>Compruébalo</small>Los valores por defecto frente a mediciones publicadas</h2>
        <p style="max-width:760px">Donde existe una medición, aquí está junto al valor por defecto. La mayoría de las mediciones de cambios escritos por agentes describen herramientas de 2025. Dos valores por defecto son deliberadamente mejores que lo que logran los equipos típicos, porque el método lo exige: mueve los controles deslizantes si tu equipo todavía no está ahí.</p>
        <div class="tablewrap"><table class="plan"><tr><th>Número</th><th>El valor por defecto aquí</th><th>Lo que se ha medido</th><th>Fuente</th></tr>${BENCH.map(b => `<tr><td><b>${esc(b[0])}</b></td><td>${esc(b[1])}</td><td>${esc(b[2])}</td><td class="src">${esc(b[3])}</td></tr>`).join('')}</table></div></section>
      <section class="block" style="max-width:760px"><h2><small>Límites honestos</small>Lo que esto no te puede decir</h2>
        <div class="prose"><ul><li><strong>Nada de esto se midió en un equipo que use este método.</strong> Los minutos son supuestos de planificación, contrastados con estudios publicados donde los hay. Trata las dos primeras apuestas como calibración: cronometra cada etapa, y luego reemplaza estos números por los tuyos.</li>
        <li><strong>El descubrimiento no está incluido.</strong> Averiguar qué vale la pena construir, hablar con usuarios y dar forma a una apuesta ocurren antes de la primera entrega.</li>
        <li><strong>Las entregas no son iguales.</strong> La estimación es buena para treinta entregas y mala para tres.</li>
        <li><strong>No cubre lo que ya está corriendo.</strong> Los incidentes, el soporte y las migraciones apartan a las personas del plan.</li></ul></div></section>
      <nav class="pager"><a href="#method">← Tandem, el método</a><a href="#agents">Los agentes en acción →</a></nav></div>`;
    }
  };
})();
