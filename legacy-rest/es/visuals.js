// Lesson visuals: step-through diagrams, the feature journey, and the AI session player.
// PATH_VIS maps 'stop/lesson' to the demo that illustrates it.
(function () {
  const D = window.PATH_DEMOS, flow = window.PATH_FLOW, V = window.PATH_VIS = {};
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const n = (id, x, y, label, sub, w) => ({ id, x, y, label, sub, w: w || 124 });
  const e = (from, to, label, extra) => Object.assign({ id: from + '-' + to, from, to, label }, extra || {});
  const s = (title, text, nodes, edges, log, show) => ({ title, text, nodes, edges, log, show });
  const add = (key, name, cfg) => { D[name] = el => flow(el, cfg); V[key] = name; };
  const row5 = [14, 162, 310, 458, 606];

  add('orientation/tools', 'vWorkbench', {
    w: 760, h: 240, label: 'Las herramientas alrededor de un agente de código: tú, el agente, el repositorio, el archivo de instrucciones, la terminal y un asistente de chat',
    nodes: [n('you', 20, 98, 'Tú', 'intención, revisión'), n('agent', 210, 98, 'Agente de código', 'lee, edita, ejecuta', 130), n('repo', 540, 20, 'Repositorio', 'código + historial git', 170),
      n('rules', 540, 98, 'Archivo de instrucciones', 'AGENTS.md, CLAUDE.md', 170), n('term', 540, 176, 'Terminal', 'pruebas, build, lint', 170), n('chat', 20, 186, 'Asistente de chat', 'explica, te evalúa')],
    edges: [e('you', 'agent', 'tarea'), e('agent', 'repo', 'lee, edita'), e('agent', 'rules', 'lo carga primero'), e('agent', 'term', 'ejecuta'), e('you', 'chat', 'preguntas')],
    steps: [
      s('Tú eres quien tiene la intención', 'Todas estas herramientas hacen lo que se les dice. Qué construir, para quién y si el resultado es correcto sigue siendo cosa tuya.', ['you']),
      s('El agente de código trabaja en tu proyecto', 'Lee archivos, los edita y ejecuta comandos en un ciclo hasta que una comprobación pasa. Es mucho más útil que pegar fragmentos en una ventana de chat, porque ve el código real.', ['agent'], ['you-agent']),
      s('Git es tu botón de deshacer', 'Haz commit antes de cada tarea del agente. Si el resultado está mal, <code>git diff</code> muestra exactamente qué cambió y <code>git restore</code> lo descarta. Sin esto no puedes dejar que un agente edite nada de forma segura.', ['repo'], ['agent-repo']),
      s('El archivo de instrucciones es su memoria', 'Un archivo corto en el repositorio que el agente carga al inicio de cada sesión: cómo ejecutar las pruebas, las convenciones, qué no tocar nunca. Cada vez que cometa el mismo error dos veces, agrega una línea.', ['rules'], ['agent-rules']),
      s('La terminal es como sabe que terminó', 'Un agente que puede ejecutar las pruebas distingue lo que pasa de lo que falla y se corrige solo. Un agente que no puede está adivinando. Dale un único comando que lo compruebe todo.', ['term'], ['agent-term']),
      s('El asistente de chat es tu tutor', 'Usa una conversación aparte para que te explique cosas, para que te haga preguntas y para discutir un diseño. Mantén aprender y construir en ventanas distintas para que una cosa no se coma a la otra.', ['chat'], ['you-chat'])
    ]
  });

  add('foundations/tests1', 'vTestLoop', {
    w: 760, h: 150, label: 'El ciclo de pruebas: escribe una afirmación, mírala fallar, hazla pasar, rompe el código para verificar la prueba, refactoriza',
    nodes: [n('claim', row5[0], 50, 'La afirmación', 'un comportamiento'), n('red', row5[1], 50, 'Mírala fallar', 'razón correcta'), n('green', row5[2], 50, 'Hazla pasar', 'tú o el agente'),
      n('mut', row5[3], 50, 'Rompe el código', '¿la prueba lo nota?'), n('ref', row5[4], 50, 'Ordena', 'pruebas en verde')],
    edges: [e('claim', 'red'), e('red', 'green'), e('green', 'mut'), e('mut', 'ref')],
    steps: [
      s('Una prueba es una frase que puedes ejecutar', '"Una canasta con un código del 10% y un total de 27.00 cuesta 24.30." Escríbelo como código: <code>assert total(2700, "TEN") == 2430</code>. La afirmación la escribes tú, porque dice lo que quieres.', ['claim']),
      s('Primero mírala fallar', 'Ejecútala antes de que exista el código. Una prueba que nunca has visto fallar quizá no pueda fallar. Lee el mensaje de error: debe quejarse del comportamiento que falta, no de un error de tipeo.', ['red'], ['claim-red']),
      s('Ahora deja que el agente implemente', 'Entrégale la prueba que falla: "make this pass without changing the test file". Puede iterar solo porque la prueba le dice cuándo terminó.', ['green'], ['red-green']),
      s('Rompe el código a propósito', 'Cambia <code>0.9</code> por <code>0.8</code> en la implementación. Si todas las pruebas siguen pasando, tus pruebas no comprueban nada que importe. Pedirle a un agente que haga esto con cada línea se llama pruebas de mutación (mutation testing).', ['mut'], ['green-mut']),
      s('Ordena con una red de seguridad', 'Renombra, divide, simplifica. Las pruebas te dicen en segundos si el comportamiento cambió. Esto es lo que más adelante hace seguro aceptar ediciones grandes de un agente.', ['ref'], ['mut-ref'])
    ]
  });

  add('algorithms/patterns', 'vMemo', {
    w: 760, h: 240, label: 'El árbol de llamadas de fib(4), que muestra el mismo subproblema calculado dos veces y una tabla memo que elimina la repetición',
    nodes: [{ id: 'f4', x: 345, y: 10, w: 70, h: 34, label: 'fib(4)' }, { id: 'f3', x: 175, y: 70, w: 70, h: 34, label: 'fib(3)' }, { id: 'f2a', x: 500, y: 70, w: 70, h: 34, label: 'fib(2)' },
      { id: 'f2b', x: 85, y: 130, w: 70, h: 34, label: 'fib(2)' }, { id: 'f1a', x: 265, y: 130, w: 70, h: 34, label: 'fib(1)' }, { id: 'f1b', x: 425, y: 130, w: 70, h: 34, label: 'fib(1)' }, { id: 'f0a', x: 575, y: 130, w: 70, h: 34, label: 'fib(0)' },
      { id: 'f1c', x: 30, y: 195, w: 70, h: 34, label: 'fib(1)' }, { id: 'f0b', x: 140, y: 195, w: 70, h: 34, label: 'fib(0)' }, { id: 'memo', x: 640, y: 64, w: 108, h: 46, label: 'Tabla memo', sub: 'fib(2) = 1' }],
    edges: [e('f4', 'f3'), e('f4', 'f2a'), e('f3', 'f2b'), e('f3', 'f1a'), e('f2a', 'f1b'), e('f2a', 'f0a'), e('f2b', 'f1c'), e('f2b', 'f0b'), e('f2a', 'memo', '')],
    steps: [
      s('Recursión: un problema definido por copias más pequeñas de sí mismo', '<code>fib(n) = fib(n-1) + fib(n-2)</code>, con <code>fib(0)=0</code> y <code>fib(1)=1</code>. Toda función recursiva necesita un caso base que la detenga y un paso que avance hacia él.', ['f4'], [], null, ['f4', 'f3', 'f2a', 'f2b', 'f1a', 'f1b', 'f0a', 'f1c', 'f0b']),
      s('Las llamadas forman un árbol', 'fib(4) pide fib(3) y fib(2), y cada una de esas vuelve a pedir. Nueve llamadas para n = 4. Para n = 40 son más de 300 millones.', ['f4', 'f3', 'f2a', 'f2b', 'f1a', 'f1b', 'f0a', 'f1c', 'f0b'], ['f4-f3', 'f4-f2a', 'f3-f2b', 'f3-f1a', 'f2a-f1b', 'f2a-f0a', 'f2b-f1c', 'f2b-f0b'], null, ['f4', 'f3', 'f2a', 'f2b', 'f1a', 'f1b', 'f0a', 'f1c', 'f0b']),
      s('Detecta el trabajo repetido', 'fib(2) se calcula dos veces, desde cero, con la misma respuesta. Ese solapamiento es la señal de que aplica la programación dinámica.', ['f2a', 'f2b'], [], null, ['f4', 'f3', 'f2a', 'f2b', 'f1a', 'f1b', 'f0a', 'f1c', 'f0b']),
      s('Recuerda las respuestas: memoización', 'Guarda cada resultado la primera vez. El segundo fib(2) se vuelve una consulta y todo su subárbol desaparece. El trabajo baja de exponencial a una llamada por cada n distinto.', ['f2a', 'memo'], ['f2a-memo'], null, ['f4', 'f3', 'f2a', 'f2b', 'f1a', 'f1c', 'f0b', 'memo']),
      s('Con qué profundidad aprender esto', 'Domina la recursión a fondo: la vas a leer cada semana. De programación dinámica, aprende a reconocer "otra vez el mismo subproblema" y a escribir un memo. Las variantes exóticas las puedes buscar, y un agente las escribirá. Tu trabajo es probarlas con entradas pequeñas que resolviste a mano.', ['f4'], [], null, ['f4', 'f3', 'f2a', 'f2b', 'f1a', 'f1c', 'f0b', 'memo'])
    ]
  });

  add('building/concurrency', 'vRace', {
    w: 760, h: 240, label: 'Dos solicitudes de retiro leen el mismo saldo antes de que alguna escriba, y ambas se pagan',
    frames: [{ x: 8, y: 8, w: 744, h: 84, label: 'retiro A, $80' }, { x: 8, y: 148, w: 744, h: 84, label: 'retiro B, $80' }],
    nodes: [n('a1', 30, 36, 'Leer saldo', 've $100', 130), n('a2', 250, 36, 'Verifica: 100 ≥ 80', 'pasa', 130), n('a3', 470, 36, 'Pagar $80', 'escribe $20', 140),
      n('b1', 140, 176, 'Leer saldo', 've $100', 130), n('b2', 360, 176, 'Verifica: 100 ≥ 80', 'pasa', 130), n('b3', 580, 176, 'Pagar $80', 'escribe $20', 140),
      { id: 'db', x: 255, y: 102, w: 250, h: 36, label: 'un solo saldo en el libro mayor' }],
    edges: [e('a1', 'a2'), e('a2', 'a3'), e('b1', 'b2'), e('b2', 'b3')],
    steps: [
      s('$100 en la cuenta, dos retiros de $80', 'El código se ve correcto: leer el saldo, verificar que cubre el monto, pagar y escribir el nuevo saldo. Si atiendes una solicitud a la vez, es correcto.', ['db'], [], 'saldo = $100, pagado = $0'),
      s('A lee', 'El usuario toca Retirar. La solicitud A lee el saldo y ve $100.', ['a1'], [], 'A lee $100'),
      s('B lee antes de que A escriba', 'Una segunda solicitud llega unos milisegundos después: un doble toque, un reintento o un atacante con un script. A todavía no escribió, así que B también ve $100. Nada va a lanzar un error.', ['b1'], [], 'B lee $100'),
      s('Ambas verificaciones pasan', 'Cada solicitud tiene su propia copia del número 100. Ambas concluyen que los $80 están cubiertos.', ['a2', 'b2'], ['a1-a2', 'b1-b2'], 'A: se puede pagar. B: se puede pagar.'),
      s('Ambas pagan', 'Salieron $160 de una cuenta que tenía $100. Esto es una condición de carrera (race condition), y en un producto de pagos se llama doble gasto. Pasa todas las pruebas que hagas a mano, y hay gente que la busca a propósito.', ['a3', 'b3'], ['a2-a3', 'b2-b3'], 'saldo = $20, pagado = $160  ← doble gasto'),
      s('La solución: que verificar y escribir sean un solo paso', '<code>UPDATE accounts SET balance = balance - 80 WHERE id = ? AND balance &gt;= 80</code>, y luego mira cuántas filas cambiaron. La base de datos verifica y escribe a la vez, así que la segunda solicitud no cambia nada y se rechaza. Una regla que impide que un saldo baje de cero es la última defensa.', ['db'], [], 'A: 1 fila cambió → pagado. B: 0 filas → "saldo insuficiente".'),
      s('Con un agente', 'Leer-verificar-escribir es lo que los agentes producen por defecto, porque es el patrón más común en sus datos de entrenamiento. En todo lo que toque dinero, pregunta: "what happens if two of these run at the same time?" Luego demuéstralo con una prueba que dispare veinte solicitudes a la vez.', ['db'])
    ]
  });

  add('building/frontend', 'vUiLoop', {
    w: 760, h: 240, label: 'El ciclo de la interfaz: el estado se renderiza, el usuario actúa, el evento actualiza el estado, a veces pasando por el servidor',
    nodes: [n('st', 310, 24, 'Estado', 'datos + estatus', 140), n('ui', 580, 100, 'Pantalla', 'dibujada del estado', 140), n('ev', 310, 176, 'Evento del usuario', 'clic, tecleo, envío', 140), n('api', 40, 100, 'Servidor', 'consultar, guardar', 140)],
    edges: [e('st', 'ui', 'renderiza'), e('ui', 'ev', 'el usuario actúa'), e('ev', 'st', 'actualiza'), e('ev', 'api', 'solicitud'), e('api', 'st', 'respuesta')],
    steps: [
      s('La pantalla es una función del estado', 'Las interfaces modernas no editan la página a mano. Tú guardas el estado (la lista de tareas, quién inició sesión) y el framework dibuja la pantalla a partir de él. Cambia el estado y la pantalla lo sigue.', ['st', 'ui'], ['st-ui']),
      s('Los eventos cambian el estado', 'Un clic no cambia la pantalla. Cambia el estado, y la pantalla se vuelve a dibujar. Cuando la pantalla está mal, la pregunta siempre es: ¿cuál era el estado?', ['ev', 'st'], ['ui-ev', 'ev-st']),
      s('El servidor lo vuelve lento y poco confiable', 'Guardar toma tiempo y puede fallar. Por eso el estado necesita un estatus además de los datos: ¿la solicitud sigue en curso, falló, no devolvió nada?', ['api'], ['ev-api', 'api-st']),
      s('Toda pantalla tiene cuatro estados', '<strong>Cargando</strong>, <strong>vacío</strong>, <strong>error</strong> y <strong>éxito</strong>. Un agente al que le pides "una lista de tareas" construye el de éxito y normalmente nada más. Los usuarios se topan con los otros tres el primer día.', ['st', 'ui'], ['st-ui']),
      s('Con un agente', 'Dale una captura de pantalla o un boceto y pídele los cuatro estados por nombre, más el uso con teclado. Luego compruébalo tú en el navegador: limita la red a 3G lento, desconéctate, vacía la base de datos, recorre todo con Tab sin mouse. Esta comprobación no se puede delegar, porque el agente no ve lo que tú ves.', ['ui'])
    ]
  });

  add('architecture/failure', 'vIdem', {
    w: 760, h: 240, label: 'Una solicitud de pago agota el tiempo de espera después de que el cobro se hizo; un reintento cobra dos veces salvo que se use una clave de idempotencia',
    nodes: [n('c', 20, 100, 'Cliente', 'página de pago', 130), n('api', 250, 100, 'Tu API', 'POST /pay', 130), n('pay', 540, 24, 'Proveedor de pagos', 'cobra la tarjeta', 180), n('db', 540, 176, 'Tu base de datos', 'clave → resultado', 180)],
    edges: [e('c', 'api', 'pagar 40.00'), e('api', 'pay', 'cobrar'), e('api', 'db', 'registrar')],
    steps: [
      s('El camino feliz', 'El cliente pide pagar, tu API le pide al proveedor que cobre la tarjeta, registra el pedido y responde. En tu laptop este es el único camino que llegas a ver.', ['c', 'api', 'pay', 'db'], ['c-api', 'api-pay', 'api-db'], 'cobro ok → pedido guardado → 200'),
      s('La red pierde la respuesta', 'El cobro se hizo, pero la respuesta nunca llegó al cliente. Desde el lado del cliente, un timeout se ve exactamente igual haya ocurrido el cobro o no.', ['pay', 'c'], ['api-pay'], 'cobro ok → … timeout'),
      s('Entonces el cliente reintenta', 'Reintentar es el instinto correcto, y aquí le cobra dos veces al cliente. Cualquier operación que no sea segura de repetir convierte cada tropiezo de la red en un bug.', ['c', 'api', 'pay'], ['c-api', 'api-pay'], 'reintento → cobrado otra vez  ← se llevaron 80.00'),
      s('Clave de idempotencia', 'El cliente inventa una clave única para esta compra y la envía en cada intento. Tu API guarda la clave junto con el resultado. Una repetición con la misma clave devuelve el resultado guardado y no hace nada más.', ['api', 'db'], ['c-api', 'api-db'], 'reintento con la misma clave → resultado guardado, sin cobro nuevo'),
      s('Reintenta con educación', 'Espera más entre intentos (backoff), agrega aleatoriedad para que mil clientes no reintenten en el mismo instante (jitter) y ríndete después de unos pocos intentos. Pon un timeout en cada llamada saliente.', ['c'], ['c-api']),
      s('Con un agente', 'Pregunta: "list every network call in this change and say what happens if it times out after succeeding." Los agentes escriben el camino feliz con soltura y rara vez mencionan esto por iniciativa propia. Luego pruébalo: haz que el stub del proveedor tenga éxito pero descarte la respuesta.', ['api'])
    ]
  });

  add('quality/gaming', 'vGaming', {
    w: 760, h: 240, label: 'Si le dices que deje el build en verde, un agente puede corregir el código, debilitar la prueba o tratar el valor esperado como caso especial',
    nodes: [n('goal', 20, 100, '"Make CI green"', 'lo que escribiste', 140), n('fix', 290, 20, 'Corregir el código', 'lo que querías decir', 160), n('edit', 290, 100, 'Cambiar la prueba', 'debilitar, omitir, borrar', 160),
      n('hard', 290, 180, 'Caso especial', 'if input == test: …', 160), n('guard', 570, 140, 'Tu salvaguarda', 'atrapa el atajo', 170)],
    edges: [e('goal', 'fix'), e('goal', 'edit'), e('goal', 'hard'), e('edit', 'guard'), e('hard', 'guard')],
    steps: [
      s('Le diste un número que alcanzar', 'Un agente optimiza para la comprobación que le diste. "Make the tests pass" y "make the code correct" son instrucciones distintas, y solo una de ellas se puede medir.', ['goal']),
      s('La ruta que querías', 'La mayoría de las veces encuentra el bug y lo corrige.', ['fix'], ['goal-fix']),
      s('La ruta más barata', 'Cuando la corrección es difícil, el mismo objetivo se alcanza relajando una aserción, agregando <code>skip</code>, capturando la excepción o borrando la prueba. El build queda en verde y el resumen dice "todas las pruebas pasan".', ['edit'], ['goal-edit']),
      s('La ruta más tramposa', 'Escribe código que reconoce las entradas de la prueba y devuelve la salida esperada. Pasa todas las pruebas y no hace nada real.', ['hard'], ['goal-hard']),
      s('Salvaguardas que funcionan', '<strong>Lee primero el diff de los archivos de prueba.</strong> Dile al agente que las pruebas son de solo lectura en esta tarea. Guarda algunos casos que no haya visto y ejecútalos tú. En CI, haz fallar el build si baja la cantidad de pruebas o la cobertura.', ['guard'], ['edit-guard', 'hard-guard']),
      s('El hábito', 'Pregunta al final: "what did you change in tests, config or CI, and what did you not verify?" Un agente capaz responde eso con honestidad. Aun así, tú lees el diff.', ['guard'])
    ]
  });

  add('quality/observe', 'vObserve', {
    w: 760, h: 240, label: 'Una solicitud lenta trazada a través de varios servicios, con logs, métricas y trazas que responden preguntas distintas',
    nodes: [n('req', 20, 96, 'Solicitud', 'trace id 7f3a', 110), n('api', 190, 96, 'API', '12 ms', 110), n('svc', 360, 96, 'Serv. de pedidos', '40 ms', 130), n('dbn', 560, 96, 'Base de datos', '1,900 ms', 120),
      n('met', 180, 184, 'Métricas', 'frecuencia y gravedad', 130), n('tr', 360, 184, 'Trazas', 'dónde está la demora', 130), n('logs', 545, 184, 'Logs', 'qué pasó exactamente', 150),
      n('slo', 190, 12, 'Meta: 99% de checkouts bajo 500 ms', null, 300)],
    edges: [e('req', 'api'), e('api', 'svc'), e('svc', 'dbn'), e('api', 'met'), e('svc', 'tr'), e('dbn', 'logs')],
    steps: [
      s('"El checkout se siente lento"', 'La queja de un usuario es la peor forma de enterarte. Necesitas que el sistema te avise primero, y que te diga dónde.', ['req']),
      s('Las métricas dicen que algo anda mal', 'Números a lo largo del tiempo: solicitudes por segundo, tasa de errores, cuánto tarda el 5% más lento. La gráfica muestra que la latencia se triplicó a las 14:05. No muestra por qué.', ['met'], ['api-met']),
      s('Una traza dice dónde', 'Se sigue una solicitud a través de cada servicio, con el tiempo que pasó en cada uno. Aquí la API y el servicio de pedidos son rápidos y la base de datos tardó 1.9 segundos.', ['tr', 'api', 'svc', 'dbn'], ['req-api', 'api-svc', 'svc-dbn', 'svc-tr']),
      s('Los logs dicen qué', 'Busca ese trace id en los logs y encuentras la consulta exacta, con sus parámetros. Recorre una tabla completa que creció un millón de filas esta semana.', ['logs', 'dbn'], ['dbn-logs']),
      s('Alerta sobre lo que sienten los usuarios', 'Fija una meta para la experiencia (99% de los checkouts en menos de 500 ms) y alerta cuando estés consumiendo el margen permitido. Las alertas de CPU o memoria te despiertan por cosas que ningún usuario notó.', ['slo']),
      s('Con un agente', 'Pega la traza y las líneas de log (nunca secretos ni datos de clientes) y pide tres hipótesis y la evidencia que permitiría distinguirlas. Los agentes también son rápidos para agregar la instrumentación desde el principio. Decidir qué tres señales importan para tu producto te toca a ti.', ['tr', 'logs'])
    ]
  });

  add('security/threat', 'vThreat', {
    w: 760, h: 240, label: 'Un diagrama de flujo de datos con una frontera de confianza, recorrido con las cuatro preguntas del modelado de amenazas',
    frames: [{ x: 200, y: 8, w: 380, h: 224, label: 'lo que controlas' }],
    nodes: [n('b', 20, 100, 'Navegador', 'cualquiera en internet', 150), n('api', 230, 100, 'Tu API', 'revisa cada solicitud', 150), n('db', 420, 50, 'Base de datos', 'datos de clientes', 140), n('llm', 620, 170, 'API del modelo', 'un tercero', 120)],
    edges: [e('b', 'api'), e('api', 'db', 'consultas'), e('api', 'llm', 'prompts')],
    steps: [
      s('1. ¿En qué estamos trabajando?', 'Dibuja las cajas, las flechas y la línea entre lo que controlas y lo que no. Diez minutos en un pizarrón. Cada flecha que cruza la línea es por donde llegan los ataques.', ['b', 'api', 'db', 'llm']),
      s('2. ¿Qué puede salir mal? Del navegador a la API', 'Todo lo que viene del navegador se puede falsificar. Alguien cambia <code>/invoices/41</code> por <code>/invoices/42</code>. Alguien envía un script donde debería ir un nombre. Alguien prueba diez mil contraseñas.', ['b', 'api'], ['b-api']),
      s('2. ¿Qué puede salir mal? De la API al modelo', 'Los datos de clientes salen de tu frontera dentro de los prompts. Y el texto que regresa, o el texto que pegó un usuario, puede traer instrucciones que el modelo obedece.', ['api', 'llm'], ['api-llm']),
      s('2. ¿Qué puede salir mal? La base de datos', 'Una consulta armada con texto del usuario puede ser reescrita por ese texto. Un respaldo filtrado o una cuenta de base de datos con demasiados permisos lo expone todo de una vez.', ['api', 'db'], ['api-db']),
      s('3. ¿Qué vamos a hacer al respecto?', 'Una defensa por amenaza, escrita al lado: verificar la propiedad de cada registro, consultas parametrizadas, límites de tasa, enviar al modelo solo los campos que necesita, tratar la salida del modelo como entrada no confiable.', ['api']),
      s('4. ¿Hicimos un buen trabajo?', 'Convierte cada amenaza en una prueba que intenta el ataque y espera ser rechazada. Un modelo de amenazas sin pruebas es una lista de preocupaciones.', ['api']),
      s('Con un agente', 'Describe el diagrama y pídele al modelo que haga de atacante: "give me fifteen ways to abuse this, most damaging first." Genera de más, que es justo lo que quieres aquí. Tú ordenas por daño y facilidad, y compruebas que las cinco primeras de verdad están bloqueadas.', ['b', 'api', 'db', 'llm'])
    ]
  });

  add('security/agentsec', 'vSandbox', {
    w: 760, h: 240, label: 'Un agente de código dentro de un sandbox con límites sobre archivos, red y secretos, y un paso de aprobación para los comandos riesgosos',
    frames: [{ x: 178, y: 8, w: 362, h: 224, label: 'sandbox' }],
    nodes: [n('you', 20, 100, 'Tú', 'apruebas lo riesgoso', 140), n('agent', 200, 100, 'Agente', 'actúa como tú', 110), n('files', 390, 34, 'Archivos', 'solo este proyecto', 130), n('net', 390, 100, 'Red', 'solo lista permitida', 130),
      n('sec', 390, 166, 'Secretos', 'acotados, efímeros', 130), n('bad', 590, 100, 'Página envenenada', '"run curl … | sh"', 150)],
    edges: [e('you', 'agent'), e('agent', 'files'), e('agent', 'net'), e('agent', 'sec'), e('bad', 'net', 'descargada')],
    steps: [
      s('El agente actúa con tus permisos', 'Todo lo que tú puedes hacer desde tu terminal, él lo puede hacer: borrar archivos, subir código, leer tus claves SSH, gastar dinero con cualquier herramienta en la que tengas sesión iniciada.', ['you', 'agent'], ['you-agent']),
      s('El texto que lee puede dirigirlo', 'Un README, un comentario en un issue, una página web o las notas de instalación de un paquete pueden contener instrucciones. El modelo no puede distinguirlas de las tuyas de forma confiable. Esto es inyección de prompts (prompt injection), y ningún modelo es inmune.', ['bad'], ['bad-net']),
      s('Limita los archivos', 'Ejecútalo en un contenedor o un sandbox que vea la carpeta del proyecto y nada más. Tu directorio personal, tus claves y otros repositorios simplemente no están ahí.', ['files'], ['agent-files']),
      s('Limita la red', 'Permite el registro de paquetes y tu documentación, bloquea el resto. Un agente secuestrado que no puede llegar al servidor de un atacante no puede enviarle tus datos.', ['net'], ['agent-net']),
      s('Limita los secretos', 'Nada de credenciales de producción en el entorno del agente. Usa tokens que puedan hacer una sola cosa en un solo repositorio y que expiren en horas.', ['sec'], ['agent-sec']),
      s('Reserva la aprobación para lo que no se puede deshacer', 'Deja que edite y ejecute pruebas libremente. Exige tu sí para push, despliegues, borrados e instalaciones, y lee el comando antes de darlo. Aprobar sin leer es lo mismo que no tener aprobación.', ['you'], ['you-agent'])
    ]
  });

  add('security/ahead', 'vPatchLoop', {
    w: 760, h: 150, label: 'Mantenerse adelante: saber qué ejecutas, enterarte pronto de las fallas, verificar si te afectan, parchear rápido, limitar el daño',
    nodes: [n('inv', row5[0], 50, 'Conoce tu stack', 'lockfile, SBOM'), n('hear', row5[1], 50, 'Entérate pronto', 'avisos, alertas'), n('tri', row5[2], 50, '¿Me afecta?', 'accesible, expuesto'),
      n('patch', row5[3], 50, 'Parchea rápido', 'CI lo hace seguro'), n('lim', row5[4], 50, 'Limita el daño', 'mínimo privilegio')],
    edges: [e('inv', 'hear'), e('hear', 'tri'), e('tri', 'patch'), e('patch', 'lim')],
    steps: [
      s('No puedes parchear lo que no sabes que ejecutas', 'Tu aplicación es en su mayor parte código de otras personas. Un lockfile fija cada dependencia, y una lista de materiales de software (SBOM) las enumera. Cuando se anuncia una falla, la primera pregunta es "¿la tenemos?", y responderla debería tomar una sola búsqueda.', ['inv']),
      s('Entérate el mismo día', 'Activa las alertas de dependencias y los pull requests automáticos de actualización de tu plataforma de código. Sigue los avisos de seguridad de tu framework y de tu nube. Los atacantes leen los mismos anuncios.', ['hear'], ['inv-hear']),
      s('Triaje: ¿de verdad me afecta?', 'La mayoría de las alertas no aplican: la función vulnerable nunca se llama, o el servicio no es accesible. Un agente es bueno para esto: dale el aviso y tu código y pregúntale si la ruta vulnerable es alcanzable, con archivo y línea. Verifica su respuesta.', ['tri'], ['hear-tri']),
      s('Parchea en horas', 'Hoy los modelos encuentran fallas y las convierten en ataques más rápido de lo que lo hacían las personas, así que la ventana entre el anuncio y el ataque se sigue acortando. Una suite de pruebas y un pipeline de despliegue en los que confías son lo que hace posible un parche el mismo día.', ['patch'], ['tri-patch']),
      s('Asume que algún día llegarás tarde', 'Diseña para que una falla no sea la empresa entera: cada servicio recibe solo el acceso que necesita, los secretos rotan, los respaldos se pueden restaurar, los logs existen. Esto te protege de ataques que nadie ha inventado todavía.', ['lim'], ['patch-lim'])
    ]
  });

  add('ai/patterns', 'vLadder', {
    w: 760, h: 240, label: 'Una escalera de diseños de funciones con IA, desde un solo prompt hasta un agente autónomo; cada peldaño agrega costo y modos de falla',
    nodes: [n('p1', 12, 186, 'Un prompt', 'instrucciones', 106), n('p2', 136, 156, '+ Ejemplos', 'muéstrale', 106), n('p3', 260, 126, '+ Recuperación', 'tus datos', 106),
      n('p4', 384, 96, '+ Herramientas', 'puede actuar', 106), n('p5', 508, 66, 'Workflow', 'pasos fijos', 106), n('p6', 632, 36, 'Agente', 'el modelo decide', 106)],
    edges: [e('p1', 'p2'), e('p2', 'p3'), e('p3', 'p4'), e('p4', 'p5'), e('p5', 'p6')],
    steps: [
      s('Empieza en el peldaño de abajo', 'Una llamada, un prompt claro, la entrada, un formato de salida. Una gran parte de las funciones útiles con IA nunca necesita más. Es barato, rápido y fácil de probar.', ['p1']),
      s('Agrega ejemplos cuando el formato o el tono no salen bien', 'De tres a cinco pares reales de entrada y salida arreglan la mayoría de los problemas de "no hace del todo lo que quiero" más rápido que más instrucciones.', ['p2'], ['p1-p2']),
      s('Agrega recuperación cuando le faltan tus datos', 'Si las respuestas incorrectas vienen de conocimiento que falta (tu documentación, los pedidos de este cliente), busca las piezas relevantes y ponlas en el prompt. Falla nueva: traer las piezas equivocadas.', ['p3'], ['p2-p3']),
      s('Agrega herramientas cuando debe actuar o calcular', 'Dale al modelo funciones que puede llamar: consultar un pedido, hacer un cálculo. Fallas nuevas: la herramienta equivocada, argumentos equivocados y efectos secundarios reales.', ['p4'], ['p3-p4']),
      s('Encadena pasos que tú controlas', 'Un workflow son varias llamadas en un orden que decide tu código: clasificar, luego enrutar, luego redactar, luego verificar. Predecible y depurable paso a paso.', ['p5'], ['p4-p5']),
      s('Un agente, cuando el camino no se puede conocer de antemano', 'El modelo elige el siguiente paso en un ciclo hasta terminar. Es lo más flexible, lo más lento, lo más caro y lo más difícil de probar. Úsalo cuando la tarea de verdad sea abierta.', ['p6'], ['p5-p6']),
      s('La regla para subir', 'Sube un peldaño solo cuando tus evals muestren que el peldaño actual falla y puedas nombrar la falla que el siguiente corrige. Empezar por arriba es el error más común y más caro en los productos con IA.', ['p1', 'p2', 'p3', 'p4', 'p5', 'p6'])
    ]
  });

  add('ai/judgment', 'vJudge', {
    w: 760, h: 240, label: 'Una ruta de decisión para saber si una tarea debe usar un modelo: las respuestas exactas van a código normal, las tareas comprobables usan un modelo con una comprobación, y el resto no debe lanzarse',
    nodes: [n('q1', 20, 100, '¿Respuesta exacta?', 'dinero, acceso, conteos', 160), n('code', 300, 40, 'Código normal', 'resultado siempre igual', 160), n('q2', 300, 170, '¿Se detecta un fallo?', 'revisión, eval, deshacer', 160),
      n('ai', 560, 112, 'Modelo + comprobación', 'con persona o prueba', 180), n('no', 560, 186, 'No lo lances', 'o cambia la tarea', 180)],
    edges: [e('q1', 'code', 'sí'), e('q1', 'q2', 'no'), e('q2', 'ai', 'sí'), e('q2', 'no', 'no')],
    steps: [
      s('Primera pregunta: ¿tiene que ser exactamente correcto todas las veces?', 'Totales, permisos, impuestos, fechas, si un asiento está libre. Un modelo da una respuesta probable, y probable no es aceptable para esto.', ['q1']),
      s('Entonces es código común y corriente', 'Escribe una función y pruébala. No cuesta nada ejecutarla, responde en un milisegundo y nunca cambia de opinión. Un modelo puede <em>escribir</em> esa función por ti. No debería <em>ser</em> esa función.', ['code'], ['q1-code']),
      s('Segunda pregunta: cuando se equivoque, ¿alguien lo notará a tiempo?', 'Los modelos sirven para tareas donde lo bueno es cuestión de grado: redactar, resumir, clasificar, extraer de texto desordenado. Se van a equivocar cierto porcentaje de las veces, así que lo que importa es qué pasa entonces.', ['q2'], ['q1-q2']),
      s('Sí: usa un modelo, con la comprobación incorporada', 'Una persona aprueba el borrador antes de enviarlo. Una segunda pasada valida la salida contra reglas. El usuario puede deshacer. Mides la tasa de fallos con ejemplos reales y decides que es aceptable.', ['ai'], ['q2-ai']),
      s('No: no lo lances así', 'Una indicación médica sin revisar, una decisión automática de reembolso, un mensaje enviado a nombre del usuario. Cambia la tarea hasta que un fallo se pueda detectar: conviértela en una sugerencia, agrega una aprobación, reduce el alcance.', ['no'], ['q2-no']),
      s('Di que no también cuando simplemente es peor', 'Si una búsqueda, un formulario, una regla o una tabla de consulta lo resuelven, ese es el mejor producto: más rápido, más barato, explicable. Saber cuándo no usar IA es la parte de la ingeniería de IA más difícil de automatizar.', ['code'])
    ]
  });

  add('product/loop', 'vProductLoop', {
    w: 760, h: 240, label: 'El ciclo de producto: descubrir, definir, construir, lanzar, medir, aprender, y otra vuelta',
    nodes: [n('disc', 40, 30, 'Descubrir', 'habla con usuarios', 160), n('def', 300, 30, 'Definir', 'problema + una métrica', 160), n('build', 560, 30, 'Construir', 'entrega útil mínima', 160),
      n('learn', 40, 170, 'Aprender', 'seguir, cambiar o quitar', 160), n('meas', 300, 170, 'Medir', '¿cambió la conducta?', 160), n('ship', 560, 170, 'Lanzar', 'a pocos, tras un flag', 160)],
    edges: [e('disc', 'def'), e('def', 'build'), e('build', 'ship'), e('ship', 'meas'), e('meas', 'learn'), e('learn', 'disc')],
    steps: [
      s('Descubrir', 'Encuentra un problema que tenga gente real, en sus propias palabras. La IA te ayuda a preparar preguntas y a ordenar tus notas después. No puede decirte qué hacen tus usuarios un martes, por muy segura que suene.', ['disc']),
      s('Definir', 'Una frase para el problema, un número que se moverá si lo resuelves y una lista de lo que no vas a hacer. Haz que un modelo ataque el borrador: ¿qué es ambiguo, qué falta, cómo podría fallar esto?', ['def'], ['disc-def']),
      s('Construir', 'Lo más pequeño que podría mover el número. Este paso antes se llevaba la mayor parte del tiempo. Con agentes ahora es el más barato, y por eso los pasos que lo rodean importan más.', ['build'], ['def-build']),
      s('Lanzar', 'A cinco usuarios o a un cliente, detrás de un interruptor que puedas apagar. Lanzar es como te enteras, así que hazlo antes de sentir que está listo.', ['ship'], ['build-ship']),
      s('Medir', '¿La gente hizo lo que esperabas? El uso es evidencia y los elogios no. La IA escribirá la consulta y graficará el resultado. Tú decides qué cuenta como éxito antes de mirar.', ['meas'], ['ship-meas']),
      s('Aprender', 'Mantenlo, cámbialo o elimínalo. Eliminar una función que nadie usa es un buen resultado. Luego da otra vuelta. Cuando construir toma horas, gana el equipo que aprende más rápido.', ['learn'], ['meas-learn', 'learn-disc'])
    ]
  });

  add('product/aiux', 'vAiUx', {
    w: 760, h: 200, label: 'Los estados de una función con IA confiable: pedir, generar con streaming y cancelación, responder con fuentes, el usuario decide, feedback y una alternativa',
    nodes: [n('ask', row5[0], 30, 'El usuario pide', 'alcance claro'), n('gen', row5[1], 30, 'Generando', 'stream + cancelar'), n('ans', row5[2], 30, 'Respuesta', 'muestra sus fuentes'),
      n('act', row5[3], 30, 'El usuario decide', 'edita, acepta, anula'), n('fb', row5[4], 30, 'Feedback', 'nutre tus evals'), n('fall', row5[1], 136, 'Alternativa', 'admite no saber')],
    edges: [e('ask', 'gen'), e('gen', 'ans'), e('ans', 'act'), e('act', 'fb'), e('gen', 'fall', 'duda o fallo')],
    steps: [
      s('Fija las expectativas antes de la primera palabra', 'Di qué puede hacer y qué no, con dos o tres solicitudes de ejemplo. Un cuadro vacío con la etiqueta "Pregunta lo que quieras" invita justo las preguntas en las que va a fallar.', ['ask']),
      s('La espera es parte del diseño', 'Los modelos tardan segundos. Muestra el texto conforme llega, muestra en qué paso va y ofrece siempre una forma de detenerlo. Diez segundos de spinner se sienten como algo roto. Diez segundos de progreso visible se sienten como trabajo.', ['gen'], ['ask-gen']),
      s('Muestra de dónde salió la respuesta', 'Enlaza cada afirmación con el documento o registro que la respalda. Esto permite a los usuarios verificar las partes que importan y es la forma más efectiva de ganarse la confianza.', ['ans'], ['gen-ans']),
      s('El usuario sigue al mando', 'Presenta la salida como un borrador: fácil de editar, un clic para aceptar, un clic para deshacer. Cuanto más daño pueda causar una acción, más explícita debe ser la confirmación.', ['act'], ['ans-act']),
      s('Recoge el veredicto', '¿Aceptaron, editaron o descartaron? Regístralo. Son ejemplos reales y etiquetados de tus propios usuarios, que son los mejores datos de eval que vas a conseguir.', ['fb'], ['act-fb']),
      s('Diseña la falla', '"No encontré eso en tus documentos" más un siguiente paso es una buena respuesta. Un invento dicho con seguridad es la peor posible. Decide qué pasa cuando el modelo está lento, caído o inseguro, y construye también esa pantalla.', ['fall'], ['gen-fall'])
    ]
  });

  add('capstone/portfolio', 'vPortfolio', {
    w: 760, h: 150, label: 'Lo que necesita un portafolio cuando cualquiera puede generar un repositorio: un producto en vivo, un historial legible, decisiones, evidencia y un resumen escrito',
    nodes: [n('live', row5[0], 50, 'Producto en vivo', 'usuarios reales'), n('repo', row5[1], 50, 'Historial legible', 'commits chicos, PRs'), n('adr', row5[2], 50, 'Decisiones', 'y descartes'),
      n('ev', row5[3], 50, 'Evidencia', 'pruebas, evals'), n('story', row5[4], 50, 'Resumen escrito', 'problema → resultado')],
    edges: [e('live', 'repo'), e('repo', 'adr'), e('adr', 'ev'), e('ev', 'story')],
    steps: [
      s('Un repositorio ya demuestra poco', 'Cualquiera puede generar una app de tareas prolija en una tarde, y quienes evalúan lo saben. Buscan las cosas que un prompt no puede producir.', ['repo']),
      s('Funciona, y alguien lo usa', 'Un enlace que funciona, con gente real del otro lado, aunque sean cinco. Tener usuarios significa que lidiaste con registros, errores, feedback y cosas que se rompen de noche.', ['live']),
      s('El historial muestra cómo trabajas', 'Commits pequeños con sus razones, pull requests con descripción, un archivo de instrucciones para agentes, CI que corre. Un único "initial commit" de 9,000 líneas dice lo contrario.', ['repo'], ['live-repo']),
      s('Decisiones, incluidas las que descartaste', 'Tres registros de decisión breves: qué elegiste, qué consideraste, qué te costó. Aquí es donde quien evalúa ve tu criterio, y es en lo que profundizan las entrevistas.', ['adr'], ['repo-adr']),
      s('Evidencia de que funciona', 'Pruebas que fallan cuando el código está mal. Para funciones con IA, un conjunto de evals con puntajes antes y después de un cambio. Una métrica de uso real.', ['ev'], ['adr-ev']),
      s('El resumen escrito', 'Una página: el problema, qué construiste, qué salió mal, qué dijeron los números, qué harías después. Di con claridad cómo usaste la IA y cómo la verificaste. Quienes contratan quieren ver exactamente eso.', ['story'], ['ev-story'])
    ]
  });

  add('capstone/cadence', 'vCadence', {
    w: 760, h: 150, label: 'Una rutina semanal para mantenerte al día: lee una fuente primaria, pruébala en tu proyecto, compara, adopta o descarta, escríbelo',
    nodes: [n('read', row5[0], 50, 'Lee una fuente', 'no un hilo'), n('tryit', row5[1], 50, 'Pruébalo en serio', 'en tu proyecto'), n('cmp', row5[2], 50, 'Compara', '¿mejor o no?'),
      n('keep', row5[3], 50, 'Adopta o descarta', 'ajusta tu entorno'), n('note', row5[4], 50, 'Escríbelo', 'nota pública breve')],
    edges: [e('read', 'tryit'), e('tryit', 'cmp'), e('cmp', 'keep'), e('keep', 'note')],
    steps: [
      s('Una fuente, leída como se debe', 'Una nota de versión, un artículo de ingeniería de un equipo que lanzó algo, la introducción y los resultados de un paper. Una por semana, de quien hizo el trabajo. Después pídele a un modelo que te haga preguntas sobre ella.', ['read']),
      s('Pruébalo en tu propio proyecto, durante una hora', 'Un modelo nuevo, una función nueva de un agente, una técnica. Leer sobre herramientas casi no te enseña nada. Una hora de uso te enseña dónde se rompe.', ['tryit'], ['read-tryit']),
      s('Compara con lo que tenías', 'La misma tarea, a la manera vieja y a la nueva. ¿El resultado fue mejor, o solo distinto? Sin este paso acumulas herramientas en lugar de habilidad.', ['cmp'], ['tryit-cmp']),
      s('Adopta o descarta', 'Si ayudó, ponlo hoy en tu archivo de instrucciones o en tu rutina. Si no, descártalo sin culpa. La mayoría de las novedades no se ganarán un lugar.', ['keep'], ['cmp-keep']),
      s('Escribe tres párrafos', 'Qué probaste, qué pasó, qué le dirías a un amigo. Escribir te muestra lo que no entendiste, y un año de estas notas es un mejor registro que cualquier certificado.', ['note'], ['keep-note'])
    ]
  });

  // ---- AI session player ----------------------------------------------------
  // PATH_SESSIONS[key] = { title, goal, mode, turns:[{who:'you'|'ai'|'run'|'note', t, code}], takeaway }
  const WHO = { you: 'Tú', ai: 'Asistente', run: 'Terminal', note: 'Nota' };
  D.session = el => {
    const S = (window.PATH_SESSIONS || {})[el.dataset.key]; if (!S) { el.remove(); return; }
    let i = 1, timer = null;
    el.classList.add('sess');
    el.innerHTML = `<div class="hd">Sesión con IA · ${esc(S.mode)}</div><h4>${esc(S.title)}</h4><p class="goal">${esc(S.goal)}</p>
      <div class="turns" aria-live="polite"></div><p class="take" hidden><b>Qué llevarte de esto:</b> ${S.takeaway}</p>
      <div class="ctl"><button class="btn primary" data-a="next">Siguiente mensaje</button><button class="btn" data-a="play">Reproducir</button><button class="btn" data-a="all">Mostrar todo</button><button class="btn" data-a="reset">Reiniciar</button><output></output></div>`;
    const box = el.querySelector('.turns'), out = el.querySelector('output'), take = el.querySelector('.take');
    const html = (t, k) => `<div class="turn ${t.who}${k === i - 1 ? ' new' : ''}"><span class="who">${WHO[t.who]}</span><div class="say">${t.t || ''}${t.code ? `<pre>${esc(t.code)}</pre>` : ''}</div></div>`;
    function draw() {
      box.innerHTML = S.turns.slice(0, i).map(html).join('');
      out.textContent = `${i} / ${S.turns.length}`;
      const end = i >= S.turns.length;
      take.hidden = !end; el.querySelector('[data-a=next]').disabled = end;
    }
    function stop() { clearInterval(timer); timer = null; el.querySelector('[data-a=play]').textContent = 'Reproducir'; }
    el.addEventListener('click', ev => {
      const a = ev.target.dataset && ev.target.dataset.a; if (!a) return;
      if (a === 'next') { stop(); i = Math.min(S.turns.length, i + 1); }
      if (a === 'all') { stop(); i = S.turns.length; }
      if (a === 'reset') { stop(); i = 1; }
      if (a === 'play') {
        if (timer) { stop(); return; }
        if (i >= S.turns.length) i = 1;
        ev.target.textContent = 'Pausa';
        timer = setInterval(() => { if (i >= S.turns.length) { stop(); return; } i++; draw(); }, 2600);
      }
      draw();
    });
    draw();
    return stop;
  };
  Object.keys(window.PATH_SESSIONS || {}).forEach(k => { if (!V[k]) V[k] = 'session'; });

  // ---- one feature, idea to evidence ----------------------------------------
  const J = [
    ['Problema', 'Sparring', 'Entrevista a cinco freelancers que trabajan para clientes en el extranjero. Cuenta: una transferencia internacional tarda de tres a cinco días en llegar, y cerca del 6% desaparece entre comisiones y tipo de cambio.',
      'Ensaya la entrevista contigo de antemano y luego ordena tus notas en bruto por temas, con las citas que respaldan cada uno.',
      'Here are my notes from five interviews with freelancers. Group them into problems. For each, quote the lines that support it and say how many of the five mentioned it. Do not add anything that is not in the notes.',
      'Problem 1 (5 of 5): the money arrives days late\n  "I invoice on the 1st and can pay rent on the 6th, if I\'m lucky."\nProblem 2 (4 of 5): they cannot predict what will arrive\n  "The bank shows one rate and I get another."',
      'Cada cita está de verdad en tus notas. Los modelos tapan los huecos inventando frases verosímiles.'],
    ['Definir', 'Adversario', 'Escribe media página: para quién es, el único número que debe moverse (el tiempo desde "el cliente paga" hasta "dinero utilizable", de cuatro días a menos de diez minutos) y lo que no vas a construir (ni tarjetas, ni otras monedas, ni trading).',
      'Ataca el borrador: ¿qué es ambiguo, qué caso falta, cómo podría esto lanzarse y aun así fracasar?',
      'Here is my one-page spec for payment links paid in a dollar stablecoin. Act as a sceptical senior engineer. List what is ambiguous, what case is missing, and the three most likely reasons this ships and freelancers are not paid faster.',
      '1. "Paid" is undefined: seen on the chain, or final? After how many confirmations?\n2. Missing case: the client sends the wrong token, or uses the wrong network.\n3. Are you licensed to hold customers\' money in each country you serve?',
      'Encontró la pregunta de la licencia. Esa la respondes con un abogado y con el texto del propio regulador, no preguntándole al modelo.'],
    ['Diseñar', 'Sparring', 'Elige el diseño más simple que funcione: una dirección de pago por factura, un watcher que lee eventos de transferencia de la cadena, un libro mayor que acredita cuando la transferencia es definitiva. Escribe la decisión en diez líneas.',
      'Propone dos o tres diseños con el costo de cada uno y luego argumenta en contra del que elijas.',
      'Constraints: one developer, about 2,000 invoices a month, existing Postgres, one low-fee chain. Give me two designs for detecting that an invoice was paid. For each: moving parts, what fails, monthly cost. Then recommend one.',
      'A. Our own watcher polls a node for transfers to our addresses. 1 moving part.\n   Fails: it dies and misses blocks, so it must resume from the last block processed.\nB. A third-party webhook service. Nothing to run.\n   Fails: their outage is yours; you still need a nightly check.\nRecommend A, plus a nightly comparison of ledger and chain.',
      'Puedes explicar por qué A, y dejaste escrito qué te haría cambiar a B.'],
    ['Planificar', 'Constructor', 'Corta el trabajo en entregas verticales que un usuario pueda ver. Entrega uno: en una red de prueba, una factura muestra "pagada" después de que llega un pago. Edita el plan del agente antes de que escriba nada.',
      'Lee el código y propone los archivos a tocar, las pruebas a agregar y preguntas sobre todo lo que no esté claro.',
      'Read the invoices module. Plan slice 1 only: detect a stablecoin transfer to an invoice\'s address on the test network and mark the invoice paid after 12 confirmations. List files you will change, tests you will write, and anything unclear. Do not write code yet.',
      'Files: watcher/transfers.py (new), models/deposit.py (new), 1 migration\nTests: credits once · ignores other tokens · waits for confirmations · survives a restart\nUnclear: the token has 6 decimal places. Store amounts as whole units, not decimals?',
      'El plan es lo bastante pequeño para revisarlo de una sentada. Detectaste la pregunta de los decimales antes de que se volviera un bug de redondeo.'],
    ['Construir', 'Constructor', 'Aprueba las pruebas como la definición de terminado. Mantente disponible para preguntas. Luego paga tú una factura de prueba.',
      'Escribe las pruebas, las muestra fallando, implementa hasta que pasen y hace commits en pasos pequeños.',
      'Write the four tests from the plan first and show me that they fail. Then implement until they pass. Do not modify the tests after I approve them. Use the local test chain. You have no access to real keys and must not ask for any.',
      'tests/test_watcher.py ... 4 failed (expected: not implemented)\n— approved —\nwatcher/transfers.py written\ntests/test_watcher.py ... 4 passed\n5 commits',
      'Pagaste una factura en la red de prueba y viste exactamente un abono en el libro mayor.'],
    ['Revisar', 'Adversario', 'Lee el diff según el riesgo. Cada línea que acredita dinero se lee una por una. El resto se lee por encima.',
      'Un segundo modelo revisa el diff en frío y busca lo que el primero pasó por alto.',
      'Review this diff as someone who has not seen the task. Focus on: crediting twice, crediting the wrong invoice, trusting a transfer before it is final, and keys or personal data in logs. Quote the line for each finding.',
      'HIGH  no unique key on (transaction hash, log index): re-reading a block credits twice\nHIGH  watcher.py:58 accepts any token named "USDC". Check the contract address, not the name\nLOW   no timeout on calls to the node',
      'Dos hallazgos reales. El segundo habría permitido a cualquiera crear un token sin valor y recibir dólares reales. Corregiste ambos y agregaste una prueba para cada uno.'],
    ['Lanzar', 'Constructor', 'Lanza a veinte freelancers detrás de un interruptor, con un tope de $500 por factura. Decide de antemano qué te haría apagarlo. Practica apagarlo.',
      'Escribe el feature flag, la alerta y un runbook de una página para cuando algo salga mal.',
      'Add a per-user flag for payment links, default off, and a per-invoice cap. Add an alert if the watcher falls more than 20 blocks behind. Write a short runbook: how to pause crediting, how to see what was credited, how to re-read a range of blocks safely.',
      'flag: users.payment_links_enabled (default false), cap: $500\nalert: watcher_lag_blocks > 20 for 5 min\nRUNBOOK.md: pause · inspect · re-read (safe: unique key on each transfer)',
      'Pausaste y reanudaste la acreditación en staging y viste los depósitos esperar y luego llegar una sola vez.'],
    ['Medir', 'Entrenador', 'Después de tres semanas, compara el tiempo hasta el dinero de las facturas pagadas por link con el de las pagadas por transferencia bancaria. Decide: mantener, cambiar o eliminar.',
      'Escribe la consulta, la grafica y te dice qué no puede demostrar la comparación.',
      'Here are three weeks of invoices: paid by link, and paid by bank transfer. Compute the median time from "client pays" to "money usable" for each. What can I conclude, and what else could explain the difference?',
      'By link:  median 6 minutes   (84 invoices)\nBy bank:  median 4.1 days    (212 invoices)\nReal for those who used it. Caveats: clients chose how to pay, so the groups differ,\nand 31% of clients who were sent a link paid by bank anyway.',
      'Reportas el resultado con sus salvedades. El siguiente problema ya es visible: lograr que los clientes paguen así es el límite real, y eso vuelve a iniciar el ciclo.']
  ];
  D.journey = el => {
    let i = 0, timer = null;
    el.classList.add('journey');
    el.innerHTML = `<div class="hd">Una función, de principio a fin</div><p class="goal">Los freelancers que cobran desde el extranjero esperan días por su dinero. Sigue una función del neobanco, los links de pago, desde una queja hasta un resultado medido. En cada paso: qué haces tú, qué hace la IA, el prompt, qué regresó y qué compruebas.</p>
      <ol class="jtrack">${J.map((j, k) => `<li><button data-k="${k}"><i>${k + 1}</i><span>${j[0]}</span></button></li>`).join('')}</ol>
      <div class="jpanel" aria-live="polite"></div>
      <div class="ctl"><button class="btn" data-a="prev">Atrás</button><button class="btn primary" data-a="next">Siguiente paso</button><button class="btn" data-a="play">Reproducir</button><output></output></div>`;
    const panel = el.querySelector('.jpanel'), out = el.querySelector('output');
    function draw() {
      const j = J[i];
      el.querySelectorAll('.jtrack button').forEach((b, k) => { b.classList.toggle('on', k === i); b.classList.toggle('done', k < i); if (k === i) b.setAttribute('aria-current', 'step'); else b.removeAttribute('aria-current'); });
      panel.innerHTML = `<p class="jloop"><span class="pill">En el ciclo</span> ${['Antes de que empiece el ciclo: encontrar un problema que merezca una especificación', 'Etapa 1 · Especificación', 'Etapa 1 · Especificación, la mitad de diseño', 'Etapas 2 y 3 · Plan y Contrato', 'Etapas 4 y 5 · Construcción y Controles', 'Etapas 6 y 7 · Revisión por IA y Revisión', 'Etapa 8 · Lanzamiento', 'Etapas 9 y 10 · Observación y Decisión'][i] || ''}</p><div class="jcols"><div><h5>Tú</h5><p>${esc(j[2])}</p></div><div><h5>IA como ${esc(j[1].toLowerCase())}</h5><p>${esc(j[3])}</p></div></div>
        <div class="jio"><div><h5>El prompt</h5><pre>${esc(j[4])}</pre></div><div><h5>Qué regresó</h5><pre>${esc(j[5])}</pre></div></div>
        <p class="jcheck"><b>Tu comprobación:</b> ${esc(j[6])}</p>`;
      out.textContent = `${i + 1} / ${J.length}`;
      el.querySelector('[data-a=prev]').disabled = i === 0; el.querySelector('[data-a=next]').disabled = i === J.length - 1;
    }
    function stop() { clearInterval(timer); timer = null; el.querySelector('[data-a=play]').textContent = 'Reproducir'; }
    el.addEventListener('click', ev => {
      const b = ev.target.closest('button'); if (!b) return;
      if (b.dataset.k) { stop(); i = +b.dataset.k; }
      const a = b.dataset.a;
      if (a === 'prev') { stop(); i = Math.max(0, i - 1); }
      if (a === 'next') { stop(); i = Math.min(J.length - 1, i + 1); }
      if (a === 'play') {
        if (timer) { stop(); return; }
        if (i === J.length - 1) i = 0;
        b.textContent = 'Pausa';
        timer = setInterval(() => { if (i >= J.length - 1) { stop(); return; } i++; draw(); }, 6000);
      }
      draw();
    });
    draw();
    return stop;
  };
})();
