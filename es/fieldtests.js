// Field tests of the standard, version 1.0: what was tried, what was found, what changed.
// Verdicts are judgments made in hindsight by reviewers briefed to find failures, not proofs.
(function () {
  // [set, case, year, verdict (C caught, L limited, M missed), what the standard lacked]
  const CASES = [
    ['ai', 'Un agente de Replit borra una base de datos de producción', '2025', 'C', 'La regla nombra el control pero no cómo se hace cumplir, y no tiene noción de un congelamiento. Detectado solo si los límites del agente son credenciales reales.'],
    ['ai', 'Apps de Lovable sin seguridad a nivel de fila', '2025', 'L', 'Un valor por defecto inseguro de la plataforma nunca aparece en un diff, y no se exigían pruebas de abuso desde fuera.'],
    ['ai', 'Filtración de datos de la app Tea', '2025', 'M', 'El estándar gobernaba los cambios, no lo que ya estaba corriendo: sin inventario, retención ni retiro de servicio.'],
    ['ai', 'Fallo judicial sobre el chatbot de Air Canada', '2024', 'L', 'Nada decía qué puede afirmar o prometer una función de IA, ni quién responde por ella.'],
    ['ai', 'Inyección de prompt en la extensión de Amazon Q', '2025', 'L', 'El pipeline se trataba como una protección, nunca como un objetivo. Ninguna regla para herramientas y extensiones.'],
    ['ai', 'Ataque a npm "s1ngularity" contra Nx', '2025', 'L', 'El Nivel 0 fusionaba las actualizaciones de dependencias automáticamente, que es la vía del ataque.'],
    ['ai', 'Gusano de npm Shai-Hulud', '2025', 'L', 'Lo mismo, más credenciales de publicación de larga duración y ningún plan para secretos expuestos.'],
    ['ai', 'EchoLeak en Microsoft 365 Copilot', '2025', 'M', 'Ninguna regla para un modelo que lee contenido no confiable mientras tiene datos privados.'],
    ['ai', 'Exposición del chatbot de contratación McHire', '2025', 'L', 'Los sistemas viejos y los de proveedores quedaban fuera del estándar. La falla en sí se habría detectado.'],
    ['ai', 'El "auto de 1 dólar" del chatbot de un concesionario Chevrolet', '2023', 'M', 'Ningún límite a lo que un asistente público puede comprometer.'],
    ['ai', 'Código fuente de Samsung pegado en ChatGPT', '2023', 'M', 'Nada sobre los datos enviados a modelos de terceros.'],
    ['ai', 'Incidente en producción de Amazon Kiro (causa en disputa)', '2025', 'L', 'Ninguna etapa en la que los agentes actúen sobre producción; los agentes heredaban las credenciales de una persona.'],
    ['ai', 'Incidente del agente de PocketOS', '2025', 'L', 'El archivo de reglas no es un control. Un token suelto y los respaldos estaban al alcance del agente.'],

    ['web3', 'The DAO', '2016', 'L', 'Ningún deber de actuar ante una advertencia pública creíble sobre un sistema irreversible en producción.'],
    ['web3', 'Congelamiento del multisig de Parity', '2017', 'M', 'Nadie verificó el estado desplegado, y la función de apagado era ella misma el agujero.'],
    ['web3', 'Knight Capital', '2012', 'L', 'Ninguna demostración de que todos los servidores corrían el build revisado. Revertir lo empeoró.'],
    ['web3', 'Puente Ronin', '2022', 'M', 'Custodia de llaves y firmantes independientes. No hubo ningún cambio de por medio.'],
    ['web3', 'Puente Wormhole', '2022', 'L', 'Según se informó, una corrección de seguridad era visible en público antes de que se desplegara.'],
    ['web3', 'Puente Nomad', '2022', 'L', 'La auditoría no estaba atada al commit desplegado ni a sus valores iniciales.'],
    ['web3', 'Euler Finance', '2023', 'M', 'Una auditoría se trató como demostración. Sin invariantes comprobados por una máquina.'],
    ['web3', 'Bybit a través de la interfaz de firma de Safe', '2025', 'M', 'La ceremonia de firma, y la confianza en la interfaz de un tercero.'],
    ['web3', 'Mango Markets', '2022', 'M', 'El diseño económico y de las fuentes de precios, que ninguna revisión de código cubre.'],
    ['web3', 'Curve y el bug del compilador Vyper', '2023', 'L', 'La revisión lee el código fuente; la cadena ejecuta lo que produjo el compilador.'],

    ['ops', 'Actualización de contenido de CrowdStrike', '2024', 'L', 'El contenido y la configuración se saltaban la ruta del código, y los niveles bajos lanzan a todos a la vez.'],
    ['ops', 'Borrado de la base de datos de GitLab', '2017', 'L', 'Comandos manuales sobre producción, y respaldos que nunca se habían restaurado.'],
    ['ops', 'Filtración de Equifax', '2017', 'M', 'Un sistema que nadie estaba cambiando nunca pasó por el pipeline. Sin dueño ni fecha límite para los parches.'],
    ['ops', 'Log4Shell', '2021', 'L', 'Dependencias que no elegiste, y ningún carril de emergencia.'],
    ['ops', 'Puerta trasera de xz', '2024', 'M', 'Confianza en los mantenedores upstream, y fusión automática de las actualizaciones de dependencias.'],
    ['ops', 'SolarWinds', '2020', 'M', 'El propio sistema de build fue comprometido.'],
    ['ops', 'Caída de la red de Facebook', '2021', 'M', 'Un comando de operador, y herramientas de recuperación que dependían del sistema caído.'],
    ['ops', 'Caída de Cloudflare por una expresión regular', '2019', 'L', 'Una vía rápida para las reglas, sin límite al uso de recursos.'],
    ['ops', 'Caída de Cloudflare', '2025', 'M', 'Configuración generada por máquina en la que se confió y que se envió a todas partes.'],
    ['ops', 'Caída de AWS S3', '2017', 'M', 'Una herramienta operativa sin límites sobre lo que un solo comando podía eliminar.'],
    ['ops', 'Heartbleed', '2014', 'M', 'Un proyecto upstream con pocos recursos, sin fuzzing, sin plan para rotar secretos.'],
    ['ops', 'Filtración del sistema de soporte de Okta', '2023', 'M', 'Credenciales de personas y de cuentas de servicio, y un sistema de soporte fuera del producto.'],
    ['ops', 'Compromiso del uploader de Codecov', '2021', 'M', 'El pipeline como el objeto del ataque.'],
    ['ops', 'LastPass', '2022', 'M', 'La computadora personal de alguien con acceso privilegiado.'],

    ['proj', 'Lanzamiento de HealthCare.gov', '2013', 'L', 'Nada por encima de la célula: ningún dueño del programa, y una fecha legal con un alcance mínimo.'],
    ['proj', 'Migración del banco TSB', '2018', 'L', 'En una migración el alcance no es variable, y la preparación la juzgaron quienes eran dueños de la fecha.'],
    ['proj', 'Horizon de la Post Office del Reino Unido', '1999–2019', 'M', 'Ningún deber hacia los usuarios perjudicados. Sus reportes no se contaban.'],
    ['proj', 'Virtual Case File del FBI', '2005', 'C', 'Entregas verticales pequeñas y lanzables lo habrían dejado al descubierto pronto. Dos días hasta producción es imposible en entornos acreditados.'],
    ['proj', 'Quibi', '2020', 'L', 'El dueño de una apuesta la escribió, la midió y la juzgó, sin contrapeso.'],
    ['proj', 'Google Stadia', '2023', 'M', 'Un horizonte de una a cuatro semanas es incorrecto para una plataforma, y no había noción de una promesa a los clientes.'],
    ['proj', 'Relanzamiento de la app de Sonos', '2024', 'L', '"Recortar el alcance" se leyó como permiso para quitar funciones que la gente ya tenía.'],
    ['proj', 'Knight Capital, el lado del proceso', '2012', 'C', 'Un lanzamiento escalonado y una parada ensayada lo habrían detectado. No se nombró a ningún comandante del incidente.'],
    ['proj', 'Proceso de software del Boeing 737 MAX', '2018–19', 'M', 'El verificador no era independiente de la presión comercial, y el nivel de riesgo se fijó una vez y nunca se revisó.']
  ];
  const SETS = { ai: 'Incidentes de la era de la IA', web3: 'Web3 y fintech', ops: 'Operaciones y seguridad', proj: 'Proyectos y productos' };
  const V = { C: 'Detectado', L: 'Limitado', M: 'No detectado' };

  // Audits of real projects: rule -> [SQLite, Kubernetes, Linux, Uniswap v4, Bitwarden, Cal.com]  K keeps, P partly, B breaks, ? cannot tell
  const AUDIT_P = ['SQLite', 'Kubernetes', 'Kernel de Linux', 'Uniswap v4', 'Bitwarden', 'Cal.com'];
  const AUDIT = [
    ['1 · Una apuesta con un número', 'BPB???'], ['2 · Una especificación con comprobaciones ejecutables', 'PPBPPP'], ['3 · Pruebas aprobadas primero, luego bloqueadas', 'BPBBBB'], ['4 · Responde una persona con nombre', 'KKKKKK'],
    ['5 · El nivel declarado decide la revisión', 'BPPBPP'], ['6 · El autor nunca es el único revisor', 'PKPKKK'], ['7 · Main lanzable, dos días hasta producción', 'PBBBPK'], ['8 · Comprobaciones de seguridad que nadie puede saltarse', 'PKBPPP'],
    ['9 · Los agentes tienen el mínimo acceso', 'PPP?PP'], ['10 · Escalonado y reversible', 'PKPBKP'], ['11 · Producción vigilada contra objetivos', 'BPB?PP'], ['12 · Cada incidente se convierte en una prueba o una regla', 'KPPPPP'], ['13 · Un usuario cada semana', 'P?????']
  ];
  // Hard contexts: [setting, verdict, biggest misfit]
  const CONTEXTS = [
    ['El sistema de pagos de un banco regulado', 'Con un perfil pesado', 'El constructor no puede lanzar su propio cambio, y ningún nivel puede fusionarse sin que alguien apruebe. El trabajo obligatorio no se puede abandonar ni recortar.'],
    ['Un dispositivo médico con firmware', 'No como ciclo de vida oficial', 'No se permite aprender con usuarios reales. El riesgo se clasifica por sistema según el daño, no por cambio según su autor.'],
    ['Un desarrollador en solitario que publica en tiendas de aplicaciones', 'Con un perfil', 'Un lanzamiento en una tienda no se puede revertir, lo que hace de cada lanzamiento el nivel más alto, y ese nivel necesita a una segunda persona.'],
    ['Dos fundadores antes del encaje producto-mercado', 'Con un perfil liviano', 'Un número único, staging y objetivos escritos son ruido con diez usuarios. Las pruebas bloqueadas son un impuesto para los prototipos desechables.'],
    ['Un equipo de machine learning', 'Con un perfil pesado', 'No hay lugar para el trabajo del que se espera que falle, y las pruebas no pueden ser el contrato de un modelo.'],
    ['Un estudio de videojuegos como servicio', 'En parte', '"Divertido" no es un número, la certificación de consolas toma días, y el arte y el diseño no tienen lugar en el ciclo.'],
    ['Una librería de código abierto de voluntarios', 'No como método', 'Sin apuestas, sin dueño, sin un ritmo pagado. La atención de quienes revisan es lo escaso y los contribuidores son desconocidos.'],
    ['Una organización de 40 equipos', 'No sin una capa por encima de la célula', 'Nada coordina a las células, y "recorta el alcance, nunca la fecha" choca con los contratos.'],
    ['Un equipo de analítica', 'Con el perfil más liviano', 'Las fallas son números incorrectos pero plausibles, en silencio. Las preguntas ad hoc no son apuestas.']
  ];
  // What changed in version 2, and the evidence for each change
  const CHANGES = [
    ['Se añadió "la guardia": nueve deberes permanentes y siete reglas esenciales para lo que ya está corriendo', 'Muchos de los incidentes reales, y la mayor parte del dinero perdido, no implicaron ningún cambio de código: llaves robadas, envíos de configuración, comandos de operador, datos olvidados, sistemas sin parchar.'],
    ['El mínimo acceso ahora cubre a personas, cuentas de servicio y pipelines, y debe ser una credencial, no una instrucción', 'Ronin, Bybit, Okta, LastPass. En dos incidentes con agentes el archivo de reglas fue el control que falló.'],
    ['Las actualizaciones de dependencias salieron del Nivel 0; se añadieron un periodo de espera y versiones fijadas', 'El Nivel 0 las fusionaba automáticamente, que es la vía que usaron la puerta trasera de xz y los gusanos de npm de 2025.'],
    ['La configuración, el contenido, los flags y los comandos de operador son cambios, sin vía rápida', 'CrowdStrike, Cloudflare dos veces, Facebook, AWS S3.'],
    ['El nivel tiene un piso que depende de lo que un cambio toca, incluido a cuántos usuarios llega', 'Los niveles se declaraban por cuenta propia e ignoraban el radio de impacto. Una actualización de contenido a toda la flota era de Nivel 0 o 1.'],
    ['La demostración del Nivel 3 son invariantes comprobados por una máquina, una auditoría del commit exacto desplegado, y una comprobación tras el lanzamiento', 'Hubo auditorías y fallaron en Euler, Nomad y The DAO. En Knight, Parity y Nomad, lo que corría no era lo que se revisó.'],
    ['Los topes y una pausa son controles permanentes, no pasos del lanzamiento', 'La única cláusula que ayudó de forma fiable en las pérdidas de web3 y fintech.'],
    ['Un contrato de salida para las funciones de IA, y una regla sobre los datos enviados a proveedores de modelos', 'Air Canada, el chatbot de Chevrolet, EchoLeak, Samsung.'],
    ['Una decisión en el plazo de un día ante cualquier advertencia creíble; un deber hacia las personas perjudicadas', 'The DAO, Parity, Knight, Equifax; el escándalo Horizon de la Post Office.'],
    ['"Pruebas aprobadas y bloqueadas primero" pasó a ser "la demostración no puede ser debilitada por quien está siendo comprobado"', 'Ninguno de seis proyectos exitosos bloquea las pruebas primero; todos tienen verificación independiente. En la prueba en vivo un Verificador aprobó una prueba rota que nunca se había ejecutado.'],
    ['"Dos días hasta producción" pasó a ser "demostrado en main en dos días, lanzado tan rápido como lo permita el canal"', 'Imposible para tiendas de aplicaciones, builds de consola, firmware y contratos inteligentes, y contradecía el propio Nivel 3 del estándar.'],
    ['El número único por apuesta pasó a ser un número principal con números de resguardo; las obligaciones no son apuestas', 'Mango, Quibi y Boeing muestran un número único que apunta en la dirección equivocada. Las vulnerabilidades y el trabajo legal no se pueden descartar como las ideas.'],
    ['Un alcance declarado, seis perfiles, y una lista de lo que no está cubierto', 'Adoptable tal como estaba escrito en ninguno de nueve contextos reales.'],
    ['Una capa por encima de la célula', 'HealthCare.gov, TSB y el contexto de 40 equipos fallaron todos donde la versión 1.0 guardaba silencio.'],
    ['La ruta en solitario ya no deja que un modelo sustituya a una segunda persona en el trabajo sensible', 'Contradecía la regla de que el autor nunca es el único revisor.'],
    ['La revisión en frío debe hacerla un modelo distinto con un contexto limpio, y cada hallazgo debe responderse', 'En la prueba en vivo encontró defectos confirmados de severidad alta en builds que pasaban todas las pruebas.']
  ];
  // Live experiment results are filled in below once scoring is complete.
  const LIVE = window.__LIVE__ || [];

  const D = window.PATH_DEMOS || (window.PATH_DEMOS = {});
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  D.fieldCases = el => {
    let set = 'all', ver = 'all';
    el.innerHTML = `<div class="hd">${CASES.length} casos reales contra la versión 1.0</div><p class="goal">Cada caso se investigó a partir de fuentes públicas, y luego lo juzgó regla por regla un revisor al que se le pidió encontrar dónde falla el estándar. "Detectado" exigía un mecanismo específico que lo habría detenido, no una regla que suena pertinente.</p>
      <div class="ctl wrap" data-g="set"><button class="btn" data-v="all">Todos los grupos</button>${Object.keys(SETS).map(k => `<button class="btn" data-v="${k}">${esc(SETS[k])}</button>`).join('')}</div>
      <div class="ctl wrap" data-g="ver"><button class="btn" data-v="all">Todos los veredictos</button>${Object.keys(V).map(k => `<button class="btn" data-v="${k}">${V[k]}</button>`).join('')}</div>
      <p class="src" aria-live="polite"></p><div class="tablewrap"><table class="plan cases"></table></div>`;
    const tb = el.querySelector('table'), note = el.querySelector('p.src');
    function draw() { const rows = CASES.filter(c => (set === 'all' || c[0] === set) && (ver === 'all' || c[3] === ver));
      const n = k => rows.filter(c => c[3] === k).length;
      note.textContent = `Se muestran ${rows.length} casos: ${n('C')} detectados, ${n('L')} limitados, ${n('M')} no detectados.`;
      tb.innerHTML = `<tr><th>Caso</th><th>Veredicto</th><th>Qué le faltaba a la versión 1.0</th></tr>` + rows.map(c => `<tr><td><b>${esc(c[1])}</b><br><span class="src">${esc(SETS[c[0]])} · ${esc(c[2])}</span></td><td><span class="vd ${c[3]}">${V[c[3]]}</span></td><td>${esc(c[4])}</td></tr>`).join('');
      el.querySelectorAll('.ctl[data-g] .btn').forEach(b => { const on = b.dataset.v === (b.parentNode.dataset.g === 'set' ? set : ver); b.classList.toggle('primary', on); b.setAttribute('aria-pressed', on); }); }
    el.addEventListener('click', ev => { const b = ev.target.closest && ev.target.closest('.ctl[data-g] .btn'); if (!b) return; if (b.parentNode.dataset.g === 'set') set = b.dataset.v; else ver = b.dataset.v; draw(); });
    draw();
  };

  window.PATH_FIELD = { CASES, SETS, V, AUDIT, AUDIT_P, CONTEXTS, CHANGES,
    html() {
      const n = k => CASES.filter(c => c[3] === k).length, L = window.PATH_LIVE || {};
      const cell = ch => `<td class="au ${ch === '?' ? 'unk' : ch}">${{ K: 'cumple', P: 'en parte', B: 'rompe', '?': 'desconocido' }[ch]}</td>`;
      return `<div class="col wide" style="--line:var(--signal)">
      <header class="st-head"><div class="meta"><span class="pill solid">Pruebas de campo</span><span class="pill">de la versión 1.0</span><span class="pill">diciembre de 2026</span></div>
        <h1>Qué pasó cuando el estándar se enfrentó a casos reales</h1><p class="lede">La versión 1.0 se probó de cuatro maneras: contra incidentes documentados, contra cómo trabajan de verdad los proyectos exitosos, contra contextos para los que no fue escrita, y en un experimento en vivo en el que agentes construyeron la misma funcionalidad con y sin el ciclo. Le fue mal de maneras útiles. La versión 2.0 es el resultado, y las versiones posteriores se construyen sobre ella.</p></header>
      <section class="block"><div class="cards four"><div class="fact"><span class="n">${n('C')} de ${CASES.length}</span><p>incidentes reales que la versión 1.0 habría detectado limpiamente. Otros ${n('L')} los habría limitado. ${n('M')} no los habría detectado.</p></div>
        <div class="fact"><span class="n">1 de 13</span><p>reglas que cumplen los seis proyectos exitosos auditados: una persona con nombre responde por cada cambio.</p></div>
        <div class="fact"><span class="n">0 de 9</span><p>contextos reales donde la versión 1.0 se podía adoptar tal como estaba escrita.</p></div>
        <div class="fact"><span class="n">${esc(L.headline || '…')}</span><p>${esc(L.headlineText || '')}</p></div></div></section>
      <section class="block"><h2><small>Prueba 1</small>Incidentes reales, en retrospectiva</h2><figure class="demo" data-demo="fieldCases"></figure>
        <div class="prose" style="max-width:760px"><p><strong>Lo que tienen en común los no detectados.</strong> La versión 1.0 gobernaba el flujo de cambios y no decía nada sobre el estado permanente de un sistema. La mayor parte del dinero perdido, y la mayoría de las caídas, vinieron de cosas que nadie estaba cambiando a través de un pipeline: las llaves y quién las tiene, la configuración y el contenido enviados por fuera de la ruta del código, los comandos tecleados por operadores, los sistemas viejos y los datos viejos, las dependencias escritas por desconocidos, y las advertencias ante las que nadie estaba obligado a actuar.</p>
        <p><strong>Lo que se sostuvo.</strong> El lanzamiento escalonado, con tope y pausable fue la única regla que habría ayudado una y otra vez. El mínimo acceso para los agentes fue sólido en tres casos de la era de la IA. Una prueba que intenta leer el registro de otro usuario habría detectado la única falla clásica de aplicación del conjunto.</p>
        <p><strong>Lo que nunca importó.</strong> En estos incidentes, "un número por apuesta", "un usuario cada semana" y "una persona con nombre" nunca evitaron nada. Puede que aun así sean correctos; estos casos no podían mostrarlo.</p></div></section>
      <section class="block"><h2><small>Prueba 2</small>Seis proyectos exitosos, auditados contra las reglas</h2>
        <div class="tablewrap"><table class="plan audit"><tr><th>Regla de la versión 1.0</th>${AUDIT_P.map(p => `<th>${esc(p)}</th>`).join('')}</tr>${AUDIT.map(r => `<tr><td><b>${esc(r[0])}</b></td>${[...r[1]].map(cell).join('')}</tr>`).join('')}</table></div>
        <div class="prose" style="max-width:760px"><p>Solo a partir de evidencia pública; "desconocido" significa que no se podía ver desde fuera. Cal.com se juzga por su repositorio público hasta abril de 2026.</p>
        <p>Estos proyectos entregan cosas que otras personas ejecutan y que no se pueden retirar, algo que la versión 1.0 nunca consideró. Ninguno de los seis aprueba y bloquea las pruebas antes de construir. Todos tienen aquello a lo que apuntaba esa regla: una demostración que no viene solo del constructor. Ninguno deja que un agente fusione solo. Varios hacen cosas que el estándar no pedía y debería pedir: una promesa de compatibilidad, un canal privado para reportes de vulnerabilidades, fuzzing continuo, y auditorías atadas a una versión congelada.</p></div></section>
      <section class="block"><h2><small>Prueba 3</small>Nueve contextos para los que no fue escrito</h2>
        <div class="tablewrap"><table class="plan"><tr><th>Contexto</th><th>¿Adoptable?</th><th>Mayor desajuste</th></tr>${CONTEXTS.map(c => `<tr><td><b>${esc(c[0])}</b></td><td>${esc(c[1])}</td><td>${esc(c[2])}</td></tr>`).join('')}</table></div>
        <p class="src" style="max-width:760px">Revisiones de escritorio hechas por revisores que hacían el papel de un profesional con experiencia en cada contexto, contrastadas con las regulaciones publicadas y las políticas de las tiendas donde corresponden. No se consultó a ningún equipo real.</p></section>
      <section class="block"><h2><small>Prueba 4</small>Un experimento en vivo: la misma funcionalidad, construida ${esc(String(L.builds || ''))} veces</h2>${L.html || ''}</section>
      <section class="block"><h2><small>El resultado</small>Qué cambió en la versión 2</h2>
        <div class="tablewrap"><table class="plan"><tr><th>Cambio</th><th>La evidencia que lo respalda</th></tr>${CHANGES.map(c => `<tr><td><b>${esc(c[0])}</b></td><td>${esc(c[1])}</td></tr>`).join('')}</table></div>
        <a class="next" href="#method"><span class="eyebrow">Parte 2 del estándar</span><b>Lee Tandem, versión ${(window.TANDEM || {}).version || ''}</b><span>Veintiuna reglas esenciales, cuatro valores por defecto, seis perfiles y la guardia.</span></a></section>
      <section class="block" style="max-width:760px"><h2><small>Límites honestos</small>Lo que estas pruebas pueden y no pueden mostrar</h2><div class="prose">
        <ul><li><strong>La retrospectiva favorece y castiga.</strong> Juzgar si una regla "habría" detenido un incidente pasado es una opinión. A los revisores se les pidió ser escépticos, y los casos se eligieron en parte porque parecían difíciles para el estándar.</li>
        <li><strong>Las pruebas las ejecutaron agentes de IA,</strong> no ingenieros que vivieron estos hechos. Los datos se contrastaron con fuentes públicas, y se marcaron los puntos que no se pudieron confirmar; varios documentos primarios no se pudieron abrir.</li>
        <li><strong>Ninguna versión posterior se ha probado de esta manera.</strong> La versión 2.0 se escribió a partir de estos hallazgos, y la 2.1 y la 2.2 se construyen sobre ella. No se sabe si le iría mejor con un conjunto nuevo de casos.</li>
        <li><strong>Ningún equipo real ha usado ninguna de las versiones.</strong> Si el método ayuda a las personas a lanzar un producto sigue siendo una pregunta abierta.</li>
        <li><strong>El experimento en vivo es pequeño:</strong> una funcionalidad, un tipo de tarea, una familia de modelos, y los pasos de la "persona" los hizo una IA.</li></ul></div></section>
      <nav class="pager"><a href="#method">← El método</a><a href="#path">La ruta esencial →</a></nav></div>`;
    } };
})();
