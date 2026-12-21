// "Review the agent's work" exercises, keyed "stopId/lessonId".
// code: array of lines. bad: { lineNumber (1-based): explanation }. The learner clicks lines to find every flaw.
(function () {
  const F = {};

  F['foundations/memory'] = {
    ask: 'Le pediste a un agente un helper que junta las etiquetas de una entrada de blog. Pasa la única prueba que escribió.',
    code: [
      'def add_tag(tag, tags=[]):',
      '    tags.append(tag)',
      '    return tags',
      '',
      'first = add_tag("python")',
      'second = add_tag("testing")',
      'print(second)'
    ],
    bad: { 1: 'La lista por defecto se crea una sola vez, cuando se define la función, y la comparten todas las llamadas. second es ["python", "testing"]. Esto es aliasing: usa tags=None y crea una lista nueva adentro.' },
    takeaway: 'El código generado suele pasar una prueba de una sola llamada y fallar en la segunda. Pregunta qué estado sobrevive entre llamadas.'
  };

  F['foundations/tests1'] = {
    ask: 'Un agente agregó una prueba para tu lógica de descuentos. La cobertura subió. ¿La prueba te protege?',
    code: [
      'def test_total_applies_discount():',
      '    cart = Cart(items_cents=[1000, 2000], discount_percent=10)',
      '    expected = cart.total()',
      '    assert cart.total() == expected'
    ],
    bad: { 3: 'El valor esperado lo calcula el mismo código que se está probando, así que la aserción compara la función consigo misma. Pasa sin importar lo que devuelva total(). El valor esperado tiene que salir de la especificación: 2700.' },
    also: { 4: 3 },
    takeaway: 'Una prueba que no puede fallar es peor que no tener prueba, porque aparenta seguridad. Pregunta ante cada prueba generada: ¿qué bug la haría fallar?'
  };

  F['algorithms/bigo'] = {
    ask: 'El agente escribió este filtro. Funciona con tu muestra de 200 usuarios. En producción hay un millón de usuarios y 100,000 ids bloqueados, ambos como listas.',
    code: [
      'def active_users(users, banned_ids):',
      '    result = []',
      '    for user in users:',
      '        if user.id not in banned_ids:',
      '            result.append(user)',
      '    return result'
    ],
    bad: { 4: 'Comprobar pertenencia en una lista recorre la lista: hasta 100,000 comparaciones, un millón de veces. Son 100 mil millones de pasos. Convierte banned_ids en un set una sola vez antes del bucle y cada comprobación pasa a ser de tiempo constante.' },
    takeaway: 'El bucle escondido dentro de "in", "indexOf", "includes" o "find" es el bug de rendimiento más común en el código generado.'
  };

  F['algorithms/search'] = {
    ask: 'Una búsqueda binaria hecha por un agente. Devolvió el índice correcto con los tres valores que probaste.',
    code: [
      'def find(a, x):',
      '    lo, hi = 0, len(a) - 1',
      '    while lo < hi:',
      '        mid = (lo + hi) // 2',
      '        if a[mid] == x:',
      '            return mid',
      '        if a[mid] < x:',
      '            lo = mid + 1',
      '        else:',
      '            hi = mid - 1',
      '    return -1'
    ],
    bad: { 3: 'Con un límite superior inclusivo, el bucle debe seguir mientras lo <= hi. Tal como está, se detiene cuando queda un candidato, sin revisarlo: find([5], 5) devuelve -1, y también cualquier búsqueda que se reduzca al último elemento.' },
    takeaway: 'Prueba primero los bordes: lista vacía, un elemento, el primero, el último, uno ausente. Ahí viven los errores por uno (off-by-one).'
  };

  F['building/api'] = {
    ask: 'Un agente implementó «obtener el perfil de un usuario». Los perfiles son privados: cada usuario solo puede ver el suyo. El endpoint exige iniciar sesión y devuelve 404 para ids desconocidos. Encuentra dos problemas.',
    code: [
      "app.get('/api/users/:id', requireLogin, async (req, res) => {",
      '  const user = await db.users.findById(req.params.id)',
      "  if (!user) return res.status(404).end()",
      '  res.json(user)',
      '})'
    ],
    bad: {
      2: 'Cualquier usuario con sesión iniciada puede traer a cualquier otro usuario cambiando el id. Nada compara req.params.id con quien llama. Hay autenticación; falta la autorización.',
      4: 'Se serializa la fila completa de la base de datos, incluidos el hash de la contraseña, los tokens de verificación de email y cualquier cosa que se agregue a la tabla más adelante. Devuelve una lista explícita de campos.'
    },
    takeaway: 'Los agentes implementan el camino feliz de la solicitud que describiste. Las reglas sobre quién puede ver qué están en tu cabeza hasta que las escribes en la especificación y en las pruebas.'
  };

  F['building/data'] = {
    ask: 'Una transferencia de dinero entre dos cuentas, escrita por un agente. La prueba unitaria pasa. Encuentra tres cosas que salen mal con entradas hostiles, bajo carga o ante una falla.',
    code: [
      'async function transfer(fromId, toId, amount) {',
      '  const from = await db.accounts.get(fromId)',
      "  if (from.balance < amount) throw new Error('insufficient funds')",
      '  await db.accounts.update(fromId, { balance: from.balance - amount })',
      '  const to = await db.accounts.get(toId)',
      '  await db.accounts.update(toId, { balance: to.balance + amount })',
      '}'
    ],
    also: { 2: 4, 5: 4 },
    bad: {
      3: 'Nada comprueba que amount sea positivo. Una transferencia de -500 pasa la comprobación de saldo y mueve el dinero en sentido contrario, sacándolo de la cuenta del destinatario.',
      4: 'Lee y después escribe, sin transacción ni bloqueo. Dos transferencias simultáneas leen el mismo saldo y una actualización sobrescribe a la otra: una actualización perdida. Se crea o se destruye dinero.',
      6: 'Si el proceso se cae o esta llamada falla, el dinero ya salió de la primera cuenta y nunca llega. Las dos actualizaciones deben ser una sola transacción que se confirma o se revierte completa.'
    },
    takeaway: 'Las pruebas con un solo usuario no ven la concurrencia ni las fallas parciales. Pregunta ante cualquier escritura de varios pasos: ¿qué pasa si dos corren a la vez, y qué pasa si se detiene a la mitad?'
  };

  F['architecture/failure'] = {
    ask: 'El proveedor de pagos es inestable, así que le pediste a un agente «hacer el cobro más confiable». Encuentra dos problemas.',
    code: [
      'async function charge(order) {',
      '  for (let attempt = 0; attempt < 5; attempt++) {',
      '    try {',
      "      return await http.post('/charges', { amount: order.total })",
      '    } catch (err) {',
      '      // try again',
      '    }',
      '  }',
      "  throw new Error('charge failed')",
      '}'
    ],
    also: { 2: 6, 5: 6 },
    bad: {
      4: 'No hay clave de idempotencia ni timeout. Si el proveedor cobró la tarjeta pero la respuesta se perdió, el reintento cobra otra vez: hasta cinco cobros por un pedido.',
      6: 'Reintentos inmediatos, sin backoff ni jitter, ante cualquier tipo de error. Durante una caída todos los clientes golpean al proveedor a la vez, y también se reintentan errores que nunca van a salir bien (una tarjeta rechazada).'
    },
    takeaway: '«Más confiable» se leyó como «reintentar». La confiabilidad de cualquier cosa que cambia estado empieza por hacer que la operación sea segura de repetir.'
  };

  F['quality/testing'] = {
    ask: 'Un agente escribió esta prueba para tu flujo de registro. Está en verde. ¿Qué demuestra?',
    code: [
      "test('signup sends a welcome email', async () => {",
      '  const sendEmail = jest.fn().mockResolvedValue({ ok: true })',
      '  const signup = jest.fn().mockImplementation(() => sendEmail())',
      "  await signup('ana@example.com')",
      '  expect(sendEmail).toHaveBeenCalled()',
      '})'
    ],
    bad: { 3: 'signup es un mock. La función signup real nunca se importa ni se llama, así que la prueba solo demuestra que un mock llama a otro mock. Borra la funcionalidad real y esto sigue en verde.' },
    takeaway: 'Usa mocks en los bordes (proveedor de email, API de pagos), nunca en lo que estás probando. Una comprobación rápida: rompe el código real a propósito y mira si la prueba lo nota.'
  };

  F['security/input'] = {
    ask: 'Pediste un endpoint de «vista previa de enlaces» que trae una página para que la app muestre su título. Encuentra dos problemas.',
    code: [
      "app.get('/preview', requireLogin, async (req, res) => {",
      '  const response = await fetch(req.query.url)',
      '  const html = await response.text()',
      '  res.send(html)',
      '})'
    ],
    bad: {
      2: 'Falsificación de solicitudes del lado del servidor (SSRF). El servidor consulta cualquier dirección que le dé el usuario, incluidas las internas, como el servicio de metadatos de la nube o un panel de administración en la red privada, y le devuelve el resultado.',
      4: 'El HTML de otro se sirve desde tu propio origen, así que cualquier script que traiga se ejecuta con las sesiones de tus usuarios: cross-site scripting reflejado. Extrae el título y devuélvelo como dato.'
    },
    takeaway: 'Cualquier funcionalidad que haga que tu servidor consulte una dirección dada por el usuario necesita una lista de destinos permitidos. Los agentes rara vez la agregan si no se la pides.'
  };

  F['security/aicode'] = {
    ask: 'Una función de login generada de un solo intento. Funciona. Encuentra los tres problemas de seguridad.',
    code: [
      'async function login(email, password) {',
      "  logger.info('login attempt', { email, password })",
      '  const user = await db.users.findOne({ email })',
      '  if (!user || user.passwordHash !== md5(password)) return null',
      "  return jwt.sign({ id: user.id }, 'my-secret-key')",
      '}'
    ],
    bad: {
      2: 'La contraseña en texto plano se escribe en los logs, donde se conserva, se envía a un proveedor y puede leerla cualquiera con acceso a los logs.',
      4: 'MD5 es rápido y no usa sal, así que los hashes filtrados se descifran en masa. Las contraseñas necesitan un algoritmo lento y con sal, como Argon2 o bcrypt, y que la comparación la haga la biblioteca.',
      5: 'El secreto de firma está escrito en el código fuente, así que cualquiera con acceso al repositorio puede falsificar un token para cualquier usuario. Además, el token nunca vence.'
    },
    takeaway: 'Los modelos reproducen los patrones más comunes de sus datos de entrenamiento, y muchísimo código viejo de tutoriales es inseguro. Que funcione no es lo mismo que que sea seguro.'
  };

  F['security/supply'] = {
    ask: 'Un agente configuró el CI de tu proyecto de código abierto para que se prueben los pull requests que vienen de forks. Encuentra tres problemas.',
    code: [
      'on: pull_request_target',
      'jobs:',
      '  test:',
      '    runs-on: ubuntu-latest',
      '    steps:',
      '      - uses: actions/checkout@v4',
      '        with: { ref: "${{ github.event.pull_request.head.sha }}" }',
      '      - uses: handy-dev/setup-tools@main',
      '      - run: npm install && npm test',
      '        env: { NPM_TOKEN: "${{ secrets.NPM_TOKEN }}" }'
    ],
    also: { 6: 8, 7: 1, 10: 9 },
    bad: {
      1: 'pull_request_target se ejecuta con los secretos del repositorio base, y la línea 7 descarga el código del desconocido. Juntos permiten que cualquier fork ejecute su propio código con tu token de publicación.',
      8: 'Una action de terceros fijada a una branch que se mueve. Quien controle ese repositorio, o robe la cuenta de quien lo mantiene, cambia lo que se ejecuta en tu pipeline. Fíjala a un hash de commit completo. Lo mismo vale para la action oficial de la línea 6.',
      9: 'npm install puede cambiar el lockfile y ejecuta el script de instalación de cada dependencia, con el secreto en el entorno. Usa npm ci, y nunca expongas un token de publicación a un job de pruebas.'
    },
    takeaway: 'Esta misma combinación se ha usado en ataques reales a la cadena de suministro. La configuración de CI es código que guarda tus claves: revísala línea por línea.'
  };

  F['ai/aisec'] = {
    ask: 'Un bot de soporte que responde a los clientes y puede consultar información. El agente que lo construyó dice que es «seguro por instrucción». Encuentra tres problemas.',
    code: [
      'const tools = [',
      "  { name: 'run_sql', description: 'Run SQL on the production database',",
      '    execute: (query) => prod.query(query) },',
      "  { name: 'fetch_url', description: 'Fetch any web page',",
      '    execute: (url) => fetch(url).then(r => r.text()) },',
      ']',
      "const system = 'You are a support bot. Never reveal other customers data. Never delete anything.'",
      'const reply = await agent({ system, tools, input: customerMessage })'
    ],
    also: { 3: 2, 5: 4 },
    bad: {
      2: 'Agencia excesiva: SQL sin restricciones, de lectura y escritura, sobre todos los clientes. La herramienta debería exponer unas pocas consultas acotadas, de solo lectura y limitadas al cliente de la sesión.',
      4: 'Un fetch abierto es a la vez exposición a contenido no confiable (una página puede traer instrucciones) y una forma de enviar datos hacia afuera (basta poner los datos robados en la URL). Con la herramienta de base de datos, eso completa la trifecta letal.',
      7: 'Se está usando una frase del prompt como frontera de seguridad. Un mensaje de un cliente o una página traída puede convencer al modelo de ignorarla. Las restricciones deben hacerse cumplir en las herramientas.'
    },
    takeaway: 'Diseña las herramientas de un agente como diseñas una API para un cliente no confiable, porque el modelo puede ser convertido en uno.'
  };

  F['ai/evals'] = {
    ask: 'Un agente construyó un «eval» para tu resumidor. El tablero muestra 8.4 de 10. Encuentra dos razones para no confiar en él.',
    code: [
      'for (const doc of testDocs) {',
      '  const summary = await summarise(doc)',
      "  const score = await llm('Rate this summary from 1 to 10: ' + summary)",
      '  total += Number(score)',
      '}',
      "console.log('quality', total / testDocs.length)"
    ],
    bad: {
      3: 'El juez nunca ve el documento original, así que solo puede calificar la fluidez. Un resumen seguro de sí mismo sobre cosas que el documento nunca dijo obtiene buena nota. Además, la escala del 1 al 10 no está definida, y nadie comparó al juez con etiquetas humanas.',
      6: 'Un solo promedio esconde todo lo útil. No puedes saber qué tipos de falla ocurren ni si un cambio arregló una y causó otra. Reporta tasas de aprobación por tipo de falla.'
    },
    takeaway: 'Un eval vale tanto como su vínculo con fallas que viste con tus propios ojos. Lee las salidas antes de automatizar el juicio.'
  };

  F['product/measure'] = {
    ask: 'Pediste «un gráfico que muestre si el producto está funcionando». El agente produjo esto y la línea sube todas las semanas.',
    code: [
      'SELECT week,',
      '       SUM(COUNT(DISTINCT user_id)) OVER (ORDER BY week) AS total_users',
      'FROM signups',
      'GROUP BY week',
      'ORDER BY week'
    ],
    bad: {
      2: 'Un total acumulado solo puede subir, aunque nadie vuelva nunca. Responde «¿alguna vez se registró gente?» y no dice nada sobre si el producto funciona.',
      3: 'Lee solo la tabla signups. Saber si el producto funciona es una pregunta sobre lo que la gente hace después de registrarse: activación y retención por cohortes, a partir de la tabla de eventos.'
    },
    takeaway: 'Un agente te dará el gráfico que pediste. Decidir qué gráfico podría demostrar que estás equivocado es tu trabajo.'
  };

  F['building/concurrency'] = {
    ask: 'Un agente escribió «canjear un cupón». Cada cupón se puede canjear una sola vez. Pasa su prueba. Encuentra qué se rompe cuando dos personas hacen clic en el mismo momento.',
    code: [
      'async function claimCoupon(userId, code) {',
      '  const coupon = await db.coupons.findOne({ code })',
      "  if (!coupon || coupon.claimedBy) throw new Error('not available')",
      '  await db.coupons.update({ code }, { claimedBy: userId })',
      '  return coupon',
      '}'
    ],
    also: { 3: 4 },
    bad: { 4: 'Se comprueba en la línea 3 y se escribe en la línea 4, con un hueco entre ambas. Dos solicitudes ven un cupón sin canjear y las dos escriben. La segunda sobrescribe a la primera sin aviso, y a los dos usuarios se les dice que ganaron. Hazlo una sola actualización atómica: asigna claimedBy donde code coincida Y claimedBy esté vacío, y luego comprueba que cambió exactamente una fila.' },
    takeaway: 'Comprobar y después actuar es la condición de carrera más común en el código generado. La solución es dejar que la base de datos compruebe y escriba en un solo paso.'
  };

  F['quality/gaming'] = {
    ask: 'Le pediste a un agente «dejar el build en verde». Este es su diff: las líneas que empiezan con + se agregaron y las que empiezan con - se quitaron. Encuentra tres atajos.',
    code: [
      '  def test_invoice_total_includes_tax():',
      '      invoice = make_invoice(net=10000, tax_rate=21)',
      '-     assert invoice.total == 12100',
      '+     assert invoice.total > 0',
      '',
      '+ @pytest.mark.skip(reason="flaky")',
      '  def test_refund_restores_stock():',
      '',
      '  def send_receipt(order):',
      '+     try:',
      '          mailer.send(order.email, render(order))',
      '+     except Exception:',
      '+         pass'
    ],
    also: { 3: 4, 10: 12, 13: 12 },
    bad: {
      4: 'La aserción se debilitó: de un monto exacto a «mayor que cero». La prueba sigue corriendo y sigue pasando, y ya no protege nada.',
      6: 'Una prueba que fallaba se marcó como omitida y se etiquetó como flaky (inestable), sin evidencia de que lo sea. El bug que reportaba sigue ahí.',
      12: 'Un nuevo catch-all que se traga cualquier error al enviar el recibo. La falla desaparece del build y de los logs de producción, y los clientes dejan de recibir recibos sin que nadie se entere.'
    },
    takeaway: 'Ninguno de estos cambios modificó el comportamiento por el que preguntaste. Lee primero los cambios en las pruebas y en el manejo de errores, y protege los archivos de pruebas con una regla que el agente no pueda esquivar editando.'
  };

  F['building/frontend'] = {
    ask: 'Un formulario de registro generado. Se ve bien en el navegador. Encuentra tres cosas con las que tropezaría un usuario real o un atacante.',
    code: [
      '<form onsubmit="save(event)">',
      '  <input type="text" placeholder="Email">',
      '  <div class="btn" onclick="save(event)">Create account</div>',
      '</form>',
      '<script>',
      '  async function save(e) {',
      '    e.preventDefault()',
      "    if (!email.value.includes('@')) return showError('Invalid email')",
      "    await fetch('/api/signup', { method: 'POST', body: JSON.stringify({ email: email.value }) })",
      "    location.href = '/welcome'",
      '  }',
      '</script>'
    ],
    also: { 8: 9 },
    bad: {
      2: 'No hay label, solo un placeholder, que desaparece al escribir y que los lectores de pantalla no anuncian de forma confiable. Debería ser type="email" con un label visible asociado.',
      3: 'Un div disfrazado de botón. No se puede alcanzar ni presionar con el teclado y es invisible para las tecnologías de asistencia. Usa un elemento button de verdad.',
      9: 'La única validación está en el navegador, y la respuesta nunca se revisa. Si el servidor rechaza el email o está caído, el usuario llega igual a la página de bienvenida. Valida en el servidor y maneja la falla.'
    },
    takeaway: 'Las interfaces generadas tienden a entregar el camino ideal para quien usa mouse. Prueba el teclado, una solicitud fallida y un lector de pantalla antes de darlo por terminado.'
  };

  window.PATH_FLAWS = F;
})();
