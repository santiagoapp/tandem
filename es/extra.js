// Additional lessons: the verified loop, hands-on data structures and algorithms with
// test-first AI kits, and the delivery ecosystem (branches, environments, releases, platform as code).
(function () {
  const P = window.PATH, L = window.PATH_LABS, G = window.PATH_GLOSSARY, S = window.PATH_SESSIONS = window.PATH_SESSIONS || {};
  const stage = id => P.stages.find(s => s.id === id);
  const put = (sid, after, lesson) => { const st = stage(sid), k = after ? st.lessons.findIndex(l => l.id === after) + 1 : st.lessons.length; st.lessons.splice(k, 0, lesson); };
  const more = (sid, lid, figs) => { const l = stage(sid).lessons.find(x => x.id === lid); l.more = (l.more || []).concat(figs); };
  const lab = (k, mode, title, steps, prompt, check) => { L[k] = { mode, title, steps, prompt, check }; };

  // ------------------------------------------------------------ orientation
  put('orientation', null, { id: 'cycle', title: 'El ciclo de desarrollo para el que te estás entrenando', demo: 'aiCycle', body: `
    <p>El ciclo anterior se construyó alrededor de un recurso escaso: el tiempo que le tomaba a una persona teclear código correcto. Planificar con cuidado, programar despacio, probar al final, lanzar pocas veces. Ese recurso ya no es escaso. Un agente produce una implementación verosímil en minutos, así que ahora lo escaso es <strong>saber si es correcta</strong>.</p>
    <p>El ciclo de abajo se organiza en torno a eso. Tres ideas lo sostienen:</p>
    <ul><li><strong>Cada etapa deja evidencia.</strong> Una especificación, pruebas que fallan, una ejecución del pipeline en verde, una revisión, un registro de despliegue, una métrica. La etapa siguiente comprueba la evidencia, no la palabra de alguien. Eso es lo que te permite decir que el ciclo funciona, y mostrarlo.</li>
    <li><strong>Las pruebas van antes que el código y quedan bloqueadas.</strong> Convierten tu intención en algo que una máquina puede comprobar diez mil veces. Un agente que no puede editarlas no puede llegar a "terminado" a base de palabras.</li>
    <li><strong>Las personas se ubican donde hace falta criterio.</strong> Decidir qué construir, aprobar el contrato, revisar lo que podría causar daño y decidir qué hacer con el resultado. En todo lo demás una persona es un verificador lento y distraído, y la automatización lo hace mejor.</li></ul>
    <div class="tablewrap"><table class="plan"><tr><th>Etapa</th><th>Quién</th><th>Por qué hace falta, o no, una persona</th></tr>
    <tr><td><b>Especificación</b></td><td>Tú</td><td>Obligatoria. Lo que se quiere es una elección, y un modelo solo puede adivinarla.</td></tr>
    <tr><td><b>Plan</b></td><td>Agente</td><td>Lee el código más rápido que tú. Tú lees el plan.</td></tr>
    <tr><td><b>Contrato</b></td><td>Tú</td><td>Obligatoria. Si las pruebas están mal, todo lo que viene después está mal, y con total seguridad.</td></tr>
    <tr><td><b>Construcción</b></td><td>Agente</td><td>No hace falta. Pasar y fallar no admiten ambigüedad.</td></tr>
    <tr><td><b>Controles</b></td><td>Pipeline</td><td>No hace falta. Las máquinas no se cansan de ejecutar las mismas comprobaciones.</td></tr>
    <tr><td><b>Revisión por IA</b></td><td>Segundo modelo</td><td>No hace falta. Una sesión independiente detecta lo que el contexto del autor ocultaba.</td></tr>
    <tr><td><b>Revisión</b></td><td>Tú</td><td>Obligatoria para inicio de sesión, dinero, datos personales y todo lo irreversible. Por muestreo para el resto.</td></tr>
    <tr><td><b>Lanzamiento</b></td><td>Pipeline</td><td>No hace falta minuto a minuto. Tú fijas los umbrales por adelantado.</td></tr>
    <tr><td><b>Observación</b></td><td>Pipeline</td><td>No hace falta minuto a minuto. Cada alerta tiene una persona asignada por nombre.</td></tr>
    <tr><td><b>Decisión</b></td><td>Tú</td><td>Obligatoria. Mantener, cambiar o eliminar, y qué regla agregar para que el mismo error no pueda repetirse.</td></tr></table></div>
    <p>El resto del plan de estudios es entrenamiento para las etapas humanas y para construir las automatizadas: los capítulos de fundamentos y algoritmos te capacitan para escribir un contrato, el capítulo de calidad construye los controles y el camino de lanzamiento, y los capítulos de seguridad, IA y producto afinan la revisión y la decisión.</p>` });
  lab('orientation/cycle', 'build', 'Recorre el ciclo completo una vez con algo diminuto',
    ['Elige una función de diez líneas, por ejemplo "formatear una duración en segundos como 1h 05m".', 'Escribe tú la especificación: cuatro afirmaciones comprobables y una cosa fuera de alcance.', 'Usa el prompt. Aprueba las pruebas antes de que exista cualquier implementación.', 'Al terminar, enumera con qué evidencia te quedaste en cada etapa.'],
    `Here is my spec: [paste]. Work in this order and stop after each step for my approval.
1. Plan: files you will create, tests you will write, anything unclear in the spec.
2. Write the tests only. Run them and show me they fail.
3. After I approve, implement until they pass. You may not edit the tests.
4. Tell me what you did not verify.`,
    'Puedes señalar: la especificación, la ejecución de pruebas que falla, la ejecución que pasa y una cosa que el agente dijo no haber verificado. Si falta alguna de las cuatro, esa etapa se saltó.');
  stage('orientation').checklist.push(['cycle', 'Puedo nombrar las etapas del ciclo verificado y decir cuáles tres necesitan a una persona y por qué']);

  // ------------------------------------------------------------ algorithms
  more('algorithms', 'hash', [['kit', 'twosum']]);
  put('algorithms', 'hash', { id: 'structures', title: 'Estructuras de datos que puedes tocar', demo: 'dsLab', more: [['kit', 'brackets']], body: `
    <p>Una estructura de datos es una decisión sobre qué será barato y qué será caro. Nada es gratis: un arreglo lee cualquier posición al instante y lo paga al insertar; una lista enlazada inserta al instante y lo paga al buscar. Elegir bien es, sobre todo, saber qué operación hace tu programa un millón de veces.</p>
    <p>Usa el laboratorio de abajo antes de seguir leyendo. Inserta en el índice 0 del arreglo y cuenta los movimientos. Inserta del 1 al 5 en orden en el árbol de búsqueda y mira su forma. Pon siete números en el heap y saca el menor tres veces.</p>
    <div class="tablewrap"><table class="plan"><tr><th>Necesitas…</th><th>Usa</th><th>Porque</th></tr>
    <tr><td>Mantener cosas en orden y leer por posición</td><td>Arreglo (lista)</td><td>Leer la posición i es un paso</td></tr>
    <tr><td>Encontrar algo por una clave, rápido</td><td>Tabla hash (dict, map, set)</td><td>La búsqueda no depende del tamaño</td></tr>
    <tr><td>Deshacer, retroceder, emparejar cosas anidadas</td><td>Pila (stack)</td><td>El elemento más reciente es el que necesitas</td></tr>
    <tr><td>Procesar trabajo en orden de llegada</td><td>Cola (queue)</td><td>Es justa, y da la búsqueda en anchura</td></tr>
    <tr><td>Mantener datos ordenados mientras cambian</td><td>Árbol de búsqueda balanceado</td><td>Insertar y buscar en unos log n pasos</td></tr>
    <tr><td>Obtener siempre el menor o el más urgente</td><td>Heap (cola de prioridad)</td><td>La cima es gratis, las actualizaciones son log n</td></tr>
    <tr><td>Modelar cosas conectadas con cosas</td><td>Grafo</td><td>Rutas, dependencias, amistades</td></tr></table></div>
    <p>Cuando un agente escribe código por ti, la estructura que elige es lo primero que hay que revisar. Una lista usada donde hacía falta un set es la razón más común de que el código generado sea correcto con diez elementos e inservible con cien mil.</p>` });
  lab('algorithms/structures', 'spar', 'Elige la estructura y deja que el modelo te cuestione',
    ['Para cada escenario del prompt, escribe tu elección y una frase de razonamiento antes de enviarlo.', 'Rebate al menos una vez donde no estés de acuerdo.', 'Implementa una de ellas (el kit de la pila de arriba es un buen comienzo) con las pruebas primero.'],
    `I'm practising choosing data structures. For each scenario I give my choice and my reason. Tell me if a better choice exists and what operation makes the difference. Don't just agree.
1. Recently viewed products, newest first, max 20: [my choice + reason]
2. Has this user id been seen in the last hour, 2 million ids: [my choice + reason]
3. Next job to run, each job has a priority: [my choice + reason]
4. Autocomplete from 300,000 product names: [my choice + reason]
5. Which services break if the auth service goes down: [my choice + reason]`,
    'Para cada uno de los cinco puedes decir cuál es la operación más frecuente y su costo en la estructura que elegiste.');
  more('algorithms', 'search', [['kit', 'bsearch']]);
  put('algorithms', 'search', { id: 'sorting', title: 'Ordenamiento, barra por barra', demo: 'sortViz', more: [['kit', 'mergesort']], body: `
    <p>En el trabajo casi nunca vas a escribir un ordenamiento: llamas al de la biblioteca estándar. Estudias el ordenamiento porque es el lugar más claro para <em>ver</em> la diferencia entre O(n²) y O(n log n), y porque "ordénalo primero" habilita otros trucos: búsqueda binaria, eliminar duplicados, encontrar el par más cercano, fusionar dos flujos de datos.</p>
    <p>Ejecuta cada algoritmo de abajo sobre la misma mezcla y mira el contador de comparaciones. Luego prueba "Casi ordenado" con ordenamiento por inserción e "Invertido" con quicksort. El mismo algoritmo puede ser el mejor o el peor según la entrada, y por eso las bibliotecas reales combinan varios.</p>
    <ul><li><strong>Estable</strong> significa que los elementos iguales conservan su orden original. Importa en cuanto ordenas registros en lugar de números: ordena los pedidos por fecha, luego por cliente, y un ordenamiento estable deja los pedidos de cada cliente en orden de fecha.</li>
    <li><strong>In place</strong> (en el lugar) significa que no hay una segunda copia de los datos. Quicksort lo es; merge sort no.</li>
    <li><strong>La regla práctica:</strong> usa el ordenamiento incorporado, pásale una clave y recuerda que es O(n log n). Si el ordenamiento aparece en un perfil de rendimiento, la solución suele ser ordenar con menos frecuencia o no ordenar, por ejemplo manteniendo un heap con los diez primeros.</li></ul>` });
  lab('algorithms/sorting', 'coach', 'Predice los conteos antes de pulsar reproducir',
    ['En la animación, elige una mezcla. Antes de ejecutar cada algoritmo, adivina el número de comparaciones para 16 barras.', 'Ejecuta los cuatro y anota los números reales junto a tus estimaciones.', 'Usa el prompt para que te pregunten por qué.'],
    `I ran four sorts on the same 16 items. Comparisons: bubble [n], insertion [n], merge [n], quick [n]. On nearly-sorted input: [numbers]. On reversed input: [numbers].
Ask me, one question at a time, to explain each surprising number. Don't explain it yourself until I've tried. Then ask me what would happen with 16,000 items instead of 16.`,
    'Puedes explicar por qué el ordenamiento por inserción gana con datos casi ordenados y por qué quicksort con el último elemento como pivote se derrumba con datos invertidos.');
  put('algorithms', 'sorting', { id: 'window', title: 'Dos punteros y ventanas deslizantes', demo: 'slideWin', more: [['kit', 'window']], body: `
    <p>Muchos problemas sobre una secuencia piden "el mejor tramo": el más largo, el más corto, el de mayor suma. La solución obvia prueba cada inicio y cada final, lo que es O(n²). La técnica de ventana mantiene dos marcadores, avanza el derecho para incorporar elementos y el izquierdo para descartarlos, y nunca retrocede. Cada elemento entra una vez y sale una vez: O(n).</p>
    <p>Escribe tu propio texto en la animación y recórrela paso a paso. Mira qué le pasa al borde izquierdo cuando llega una repetición.</p>
    <p>Ya has usado sistemas construidos sobre esto. Un limitador de tasa cuenta las solicitudes de los últimos sesenta segundos. Una alerta de monitoreo se dispara según la tasa de errores de los últimos cinco minutos. Una gráfica dibuja un promedio móvil de siete días. La ventana de contexto de un modelo descarta los mensajes más antiguos conforme llegan nuevos.</p>
    <p>Su pariente cercano es <strong>dos punteros</strong> sobre datos ordenados: un marcador en cada extremo, moviéndose hacia adentro. Encuentra un par con una suma dada, fusiona dos listas ordenadas y elimina duplicados en el lugar, todo en una sola pasada.</p>` });
  lab('algorithms/window', 'build', 'Un limitador de tasa, con las pruebas primero',
    ['Escribe primero tú los casos: por debajo del límite, exactamente en el límite, uno por encima, y una solicitud que llega justo después de que expira la más antigua.', 'Usa el prompt. Comprueba que las pruebas usen un reloj falso.', 'Ejecuta el kit "abba" de arriba para ver cómo se ve un bug de ventana.'],
    `Implement a sliding-window rate limiter: allow(userId, now) returns true if the user has made fewer than 5 requests in the 60 seconds before now, and records the request. Time is passed in, never read from the system clock.
Tests first, using these cases: [paste your cases]. Show them failing. Then implement. Then tell me the memory cost per user and how old entries get removed.`,
    'Una solicitud en el segundo 60.001 después de cinco solicitudes en el segundo 0 se permite, y puedes decir en qué parte del código se descartan las entradas viejas.');
  more('algorithms', 'graphs', [['kit', 'topk']]);
  put('algorithms', 'graphs', { id: 'paths', title: 'Encontrar rutas: búsqueda en anchura y Dijkstra', demo: 'gridPath', more: [['kit', 'bfs'], ['dijkstra', ''], ['kit', 'dijkstra']], body: `
    <p>"Cuál es la mejor forma de ir de aquí a allá" es una de las preguntas más reutilizadas del software. Los lugares pueden ser casillas de un mapa, páginas de un sitio, cuentas de una red o estados de un rompecabezas. Dos algoritmos cubren casi todo.</p>
    <p>La <strong>búsqueda en anchura</strong> (breadth-first search) explora en anillos: todo lo que está a un paso, luego a dos, luego a tres. Usa una cola, y la primera vez que llega a la meta ha encontrado una ruta con la menor cantidad de pasos. Construye un laberinto en la cuadrícula de abajo y ejecútala. Luego ejecuta la búsqueda en profundidad sobre el mismo laberinto y compara la ruta que encuentra y cuánto exploró.</p>
    <p>El <strong>algoritmo de Dijkstra</strong> es para cuando los pasos tienen costos distintos: una autopista y un camino de tierra, un vuelo barato y uno caro. Reemplaza la cola por una cola de prioridad (un heap) y siempre expande el lugar más barato alcanzado hasta el momento. Recorre la segunda animación paso a paso y nota que la ruta más barata usa más saltos que la obvia. La búsqueda en anchura es Dijkstra con todos los costos iguales a uno.</p>
    <p>Para mapas muy grandes, <strong>A*</strong> agrega una estimación de la distancia restante para que la búsqueda se incline hacia la meta. Debes saber que existe y que es Dijkstra con una pista.</p>` });
  lab('algorithms/paths', 'adversary', 'Atrapa una búsqueda que no da la ruta más corta',
    ['Ejecuta el kit de búsqueda en anchura de arriba y lee por qué falla la primera versión.', 'Usa el prompt para obtener tres variantes rotas más.', 'Para cada una, escribe la única prueba que la delata antes de pedir la respuesta.'],
    `Write three versions of breadth-first shortest path on a grid in [language]. Each must contain exactly one realistic bug of the kind an AI model or a tired engineer writes, and each must still pass a simple "open grid, straight line" test. Don't tell me the bugs. After I send you my failing test for each, tell me if I found the bug you planted.`,
    'Para cada variante escribiste una prueba que falla, y puedes decir en una frase cuál era el bug.');
  more('algorithms', 'patterns', [['kit', 'coins']]);
  put('algorithms', 'patterns', { id: 'aitdd', title: 'Haz que el modelo lo demuestre: algoritmos con las pruebas primero', demo: 'vTddAi', more: [['kit', 'lru']], body: `
    <p>Un modelo escribe cualquier algoritmo de este capítulo en segundos, en cualquier lenguaje, y se verá correcto. Que se vea correcto es el problema. Cada kit de esta página muestra un primer intento que se lee bien y falla una prueba: un bucle que se detiene un paso antes, un ordenamiento que reordena elementos iguales, una "ruta más corta" que no es la más corta, una caché que desaloja la entrada equivocada. Ninguno se habría detectado probando un ejemplo a mano.</p>
    <p>Por eso el método para el código algorítmico es fijo, y es el mismo en todos los lenguajes:</p>
    <ol><li><strong>Tú enumeras los casos.</strong> Vacío, un elemento, duplicados, ya ordenado, el tamaño máximo y la trampa propia de este algoritmo. Conocer la trampa es lo que ganaste al estudiar el algoritmo.</li>
    <li><strong>El modelo escribe primero las pruebas, y fallan.</strong> Incluye una prueba de propiedades: compara la versión rápida con una lenta y obvia sobre cientos de entradas aleatorias.</li>
    <li><strong>Tú apruebas las pruebas y las bloqueas.</strong></li>
    <li><strong>El modelo implementa hasta quedar en verde.</strong></li>
    <li><strong>Tú ejecutas casos que nunca vio y rompes el código a propósito</strong> para confirmar que las pruebas lo notan.</li>
    <li><strong>Tú mides el costo</strong> con tres tamaños para confirmar la complejidad que pediste.</li></ol>
    <div class="worked"><h4>El mismo contrato en tres lenguajes</h4><ol>
    <li><span>Python</span><code>def test_single(): assert binary_search([4], 4) == 0</code> con pytest, e <code>hypothesis</code> para la prueba de propiedades.</li>
    <li><span>TypeScript</span><code>test('single', () =&gt; expect(binarySearch([4], 4)).toBe(0))</code> con Vitest, y <code>fast-check</code> para las propiedades.</li>
    <li><span>Go</span><code>if got := BinarySearch([]int{4}, 4); got != 0 { t.Fatal(got) }</code> con el paquete testing estándar y su fuzzing incorporado.</li></ol></div>
    <p>El framework de pruebas cambia con el lenguaje. Los casos no, y los casos son tuyos.</p>` });
  lab('algorithms/aitdd', 'build', 'Un algoritmo, el ciclo completo, en tu lenguaje',
    ['Elige uno: caché LRU, top-k, fusión de intervalos o un trie para autocompletar.', 'Escribe tu lista de casos antes de abrir el asistente. Resérvate dos casos.', 'Usa el prompt, luego ejecuta tus casos ocultos y el paso de mutación.'],
    `We are implementing [algorithm] in [language] with [test framework], test-first.
My cases: [paste your list, minus the two you are keeping back].
1. Write the tests only, plus one property test against a brute-force version. Run them and show the failures.
2. Wait for my approval. After that the test file is read-only.
3. Implement until green.
4. Make five small wrong edits to the implementation, one at a time, and report which tests caught each. Restore the code after each.
5. Time it at 1,000, 10,000 and 100,000 items and tell me what complexity that suggests.`,
    'Tus dos casos ocultos pasan, las cinco roturas deliberadas fueron detectadas y los tiempos coinciden con la complejidad que esperabas.');
  S['algorithms/aitdd'] = {
    mode: 'Constructor', title: 'Fusión de intervalos, con las pruebas primero y un agente',
    goal: 'Una funcionalidad de calendario necesita fusionar reservas que se solapan en bloques ocupados. Conoces el algoritmo (ordenar por inicio y luego barrer). Quieres que quede escrito y demostrado.',
    turns: [
      { who: 'you', t: 'We need <code>merge_intervals(intervals)</code> in Python. Tests first, pytest. My cases: empty list; one interval; two that overlap; two that only touch at a point (10–12 and 12–14 should merge); one inside another; unsorted input; duplicates. Add a property test against a brute-force version. Show them failing. No implementation yet.' },
      { who: 'ai', t: 'Eight tests written in <code>tests/test_intervals.py</code>.', code: '$ pytest tests/test_intervals.py\n8 failed  (NameError: merge_intervals is not defined)' },
      { who: 'you', t: 'I read them. <code>test_touching</code> expects [[10, 14]], which is what I want. Approved. The test file is read-only from now on. Implement.' },
      { who: 'ai', t: '', code: 'def merge_intervals(xs):\n    out = []\n    for s, e in sorted(xs):\n        if out and s < out[-1][1]:\n            out[-1][1] = max(out[-1][1], e)\n        else:\n            out.append([s, e])\n    return out' },
      { who: 'run', t: '', code: '$ pytest tests/test_intervals.py\n7 passed, 1 failed\nFAILED test_touching: expected [[10, 14]], got [[10, 12], [12, 14]]' },
      { who: 'note', t: 'El código se lee perfecto. <code>s &lt; out[-1][1]</code> debería ser <code>&lt;=</code>. No lo habrías detectado leyendo, y no hizo falta: el caso que enumeraste antes de que existiera código lo atrapó.' },
      { who: 'ai', t: 'Fixed the comparison to <code>&lt;=</code>. 8 passed. I did not modify the test file.' },
      { who: 'you', t: 'Now two cases you haven\'t seen: an interval with start equal to end, and 100,000 random intervals in under a second.' },
      { who: 'run', t: '', code: 'zero-length interval [5, 5] with [5, 9]  → [[5, 9]]   ok\n100,000 intervals                         → 0.07 s      ok' },
      { who: 'you', t: 'Last step. Break the implementation five ways, one at a time, and tell me which tests catch each.' },
      { who: 'ai', t: '', code: '1. <= back to <           caught by test_touching\n2. remove sorted()        caught by test_unsorted, property test\n3. max(...) → e           caught by test_inside\n4. out[-1][1] → out[0][1] caught by property test\n5. skip first interval    caught by 6 tests' },
      { who: 'note', t: 'Cada bug deliberado puso algo en rojo, así que las pruebas notarían uno real. Esa es la evidencia. Haz merge de la función y las pruebas juntas.' }
    ],
    takeaway: 'Tu aporte fueron siete casos y dos ocultos. Eso tomó cinco minutos y exigió entender el problema. Todo lo demás se delegó, y puedes mostrar que funciona.'
  };
  const al = stage('algorithms');
  al.checklist.push(['ds-pick', 'Dado un escenario, puedo elegir entre arreglo, tabla hash, pila, cola, árbol y heap, y nombrar la operación que lo decide'],
    ['sortwhy', 'Puedo explicar estable e in place, y por qué el ordenamiento incorporado es O(n log n)'], ['windowed', 'Puedo convertir un problema de "el mejor tramo" en una sola pasada con una ventana deslizante'],
    ['dij', 'Puedo explicar cuándo la búsqueda en anchura da la ruta más corta y cuándo hace falta Dijkstra'], ['tddalgo', 'Llevé un algoritmo por el ciclo completo de pruebas primero con un modelo, incluidos casos ocultos y roturas deliberadas']);
  al.quiz.push({ id: 'q4', q: 'Un modelo escribe una función de ruta más corta. Pasa tu prueba en una cuadrícula abierta. ¿Cuál es la siguiente prueba más útil?', opts: ['Una cuadrícula abierta más grande', 'Una cuadrícula donde existan una ruta corta y una larga', 'La misma cuadrícula ejecutada dos veces', 'Una cuadrícula sin paredes y con la meta junto al inicio'], a: 1, why: 'Una búsqueda que en secreto es en profundidad igual encuentra una ruta. Solo un caso con dos rutas de longitudes distintas puede mostrar que no encuentra la más corta.' },
    { id: 'q5', q: 'Insertas 1, 2, 3, 4, 5 en ese orden en un árbol binario de búsqueda simple. ¿Qué obtienes?', opts: ['Un árbol balanceado de tres niveles', 'Un heap', 'Una cadena de cinco niveles, tan lenta como una lista enlazada', 'Un error'], a: 2, why: 'Cada valor es mayor que todos los anteriores y va a la derecha. Las bibliotecas reales usan árboles autobalanceados para que una entrada ordenada no pueda provocar esto.' },
    { id: 'q6', q: '¿Por qué las pruebas deben aprobarse y quedar de solo lectura antes de que el modelo implemente?', opts: ['Las pruebas son lentas de escribir', 'Para que el modelo no pueda llegar a un resultado que pasa debilitando las pruebas', 'Porque los modelos no pueden leer archivos de pruebas', 'Para ahorrar tokens'], a: 1, why: 'Un agente optimiza para la comprobación. Si puede editar la comprobación, el verde deja de significar correcto.' });

  // ------------------------------------------------------------ delivery ecosystem
  put('quality', 'delivery', { id: 'branches', title: 'Feature branches y pull requests', demo: 'branchFlow', body: `
    <p>Un equipo, o una persona con tres agentes, son muchas manos cambiando el mismo código a la vez. El flujo de trabajo con branches es lo que evita que se rompan entre sí, y descansa sobre una sola promesa: <strong>main siempre se puede lanzar</strong>.</p>
    <p>Recorre el diagrama paso a paso y luego fíjate en las cuatro reglas que lo hacen funcionar:</p>
    <ul><li><strong>Una branch por cada cambio pequeño.</strong> Con un nombre que diga lo que hace (<code>feat/payment-links</code>, <code>fix/sydney-week</code>). Cuando ejecutas agentes en paralelo, cada uno recibe su propia branch o worktree para que no puedan sobrescribirse.</li>
    <li><strong>De vida corta.</strong> De horas a dos días. Una branch que vive dos semanas termina en un merge que nadie puede revisar. Este enfoque se llama trunk-based development, y la investigación de larga data sobre entrega de software (DORA) lo asocia con equipos que entregan más rápido y también con más confiabilidad.</li>
    <li><strong>Se hace merge solo mediante un pull request.</strong> El pull request es donde se conectan el pipeline, el entorno de preview, la revisión en frío por IA y la revisión humana. La protección de branch en main lo hace cumplir: sin push directo, con comprobaciones obligatorias y aprobación obligatoria.</li>
    <li><strong>El trabajo sin terminar se esconde detrás de un flag,</strong> con merge hecho pero apagado, en lugar de esperar en una branch.</li></ul>
    <div class="worked"><h4>Una descripción de pull request que vale la pena leer</h4><ol>
    <li><span>Qué</span>Marcar una factura como pagada cuando una transferencia de stablecoin a su dirección es definitiva, para usuarios con el flag activado.</li>
    <li><span>Por qué</span>Las transferencias bancarias tardan cuatro días en llegar. Especificación: docs/specs/payment-links.md.</li>
    <li><span>Cómo se probó</span>Cuatro pruebas nuevas (acredita una vez, ignora otros tokens, espera las confirmaciones, sobrevive a un reinicio). Pagué una factura a mano en la red de prueba, en el preview.</li>
    <li><span>Riesgo</span>Acredita dinero en el libro mayor. Por favor lee watcher/transfers.py línea por línea.</li>
    <li><span>Pendiente</span>Pagos enviados por la red equivocada. Seguimiento en #218.</li></ol></div>` });
  lab('quality/branches', 'build', 'Protege main y luego intenta romper la regla',
    ['En un repositorio tuyo, activa la protección de branch para main: exige un pull request y una comprobación que pase.', 'Pídele al agente que haga un cambio pequeño en una branch y abra un pull request con el formato de descripción de arriba.', 'Intenta hacer push directo a main y confirma que se rechaza.'],
    `Create a branch named for this change: [one-line change]. Make the change with a test. Open a pull request whose description has these sections: What, Why, How tested, Risk, Not done. Keep the diff under 100 lines. Do not merge it.`,
    'Un push directo a main se rechaza, el pull request muestra una comprobación obligatoria y puedes explicar cada línea de la descripción.');
  put('quality', 'branches', { id: 'envs', title: 'Entornos: local, preview, staging, producción', demo: 'vEnvs', body: `
    <p>Un entorno es una copia completa y en ejecución de tu sistema. Necesitas varios porque las preguntas "¿mi cambio funciona?", "¿funciona con los de todos los demás?" y "¿funciona para usuarios reales?" no se pueden responder de forma segura en el mismo lugar.</p>
    <div class="tablewrap"><table class="plan"><tr><th></th><th>Local</th><th>Preview</th><th>Staging</th><th>Producción</th></tr>
    <tr><td><b>Quién lo usa</b></td><td>Tú y tu agente</td><td>Quienes revisan un pull request</td><td>Todo el equipo</td><td>Clientes</td></tr>
    <tr><td><b>Cuánto vive</b></td><td>Lo que tú quieras</td><td>Lo que viva la branch</td><td>Permanente</td><td>Permanente</td></tr>
    <tr><td><b>Datos</b></td><td>Datos semilla inventados</td><td>Datos semilla</td><td>Realistas, anonimizados</td><td>Reales</td></tr>
    <tr><td><b>Servicios externos</b></td><td>Falsos (fakes)</td><td>Sandboxes</td><td>Sandboxes</td><td>Reales</td></tr>
    <tr><td><b>Secretos</b></td><td>Desechables</td><td>Desechables</td><td>Solo de staging</td><td>En un gestor de secretos, legibles solo por el servicio en ejecución</td></tr>
    <tr><td><b>Cómo llega el código</b></td><td>Guardas un archivo</td><td>Pipeline, en cada push</td><td>Pipeline, al hacer merge</td><td>Pipeline, lanzamiento gradual</td></tr></table></div>
    <p>Tres reglas mantienen honestos a los entornos:</p>
    <ul><li><strong>Construye una vez, promueve el mismo artefacto.</strong> La imagen de contenedor que pasó en staging es, byte por byte, la que va a producción.</li>
    <li><strong>La configuración viene del entorno.</strong> El código lee <code>DATABASE_URL</code>; nunca la contiene. Así la misma imagen corre en cualquier lugar.</li>
    <li><strong>Mantenlos parecidos.</strong> El mismo motor de base de datos y la misma versión en todas partes. Una prueba que pasa en SQLite en local y falla en Postgres en producción no te enseñó nada.</li></ul>
    <p>Los agentes suben lo que está en juego. Un agente que trabaja en local debe tener una base de datos que pueda destrozar y credenciales que no abran nada importante. Si tu entorno local necesita una clave de producción para funcionar, arregla eso antes de darle una terminal a un agente.</p>` });
  lab('quality/envs', 'build', 'Un solo comando para un entorno local que funciona',
    ['Pídele al agente que el proyecto arranque con un solo comando, incluida una base de datos y datos semilla.', 'Borra tu clon local, clona de nuevo y ejecuta solo ese comando.', 'Agrega un despliegue de preview por pull request en tu proveedor de hosting (la mayoría lo trae incorporado).'],
    `Make this project start locally with one command (\`make dev\` or \`docker compose up\`). It must start the app and a [Postgres] database, run migrations, and load seed data with at least three realistic users. All configuration comes from environment variables with safe defaults in .env.example. No real secrets anywhere. Add a "Run it locally" section to the README with that one command. Then tell me anything that still requires a manual step.`,
    'Desde un clon nuevo, un solo comando te da una aplicación en ejecución con datos, y buscar tus claves de API reales en el repositorio no encuentra nada.');
  put('quality', 'envs', { id: 'deploys', title: 'Lanzar sin miedo: rolling, blue-green, canary, flags', demo: 'deployViz', body: `
    <p>CI responde "¿este cambio es lo bastante bueno para hacer merge?" La entrega continua responde "¿cómo llega a los usuarios sin perjudicarlos?" El supuesto honesto es que algunos lanzamientos saldrán mal hagas lo que hagas, así que el objetivo de diseño es un radio de impacto pequeño y un camino de regreso rápido.</p>
    <p>Elige cada estrategia de abajo, luego marca "La versión nueva tiene un bug" y reprodúcela otra vez. Compara cuántos usuarios se ven afectados y cómo ocurre la recuperación.</p>
    <ul><li><strong>Rolling</strong> (gradual por instancias) es la opción por defecto sensata: sin costo extra, sin tiempo de inactividad.</li>
    <li><strong>Blue-green</strong> da un cambio de regreso instantáneo, al precio del doble de capacidad y de que todos queden expuestos a la vez.</li>
    <li><strong>Canary</strong> expone primero a un pequeño porcentaje y promueve automáticamente si las métricas están sanas. Necesita buen monitoreo, y por eso la observabilidad viene en este mismo capítulo.</li>
    <li><strong>Los feature flags</strong> separan desplegar código de lanzar una funcionalidad. Puedes desplegar a diario y encender las cosas cuando estén listas, para algunos usuarios, y apagarlas de nuevo en segundos.</li></ul>
    <p>La parte difícil de toda estrategia es la <strong>base de datos</strong>, porque el código viejo y el nuevo corren en el mismo momento. Cambia el esquema en pasos que ambas versiones toleren: agrega la columna nueva, despliega código que escriba en ambas, rellena los datos existentes (backfill), cambia las lecturas y solo entonces elimina la columna vieja. Esto se llama expand and contract (expandir y contraer). Un agente al que le pides "renombra la columna" lo hará en una sola migración y tirará el sitio durante el despliegue, a menos que le pidas los pasos.</p>
    <p>Decide antes del lanzamiento qué número significa "revertir" y deja que el pipeline actúe en consecuencia. Una persona mirando un dashboard un viernes a las 5 p. m. es una salvaguarda débil.</p>` });
  lab('quality/deploys', 'adversary', 'Ensaya un mal lanzamiento',
    ['Pon una funcionalidad pequeña detrás de un flag y despliégala apagada.', 'Usa el prompt para obtener un plan de migración para renombrar una columna.', 'Despliega a propósito un build roto en tu preview o staging y mide cuánto tardas en volver atrás.'],
    `I need to rename the column users.fullname to users.display_name in a Postgres database with live traffic and rolling deploys. Give me the expand-and-contract plan as separate deploys. For each step: the migration, the code change, what happens if we stop after this step, and how to roll it back. Then tell me which step is the dangerous one.`,
    'Mediste tu propio tiempo desde "versión mala en vivo" hasta "versión buena de vuelta", y tu plan de renombrado nunca tiene un momento en que el código en ejecución espere una columna que no existe.');
  put('quality', 'deploys', { id: 'platform', title: 'Tu ecosistema como código', demo: 'vIac', body: `
    <p>Junta las últimas tres lecciones y tienes un ecosistema de desarrollo: branches, un pipeline, varios entornos, un camino de lanzamiento. El último paso es hacer que todo sea reproducible dejándolo escrito como archivos en el repositorio.</p>
    <div class="tablewrap"><table class="plan"><tr><th>Archivo</th><th>Describe</th><th>Herramientas típicas</th></tr>
    <tr><td><code>Dockerfile</code>, <code>compose.yaml</code></td><td>Cómo se construye la aplicación y qué necesita para correr</td><td>Docker, Podman</td></tr>
    <tr><td><code>.github/workflows/*.yml</code></td><td>Qué se comprueba en cada push y cómo ocurren los despliegues</td><td>GitHub Actions, GitLab CI</td></tr>
    <tr><td><code>infra/*.tf</code></td><td>Servidores, bases de datos, redes, DNS, permisos</td><td>Terraform, OpenTofu, Pulumi</td></tr>
    <tr><td><code>.env.example</code></td><td>Cada ajuste que lee la aplicación, con valores por defecto seguros</td><td>más un gestor de secretos para los valores reales</td></tr>
    <tr><td><code>AGENTS.md</code></td><td>Cómo un agente construye, prueba y se comporta en este repositorio</td><td>cualquier agente de código</td></tr>
    <tr><td><code>RUNBOOK.md</code></td><td>Cómo desplegar, revertir y qué hacer cuando algo se rompe</td><td>texto plano</td></tr></table></div>
    <p>Para un primer producto no necesitas todo esto el primer día. Un servicio de plataforma (Vercel, Render, Fly, Railway, Cloud Run) te da el pipeline, los entornos de preview y los despliegues rolling a partir de un solo archivo de configuración. Empieza por ahí. Recurre a la infraestructura como código cuando tengas más de un servicio, o cuando alguien pregunte "¿podemos recrear esto si se pierde la cuenta?" y la respuesta sea no.</p>
    <p>Lo que no cambia con la escala es quién tiene las llaves. Los desarrolladores y los agentes proponen cambios mediante pull requests. El pipeline, con sus propias credenciales de alcance limitado, es lo único que los aplica en producción.</p>
    <div class="worked"><h4>Un ecosistema mínimo para un desarrollador y un agente</h4><ol>
    <li><span>Día 1</span>Repositorio, main protegido, arranque local con un solo comando, <code>AGENTS.md</code> con el comando de pruebas.</li>
    <li><span>Día 2</span>Pipeline en cada pull request: lint, tipos, pruebas, build. Demuestra que puede fallar.</li>
    <li><span>Día 3</span>Despliegue de preview por pull request. Producción se despliega al hacer merge a main.</li>
    <li><span>Semana 2</span>Seguimiento de errores y una alerta. Una biblioteca de feature flags. Un paso de rollback escrito que ya practicaste.</li>
    <li><span>Después</span>Staging, infraestructura como código, lanzamientos canary, conforme crece el costo de un mal lanzamiento.</li></ol></div>` });
  lab('quality/platform', 'build', 'Haz que un agente audite tu ecosistema',
    ['Ejecuta el prompt en un repositorio tuyo con el agente en modo de solo lectura.', 'Elige las dos brechas más baratas y ciérralas esta semana.', 'Agrega lo que aprendiste a AGENTS.md.'],
    `Read-only. Audit this repository's delivery ecosystem. For each item say present, partial or missing, with the file that proves it:
1. One-command local start with seed data
2. Pipeline on every pull request (lint, types, tests, build)
3. Protected main branch (tell me what you can and cannot see)
4. Preview environment per pull request
5. Configuration from environment variables, no secrets in the repo (search for them)
6. A deploy that needs no manual steps
7. A documented, tested rollback
8. Error tracking and at least one alert
9. An instruction file for agents
Then rank the missing items by (damage if absent) ÷ (effort to add).`,
    'Abriste cada archivo que citó el agente y dice lo que el agente afirmó. Dos brechas están cerradas y el pipeline sigue en verde.');
  S['quality/platform'] = {
    mode: 'Constructor', title: 'De un repositorio vacío a un ecosistema funcionando, de una sentada',
    goal: 'Tienes una aplicación web pequeña que corre en tu laptop y en ningún otro lado. Quieres branches, un pipeline, previews y despliegues a producción antes de escribir la siguiente funcionalidad.',
    turns: [
      { who: 'you', t: 'Plan only, no changes yet. I want: one-command local start with Postgres, a pipeline on every pull request, a preview per pull request, and deploy to production on merge to main. I\'m on GitHub and Render. List the files you would add and what I must do by hand.' },
      { who: 'ai', t: '', code: 'I will add:\n  Dockerfile, compose.yaml, .env.example\n  .github/workflows/ci.yml   (lint, types, test, build)\n  render.yaml                (web service, database, previews on)\n  AGENTS.md, RUNBOOK.md\nYou must do by hand:\n  1. connect the repository in Render\n  2. set production secrets in Render (I must not see them)\n  3. enable branch protection on main' },
      { who: 'note', t: 'El plan separa lo que el agente puede hacer de lo que solo tú puedes hacer. Los secretos de producción y la configuración del repositorio son tuyos. Un plan que se ofreciera a encargarse de eso sería una señal de alerta.' },
      { who: 'you', t: 'Go, on a branch called chore/ecosystem. One commit per file group.' },
      { who: 'run', t: '', code: '$ docker compose up\n db   | ready to accept connections\n app  | migrations applied (4)\n app  | seeded 3 users\n app  | listening on :8000' },
      { who: 'you', t: 'Local works from a fresh clone. I opened the pull request. Pipeline is green and Render posted a preview link. Now I\'m going to break a test on this branch to see the pipeline stop me.' },
      { who: 'run', t: '', code: '✗ ci / test   FAILED tests/test_signup.py::test_duplicate_email\n  Merge blocked: 1 required check failing' },
      { who: 'you', t: 'Good. Reverted. Merged. Production deployed from main in four minutes. Last thing: write the rollback steps into RUNBOOK.md, then I\'ll do them once for real.' },
      { who: 'ai', t: 'Added. Rollback is "Render → service → Deploys → previous deploy → Rollback", about 40 seconds. Note: it does not undo database migrations. Migration 4 is additive, so the previous version runs fine against it.' },
      { who: 'note', t: 'Mencionó por iniciativa propia lo único que un rollback no cubre. Después hiciste el rollback tú, porque un procedimiento que nadie ha ejecutado es una suposición.' }
    ],
    takeaway: 'Una tarde, la mayor parte con el agente tecleando. Lo que tú aportaste: la forma que querías, los secretos, la configuración del repositorio y dos fallas deliberadas para demostrar que la red de seguridad aguanta.'
  };
  const q = stage('quality');
  q.checklist.push(['branchpr', 'Trabajo en branches de vida corta y main está protegido por comprobaciones obligatorias'], ['envs4', 'Puedo explicar qué difiere entre local, preview, staging y producción, y qué no debe diferir'],
    ['rollout', 'Puedo elegir entre rolling, blue-green, canary y un feature flag para un lanzamiento dado y decir cómo se revierte cada uno'], ['iac1', 'Mi proyecto arranca en local con un solo comando y se despliega con ninguno'], ['rollback', 'Hice un rollback real en mi propio proyecto y medí cuánto tardó']);
  q.quiz.push({ id: 'q5', q: '¿Por qué promover la misma imagen construida de staging a producción en lugar de reconstruirla?', opts: ['Reconstruir es lento', 'Para que lo que probaste sea exactamente lo que lanzas', 'Las imágenes no se pueden reconstruir', 'Para ahorrar almacenamiento'], a: 1, why: 'Una reconstrucción puede traer una dependencia más nueva o diferir en algún detalle. Entonces lo que está en producción nunca se probó.' },
    { id: 'q6', q: 'Un lanzamiento llega al 5% de los usuarios, los errores suben y se retira automáticamente. ¿Qué estrategia es?', opts: ['Blue-green', 'Rolling', 'Canary', 'Big bang'], a: 2, why: 'Un canary expone primero a una pequeña parte y compara su salud con la del resto antes de ampliar.' },
    { id: 'q7', q: 'A un agente le piden renombrar una columna de base de datos y escribe una sola migración que la renombra. ¿Qué sale mal durante un despliegue rolling?', opts: ['Nada', 'El código viejo que sigue corriendo espera el nombre anterior y falla', 'La migración es demasiado lenta', 'Las pruebas fallan'], a: 1, why: 'Durante unos minutos corren ambas versiones. El cambio hay que hacerlo en pasos que cada versión tolere: expandir, migrar, contraer.' });

  // ------------------------------------------------------------ glossary
  [['Ciclo verificado', 'Un ciclo de desarrollo en el que cada etapa deja evidencia que la etapa siguiente comprueba: especificación, pruebas bloqueadas, ejecución del pipeline, revisión, registro de despliegue, métrica.', 'orientation'],
    ['Pila (stack)', 'Una colección donde el último elemento agregado es el primero en salir. Se usa para deshacer, para estructuras anidadas y para la pila de llamadas.', 'algorithms'],
    ['Cola (queue)', 'Una colección donde el primer elemento agregado es el primero en salir. Se usa para trabajos, solicitudes y búsqueda en anchura.', 'algorithms'],
    ['Lista enlazada', 'Elementos encadenados por punteros. Barata para insertar y eliminar en los extremos, lenta para buscar.', 'algorithms'],
    ['Ordenamiento estable', 'Un ordenamiento que conserva los elementos iguales en su orden original.', 'algorithms'],
    ['Ventana deslizante', 'Una técnica que recorre una secuencia una sola vez con un inicio y un final móviles, en lugar de probar cada tramo.', 'algorithms'],
    ['Algoritmo de Dijkstra', 'Encuentra la ruta más barata en un grafo cuyas aristas tienen costos no negativos, usando una cola de prioridad.', 'algorithms'],
    ['Prueba de propiedades', 'Una prueba que comprueba una regla sobre muchas entradas generadas, a menudo comparando con una versión lenta y evidentemente correcta.', 'algorithms'],
    ['Caché LRU', 'Una caché con límite de tamaño que descarta la entrada usada hace más tiempo.', 'algorithms'],
    ['Feature branch', 'Una línea de trabajo de vida corta para un solo cambio, que se integra a main mediante un pull request.', 'quality'],
    ['Trunk-based development', 'Trabajar en branches pequeñas que se integran a main en uno o dos días, de modo que main siempre se pueda lanzar.', 'quality'],
    ['Entorno de preview', 'Una copia temporal y en ejecución de la aplicación, creada para un pull request.', 'quality'],
    ['Staging', 'Un entorno de larga vida con la forma de producción, usado para ensayar lanzamientos.', 'quality'],
    ['Despliegue blue-green', 'Ejecutar la versión nueva junto a la anterior y cambiar todo el tráfico de una vez, con un camino de regreso instantáneo.', 'quality'],
    ['Lanzamiento canary', 'Enviar una pequeña parte del tráfico a una versión nueva y ampliar solo si sus métricas se mantienen sanas.', 'quality'],
    ['Expand and contract', 'Cambiar el esquema de una base de datos en pasos con los que puedan correr tanto el código viejo como el nuevo.', 'quality'],
    ['Infraestructura como código', 'Describir servidores, bases de datos y redes en archivos que se revisan y que un pipeline aplica.', 'quality'],
    ['Contenedor', 'Un paquete que contiene una aplicación y todo lo que necesita, para que corra igual en todas partes.', 'quality']
  ].forEach(g => { if (!G.some(x => x[0].toLowerCase() === g[0].toLowerCase())) G.push(g); });
  G.sort((a, b) => a[0].toLowerCase().localeCompare(b[0].toLowerCase()));
})();
