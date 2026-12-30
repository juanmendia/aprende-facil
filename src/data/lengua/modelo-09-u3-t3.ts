import type { ModeloPack } from "./types";

const TEXTO = `En muchas escuelas de Santa Rosa, el debate sobre el celular en el aula se repite cada año y casi nunca se discute con datos. Yo sostengo que el celular no debería usarse durante la clase, salvo cuando el docente lo pide para una actividad concreta. No lo digo porque el aparato sea malo en sí mismo. Lo digo porque, usado sin una tarea clara, corta la atención y convierte la clase en una suma de interrupciones.

El primer argumento es práctico. Cuando el teléfono queda sobre el banco, alcanza una vibración para que la mirada se vaya de la explicación. No hace falta que el estudiante «se porte mal»: basta con que responda un mensaje y después intente retomar el hilo. En una materia como Lengua, donde hay que seguir un texto, una consigna y una discusión al mismo tiempo, esa interrupción se paga cara. Quien vuelve tarde a la lectura suele pedir que se repita lo que ya se dijo, y el grupo entero pierde el ritmo.

El segundo argumento es de convivencia. Si cada uno negocia su propio uso, la norma deja de ser común. Un curso puede aceptar el celular para buscar una palabra en el diccionario y, diez minutos después, usarlo para otra cosa. La excepción, si no está dicha por el docente, se vuelve regla. Por eso la autorización tiene que ser explícita y limitada a la actividad. Así nadie queda a merced del criterio cambiante de cada banco.

Hay una objeción seria: el celular también sirve para aprender. Es cierto. Se puede consultar un mapa, grabar una exposición para revisarla o leer un cuento que no está en la biblioteca. Esa objeción no derriba la tesis. La precisa. Justamente porque el aparato puede ser una herramienta, no conviene dejarlo librado al uso automático. Una herramienta se usa cuando la tarea la necesita, no durante todo el tiempo porque está a mano.

Alguien podría decir, además, que prohibir el celular es tratar a los adolescentes como si no pudieran decidir. Tampoco comparto esa lectura. Regular un objeto durante la clase no es negar la capacidad de decidir. Es cuidar una condición del trabajo común. En el recreo, en la salida y en la casa, la decisión puede ser otra. En la clase, el acuerdo tiene que proteger la atención de todos, no solo la comodidad de quien ya terminó la consigna.

Por eso, la propuesta no es esconder los teléfonos ni castigar por tenerlos. Es acordar un uso: guardado durante la explicación y la lectura, disponible cuando el docente lo pide para una tarea concreta. Si el curso discute esa regla con razones, y no solo con gustos, la norma deja de ser un reto y pasa a ser un acuerdo. Y un acuerdo, cuando se entiende, se cumple mejor que una prohibición que nadie puede explicar.`;

export const modelo09U3T3: ModeloPack = {
  id: "LEN-09-U3-T3",
  readings: [
    {
      id: "LEN-09-U3-T3-L1",
      title: "El celular en la clase",
      source: "Texto argumentativo original escrito para Aprende Fácil.",
      kind: "prosa",
      body: TEXTO,
    },
  ],
  taught: {
    summary:
      "Argumentar no es opinar más fuerte. En 3.º año, un texto argumentativo sostiene una tesis, la apoya con argumentos y responde al menos una objeción. Los recursos no son adornos: un ejemplo, un dato, una cita de autoridad, una comparación o una pregunta retórica sirven si hacen avanzar la postura. El contraargumento presenta la voz contraria; la refutación muestra su límite. Los conectores marcan esas relaciones: porque, además, sin embargo, por eso. Si no podés decir cuál es la tesis y qué argumento la sostiene, todavía no leíste el texto como argumentación.",
    steps: [
      {
        title: "Tesis y postura",
        body: "La tesis es la postura que el texto defiende. Puede estar al comienzo o al final, y a veces hay que reconstruirla. En el texto del celular, la tesis aparece temprano: el celular no debería usarse durante la clase, salvo cuando el docente lo pide para una actividad concreta. Una opinión suelta, como «a mí no me gusta el celular», no es todavía una tesis argumentativa, porque no se hace cargo de una discusión. El contraejemplo es confundir el tema con la tesis. El tema es el uso del celular en la clase. La tesis es la postura sobre ese tema.",
      },
      {
        title: "Argumentos y recursos",
        body: "Un argumento es una razón que sostiene la tesis. En el texto hay un argumento práctico, la interrupción de la atención, y uno de convivencia, la necesidad de una norma común. Los recursos vuelven más clara esa razón. El ejemplo muestra un caso: responder un mensaje y perder el hilo de la lectura. El dato aporta una base verificable cuando existe. La cita de autoridad suma una voz reconocida, siempre que sea pertinente. La comparación acerca dos situaciones. La pregunta retórica no espera una respuesta: orienta al lector. Un recurso que no se relaciona con la tesis no argumenta: solo ocupa lugar.",
      },
      {
        title: "Contraargumento y refutación",
        body: "El contraargumento presenta una objeción posible: «el celular también sirve para aprender». Si el texto la ignora, la tesis queda más débil, porque el lector puede pensar que el autor no escuchó la otra postura. La refutación responde a esa objeción. A veces concede lo que tiene de cierto y muestra su límite; otras veces la niega por completo, si la objeción no se sostiene. En el texto del celular, se acepta que el aparato puede ser una herramienta y se concluye que su uso tiene que estar ligado a una tarea. Contraejemplo: repetir la objeción sin responderla no es refutar. Tampoco lo es burlarse de quien la formula. Conceder puede ayudar, pero no es obligatorio.",
      },
      {
        title: "Conectores y párrafo argumentativo",
        body: "Los conectores dicen qué relación hay entre las ideas. «Porque» introduce una causa. «Además» suma un argumento. «Sin embargo» marca un contraste. «Por eso» presenta una consecuencia. Si usás «sin embargo» donde no hay contraste, el párrafo se vuelve confuso. Para escribir un párrafo argumentativo, empezá por la tesis, seguí con un argumento y un recurso, incluí una objeción breve con su refutación y cerrá volviendo a la postura con otras palabras. Contraejemplo: «El recreo es corto. Sin embargo, la fila del kiosco es larga» no marca un contraste real si las dos ideas solo se suman. Un párrafo que solo repite «yo pienso que» tampoco argumenta.",
      },
    ],
    examples: [
      {
        title: "Ejemplo resuelto: encontrar la tesis",
        body: "Consigna: ¿cuál es la tesis de «El celular en la clase»? Paso 1: no copio la primera oración si solo presenta el tema. Paso 2: busco la postura. El texto dice que el celular no debería usarse durante la clase, salvo cuando el docente lo pide para una actividad concreta. Paso 3: verifico que esa postura se sostenga después con argumentos. Paso 4: descarto una frase que solo describe el debate, porque describir el problema no es tomar posición. Paso 5: escribo la tesis con mis palabras, sin cambiar su sentido.",
      },
      {
        title: "Ejemplo resuelto: contraargumento y refutación",
        body: "Consigna: identificá una objeción y su respuesta. Paso 1: busco una voz contraria. El texto dice: «Hay una objeción seria: el celular también sirve para aprender». Paso 2: marco la concesión: «Es cierto». Paso 3: busco el límite que se le pone a esa objeción: si el aparato es una herramienta, su uso tiene que depender de la tarea. Paso 4: no confundo la objeción con la tesis. La objeción es la postura contraria. La refutación es la respuesta del autor. Paso 5: explico esa relación con una oración propia.",
      },
    ],
  },
  errors: [
    "Error: confundir el tema con la tesis. Causa: se copia de qué habla el texto y no qué postura defiende. Corrección: escribí la tesis como una afirmación discutible y comprobalo con los argumentos que vienen después.",
    "Error: llamar argumento a cualquier ejemplo. Causa: se cree que contar un caso alcanza para sostener la postura. Corrección: explicá qué razón demuestra ese ejemplo y cómo se relaciona con la tesis.",
    "Error: presentar la objeción y no responderla. Causa: se copia la voz contraria como si fuera parte de la propia postura. Corrección: respondé esa objeción, ya sea concediendo un límite o mostrando que no se sostiene.",
    "Error: usar conectores sin mirar la relación entre las ideas. Causa: se agregan palabras de enlace para que el párrafo «suene» argumentativo. Corrección: elegí el conector según la relación real: causa, suma, contraste o consecuencia.",
    "Error: cerrar el párrafo repitiendo la tesis con las mismas palabras. Causa: se cree que argumentar es insistir. Corrección: retomá la postura después de los argumentos y de la refutación, con una formulación más precisa.",
  ],
  practice: [
    {
      level: "base",
      statement: "¿Cuál es la tesis de «El celular en la clase»?",
      answer: "el celular no deberia usarse durante la clase salvo cuando el docente lo pide para una actividad concreta",
      accepted: ["no deberia usarse durante la clase salvo para una actividad concreta", "uso restringido del celular durante la clase"],
      keywords: ["clase", "docente", "actividad"],
      explanation: "La tesis limita el uso del celular durante la clase a las actividades pedidas por el docente.",
      hints: [
        "No respondas solo con el tema del debate.",
        "Buscá la oración donde el texto dice qué sostiene.",
        "La tesis incluye una excepción, no una prohibición total.",
        "Escribí la postura completa, con la condición que el texto agrega.",
      ],
      errorTags: ["conceptual"],
    },
    {
      level: "base",
      statement: "¿Qué diferencia hay entre el tema y la tesis de este texto?",
      answer: "el tema es el uso del celular en la clase y la tesis es la postura sobre ese uso",
      accepted: ["el tema es de que se habla y la tesis es la postura"],
      keywords: ["tema", "tesis", "postura"],
      explanation: "El tema nombra el asunto. La tesis dice qué se defiende sobre ese asunto.",
      hints: [
        "Preguntate qué dato buscás primero: el asunto o la postura.",
        "Después fijate si la otra noción dice qué se defiende.",
        "En este texto, el asunto es el celular durante la clase.",
        "La respuesta tiene que contrastar las dos nociones.",
      ],
      errorTags: ["conceptual"],
    },
    {
      level: "base",
      statement: "Nombrá el primer argumento del texto y decí qué razón aporta.",
      answer: "el argumento practico dice que el celular interrumpe la atencion",
      accepted: ["interrumpe la atencion", "corta la atencion", "distrae a los estudiantes", "el telefono corta la atencion de los estudiantes"],
      keywords: ["atencion", "interrupcion"],
      elements: [{ rol: "razon", valor: ["interrumpe la atencion", "corta la atencion", "distrae a los estudiantes", "el telefono corta la atencion"] }],
      explanation: "El primer argumento es práctico: el celular corta la atención durante la clase.",
      hints: [
        "Buscá el párrafo que empieza con «El primer argumento».",
        "No copies el ejemplo del mensaje sin decir qué razón sostiene.",
        "Separá la razón de ese párrafo del ejemplo que la ilustra.",
        "La respuesta nombra el argumento y la razón.",
      ],
      errorTags: ["conceptual"],
    },
    {
      level: "base",
      statement: "¿Qué conector del texto presenta una consecuencia de la tesis?",
      answer: "por eso",
      accepted: ["por eso"],
      keywords: ["consecuencia"],
      explanation: "«Por eso» introduce la propuesta final como consecuencia de lo argumentado.",
      hints: [
        "Buscá el conector que aparece cerca del cierre.",
        "No elijas un conector de contraste.",
        "La consecuencia retoma la propuesta sobre el uso del celular.",
        "La respuesta es el conector, no la oración entera.",
      ],
      errorTags: ["procedimiento"],
    },
    {
      level: "estandar",
      statement: "Identificá un ejemplo del texto y explicá qué argumento sostiene.",
      answer: "responder un mensaje y perder el hilo sostiene el argumento de la atencion",
      accepted: ["responder un mensaje sostiene el argumento de la atencion", "consultar un mapa aparece como uso posible, pero el ejemplo del mensaje sostiene la atencion"],
      keywords: ["mensaje", "atencion"],
      explanation: "El ejemplo de responder un mensaje muestra cómo se corta la atención y sostiene el argumento práctico.",
      hints: [
        "Buscá un caso concreto, no una definición.",
        "Después preguntate qué razón vuelve más clara ese caso.",
        "Comprobá que el caso elegido vuelva más clara una razón del texto.",
        "La respuesta tiene que unir el ejemplo con el argumento.",
      ],
      errorTags: ["justificacion"],
    },
    {
      level: "estandar",
      statement: "¿Cuál es la primera objeción que el texto reconoce?",
      answer: "el celular tambien sirve para aprender",
      accepted: ["sirve para aprender", "el celular puede ser una herramienta"],
      keywords: ["aprender", "herramienta"],
      explanation: "La primera objeción dice que el celular también sirve para aprender.",
      hints: [
        "Buscá el párrafo que empieza reconociendo una objeción seria.",
        "No confundas la objeción con la tesis.",
        "Esa objeción defiende un uso posible del aparato.",
        "Copiá la idea de la objeción, no la refutación.",
      ],
      errorTags: ["conceptual"],
    },
    {
      level: "estandar",
      statement: "Explicá cómo refuta el texto la objeción de que el celular sirve para aprender.",
      answer: "acepta que puede ser una herramienta y sostiene que debe usarse cuando la tarea lo necesita",
      accepted: ["concede que es una herramienta", "el uso depende de la tarea"],
      keywords: ["herramienta", "tarea"],
      explanation: "El texto concede que el celular puede servir para aprender y limita su uso a la tarea que lo necesita.",
      hints: [
        "Primero mirá qué parte de la objeción el texto acepta.",
        "Después buscá el límite que le pone.",
        "La refutación no niega que el aparato pueda servir.",
        "La respuesta tiene que incluir la concesión y el límite.",
      ],
      errorTags: ["justificacion"],
    },
    {
      level: "estandar",
      statement: "¿Cuál opción distingue bien contraargumento y refutación?",
      answer: "el contraargumento presenta la objeción y la refutación muestra su límite",
      choices: [
        "el contraargumento presenta la objeción y la refutación muestra su límite",
        "el contraargumento es la tesis defendida y la refutación es apenas el título",
        "el contraargumento cierra el texto y la refutación se limita a abrir el tema",
        "el contraargumento funciona como ejemplo y la refutación como pregunta suelta",
      ],
      explanation: "El contraargumento trae la voz contraria. La refutación responde a esa voz.",
      hints: [
        "Pensá qué hace el texto cuando dice «hay una objeción seria».",
        "Después mirá qué hace en las oraciones siguientes.",
        "Una de esas dos operaciones presenta la voz contraria y la otra la responde.",
        "Descartá las opciones que confunden estas operaciones con el título o con el cierre.",
      ],
      errorTags: ["conceptual"],
    },
    {
      level: "desafio",
      statement: "La segunda objeción dice que prohibir el celular trata a los adolescentes como si no pudieran decidir. ¿Cómo la responde el texto?",
      answer: "dice que regular el uso en clase cuida el trabajo comun y no niega la capacidad de decidir",
      accepted: ["cuida el trabajo comun", "no niega la capacidad de decidir"],
      keywords: ["decidir", "comun"],
      explanation: "El texto responde que regular el celular en la clase cuida el trabajo común y no niega la capacidad de decidir.",
      hints: [
        "Buscá la objeción que habla de decidir.",
        "La respuesta del texto distingue la clase de otros momentos.",
        "No alcanza con decir que el autor no está de acuerdo.",
        "Explicá qué responde el texto a esa objeción.",
      ],
      errorTags: ["justificacion"],
    },
    {
      level: "desafio",
      statement: "En el texto, después de explicar que una interrupción hace perder el hilo, el autor podría preguntar «¿hace falta esperar a que alguien pida que se repita todo?». ¿Por qué esa pregunta, dentro de ese párrafo, funciona como pregunta retórica?",
      answer: "porque no espera un dato sino que orienta al lector hacia la tesis",
      accepted: ["no espera una respuesta", "orienta al lector"],
      keywords: ["retorica", "lector"],
      explanation: "Una pregunta retórica no busca un dato nuevo: orienta la lectura hacia la postura.",
      hints: [
        "Pensá si esa pregunta pide un nombre o un número.",
        "Si la respuesta ya está sugerida por el texto, no es un pedido de información.",
        "La pregunta retórica trabaja a favor de la tesis.",
        "Explicá la función, no solo el nombre del recurso.",
      ],
      errorTags: ["conceptual"],
    },
    {
      level: "desafio",
      statement: "¿Cuál opción usa un conector de contraste de manera adecuada?",
      answer: "el celular puede servir para aprender; sin embargo, su uso tiene que depender de la tarea",
      choices: [
        "el celular puede servir para aprender; sin embargo, su uso tiene que depender de la tarea",
        "el celular puede servir para aprender; por ejemplo, conviene dejarlo siempre sobre el banco",
        "el celular puede servir para aprender; además, cada estudiante decide solo cuándo mirarlo",
        "el celular puede servir para aprender; es decir, la clase no necesita ninguna norma común",
      ],
      explanation: "«Sin embargo» marca el contraste entre la utilidad del aparato y el límite de su uso.",
      hints: [
        "Fijate si la segunda idea limita a la primera o solo la repite.",
        "Un conector de ejemplo no sirve si la segunda idea no es un caso.",
        "Un conector de suma tampoco alcanza si hay una restricción.",
        "Elegí la opción donde el conector marca el contraste real.",
      ],
      errorTags: ["procedimiento"],
    },
    {
      level: "desafio",
      statement: "Escribí en una oración la tesis, un argumento y la refutación de una objeción del texto.",
      answer: "el celular debe usarse en clase solo cuando el docente lo pide porque corta la atencion y aunque sirva para aprender su uso depende de la tarea",
      accepted: ["tesis uso limitado argumento atencion refutacion herramienta"],
      keywords: ["tesis", "atencion", "tarea"],
      explanation: "La respuesta tiene que reunir la postura, una razón y la respuesta a una objeción.",
      hints: [
        "Empezá por la postura, no por el ejemplo.",
        "Agregá una sola razón clara.",
        "Después incluí la respuesta a una objeción.",
        "Controlá que las tres partes estén en la misma oración o en oraciones seguidas.",
      ],
      errorTags: ["justificacion"],
    },
  ],
  examA: {
    title: "Simulacro A",
    reading: {
      id: "LEN-09-U3-T3-A",
      title: "El recreo también se discute",
      source: "Texto argumentativo original escrito para Aprende Fácil.",
      kind: "prosa",
      body: `Algunos cursos piden que el recreo dure más, y el pedido suele quedar en una queja. Yo sostengo que conviene ampliar el recreo de la mañana en diez minutos, siempre que ese tiempo no se saque de la clase de Lengua. La razón principal es simple: en diez minutos muchos estudiantes no alcanzan a comer, ir al baño y volver con la atención disponible. El recreo corto no produce descanso. Produce apuro.\n\nUn ejemplo alcanza para verlo. Si la fila del kiosco ya ocupa varios minutos, el tiempo que queda para comer es mínimo. Después, en la clase siguiente, cuesta retomar una lectura o una explicación. No se trata de premiar la distracción. Se trata de reconocer que un descanso demasiado breve termina afectando el trabajo que viene después.\n\nHay una objeción atendible: si se alarga el recreo, se pierde tiempo de clase. Es cierto que el horario no es infinito. Por eso la propuesta no es agrandar el recreo a costa de cualquier materia. Es revisar el horario para que el descanso no se coma el aprendizaje y el aprendizaje no se coma el descanso. Sin embargo, negar el problema porque «siempre fue así» no resuelve nada.\n\nPor eso, la discusión no debería quedarse en «más recreo» o «menos recreo». Debería preguntar qué condiciones necesita un curso para volver a clase en condiciones de trabajar. Un recreo un poco más largo, bien ubicado en el horario, puede ser una de esas condiciones.

La propuesta también se puede discutir con un criterio de justicia escolar. Si el recreo queda demasiado corto, el perjuicio no cae igual sobre todos. Quien vive cerca y trae la comida resuelta pierde menos tiempo que quien hace fila, busca agua o necesita ir al baño del otro pabellón. Una norma común tiene que mirar esas diferencias, no solo el promedio del curso. Por eso el argumento no se agota en «yo quiero más recreo». Pregunta qué condiciones mínimas hacen posible volver a clase sin haber resuelto a las corridas lo que el descanso debería permitir.

Alguien podría responder que diez minutos más parecen poco y que, si el problema es la fila, habría que organizar mejor el kiosco. Esa observación es útil y no contradice la tesis. Organizar la fila puede ayudar, pero no reemplaza un tiempo de descanso que hoy no alcanza. Las dos medidas pueden convivir: un recreo un poco más largo y una circulación más ordenada. Lo que no conviene es usar una mejora posible para negar que el tiempo actual deja a muchos estudiantes sin pausa real.

En síntesis, ampliar el recreo de la mañana no es un premio ni una concesión sentimental. Es una decisión sobre el horario, discutida con razones, ejemplos y objeciones. Si el curso puede explicar por qué esos diez minutos importan, y también qué límite tiene el pedido, la discusión deja de ser una queja y se vuelve un argumento.`,
    },
    items: [
      {
        kind: "comprension",
        points: 1.5,
        statement: "¿Cuál es la tesis de «El recreo también se discute»?",
        answer: "conviene ampliar el recreo de la mañana en diez minutos sin sacarlos de lengua",
        accepted: ["ampliar el recreo diez minutos", "mas recreo sin sacar tiempo de lengua"],
        keywords: ["recreo", "diez", "lengua"],
        explanation: "La tesis propone ampliar el recreo diez minutos sin quitarle tiempo a Lengua.",
        hints: [
          "Buscá la oración donde el texto del recreo dice qué sostiene.",
          "La tesis incluye una condición, no solo el pedido de más tiempo.",
          "No respondas solo con el tema del recreo.",
          "Escribí la postura y la condición.",
        ],
        errorType: "conceptual",
      },
      {
        kind: "comprension",
        points: 1.5,
        statement: "¿Qué argumento sostiene esa tesis?",
        answer: "en diez minutos no alcanza a comer ir al baño y volver con atencion",
        accepted: ["no alcanza el tiempo", "el recreo corto produce apuro"],
        keywords: ["alcanza", "atencion", "apuro"],
        explanation: "El argumento principal es que un recreo corto no alcanza para descansar y volver con atención.",
        hints: [
          "Buscá la razón que el texto llama principal.",
          "No confundas el ejemplo de la fila con el argumento entero.",
          "El argumento habla del apuro y de la atención.",
          "Respondé con la razón, no solo con la tesis.",
        ],
        errorType: "conceptual",
      },
      {
        kind: "comprension",
        points: 1,
        statement: "¿Qué ejemplo usa el texto?",
        answer: "la fila del kiosco",
        accepted: ["la fila del kiosco ocupa varios minutos"],
        keywords: ["kiosco", "fila"],
        explanation: "El ejemplo es la fila del kiosco, que consume parte del recreo.",
        hints: [
          "Buscá un caso concreto de la vida escolar.",
          "El ejemplo aparece después del argumento principal.",
          "No elijas la objeción del horario.",
          "La respuesta nombra el caso.",
        ],
        errorType: "conceptual",
      },
      {
        kind: "desarrollo",
        points: 2,
        statement: "Explicá la primera objeción del texto, la que dice que se pierde tiempo de clase, y la forma en que se la refuta. Si respondés la segunda objeción, la de organizar mejor el kiosco, también tiene que estar completa.",
        answer: "la objecion dice que se pierde tiempo de clase y la refutacion propone revisar el horario sin sacar lengua",
        accepted: [
          "se pierde tiempo de clase y la refutacion propone revisar el horario sin sacar lengua",
          "organizar mejor el kiosco ayuda pero no reemplaza el tiempo de descanso que hoy no alcanza",
        ],
        valid: [
          "La segunda objeción dice que habría que organizar mejor el kiosco. El texto responde que esa mejora ayuda, pero no reemplaza un recreo que hoy no alcanza.",
        ],
        elements: [
          { rol: "objecion", valor: ["se pierde tiempo de clase", "organizar mejor el kiosco", "organizar la fila"] },
          { rol: "refutacion", valor: ["revisar el horario", "no reemplaza", "no alcanza"] },
        ],
        keywords: ["objecion", "horario", "clase"],
        explanation: "La objeción dice que se pierde tiempo de clase. La refutación propone revisar el horario sin quitarle tiempo a Lengua.",
        hints: [
          "Buscá el párrafo que presenta la objeción atendible.",
          "Separá lo que el texto concede de lo que responde.",
          "La refutación no niega que el horario sea limitado.",
          "Explicá las dos partes: objeción y respuesta.",
        ],
        errorType: "justificacion",
      },
      {
        kind: "analisis",
        points: 2,
        statement: "¿Qué función cumple «sin embargo» en el tercer párrafo del texto del recreo?",
        answer: "marca un contraste con la idea de negar el problema",
        accepted: ["contraste", "marca contraste"],
        keywords: ["contraste"],
        explanation: "«Sin embargo» introduce el contraste con la idea de negar el problema porque siempre fue así.",
        hints: [
          "Leé la oración del recreo donde aparece el conector.",
          "Preguntate si suma, ejemplifica o contrapone.",
          "La idea anterior habla de revisar el horario.",
          "Nombrá la relación, no solo el conector.",
        ],
        errorType: "procedimiento",
      },
      {
        kind: "desarrollo",
        points: 1,
        statement: "¿Por qué el cierre no se limita a repetir la tesis?",
        answer: "porque presenta ampliar el recreo como una decision sobre el horario discutida con razones",
        accepted: ["decision sobre el horario", "discutida con razones ejemplos y objeciones"],
        keywords: ["horario", "razones"],
        explanation: "El último párrafo no repite la tesis: dice que ampliar el recreo es una decisión sobre el horario, discutida con razones, ejemplos y objeciones.",
        hints: [
          "Leé el último párrafo.",
          "Fijate si repite la misma oración del comienzo.",
          "El cierre cambia el modo de plantear el problema.",
          "Explicá ese cambio.",
        ],
        errorType: "justificacion",
      },
      {
        kind: "analisis",
        points: 1,
        statement: "Clasificá el recurso de «la fila del kiosco»: ¿es un ejemplo, una cita de autoridad o una pregunta retórica?",
        answer: "ejemplo",
        accepted: ["es un ejemplo"],
        keywords: ["ejemplo"],
        explanation: "La fila del kiosco es un caso concreto: un ejemplo.",
        hints: [
          "Preguntate si el texto cita a alguien reconocido.",
          "También fijate si formula una pregunta.",
          "Si presenta un caso de la vida escolar, el recurso es otro.",
          "Respondé con el nombre del recurso.",
        ],
        errorType: "conceptual",
      },
      {
        kind: "produccion",
        points: 0,
        selfCheck: true,
        minWords: 180,
        statement: "Escribí un párrafo argumentativo de al menos 180 palabras sobre el uso del celular o del recreo. Incluí tesis, un argumento, una objeción y una refutación.",
        answer: "parrafo argumentativo",
        explanation: "Esta producción se autoevalúa con la rúbrica.",
        hints: [
          "Empezá por una tesis discutible, no por una queja.",
          "Agregá una razón y un ejemplo concreto.",
          "Presentá una objeción y respondela sin burlarte.",
          "Cerrá retomando la postura con otras palabras.",
        ],
        errorType: "justificacion",
        rubric: {
          minWords: 180,
          fragment:
            "La tesis propone ampliar el recreo sin quitarle tiempo a Lengua, y la objeción del horario se responde revisando dónde se ubica el descanso.",
          modelAnswer:
            "Sostengo que el recreo de la mañana debería durar diez minutos más, siempre que ese tiempo no se saque de la clase de Lengua. No lo pido como premio ni como una queja sin razones. Lo pido porque un descanso demasiado corto no alcanza para comer, ir al baño y volver con atención. El primer argumento es práctico. Si la fila del kiosco ya ocupa varios minutos, el tiempo que queda para comer es mínimo. Después, en la clase siguiente, cuesta retomar una lectura o una explicación. El recreo corto no produce descanso: produce apuro, y ese apuro se paga en el trabajo que viene después.\n\nHay una objeción atendible: si se alarga el recreo, se pierde tiempo de clase. Es cierto que el horario no es infinito. Sin embargo, esa objeción no obliga a dejar el recreo como está. Se puede revisar el horario para que el descanso no se coma el aprendizaje y el aprendizaje no se coma el descanso. También se puede organizar mejor la fila del kiosco. Esa mejora ayuda, pero no reemplaza un tiempo que hoy no alcanza. Las dos medidas pueden convivir.\n\nAdemás, el perjuicio no cae igual sobre todos. Quien trae la comida resuelta pierde menos tiempo que quien hace fila o necesita ir al baño del otro pabellón. Por eso la discusión útil no es solo «más recreo» o «menos recreo». Es qué condiciones necesita un curso para volver a clase en condiciones de trabajar. Un recreo un poco más largo, bien ubicado en el horario y discutido con razones, puede ser una de esas condiciones.",
          criteria: [
            { name: "Contenido", description: "Incluye tesis, argumento, objeción y refutación relacionados entre sí." },
            { name: "Organización", description: "Ordena el párrafo desde la postura hasta el cierre." },
            { name: "Cohesión", description: "Usa conectores adecuados para causa, contraste y consecuencia." },
            { name: "Normativa", description: "Mantiene concordancia, puntuación y registro cuidado." },
          ],
        },
      },
    ],
  },
  examB: {
    title: "Simulacro B",
    reading: {
      id: "LEN-09-U3-T3-B",
      title: "La biblioteca después de hora",
      source: "Texto argumentativo original escrito para Aprende Fácil.",
      kind: "prosa",
      body: `En Santa Rosa, muchos estudiantes salen de taller cuando la biblioteca escolar ya cerró. Yo sostengo que la biblioteca debería abrir dos veces por semana hasta las seis de la tarde. No pido una apertura permanente. Pido un horario que alcance a quienes no pueden llegar durante la mañana.\n\nEl primer argumento es de acceso. Si el único horario coincide con la cursada, la biblioteca queda disponible sobre todo para quien tiene un hueco en ese momento. Quien sale de taller a las cinco encuentra la puerta cerrada y pierde la posibilidad de consultar un libro o terminar un trabajo. El acceso, entonces, no depende solo de las ganas de leer. Depende del horario.\n\nEl segundo argumento es de uso real. Una biblioteca no cumple su función solo por tener libros. La cumple cuando esos libros pueden consultarse. Dejarla cerrada justo cuando algunos estudiantes quedan libres es cuidar el edificio y descuidar la tarea.\n\nLa objeción más fuerte es de organización: no siempre hay personal para cubrir la tarde. Es una objeción seria, y no conviene descartarla. Sin embargo, reconocer el problema de personal no obliga a mantener el cierre. Se puede empezar con dos días, evaluar la demanda y ajustar. Además, el pedido no exige abrir todos los días.\n\nPor eso, la discusión no es «biblioteca sí o biblioteca no». Es qué horario vuelve usable un espacio que ya existe. Dos tardes por semana pueden ser un comienzo razonable, si se acuerdan con quienes sostienen el lugar.

El argumento de acceso también tiene una consecuencia práctica. Cuando la biblioteca cierra antes de que terminen los talleres, el estudiante que necesita un libro no puede «esforzarse un poco más»: la puerta ya no está disponible. Pedirle voluntad donde falta una condición material es confundir responsabilidad con horario. Por eso la tesis no culpa a quien no llega. Señala que el horario actual deja afuera a una parte del estudiantado, aunque la biblioteca exista y tenga los libros.

Otra objeción posible es que dos tardes no alcanzan y que, si se abre, hay que abrir todos los días. Esa objeción pide más de lo que la tesis propone. Un comienzo acotado permite medir si hay demanda real, cuidar al personal y corregir el horario si hace falta. Empezar por dos días no es renunciar a una biblioteca mejor. Es evitar una promesa que después no se puede sostener.

En síntesis, la discusión útil no enfrenta a quienes quieren leer con quienes cuidan la escuela. Busca un acuerdo: un horario posible, una prueba durante algunas semanas y una revisión con datos. Si la biblioteca abre esas dos tardes y nadie la usa, habrá que revisar la propuesta. Si se llena, el argumento del acceso habrá quedado demostrado en la práctica.`,
    },
    items: [
      {
        kind: "comprension",
        points: 1.5,
        statement: "¿Cuál es la tesis de «La biblioteca después de hora»?",
        answer: "la biblioteca deberia abrir dos veces por semana hasta las seis",
        accepted: ["abrir dos veces por semana hasta las seis", "dos tardes hasta las seis"],
        keywords: ["biblioteca", "seis", "semana"],
        explanation: "La tesis pide abrir la biblioteca dos veces por semana hasta las seis de la tarde.",
        hints: [
          "Buscá la postura, no solo el problema del cierre.",
          "La tesis incluye frecuencia y horario.",
          "El texto aclara que no pide una apertura permanente.",
          "Escribí la propuesta completa.",
        ],
        errorType: "conceptual",
      },
      {
        kind: "comprension",
        points: 1.5,
        statement: "¿Cuál es el primer argumento del texto?",
        answer: "el acceso depende del horario y no solo de las ganas de leer",
        accepted: ["el acceso depende del horario", "quien sale de taller encuentra la puerta cerrada"],
        keywords: ["acceso", "horario"],
        explanation: "El primer argumento dice que el acceso depende del horario.",
        hints: [
          "Buscá el párrafo del primer argumento.",
          "Ese argumento habla de quién puede entrar.",
          "No lo confundas con el argumento sobre la función de la biblioteca.",
          "Respondé con la razón principal de ese párrafo.",
        ],
        errorType: "conceptual",
      },
      {
        kind: "comprension",
        points: 1,
        statement: "¿Qué dificultad de organización plantea el texto para abrir la biblioteca por la tarde?",
        answer: "no siempre hay personal para cubrir la tarde",
        accepted: ["falta personal", "no hay personal para la tarde"],
        keywords: ["personal", "tarde"],
        explanation: "La objeción es que no siempre hay personal para cubrir la tarde.",
        hints: [
          "Buscá el párrafo que presenta la objeción más fuerte.",
          "Esa objeción habla de organización, no de ganas de leer.",
          "El texto la llama seria.",
          "Copiá la idea de la objeción.",
        ],
        errorType: "conceptual",
      },
      {
        kind: "desarrollo",
        points: 2,
        statement: "Explicá cómo refuta el texto la objeción del personal.",
        answer: "reconoce el problema y propone empezar con dos dias y evaluar la demanda",
        accepted: ["empezar con dos dias", "evaluar la demanda"],
        keywords: ["dias", "demanda"],
        explanation: "El texto reconoce el problema de personal y propone empezar con dos días y evaluar la demanda.",
        hints: [
          "Mirá qué parte de la objeción se acepta.",
          "Después buscá la propuesta limitada.",
          "La refutación no dice que el personal no importe.",
          "Explicá la concesión y la respuesta.",
        ],
        errorType: "justificacion",
      },
      {
        kind: "analisis",
        points: 2,
        statement: "¿Qué relación marca «además» en el párrafo de la objeción?",
        answer: "suma un argumento a la refutacion",
        accepted: ["suma", "agrega", "añade información", "anade informacion"],
        keywords: ["suma"],
        explanation: "«Además» agrega que el pedido no exige abrir todos los días.",
        hints: [
          "Leé la oración de la biblioteca donde aparece el conector.",
          "Preguntate si contrapone o agrega.",
          "La idea que sigue refuerza la respuesta a la objeción.",
          "Nombrá la relación.",
        ],
        errorType: "procedimiento",
      },
      {
        kind: "desarrollo",
        points: 1,
        statement: "¿Por qué el texto dice que una biblioteca no cumple su función solo por tener libros?",
        answer: "porque los libros tienen que poder consultarse",
        accepted: ["tienen que poder consultarse", "hace falta poder usarlos"],
        keywords: ["consultarse", "libros"],
        explanation: "La función se cumple cuando los libros pueden consultarse, no solo cuando están guardados.",
        hints: [
          "Releé el segundo argumento.",
          "El texto distingue tener libros de poder usarlos.",
          "El cierre de ese párrafo habla de la tarea.",
          "Respondé con esa distinción.",
        ],
        errorType: "justificacion",
      },
      {
        kind: "analisis",
        points: 1,
        statement: "¿La fórmula «biblioteca sí o biblioteca no» funciona como tesis o como formulación que el texto rechaza?",
        answer: "es una formulacion que el texto rechaza",
        accepted: ["el texto la rechaza", "no es la tesis"],
        keywords: ["rechaza"],
        explanation: "El texto rechaza esa oposición simple y propone discutir el horario.",
        hints: [
          "Buscá la oración donde aparece esa fórmula.",
          "Fijate si el texto adopta esa fórmula o la descarta.",
          "La tesis verdadera habla de horario.",
          "Respondé si esa fórmula es la tesis o una formulación rechazada.",
        ],
        errorType: "conceptual",
      },
      {
        kind: "produccion",
        points: 0,
        selfCheck: true,
        minWords: 180,
        statement: "Escribí un párrafo argumentativo de al menos 180 palabras sobre el horario de la biblioteca escolar. Incluí tesis, dos argumentos y una objeción refutada.",
        answer: "parrafo argumentativo",
        explanation: "Esta producción se autoevalúa con la rúbrica.",
        hints: [
          "Formulá una tesis concreta sobre el horario.",
          "Desarrollá dos razones distintas.",
          "Incluí la objeción del personal u otra objeción seria.",
          "Cerrá con una propuesta posible, no solo con la repetición de la tesis.",
        ],
        errorType: "justificacion",
        rubric: {
          minWords: 180,
          fragment:
            "La tesis pide dos tardes hasta las seis, y la objeción del personal se responde con un comienzo acotado.",
          modelAnswer:
            "Mi postura es que la biblioteca del colegio tiene que abrir dos tardes por semana hasta las seis. No hace falta dejarla abierta todos los días para empezar. Hace falta un horario que alcance a quienes hoy llegan cuando ya no hay nadie del otro lado de la puerta. El primer argumento mira a esas personas. Si el taller termina a las cinco y la biblioteca cierra antes, no sirve decirles que se organicen mejor. No pueden consultar un libro ni terminar un trabajo en un lugar cerrado. El problema no es la falta de ganas: es el horario.\n\nEl segundo argumento mira para qué existe ese espacio. Tener estantes llenos no alcanza si nadie puede usarlos cuando queda libre. Una biblioteca cumple su tarea cuando un estudiante puede entrar, buscar un texto y trabajar con él. Si el único horario coincide con la cursada, el espacio queda reservado para quien tiene un hueco justo en ese momento. Eso deja afuera a una parte del curso, aunque los libros estén ahí.\n\nAlguien puede responder que no hay personal para cubrir la tarde. Esa dificultad es real y no conviene negarla. Pero reconocerla no obliga a mantener el cierre. Se puede probar con dos días, anotar cuántos estudiantes entran y decidir después si el horario se sostiene. También se puede decir que dos tardes son pocas. Esa objeción pide más de lo que propongo. Un comienzo acotado permite medir la demanda sin prometer una apertura que después no se pueda cuidar.\n\nPor eso no planteo la discusión como un sí o un no a la biblioteca. El espacio ya existe. Lo que falta es un horario posible, una prueba corta y una revisión con datos. Si esas dos tardes nadie entra, habrá que cambiar la propuesta. Si se usan, el argumento del acceso habrá quedado demostrado en la práctica.",
          criteria: [
            { name: "Contenido", description: "Presenta una tesis sobre el horario, dos argumentos y una objeción respondida." },
            { name: "Organización", description: "Ordena tesis, argumentos, objeción y cierre." },
            { name: "Cohesión", description: "Usa conectores para sumar argumentos y marcar la concesión." },
            { name: "Normativa", description: "Cuida concordancia, puntuación y registro." },
          ],
        },
      },
    ],
  },
};
