// The standard's two normative parts: the cycle (DevSecOps with AI, drawn as a cycle) and
// Tandem, the working method for people, teams and their agents. Version 2.1: revised after field tests,
// then after an adversarial review (agents.js holds the part about how agents are organised).
(function () {
  // The one place the version is set. Every page reads it from here.
  const VERSION = '2.2', VDATE = 'diciembre de 2026';
  // [version, what it was, how it was checked]
  const HISTORY = [
    ['1.0', 'El ciclo, trece reglas, cuatro roles y cuatro niveles de riesgo.', 'Probada sobre el papel contra 46 casos reales, seis proyectos y nueve contextos, y en un experimento de construcción en vivo. Le fue mal.'],
    ['2.0', 'Reescrita a partir de esas pruebas: la guardia sobre lo que ya está en producción, niveles rehechos, diecinueve reglas, seis perfiles, una capa por encima de la célula.', 'Revisada por un crítico cuya única tarea era atacarla. No se probó con casos reales.'],
    ['2.1', 'Cómo se organizan los agentes: retroalimentación en cada etapa, reglas de dimensionamiento, el agente coordinador, los disparadores que envían una decisión a una persona. Veinticinco reglas.', 'Contrastada con la práctica publicada. No se probó.'],
    ['2.2', 'Tiempo y costo: en qué gasta su tiempo un cambio, objetivos de mismo día y de dos días según el nivel, "esperando a una persona" como número que se sigue, y un estimador de proyectos.', 'Valores por defecto comparados con mediciones publicadas. No se probó.']
  ];
  window.TANDEM = { version: VERSION, date: VDATE, HISTORY };
  const D = window.PATH_DEMOS || (window.PATH_DEMOS = {});
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  // ---- the cycle: [name, lane (0 you, 1 agent, 2 automation), human?, title, what happens, security at this stage, AI's part, evidence]
  const CY = [
    ['Spec', 0, 'required', 'Una persona escribe lo que se quiere', 'Para quién es, el número que debería moverse, cómo se ve "terminado" en forma de afirmaciones comprobables, qué queda fuera del alcance y el nivel de riesgo. Ningún modelo puede aportar esto, porque es una decisión sobre lo que tú quieres.', 'Notas de amenazas: qué datos se tocan, quién podría abusar de esto, qué no debe ocurrir nunca. Aquí se fija el nivel de riesgo. Su piso depende de lo que el cambio toca, y el autor puede subirlo pero nunca bajarlo.', 'Ataca el borrador: qué es ambiguo, qué caso falta, cómo podría lanzarse y aun así fallar.', 'Una especificación breve en el repositorio'],
    ['Plan', 1, '', 'El trabajo se planifica y se corta a medida', 'El agente coordinador lee el código, enumera lo que no está claro y corta el trabajo en paquetes lo bastante pequeños para un agente cada uno. Las decisiones abiertas van a una persona antes de construir nada. Todavía no se ha editado nada.', 'Se lee el plan en busca de dependencias nuevas, flujos de datos nuevos y permisos nuevos antes de que exista ninguno.', 'Escribe el plan y dimensiona los paquetes. Una persona lo edita.', 'Un plan que se lee en dos minutos, en el registro de ejecución'],
    ['Contrato', 0, 'required', 'Una persona aprueba las pruebas', 'Un agente que no hará la construcción redacta pruebas a partir de la especificación y las muestra fallando. Una persona comprueba que dicen lo que se pidió. Desde aquí son de solo lectura para el agente: son el contrato.', 'Los casos de abuso se convierten en pruebas: el registro de otro usuario, una solicitud repetida, un monto negativo, un token falsificado.', 'Redacta las pruebas y propone casos límite que a una persona se le podrían escapar.', 'Pruebas que fallan, confirmadas en un commit y bloqueadas'],
    ['Construcción', 1, '', 'El agente implementa', 'Cada paquete va a un agente que escribe código y corre las pruebas en un bucle hasta que pasan, dentro de un presupuesto. Aquí puede trabajar solo porque pasar y fallar no admiten ambigüedad. Lo que devuelve es una afirmación, y el agente coordinador vuelve a ejecutar la evidencia.', 'El agente trabaja en un sandbox con el mínimo acceso que la tarea necesita: sin datos de producción, sin secretos, sin llaves.', 'Hace el trabajo.', 'Commits pequeños, pruebas que pasan en local'],
    ['Controles', 2, '', 'El pipeline lo comprueba todo otra vez', 'En una máquina limpia: pruebas, tipos y lint, y una protección que falla si se borró o se debilitó una prueba. No se acepta la palabra de nadie, tampoco la del agente.', 'Análisis estático, escaneo de dependencias y de secretos, una lista de cada componente que se entrega. Se ha demostrado que cada control detecta un caso malo conocido, y el propio pipeline se protege como si fuera producción.', 'Ninguno. Esta etapa, a propósito, no es un modelo.', 'Una ejecución del pipeline en verde, enlazada al commit'],
    ['Revisión IA', 1, '', 'Un segundo modelo revisa el diff en frío', 'Una sesión nueva que nunca vio la tarea busca bugs, atajos y cualquier cosa que el primer agente haya dado por supuesta.', 'Una pasada de seguridad dedicada, hecha por un modelo distinto con un contexto limpio: comprobaciones de propiedad que faltan, inyección, secretos en los logs, valores por defecto inseguros. Cada hallazgo se corrige o se responde.', 'Revisa. No debe ser la sesión que escribió el código.', 'Comentarios de revisión en el pull request'],
    ['Revisión', 0, 'by risk', 'Una persona revisa lo que podría hacer daño', 'Línea por línea para el inicio de sesión, el dinero, los datos personales y todo lo que no se puede deshacer. Una lectura rápida para el resto. El nivel de riesgo dice quién y con qué profundidad.', 'La revisión de seguridad humana. Para el nivel más alto, una segunda persona y, donde corresponda, una auditoría externa.', 'Resume el diff y señala las líneas riesgosas. El juicio sigue siendo de la persona.', 'Una aprobación con nombre en el pull request'],
    ['Lanzamiento', 2, '', 'Un lanzamiento escalonado', 'Una vista previa del cambio, luego una pequeña parte del tráfico real, luego todos, con reversión automática (rollback) si suben los errores.', 'Builds firmados, secretos inyectados al desplegar, y una comprobación de que lo que está corriendo es lo que se revisó. Para todo lo irreversible: un ensayo, un tope y una pausa.', 'Redacta el flag, la alerta y el runbook.', 'Un registro del despliegue y un camino de vuelta'],
    ['Observación', 2, '', 'Producción dice la verdad', 'Las tasas de error, la latencia y la métrica de producto se vigilan contra objetivos. En las funciones de IA, las evals corren sobre tráfico real.', 'Alertas ante accesos inusuales, cada una con una persona con nombre. Logs de auditoría que nadie puede editar. Topes permanentes sobre dinero y datos, y vigilancia de fallas recién anunciadas en lo que está corriendo.', 'Resume los incidentes y redacta el primer diagnóstico. Una persona lo confirma.', 'Dashboards, alertas y logs'],
    ['Decisión', 0, 'required', 'Una persona decide qué pasa después', 'Mantener, cambiar o eliminar. Cada hallazgo se archiva con la etapa más temprana que debió detectarlo, y se convierte allí en una prueba, un control o una regla, de modo que cada vuelta del ciclo es más estricta que la anterior.', 'Una advertencia creíble recibe una decisión en el plazo de un día. Los incidentes se revisan sin culpar a nadie, cada uno termina como una prueba, una regla o un permiso retirado, y se avisa a toda persona perjudicada.', 'Propone la nueva prueba o regla. Una persona la acepta.', 'Una decisión, y una regla añadida']
  ];
  const LANE = ['Una persona', 'Un agente de IA', 'Automatización'];

  D.aiCycle = el => {
    let i = 0, turn = 1, timer = null; const CX = 380, CYc = 218, R = 172, BW = 104, BH = 34, N = CY.length;
    const ang = k => (-90 + k * 360 / N) * Math.PI / 180, pt = (a, r) => [CX + (r || R) * Math.cos(a), CYc + (r || R) * Math.sin(a)];
    const gap = a => { const tx = Math.abs(Math.sin(a)), ty = Math.abs(Math.cos(a)); return (Math.min(tx > .01 ? (BW / 2) / tx : 1e9, ty > .01 ? (BH / 2) / ty : 1e9) + 5) / R; };
    el.innerHTML = `<div class="hd">El ciclo: DevSecOps con IA incorporada</div>
      <p class="goal">Desarrollo, seguridad y operaciones son un solo ciclo, no tres departamentos. Cada etapa tiene un deber de seguridad, cada etapa deja evidencia que la siguiente comprueba, y la última alimenta a la primera. Selecciona una etapa, o reproduce la vuelta completa.</p>
      <div class="scroll"><svg class="dg ring" viewBox="0 0 760 436" role="group" aria-label="Diez etapas dispuestas en círculo: especificación, plan, contrato, construcción, controles, revisión por IA, revisión, lanzamiento, observación, decisión, y de vuelta a la especificación"></svg></div>
      <p class="legend"><span><i class="lg hum"></i>Se requiere una persona</span><span><i class="lg ai"></i>Lo hace un agente de IA</span><span><i class="lg auto"></i>Lo hace la automatización</span></p>
      <div class="cap cyc" aria-live="polite"></div>
      <div class="ctl"><button class="btn" data-a="prev">Atrás</button><button class="btn primary" data-a="next">Siguiente etapa</button><button class="btn" data-a="play">Reproducir</button><output></output></div>`;
    const svg = el.querySelector('svg'), cap = el.querySelector('.cap'), out = el.querySelector('output');
    function draw() {
      let o = `<defs><marker id="rga" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path class="mk" d="M0 0L10 5L0 10z"/></marker></defs>`;
      o += `<circle class="frame" cx="${CX}" cy="${CYc}" r="112"/>`;
      for (let k = 0; k < N; k++) { const a1 = ang(k) + gap(ang(k)), a2 = ang(k + 1) - gap(ang(k + 1)), p1 = pt(a1), p2 = pt(a2);
        o += `<path class="edge${k === i ? ' on' : ''}" d="M${p1[0].toFixed(1)} ${p1[1].toFixed(1)} A ${R} ${R} 0 0 1 ${p2[0].toFixed(1)} ${p2[1].toFixed(1)}" marker-end="url(#rga)"/>`; }
      CY.forEach((s, k) => { const [x, y] = pt(ang(k));
        o += `<g class="nd" data-k="${k}" tabindex="0" role="button" aria-pressed="${k === i}" aria-label="Etapa ${k + 1}: ${esc(s[0])}"><rect class="box${k === i ? ' on' : ''}${s[1] === 0 ? ' hum' : s[1] === 2 ? ' auto' : ''}" x="${(x - BW / 2).toFixed(1)}" y="${(y - BH / 2).toFixed(1)}" width="${BW}" height="${BH}" rx="9"/><text text-anchor="middle" x="${x.toFixed(1)}" y="${(y + 4).toFixed(1)}">${k + 1} ${esc(s[0])}</text></g>`; });
      o += `<text text-anchor="middle" x="${CX}" y="${CYc - 30}" class="ctr">Dev · Sec · Ops</text><text text-anchor="middle" class="sub" x="${CX}" y="${CYc - 8}">seguridad en cada etapa</text><text text-anchor="middle" class="sub" x="${CX}" y="${CYc + 12}">evidencia en cada etapa</text><text text-anchor="middle" class="sub" x="${CX}" y="${CYc + 40}">vuelta ${turn}: cada vuelta suma</text><text text-anchor="middle" class="sub" x="${CX}" y="${CYc + 56}">una prueba o una regla</text>`;
      svg.innerHTML = o; const s = CY[i];
      cap.innerHTML = `<b>${i + 1}. ${esc(s[3])}</b>${esc(s[4])}
        <dl class="cyd"><dt>Quién</dt><dd>${LANE[s[1]]}${s[2] === 'required' ? '. No se puede delegar.' : s[2] ? ', con la profundidad que fija el nivel de riesgo.' : '.'}</dd><dt>Seguridad aquí</dt><dd>${esc(s[5])}</dd><dt>La parte de la IA</dt><dd>${esc(s[6])}</dd><dt>Evidencia que deja</dt><dd>${esc(s[7])}</dd></dl>`;
      out.textContent = `etapa ${i + 1} de ${N} · vuelta ${turn}`;
    }
    const step = d => { i += d; if (i >= N) { i = 0; turn++; } if (i < 0) { i = N - 1; turn = Math.max(1, turn - 1); } };
    const stop = () => { clearInterval(timer); timer = null; el.querySelector('[data-a=play]').textContent = 'Reproducir'; };
    el.addEventListener('click', ev => { const n = ev.target.closest && ev.target.closest('.nd'); if (n) { stop(); i = +n.dataset.k; draw(); return; }
      const a = ev.target.dataset && ev.target.dataset.a; if (!a) return;
      if (a === 'prev') { stop(); step(-1); } if (a === 'next') { stop(); step(1); }
      if (a === 'play') { if (timer) { stop(); return; } ev.target.textContent = 'Pausa'; timer = setInterval(() => { step(1); draw(); }, 3800); }
      draw(); });
    svg.addEventListener('keydown', ev => { const n = ev.target.closest && ev.target.closest('.nd'); if (!n || (ev.key !== 'Enter' && ev.key !== ' ')) return; ev.preventDefault(); stop(); i = +n.dataset.k; draw(); const f = svg.querySelector(`.nd[data-k="${i}"]`); if (f && f.focus) f.focus(); });
    draw(); return stop;
  };

  // ---- three loops at three speeds
  const RINGS = [
    ['El bucle del agente', 'minutos', 54, ['Editar', 'Correr las pruebas', 'Leer la falla'], 'Un agente edita, corre las pruebas, lee lo que falló y lo intenta de nuevo, decenas de veces por hora. Nadie mira cada vuelta. Es seguro porque una persona aprobó antes las pruebas, el agente no puede cambiarlas, y el paquete en el que trabaja tiene un presupuesto.', 'Lo impulsa: el agente, dentro de un paquete. Lo detiene: un contrato que pasa, su presupuesto, dos intentos fallidos, o cualquier disparador que requiera a una persona.', 'Produce: commits pequeños que pasan en local.'],
    ['El ciclo', 'de horas a dos días', 106, ['Spec', 'Plan', 'Contrato', 'Construcción', 'Controles', 'Revisión IA', 'Revisión', 'Lanzamiento', 'Observación', 'Decisión'], 'Una entrega vertical de una funcionalidad da la vuelta completa al ciclo y llega a usuarios reales. Los agentes necesitan menos de una hora de ese tiempo. El resto son personas que deciden y revisan, así que una entrega ordinaria llega el mismo día y una sensible en un máximo de dos. Main siempre se puede lanzar y un error siempre es pequeño.', 'Lo impulsa: el Constructor, con el Verificador. Lo detiene: un control que falla o un hallazgo de revisión.', 'Produce: un cambio en producción, con su rastro de evidencia.'],
    ['La apuesta', '2 o 4 semanas', 158, ['Descubrir', 'Dar forma', 'Apostar', 'Construir por entregas', 'Medir', 'Mantener, cambiar o parar'], 'El equipo compromete una cantidad fija de tiempo a un resultado con un número asociado. Si el tiempo no alcanza se recorta el alcance, nunca la fecha y nunca las comprobaciones. Al final el número decide: mantener, cambiar o parar.', 'Lo impulsa: el Responsable del resultado. Lo detiene: que se agote el apetito, o que se cumpla el criterio de cancelación.', 'Produce: un resultado medido y una decisión.']
  ];
  D.threeLoops = el => {
    let i = 1; const CX = 380, CYc = 190;
    el.innerHTML = `<div class="hd">Tres bucles a tres velocidades</div>
      <p class="goal">El método son tres bucles, uno dentro del otro. El interior gira en minutos y es del agente. El exterior gira en semanas y es de las personas. La mayoría de los métodos escritos antes de los agentes describen solo el del medio.</p>
      <div class="scroll"><svg class="dg ring" viewBox="0 0 760 380" role="group" aria-label="Tres bucles concéntricos: el bucle del agente en minutos, el ciclo en días, la apuesta en semanas"></svg></div>
      <div class="cap" aria-live="polite"></div>
      <div class="ctl">${RINGS.map((r, k) => `<button class="btn" data-k="${k}">${esc(r[0])} · ${esc(r[1])}</button>`).join('')}</div>`;
    const svg = el.querySelector('svg'), cap = el.querySelector('.cap');
    function draw() { let o = '';
      RINGS.forEach((r, k) => { o += `<circle class="lp${k === i ? ' on' : ''}" data-k="${k}" cx="${CX}" cy="${CYc}" r="${r[2]}"/>`; });
      const r = RINGS[i], n = r[3].length;
      r[3].forEach((t, k) => { const a = (-90 + k * 360 / n) * Math.PI / 180, x = CX + r[2] * Math.cos(a), y = CYc + r[2] * Math.sin(a);
        o += `<circle class="lpd" cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="5"/><text class="sub halo" text-anchor="${Math.abs(Math.cos(a)) < .3 ? 'middle' : Math.cos(a) > 0 ? 'start' : 'end'}" x="${(x + (Math.abs(Math.cos(a)) < .3 ? 0 : Math.cos(a) > 0 ? 10 : -10)).toFixed(1)}" y="${(y + (Math.abs(Math.cos(a)) < .3 ? (Math.sin(a) < 0 ? -11 : 19) : 4)).toFixed(1)}">${esc(t)}</text>`; });
      RINGS.forEach((q, k) => { if (k !== i) o += `<text class="sub halo dim" text-anchor="middle" x="${CX}" y="${CYc + q[2] + 4}">${esc(q[0].toLowerCase())}</text>`; });
      svg.innerHTML = o;
      cap.innerHTML = `<b>${esc(r[0])}: ${esc(r[1])}</b>${esc(r[4])}<span class="evi">${esc(r[5])}</span><span class="evi">${esc(r[6])}</span>`;
      el.querySelectorAll('.ctl [data-k]').forEach((b, k) => { b.classList.toggle('primary', k === i); b.setAttribute('aria-pressed', k === i); }); }
    el.addEventListener('click', ev => { const b = ev.target.closest && ev.target.closest('[data-k]'); if (!b) return; i = +b.dataset.k; draw(); });
    draw();
  };

  // ---- risk tiers (version 2: the floor is set by what a change touches, not by its author)
  const TIERS = [
    ['Nivel 0', 'Rutinario', 'Solo archivos de una lista que el pipeline hace cumplir como incapaces de cambiar el comportamiento: documentación interna y comentarios. Nada que lea un cliente, porque en un banco la redacción puede ser una promesa.', 'En el neobanco: el manual de ingeniería, un comentario, un diagrama.', 'Un agente, sin supervisión', 'Pipeline en verde', 'Un aprobador permanente con nombre, que revisa una muestra de estos cada semana. Se fusiona solo; alguien responde por él de todos modos.', 'Directo a todos'],
    ['Nivel 1', 'Ordinario', 'Una funcionalidad o corrección normal que no toca datos sensibles y se puede deshacer. Actualizaciones de dependencias, tras un periodo de espera.', 'En el neobanco: ordenar el estado de cuenta, un filtro nuevo en las facturas, el texto de la pantalla de facturas.', 'Constructor con un agente', 'Pipeline en verde, más una revisión en frío hecha por un modelo distinto con un contexto limpio. Cada hallazgo se corrige o se responde.', 'Una persona, que lee las pruebas, lee por encima el resto y responde por ello con su nombre.', 'Vista previa, luego todos'],
    ['Nivel 2', 'Sensible', 'Inicio de sesión, permisos, dinero, datos personales, migraciones. También la configuración del propio pipeline, los archivos de reglas y los prompts de los agentes, y todo lo que llega a todos los usuarios o servidores a la vez.', 'En el neobanco: el endpoint de retiros, el libro mayor, el límite diario, el workflow de despliegue.', 'Constructor con un agente', 'Todo lo del Nivel 1, más pruebas de casos de abuso ejecutadas desde fuera como usuario anónimo, una comprobación de que las pruebas fallan cuando el código se rompe a propósito, y notas de amenazas actualizadas', 'Una segunda persona, el Verificador, línea por línea. Nunca el Constructor, y la revisión de un modelo no cuenta como esa persona. Quien lo escribió no lo despliega.', 'Vista previa, luego 5%, luego todos, detrás de un flag'],
    ['Nivel 3', 'Irreversible', 'Todo lo que no se puede deshacer una vez lanzado, incluido un canal de lanzamiento sin camino de vuelta.', 'En el neobanco: un contrato inteligente, el manejo de llaves, borrar datos de usuarios, un build para la tienda de aplicaciones.', 'Constructor con un agente, en un sandbox solo con llaves de prueba', 'Todo lo del Nivel 2, más invariantes que comprueba una máquina, un ensayo, una auditoría independiente del commit y la configuración exactos, y una comprobación tras el lanzamiento de que lo que está corriendo es lo que se revisó. Una auditoría por sí sola no es una demostración.', 'Dos personas y un revisor externo.', 'Ensayado, con tope y pausable, o construido sin ningún poder de operador. Anunciado.']
  ];
  D.tiers = el => {
    let i = 2;
    el.innerHTML = `<div class="hd">El riesgo fija la ceremonia</div><p class="goal">Ahora lo escaso es la atención, así que se gasta según el riesgo. El nivel tiene un piso que depende de lo que el cambio toca: qué tan sensible es, qué tan reversible, y a cuántos usuarios o sistemas llega a la vez. El pipeline calcula el piso a partir de los archivos que toca un cambio. El autor y el agente coordinador pueden subirlo y nunca pueden bajarlo.</p>
      <div class="ctl">${TIERS.map((t, k) => `<button class="btn" data-k="${k}">${t[0]} · ${t[1]}</button>`).join('')}</div><div class="cap" aria-live="polite"></div>`;
    const cap = el.querySelector('.cap');
    function draw() { const t = TIERS[i];
      cap.innerHTML = `<b>${t[0]}: ${esc(t[1].toLowerCase())}</b>${esc(t[2])} ${esc(t[3])}<dl class="cyd"><dt>Quién construye</dt><dd>${esc(t[4])}</dd><dt>Demostración exigida</dt><dd>${esc(t[5])}</dd><dt>Quién aprueba</dt><dd>${esc(t[6])}</dd><dt>Cómo se lanza</dt><dd>${esc(t[7])}</dd></dl>`;
      el.querySelectorAll('[data-k]').forEach((b, k) => { b.classList.toggle('primary', k === i); b.setAttribute('aria-pressed', k === i); }); }
    el.addEventListener('click', ev => { const b = ev.target.closest && ev.target.closest('[data-k]'); if (!b) return; i = +b.dataset.k; draw(); });
    draw();
  };

  // ---- the watch: standing duties, for what is running and not being changed
  // [name, what it requires, how often, the field test that showed the gap]
  const WATCH = [
    ['El inventario', 'Una lista de todo lo que está corriendo, con un dueño para cada cosa: sistemas, datos y cuánto tiempo se conservan, llaves, dependencias, proveedores. Lo que no tiene dueño se apaga.', 'Se revisa cada mes, se comprueba desde fuera cada día', 'La filtración de la app Tea: datos que nadie estaba cambiando, así que ninguna comprobación llegó a tocarlos.'],
    ['Accesos y llaves', 'Mínimo acceso para personas, cuentas de servicio, agentes y pipelines por igual. Los límites son credenciales, nunca instrucciones en un archivo. Las acciones destructivas necesitan una credencial que ningún agente tiene. Un mapa de quién puede firmar o mover qué.', 'Se vuelve a justificar cada trimestre', 'Ronin y Bybit: unos 2,000 millones de dólares perdidos sin ningún cambio de código. Replit: una instrucción de congelar no era un control.'],
    ['Todo lo que altera producción', 'La configuración, el contenido, los flags, los permisos y los comandos de operador siguen la misma ruta escalonada que el código. No hay vía rápida, y los consumidores conservan la última versión buena.', 'En cada cambio de este tipo', 'CrowdStrike, las dos caídas de Cloudflare, Facebook y AWS S3: ninguna fue un cambio de código.'],
    ['La cadena de suministro', 'Las dependencias, las herramientas y las extensiones son cambios. Sin fusión automática, con un periodo de espera, versiones fijadas y scripts de instalación desactivados. El pipeline se trata como producción.', 'En cada actualización, con un escaneo diario', 'xz, los gusanos de npm de 2025, Codecov y SolarWinds. La versión 1.0 fusionaba las actualizaciones de dependencias automáticamente.'],
    ['Topes y una pausa', 'Límites permanentes sobre cuánto dinero o cuántos datos pueden moverse, y una pausa que alguien puede alcanzar, vigentes en todo momento y probados. No solo durante un lanzamiento.', 'Se prueba cada trimestre', 'En diez pérdidas de web3 y fintech esta fue la única cláusula que ayudó de forma fiable, y estaba redactada solo para los lanzamientos.'],
    ['Recuperación', 'Restaurar desde un respaldo, revertir, y trabajar sin tus propias herramientas se ensayan y se cronometran. Los respaldos están fuera del alcance de todo lo que pueda borrar producción.', 'Se ensaya cada trimestre', 'GitLab: cinco métodos de respaldo, ninguno funcionaba. Knight Capital: la reversión lo empeoró.'],
    ['Parches y advertencias', 'Un parche crítico tiene un dueño y una fecha límite. Una advertencia creíble recibe una decisión en el plazo de un día: pausar, poner un tope, o una razón escrita para no hacerlo. Hay una vía pública para reportar una falla.', 'En el plazo de un día desde la advertencia', 'Equifax, The DAO, Parity, las 97 alertas sin leer de Knight: la advertencia existía y nada obligaba a nadie a actuar.'],
    ['Lo que una función de IA puede decir', 'Un contrato de salida por escrito: lo que puede afirmar, prometer y hacer, y lo que debe rechazar. Nunca se combinan sin protección una entrada no confiable, datos privados y un canal de salida. Lo que puede enviarse a un proveedor de modelos se decide por adelantado.', 'Se comprueba con evals en cada cambio, incluidas entradas hostiles', 'Air Canada, el "auto de 1 dólar" de Chevrolet, EchoLeak y Samsung.'],
    ['Las personas perjudicadas', 'Cuando algo sale mal, se avisa a las personas afectadas y se les repara el daño. Sus reportes cuentan como evidencia, no como ruido.', 'En cada incidente', 'El escándalo Horizon de la Post Office del Reino Unido.']
  ];
  D.watch = el => {
    let i = 1;
    el.innerHTML = `<div class="hd">La guardia: nueve deberes permanentes</div><p class="goal">El ciclo gobierna lo que está cambiando. La guardia gobierna lo que ya está corriendo. En las pruebas de campo, muchos de los incidentes reales, y la mayor parte del dinero perdido, no implicaron ningún cambio de código. La versión 1.0 no tenía nada que decir sobre ellos.</p>
      <div class="ctl wrap">${WATCH.map((t, k) => `<button class="btn" data-k="${k}">${esc(t[0])}</button>`).join('')}</div><div class="cap" aria-live="polite"></div>`;
    const cap = el.querySelector('.cap');
    function draw() { const t = WATCH[i];
      cap.innerHTML = `<b>${esc(t[0])}</b>${esc(t[1])}<dl class="cyd"><dt>Con qué frecuencia</dt><dd>${esc(t[2])}</dd><dt>Por qué está aquí</dt><dd>${esc(t[3])}</dd></dl>`;
      el.querySelectorAll('[data-k]').forEach((b, k) => { b.classList.toggle('primary', k === i); b.setAttribute('aria-pressed', k === i); }); }
    el.addEventListener('click', ev => { const b = ev.target.closest && ev.target.closest('[data-k]'); if (!b) return; i = +b.dataset.k; draw(); });
    draw();
  };

  // ---- profiles: who the standard fits, and how
  // [name, who, what changes, what never relaxes or what it cannot do]
  const PROFILES = [
    ['Equipo', 'El perfil por defecto. Una célula de dos a cinco personas que es dueña de su propio despliegue, puede lanzar cuando quiera, puede llegar a sus usuarios y ve resultados en cuestión de semanas.', 'Nada. Cada regla se aplica tal como está escrita.', 'Este es el contexto para el que el estándar se escribió y se probó.'],
    ['En solitario', 'Una persona y sus agentes.', 'Llevas los cuatro sombreros. En el Nivel 1, un modelo distinto con un contexto limpio es tu segundo lector. Las apuestas pueden ser informales.', 'El Nivel 2 sobre datos de otras personas y todo el Nivel 3 siguen necesitando a un segundo humano. Un modelo no cuenta. Si no encuentras a uno, no lances ese nivel.'],
    ['Startup', 'Unas pocas personas antes del encaje producto-mercado, con un puñado de usuarios.', 'Un carril de prototipos: el trabajo desechable no necesita especificación ni pruebas bloqueadas, y nunca toca datos ni dinero de usuarios reales. El número único de cada apuesta puede ser una hipótesis y una regla de decisión.', 'El Nivel 3 no se encoge con la empresa. Un contrato o una llave es tan irreversible para dos fundadores como para un banco.'],
    ['Artefacto', 'Entregas algo que otras personas ejecutan y que no puedes retirar: una librería, un protocolo, un contrato inteligente, un cliente de tienda de aplicaciones.', 'Una entrega vertical se demuestra en main en un máximo de dos días, y luego llega a los usuarios según un calendario declarado, con un congelamiento y un periodo de observación. Producción se vigila mediante un canal público de defectos y una ventana de soporte. Una promesa de compatibilidad pasa a ser una regla esencial.', 'Cada lanzamiento es de Nivel 3 donde no hay camino de vuelta.'],
    ['Regulado', 'Un banco, una aseguradora, cualquier cosa con un auditor y un regulador.', 'Quien escribe un cambio nunca lo despliega, en ningún nivel. Ningún nivel se fusiona sin que alguien apruebe. El rastro de evidencia pasa a ser un registro que se conserva. El trabajo obligatorio no es una apuesta y no se puede abandonar. Las propias herramientas de IA se registran en un inventario y se aprueban.', 'Aquí el estándar es un bucle interno. Las reglas de tu regulador van primero dondequiera que difieran.'],
    ['Varias células', 'Más de una célula trabajando en un producto o hacia una fecha.', 'Añade la capa por encima de la célula que se describe más abajo: una dirección compartida, apuestas que se hacen en conjunto, dependencias declaradas, y una persona que es dueña del todo.', 'Sin esa capa el método reproduce autonomía sin alineación.']
  ];
  const NOTCOVERED = [['Sistemas críticos para la seguridad de las personas', 'Dispositivos médicos, aviónica, todo aquello donde no se permite aprender con usuarios reales. Usa el ciclo como bucle interno bajo tu sistema de calidad, nunca como el ciclo de vida oficial.'],
    ['Código abierto de voluntarios', 'Sin apuestas, sin dueño, sin un ritmo pagado. Toma las reglas esenciales como política de contribución y protege primero la atención de quienes revisan.'],
    ['Investigación y entrenamiento de modelos', 'Trabajo del que se espera que falle la mayoría de las veces. Usa sondeos de tiempo acotado con una regla de decisión; un resultado negativo es un trabajo terminado.'],
    ['Contratación, carreras, presupuestos', 'Fuera del alcance.']];
  D.profiles = el => {
    let i = 0;
    el.innerHTML = `<div class="hd">¿Qué perfil eres?</div><p class="goal">La versión 1.0 afirmaba servir para todos. Probada contra nueve contextos reales, no encajó en ninguno tal como estaba escrita. Desde la versión 2.0 el estándar dice para quién es, y qué cambia en cada contexto.</p>
      <div class="ctl wrap">${PROFILES.map((t, k) => `<button class="btn" data-k="${k}">${esc(t[0])}</button>`).join('')}</div><div class="cap" aria-live="polite"></div>`;
    const cap = el.querySelector('.cap');
    function draw() { const t = PROFILES[i];
      cap.innerHTML = `<b>${esc(t[0])}</b>${esc(t[1])}<dl class="cyd"><dt>Qué cambia</dt><dd>${esc(t[2])}</dd><dt>Qué no cambia</dt><dd>${esc(t[3])}</dd></dl>`;
      el.querySelectorAll('[data-k]').forEach((b, k) => { b.classList.toggle('primary', k === i); b.setAttribute('aria-pressed', k === i); }); }
    el.addEventListener('click', ev => { const b = ev.target.closest && ev.target.closest('[data-k]'); if (!b) return; i = +b.dataset.k; draw(); });
    draw();
  };

  // ---- Tandem: the text of the method
  const PRINCIPLES = [
    ['Resultados, no producción', 'El trabajo es una apuesta a que un número se mueva. Lanzar no es el resultado; el número lo es.'],
    ['La especificación es la unidad de trabajo', 'El aporte de una persona es una descripción precisa de lo que se quiere y de cómo comprobarlo. En la prueba en vivo, la precisión de la especificación decidió el resultado más que ninguna otra cosa.'],
    ['Demostración antes que confianza', 'Nada se acepta por la palabra de nadie, humano o modelo. Cada etapa deja evidencia que la siguiente comprueba.'],
    ['El riesgo fija la ceremonia', 'La atención es el recurso escaso. Se gasta donde un error haría daño, y se ahorra en todo lo demás.'],
    ['Pequeño, siempre lanzable', 'Un error pequeño es barato; un lote grande los esconde.'],
    ['Un nombre en cada cambio', 'Un agente puede hacer el trabajo. No puede responder por él. Lo hace una persona, con su nombre.'],
    ['Cada falla se convierte en regla', 'Un incidente que no termina como una prueba nueva, una regla nueva o un permiso retirado volverá a ocurrir.'],
    ['Lo que está corriendo importa tanto como lo que está cambiando', 'Las llaves, los accesos, los datos viejos, la configuración y las dependencias causan más pérdidas reales que el código nuevo.']
  ];
  const ROLES = [
    ['Responsable del resultado', 'Responde por si valió la pena hacer la apuesta.', 'Habla con los usuarios, escribe la apuesta, es dueño del número y toma la decisión de mantener, cambiar o parar. Una segunda persona refrenda cada apuesta, de modo que nadie escribe, mide y juzga la suya.'],
    ['Constructor', 'Responde por una entrega vertical, desde la especificación hasta producción.', 'Escribe la especificación, dirige a los agentes, edita sus planes y vigila cómo llega el cambio. Lee y puede explicar todo lo que produjo un agente antes de que otra persona lo revise.'],
    ['Verificador', 'Responde por la demostración.', 'Aprueba las pruebas, revisa según el nivel y puede rechazar un cambio. En el Nivel 2 y superiores, nunca es la misma persona que el Constructor. Un rechazo solo se anula por escrito, y lo hace alguien de fuera de la célula.'],
    ['Custodio', 'Responde por el camino, las barandas y la guardia.', 'Es dueño del pipeline, los entornos, las comprobaciones de seguridad, los inventarios, las credenciales de los agentes y el archivo de reglas. Otra persona revisa los cambios del propio Custodio.'],
    ['Agentes', 'No responden por nada. Hacen la mayor parte del tecleo.', 'Un agente coordinador que corta y enruta el trabajo, un explorador que solo lee, un redactor de pruebas, agentes constructores y un agente revisor aparte, sobre un modelo distinto. Cada uno tiene su propia identidad acotada y el mínimo acceso que su tarea necesita. Se registra el modelo y la versión detrás de cada uno, y cambiarlo es un cambio de Nivel 2.']
  ];
  const RACI = [['Spec', 'Responsable del resultado', 'Constructor', 'Verificador, con un agente que ataca el borrador'], ['Plan', 'Constructor', 'Agente coordinador', 'Constructor; Custodio en el Nivel 2 y superiores'], ['Contrato', 'Verificador', 'Agente redactor de pruebas', 'El Verificador aprueba y bloquea'],
    ['Construcción', 'Constructor', 'Agentes constructores, un paquete cada uno', 'Las pruebas bloqueadas; el agente coordinador vuelve a ejecutar cada devolución'], ['Controles', 'Custodio', 'Automatización', 'Nadie puede saltárselos'], ['Revisión por IA', 'Verificador', 'Agente revisor', 'El Verificador lee los hallazgos'],
    ['Revisión', 'Verificador', 'Verificador, según el nivel', 'Una segunda persona en el Nivel 3'], ['Lanzamiento', 'Constructor', 'Automatización', 'Las reglas de reversión del Custodio'], ['Observación', 'Custodio por el sistema, Responsable del resultado por el número', 'Automatización', 'Objetivos y alertas, cada uno con una persona con nombre'], ['Decisión', 'Responsable del resultado', 'Toda la célula', 'El número y sus números de resguardo']];
  const CADENCE = [
    ['Minutos', 'El bucle del agente', 'Los agentes editan, prueban y reintentan contra pruebas bloqueadas. Nadie está presente.'],
    ['Cada día', 'Un reporte escrito', 'Tres líneas por persona: qué llegó a producción, qué está en curso, qué está bloqueado o es riesgoso. Una llamada de quince minutos solo si algo está bloqueado.'],
    ['De horas a dos días', 'Una entrega vertical recorre el ciclo', 'De la especificación a demostrado en main. Una entrega ordinaria llega el mismo día; dos días es el techo para una sensible. Llega a los usuarios tan rápido como lo permita el canal de lanzamiento. Una entrega que no queda demostrada en dos días se corta más pequeña, no se prorroga.'],
    ['Cada semana', 'Usuarios, demo, números, reglas', 'La evidencia de usuarios reales llega al equipo. Una demo de software funcionando, nunca diapositivas. Los números se revisan en conjunto. Se corrige el archivo de reglas de los agentes.'],
    ['2 o 4 semanas', 'La apuesta', 'Tiempo fijo, alcance variable, nunca por debajo de lo que los usuarios ya tienen. Termina con una decisión a partir del número: mantener, cambiar o parar. Una quinta parte de cada apuesta es enfriamiento. Las apuestas de una semana son solo para sondeos.'],
    ['Cada apuesta', 'El método se revisa a sí mismo', 'La célula lee el registro de hallazgos y la lista de reglas que se saltó: qué etapa sigue dejando pasar cosas, qué regla costó más de lo que ahorró, qué decisiones se quedó el agente coordinador que debió tener una persona.'],
    ['En el plazo de un día', 'Advertencias', 'Una advertencia creíble sobre algo que está en producción recibe una decisión: pausar, poner un tope, o una razón escrita para no hacerlo.'],
    ['Cada trimestre', 'La guardia', 'Inventarios y accesos vueltos a justificar, topes y pausa probados, una restauración ensayada, el modelo de amenazas y la arquitectura revisados. Cada deber tiene una fecha, y uno vencido bloquea la siguiente apuesta.']
  ];
  const ARTIFACTS = [['La apuesta', 'Una página: el problema y su evidencia, el número principal y sus números de resguardo, el apetito, lo que no se construirá, y qué resultado detendría el trabajo.', 'product/define'],
    ['La especificación', 'Por entrega vertical: comprobaciones de aceptación que se pueden ejecutar, el nivel de riesgo, notas de amenazas, y cada decisión que de otro modo el constructor tomaría en silencio.', 'building/slices'], ['El contrato', 'Las pruebas, vistas fallar por la razón correcta, aprobadas por una persona y bloqueadas.', 'algorithms/aitdd'],
    ['El registro de decisión', 'Diez líneas sobre por qué se construyó así. Los agentes las leen.', 'architecture/adr'], ['El archivo de reglas', 'Lo que los agentes deben hacer siempre y nunca. Orientación, no un control: los límites reales son credenciales.', 'orientation/tools'],
    ['El runbook', 'Cómo pausar, inspeccionar y recuperar. Escrito antes del lanzamiento, ensayado una vez.', 'quality/deploys'], ['El rastro de evidencia', 'Para cualquier cambio en producción: su especificación, pruebas, ejecución del pipeline, revisiones y despliegue, enlazados desde el pull request.', 'quality/review'],
    ['Los inventarios', 'Qué está corriendo y quién es su dueño; quién tiene qué accesos y llaves; en qué dependencias y proveedores se confía; qué se ha prometido a los clientes.', 'security/supply'],
    ['El contrato de salida', 'Para cada función de IA: lo que puede afirmar, prometer y hacer, y lo que debe rechazar.', 'product/aiux'],
    ['El paquete y la devolución', 'Lo que se le entrega a un agente: un resultado, su comprobación, sus archivos, su presupuesto. Y lo que devuelve: qué cambió, la evidencia, qué no se hizo.', 'ai/agentic'],
    ['El registro de ejecución', 'Se lleva en el repositorio para cada entrega vertical: los paquetes, los intentos, los costos, el modelo usado y cada resolución que tomó una persona, numerada. Un agente lo relee después de que se compacta su contexto.', 'architecture/agentready'],
    ['El registro de hallazgos', 'Cada hallazgo de cualquier etapa, con la etapa más temprana que debió detectarlo y lo que se cambió de forma permanente.', 'quality/review']];
  const NUMBERS = [['El número de la apuesta', 'Un número principal por apuesta, con números de resguardo que no deben empeorar.'], ['Tiempo de entrega', 'Desde la especificación aprobada hasta demostrado en main. Objetivo: el mismo día para los Niveles 0 y 1, menos de dos días para el Nivel 2.'], ['Esperando a una persona', 'La parte del tiempo de entrega que un cambio pasó esperando una decisión o una revisión. Suele ser la parte más grande, y el primer lugar donde mirar cuando el tiempo de entrega crece.'], ['Frecuencia de despliegue', 'Con qué frecuencia main llega a los usuarios, por canal de lanzamiento.'],
    ['Tasa de fallas de cambios', 'La proporción de lanzamientos que necesitaron una corrección o una reversión.'], ['Tiempo de restauración', 'Desde que algo se rompe hasta que vuelve a funcionar.'], ['Cola de revisión', 'Cambios que esperan a una persona. Este es el límite de trabajo en curso: cuando pasa de dos por Verificador, se deja de construir y se empieza a revisar. Un Constructor tiene como máximo dos entregas verticales en curso.'], ['Costo por entrega vertical lanzada', 'Gasto en modelos e infraestructura, dividido entre las entregas que llegaron a los usuarios.'],
    ['Decisiones en espera', 'Solicitudes de decisión que una persona no ha respondido, y cuánto llevan esperando. Más de tres en una entrega vertical la devuelven a Especificación.'], ['Hallazgos escapados', 'Hallazgos detectados más tarde que la etapa que debió detectarlos. Este es el número que dice si los bucles de retroalimentación funcionan.'],
    ['Defectos plantados detectados', 'Se introducen a propósito cambios que se sabe que son malos. La proporción que detectan el agente revisor y las personas mide a los propios verificadores.'], ['Paquetes bien a la primera', 'La proporción de paquetes cuya primera devolución se sostuvo. Un número que cae significa que el trabajo se está cortando demasiado grande o instruyendo con demasiado poco detalle.']];
  const SOURCES = [
    ['Shape Up', 'Tiempo fijo y alcance variable; apuestas en vez de un backlog; enfriamiento.', 'Las apuestas son de 2 o 4 semanas, no de seis. La propia Basecamp rechaza los ciclos cortos, así que esta sigue siendo una elección no probada.'],
    ['Kanban', 'Limitar el trabajo en curso; tirar del trabajo, no empujarlo.', 'El límite se aplica a los cambios que esperan revisión, no a las tareas en construcción, porque ahora el cuello de botella es la revisión.'],
    ['Extreme Programming', 'Pruebas primero, lanzamientos pequeños, trabajo en pareja, propiedad compartida.', 'La pareja es una persona y un agente. Las pruebas las aprueba una persona y luego se bloquean.'],
    ['Scrum', 'Una revisión periódica de software funcionando y una mirada periódica a cómo trabaja el equipo.', 'Se conservaron ambas. Se eliminaron los compromisos de sprint y la estimación en puntos.'],
    ['Continuous discovery', 'Evidencia de usuarios cada semana; probar primero el supuesto más riesgoso.', 'Lo hace el ingeniero, porque a menudo no hay un product manager aparte en el circuito.'],
    ['Lean Startup', 'Construir, medir, aprender; decidir por adelantado qué te haría parar.', 'Cada apuesta lleva una razón escrita para parar.'],
    ['DevSecOps', 'Seguridad en cada etapa, automatizada, a cargo del equipo que construye.', 'Extendida a los agentes y al propio pipeline, que se trata como producción.'],
    ['Site reliability engineering', 'Objetivos de confiabilidad, presupuestos de error, revisiones sin culpables.', 'Cada revisión termina en una prueba o una regla, así que los agentes también aprenden de ella.'],
    ['Team Topologies', 'Equipos pequeños alineados a un solo flujo de valor; una plataforma que les da servicio.', 'Una célula es de dos a cinco personas. Los agentes cuentan dentro de lo que una persona puede tener en la cabeza.'],
    ['Working backwards', 'Escribirlo en oraciones completas antes de construir.', 'La especificación escrita es también aquello a partir de lo cual construye el agente.'],
    ['DORA', 'Cuatro medidas de la entrega de software que predicen resultados.', 'Se conservaron las cuatro, y se añadieron la cola de revisión y el costo por entrega vertical.']
  ];
  // [group, rule, lesson]. Core rules never relax. Defaults may be adapted by a profile.
  const RULES = [
    ['flow', 'No se construye nada sin una especificación cuyas comprobaciones de aceptación se puedan ejecutar y cuyo nivel de riesgo esté declarado.', 'building/slices'],
    ['flow', 'La demostración no puede ser debilitada por quien está siendo comprobado. Las pruebas se aprueban y se bloquean antes de la construcción, o el resultado lo verifica después alguien independiente. Una prueba solo cuenta una vez que se la ha visto fallar por la razón correcta.', 'algorithms/aitdd'],
    ['flow', 'Cada cambio tiene una persona con nombre que responde por él. Un agente nunca es esa persona.', 'quality/review'],
    ['flow', 'El nivel tiene un piso que depende de lo que el cambio toca. Su autor puede subirlo y nunca puede bajarlo.', 'quality/agentsci'],
    ['flow', 'El modelo que escribió un cambio nunca es su único revisor, y en el Nivel 2 y superiores la revisión de un modelo nunca sustituye a la segunda persona.', 'quality/review'],
    ['flow', 'Todo lo que altera producción sigue la ruta escalonada: código, configuración, contenido, flags, permisos y comandos de operador. No hay vía rápida.', 'quality/deploys'],
    ['flow', 'Las comprobaciones de seguridad corren en el pipeline en cada cambio y nadie puede saltárselo. El propio pipeline se trata como producción, y se ha demostrado que cada control detecta un caso malo conocido.', 'quality/security'],
    ['flow', 'Los lanzamientos son escalonados y reversibles. Lo que no se puede revertir se ensaya, tiene tope, se puede pausar, y tras el lanzamiento se comprueba que es exactamente lo que se revisó.', 'quality/deploys'],
    ['watch', 'Las personas, las cuentas de servicio, los agentes y los pipelines tienen el mínimo acceso que su tarea necesita. Los límites son credenciales, nunca instrucciones. Los respaldos están fuera del alcance de todo lo que pueda borrar producción.', 'security/agentsec'],
    ['watch', 'Todo lo que está corriendo está en una lista con un dueño: sistemas, datos, llaves, dependencias, proveedores. Lo que no tiene dueño se apaga.', 'security/breach'],
    ['watch', 'Las dependencias y las herramientas son cambios: sin fusión automática, con un periodo de espera y versiones fijadas. Un parche crítico tiene un dueño y una fecha límite.', 'security/supply'],
    ['watch', 'Producción se vigila contra objetivos escritos y cada alerta tiene una persona con nombre. Los topes y una pausa al alcance protegen el dinero y los datos en todo momento.', 'quality/observe'],
    ['watch', 'La recuperación se ensaya y se cronometra: restaurar, revertir, y trabajar sin tus propias herramientas.', 'architecture/failure'],
    ['watch', 'Cada función de IA tiene un contrato de salida por escrito y se mide con evals que incluyen entradas hostiles. Lo que se envía a los proveedores de modelos se decide por adelantado.', 'ai/aisec'],
    ['watch', 'Una advertencia creíble recibe una decisión en el plazo de un día. Cada incidente termina como una prueba, una regla o un permiso retirado, y a las personas perjudicadas se les avisa y se les repara el daño.', 'security/ahead'],
    ['default', 'El trabajo nuevo se remonta a una apuesta con un número principal, números de resguardo y una razón escrita para parar. Las correcciones, el trabajo de seguridad y las promesas se remontan al defecto o a la promesa.', 'product/define'],
    ['default', 'Main siempre se puede lanzar y una entrega vertical queda demostrada en un máximo de dos días. Llega a los usuarios tan rápido como lo permita el canal de lanzamiento.', 'quality/branches'],
    ['default', 'La evidencia de usuarios reales llega al equipo cada semana.', 'product/discovery'],
    ['default', 'Una célula es de dos a cinco personas en una sola apuesta a la vez. No se guarda nada en un backlog salvo las obligaciones: defectos, vulnerabilidades y promesas.', 'product/loop'],
    ['agents', 'El trabajo llega a un agente como un paquete: un resultado, una comprobación, un alcance declarado, ninguna decisión abierta, y un presupuesto con una parada. Se corta de modo que quede libre más de la mitad del contexto del agente.', 'ai/agentic'],
    ['agents', 'Un solo agente a la vez escribe en un conjunto dado de archivos. La construcción en paralelo empieza solo después de que la interfaz entre las piezas está escrita y probada.', 'architecture/agentready'],
    ['agents', 'El informe de un agente es una afirmación. No se acepta nada de una devolución hasta que su evidencia haya sido ejecutada de nuevo por algo distinto del agente que la produjo.', 'quality/gaming'],
    ['agents', 'Un agente coordinador puede dividir, enrutar, comprobar y preguntar. Nunca decide qué se quiere, ni aprueba la demostración, ni baja un nivel, ni concede acceso. Sus límites son credenciales, y una persona con nombre responde por cada ejecución.', 'security/agentsec'],
    ['agents', 'Una lista escrita de disparadores envía una decisión a una persona con nombre. Mientras se espera, lo predeterminado es detenerse, y la falta de respuesta nunca es un sí.', 'orientation/cycle'],
    ['agents', 'Cada hallazgo se archiva con la etapa más temprana que debió detectarlo. Un hallazgo que se ve dos veces se convierte en una comprobación permanente, y una vez por apuesta la célula revisa el método mismo.', 'quality/review']
  ];
  const GROUPS = { flow: ['Esenciales · el flujo de cambios', 'Ocho reglas para lo que está cambiando. Nunca se relajan, en ningún perfil.'], watch: ['Esenciales · la guardia', 'Siete reglas para lo que ya está corriendo. Tampoco se relajan nunca.'], agents: ['Esenciales · los agentes en acción', 'Seis reglas sobre cómo se operan los agentes. Nuevas en la versión 2.1 y aún sin pruebas de campo.'], default: ['Valores por defecto', 'Cuatro reglas que un perfil con nombre puede adaptar. Di qué perfil sigues.'] };

  window.PATH_METHOD = {
    RULES,
    html(state, stages) {
      const les = k => { const [sid, lid] = k.split('/'), st = stages.find(x => x.id === sid), l = st && st.lessons.find(x => x.id === lid); return l ? `<a href="#${sid}/${lid}">${esc(l.title)}</a>` : ''; };
      const done = RULES.filter((r, k) => state.done['std2/r' + (k + 1)]).length;
      let n = 0;
      return `<div class="col wide" style="--line:var(--signal)">
      <header class="st-head"><div class="meta"><span class="pill solid">El método</span><span class="pill">Parte 2 del estándar</span><span class="pill">versión ${VERSION}</span><a class="pill" href="#tests">revisado tras las pruebas de campo</a><a class="pill" href="#agents">los agentes en acción</a></div>
        <h1>Tandem</h1><p class="lede">Un método de trabajo para equipos pequeños y sus agentes. Dice quién responde por qué, cuánta atención recibe cada cambio, qué se vigila mientras nada está cambiando, y qué mide el equipo. Esta es la versión ${VERSION}. <a href="#method/version-history">Qué cambió en cada versión, y hasta dónde se probó cada una.</a></p></header>
      <section class="block"><h2><small>Por qué un método nuevo</small>Lo que cambió debajo de los anteriores</h2>
        <div class="prose" style="max-width:760px"><p>Scrum, Kanban y los demás se diseñaron cuando escribir código era el paso lento y caro. Racionan la construcción. Con agentes, construir toma minutos. Los pasos lentos están ahora a ambos lados: decidir qué vale la pena construir, y demostrar que lo que volvió es correcto y seguro.</p>
        <p>Tandem raciona esos dos en su lugar. Mantiene a una persona en los puntos donde hace falta una decisión o un juicio, y quita a todos del camino en todo lo demás.</p></div></section>
      <section class="block"><h2><small>Alcance</small>A quién le sirve, y cómo</h2><figure class="demo" data-demo="profiles"></figure>
        <div class="tablewrap"><table class="plan"><tr><th>No cubierto</th><th>Qué hacer en su lugar</th></tr>${NOTCOVERED.map(a => `<tr><td><b>${esc(a[0])}</b></td><td>${esc(a[1])}</td></tr>`).join('')}</table></div></section>
      <section class="block"><h2><small>La forma</small>Tres bucles, uno dentro del otro</h2><figure class="demo" data-demo="threeLoops"></figure></section>
      <section class="block"><h2><small>La otra mitad</small>La guardia</h2><figure class="demo" data-demo="watch"></figure></section>
      <section class="block"><h2><small>Nuevo en la 2.1</small>Cómo se organizan los agentes</h2>
        <p style="max-width:760px">El trabajo se corta en paquetes que caben en un agente. Un agente coordinador los reparte, comprueba lo que vuelve, y se detiene a preguntarle a una persona ante nueve disparadores con nombre. Cada etapa tiene un camino de vuelta, y cada hallazgo cambia algo de forma permanente.</p>
        <a class="next" href="#agents"><span class="eyebrow">Parte 2, continuación</span><b>Los agentes en acción</b><span>Retroalimentación en cada etapa, reglas de dimensionamiento, el agente coordinador, cuándo decide una persona, y todos los puntos débiles que conocemos.</span></a></section>
      <section class="block"><h2><small>Ocho principios</small>En qué cree el método</h2>
        <ol class="moves seven">${PRINCIPLES.map(p => `<li><b>${esc(p[0])}</b><span>${esc(p[1])}</span></li>`).join('')}</ol></section>
      <section class="block"><h2><small>Personas</small>Cuatro sombreros y los agentes</h2>
        <p style="max-width:760px">La unidad es una <strong>célula</strong>: de dos a cinco personas que trabajan en una sola apuesta a la vez. Los roles son sombreros, no cargos, y una persona puede llevar varios. Se aplican dos límites: en todo lo sensible el Constructor y el Verificador son personas distintas, y nadie juzga su propia apuesta a solas. El diseño, la investigación y el on-call son trabajo real con dueños reales; nómbralos en la célula aunque aquí no sean sombreros.</p>
        <div class="cards">${ROLES.map(r => `<div class="fact"><span class="n" style="font-size:24px">${esc(r[0])}</span><p><strong>${esc(r[1])}</strong> ${esc(r[2])}</p></div>`).join('')}</div>
        <div class="tablewrap"><table class="plan"><tr><th>Etapa del ciclo</th><th>Quién responde por ella</th><th>Quién la hace</th><th>Qué la comprueba</th></tr>${RACI.map((r, k) => `<tr><td><b>${k + 1} · ${esc(r[0])}</b></td><td>${esc(r[1])}</td><td>${esc(r[2])}</td><td>${esc(r[3])}</td></tr>`).join('')}</table></div></section>
      <section class="block"><h2><small>Atención</small>Cuatro niveles de riesgo</h2><figure class="demo" data-demo="tiers"></figure></section>
      <section class="block"><h2><small>Tiempo</small>Las personas son la parte lenta, a propósito</h2>
        <p style="max-width:760px">La generación de código ya no es lo que un cambio tiene que esperar. En las estimaciones de abajo, las máquinas representan menos de una hora de un cambio ordinario y las personas la mayor parte del resto. Ese es el diseño: el tiempo de una persona se gasta donde hace falta una decisión o un juicio, y en ningún otro lugar. También dice dónde mirar cuando el trabajo va lento.</p>
        <figure class="demo" data-demo="cycleTime"></figure>
        <a class="next" href="#estimate"><span class="eyebrow">Parte 2, continuación</span><b>Estimar un proyecto</b><span>De un conteo de entregas verticales por nivel de riesgo al tiempo, el costo, de quién son las horas y qué debe estar listo.</span></a></section>
      <section class="block"><h2><small>Ritmo</small>Qué ocurre y con qué frecuencia</h2>
        <div class="tablewrap"><table class="plan"><tr><th>Cada cuánto</th><th>Qué</th><th>Cómo</th></tr>${CADENCE.map(c => `<tr><td class="num"><b>${esc(c[0])}</b></td><td>${esc(c[1])}</td><td>${esc(c[2])}</td></tr>`).join('')}</table></div>
        <p style="max-width:760px"><strong>La ruta de emergencia.</strong> "No hay vía rápida" no significa que una corrección urgente espere. Significa que la corrección pasa por los mismos controles con menos ceremonia alrededor: dos personas con nombre, el cambio más pequeño que detenga el daño, un tope sobre lo que puede tocar, y la revisión completa en un máximo de dos días hábiles. Una emergencia la declara una persona, nunca un agente, y cada una se cuenta.</p>
        <p class="src" style="max-width:760px">No hay estimación en puntos ni compromiso de sprint. Las ideas que no son la apuesta actual se moldean como una apuesta futura o se descartan. Las obligaciones son la excepción: los defectos, las vulnerabilidades y las promesas a los clientes se mantienen en una lista hasta que se cumplen.</p></section>
      <section class="block" style="max-width:760px"><h2><small>Más de una célula</small>La capa de arriba</h2>
        <div class="prose"><p>La versión 1.0 se detenía en la célula, y ese era su mayor vacío del lado de la gestión: HealthCare.gov, TSB y todos los contextos de varios equipos que se probaron fallaron ahí. Cuando varias células comparten un producto o una fecha, añade cinco cosas.</p>
        <ul><li><strong>Una dirección</strong> para los próximos seis a doce meses, por escrito, contra la cual se eligen las apuestas.</li><li><strong>Una mesa de apuestas:</strong> las apuestas de las células se hacen en conjunto, por personas que pueden verlas todas.</li><li><strong>Un solo dueño del todo,</strong> con una rama main compartida y una demo integrada cada semana.</li><li><strong>Dependencias declaradas.</strong> Una apuesta nombra lo que necesita de otras células, y una interfaz entre células es un contrato cuyas pruebas aprueba la célula que la consume.</li><li><strong>Fechas fijas con un piso.</strong> Cuando una fecha no se puede mover, el orden es: las comprobaciones, luego el alcance mínimo, luego la fecha. La preparación la juzga alguien que no es dueño de la fecha.</li></ul>
        <p>Reemplazar o migrar un sistema que la gente ya usa es un tipo de trabajo propio: enumera lo que existe, corre el viejo y el nuevo en paralelo, mueve a las personas por grupos. "Recortar el alcance" nunca significa quitar lo que los usuarios ya tienen.</p></div></section>
      <section class="block"><h2><small>Papel</small>Doce cosas que se ponen por escrito</h2>
        <div class="tablewrap"><table class="plan"><tr><th>Artefacto</th><th>Qué contiene</th><th>Se enseña en</th></tr>${ARTIFACTS.map(a => `<tr><td><b>${esc(a[0])}</b></td><td>${esc(a[1])}</td><td>${les(a[2])}</td></tr>`).join('')}</table></div></section>
      <section class="block"><h2><small>Números</small>Lo que la célula mira cada semana</h2>
        <div class="tablewrap"><table class="plan"><tr><th>Número</th><th>Qué te dice</th></tr>${NUMBERS.map(a => `<tr><td><b>${esc(a[0])}</b></td><td>${esc(a[1])}</td></tr>`).join('')}</table></div></section>
      <section class="block"><h2><small>El estándar en veinticinco reglas</small>Compara tu equipo con él</h2>
        <p style="max-width:760px">Veintiuna reglas esenciales y cuatro valores por defecto. Marca las que hoy son ciertas en tu equipo, no las que piensas cumplir. Un equipo trabaja conforme al estándar cuando cumple todas las reglas esenciales, y además los valores por defecto o la versión que de ellos hace un perfil con nombre.</p>
        ${Object.keys(GROUPS).map(g => `<h3 class="h3">${esc(GROUPS[g][0])}</h3><p class="src" style="max-width:760px">${esc(GROUPS[g][1])}</p><ul class="checks std">${RULES.map((r, k) => r[0] !== g ? '' : `<li><label><input type="checkbox" id="std-r${k + 1}" data-ck="std2/r${k + 1}" ${state.done['std2/r' + (k + 1)] ? 'checked' : ''}><span><b>${++n}.</b> ${esc(r[1])} <small>${les(r[2])}</small></span></label></li>`).join('')}</ul>`).join('')}
        <p class="next" id="std-score" aria-live="polite"><span class="eyebrow">Conformidad</span><b>${done} de ${RULES.length} reglas cumplidas</b><span>Empieza por la regla esencial de número más bajo que no puedas marcar.</span></p></section>
      <section class="block"><h2><small>De dónde viene</small>Qué toma Tandem, y qué cambia</h2>
        <div class="tablewrap"><table class="plan"><tr><th>De</th><th>Conserva</th><th>Cambia, para los agentes</th></tr>${SOURCES.map(a => `<tr><td><b>${esc(a[0])}</b></td><td>${esc(a[1])}</td><td>${esc(a[2])}</td></tr>`).join('')}</table></div>
        <p class="src" style="max-width:760px">Tandem es la propuesta propia de este estándar. Ningún equipo real ha usado ninguna de sus versiones. Consulta <a href="#tests">las pruebas de campo</a> para ver qué se encontró y <a href="#agents" data-goto="a-weak">los puntos débiles</a> para ver qué sigue abierto.</p></section>
      <section class="block" id="version-history"><h2><small>Versiones</small>Historial de versiones</h2>
        <div class="tablewrap"><table class="plan"><tr><th>Versión</th><th>Qué era</th><th>Cómo se comprobó</th></tr>${HISTORY.map(h => `<tr><td class="num"><b>${h[0]}${h[0] === VERSION ? ' · actual' : ''}</b></td><td>${esc(h[1])}</td><td>${esc(h[2])}</td></tr>`).join('')}</table></div></section>
      <nav class="pager"><a href="#map">← El estándar</a><a href="#agents">Los agentes en acción →</a></nav></div>`;
    }
  };
})();
