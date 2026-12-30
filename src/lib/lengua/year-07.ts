import type { LessonBlock } from "@/lib/pedagogy-types";
import { mc, tx, type ItemDraft } from "@/lib/lengua/helpers";

export type LenguaPack = {
  summary60s: string;
  microSteps: LessonBlock[];
  workedExamples: LessonBlock[];
  typicalErrors: string[];
  cheatSheet: string;
  studyTogether: string;
  preview: string;
  items: ItemDraft[];
};

const CUENTO_FARO =
  "Texto original: «La última luz del faro». En el pueblo de Las Toscas, el faro se apagaba a medianoche. Una noche, Inés vio una luz extra en la ventana alta. Subió la escalera de caracol y encontró a su abuelo anotando nombres de barcos en un cuaderno húmedo. «Si dejo de escribirlos», dijo él, «el mar se olvida de traerlos de vuelta». Inés tomó el lápiz y escribió el nombre del bote de su padre.";

const NOTICIA =
  "Texto original: «Reabre la biblioteca de barrio». Santa Rosa, 12 de marzo. La biblioteca popular del barrio Norte reabrió ayer después de ocho meses de refacción. Según la comisión vecinal, se renovó el techo y se sumaron 400 libros. La reapertura coincide con el inicio del ciclo de lectura para adolescentes.";

const POEMA =
  "Poema original: «Siesta». La siesta cae sobre el patio / como un mantel de harina. / El perro sueña con el río / y el río, con la orilla.";

export const year07: Record<string, LenguaPack> = {
  "LEN-07-U1-T1": {
    summary60s:
      "Toda comunicación tiene alguien que dice, alguien que recibe, un mensaje, un canal, un código compartido y un contexto. Las funciones del lenguaje dicen para qué se usa ese mensaje: informar, expresar, influir, sostener el contacto, explicar el código o trabajar la forma.",
    microSteps: [
      { title: "El circuito", body: "El emisor produce el mensaje. El receptor lo interpreta. El canal es el medio (voz, papel, pantalla). El código es la lengua u otro sistema. El contexto es la situación que permite entender." },
      { title: "Seis funciones", body: "Referencial: informa. Emotiva: expresa al emisor. Apelativa: busca una reacción del receptor. Fática: abre o sostiene el contacto. Metalingüística: habla del código. Poética: pone el foco en la forma." },
      { title: "Cuando falla", body: "Hay ruido si el canal se corta, si el código no se comparte o si el contexto no alcanza. Un malentendido no siempre es culpa de una sola persona: a veces falta información compartida." },
      { title: "Registro", body: "No hablás igual con un amigo que en una nota a la dirección. El registro se ajusta al destinatario, al tema y al canal." },
    ],
    workedExamples: [
      { title: "Función en una consigna", body: "«Pasame la carpeta, por favor». Predomina la función apelativa: el mensaje busca que el receptor haga algo. Hay cortesía, pero el centro está en el receptor." },
      { title: "Circuito en un audio", body: "Un audio de WhatsApp: emisor = quien graba; receptor = quien escucha; canal = el celular; código = español oral; contexto = un aviso de último momento. Si el audio no se entiende, hay ruido en el canal." },
    ],
    typicalErrors: [
      "Confundir canal con código: el celular es canal; el español es código.",
      "Decir que toda pregunta es función apelativa: «¿Qué hora es?» puede ser referencial si solo pide un dato.",
      "Olvidar el contexto: la misma frase cambia de sentido en una clase o en un chiste.",
      "Marcar función poética solo porque el texto es lindo, sin mirar si el foco está en la forma.",
    ],
    cheatSheet: "Circuito: emisor · receptor · mensaje · canal · código · contexto. Funciones: referencial, emotiva, apelativa, fática, metalingüística, poética.",
    studyTogether: "Pedile que tome tres frases del día (un aviso, un saludo, una orden) y diga qué función predomina y por qué.",
    preview: "Vista previa: en «¡Silencio!», predomina la función apelativa porque el mensaje busca una reacción del receptor.",
    items: [
      mc("base", "¿Qué elemento del circuito es el medio por el que viaja el mensaje?", ["El código", "El canal", "El contexto", "El emisor"], "El canal", "El canal es el medio: aire, papel, pantalla.", ["¿El medio o el sistema de signos?", "El código es la lengua.", "Pensá en voz, papel o celular.", "El medio de transmisión no es el emisor."]),
      mc("base", "En «¡Qué alegría verte!», ¿qué función predomina?", ["Referencial", "Emotiva", "Metalingüística", "Fática"], "Emotiva", "La frase expresa el sentimiento del emisor.", ["¿Informa un dato o expresa un estado?", "El emisor habla de lo que siente.", "No está explicando una palabra.", "El foco está en quien habla."]),
      tx("base", "Nombrá los seis elementos del circuito de la comunicación.", "emisor receptor mensaje canal código contexto", "Emisor, receptor, mensaje, canal, código y contexto.", ["¿Quién habla y quién recibe?", "Falta el mensaje y el medio.", "También hay un sistema compartido.", "No te olvides de la situación."]),
      mc("base", "«¿Me escuchás?» sirve sobre todo para…", ["Informar un hecho", "Sostener el contacto", "Explicar una regla", "Embellecer la forma"], "Sostener el contacto", "Es función fática: verifica que el canal sigue abierto.", ["¿Pide un dato del mundo?", "Fijate si comprueba que hay comunicación.", "No define una palabra.", "El objetivo es que el otro siga en línea."]),
      mc("estandar", "«El sujeto es quien realiza la acción». ¿Qué función predomina?", ["Poética", "Metalingüística", "Apelativa", "Emotiva"], "Metalingüística", "Se usa la lengua para explicar la lengua.", ["¿Habla del mundo o del código?", "Está definiendo un término gramatical.", "No da una orden.", "El objeto del mensaje es la propia lengua."]),
      tx("estandar", "Explicá por qué «Cerrá la ventana» no es principalmente referencial.", "busca una reacción del receptor", "No informa un hecho: pide una acción. Predomina la apelativa.", ["¿Qué espera el emisor del otro?", "¿Hay un dato para conocer o una orden?", "Mirá el modo verbal.", "La función se centra en el receptor."]),
      mc("estandar", "Si dos personas no comparten el mismo idioma, falla sobre todo…", ["El canal", "El código", "El emisor", "El mensaje escrito"], "El código", "Sin código compartido no hay interpretación.", ["¿El problema es el medio o el sistema?", "El aire o el papel pueden estar bien.", "Alguien sí está emitiendo.", "Lo que no se comparte es el sistema de signos."]),
      tx("estandar", "Da un ejemplo breve de función fática en una llamada.", "hola me escuchás", "Un saludo o un «¿me oís?» sostiene el contacto.", ["Pensá en el inicio de una llamada.", "No hace falta un dato nuevo.", "Sirve para abrir o chequear el canal.", "Una fórmula de contacto alcanza."]),
      mc("desafio", "En un poema, «la luna es un pan de plata», predomina…", ["Referencial", "Poética", "Fática", "Apelativa"], "Poética", "El foco está en la forma y la imagen.", ["¿Informa un dato científico?", "Mirá si trabaja la manera de decir.", "No sostiene un llamado.", "No da una orden."]),
      tx("desafio", "Un aviso escolar dice: «Se comunica que mañana no hay clases». Indicá emisor probable, receptor y función predominante.", "escuela estudiantes referencial", "Emisor: la escuela. Receptor: estudiantes o familias. Función: referencial, porque informa.", ["¿Quién emite un aviso institucional?", "¿A quién va dirigido?", "¿Informa o pide una acción inmediata?", "Separá circuito y función."]),
      mc("desafio", "¿Cuál situación muestra mejor un problema de contexto?", ["Se corta internet", "No se entiende una ironía porque no se conoce la situación", "Hay un error de tipeo", "El receptor es sordo y no hay intérprete"], "No se entiende una ironía porque no se conoce la situación", "Sin contexto compartido, la ironía se lee literal.", ["Descartá fallas de canal.", "La ironía depende de lo que ambos saben.", "Un tipeo es código escrito.", "La falta de intérprete es canal o código accesible."]),
      tx("desafio", "Reescribí «Dame eso» en registro formal para pedirle un libro a una bibliotecaria.", "podría alcanzarme el libro por favor", "En registro formal conviene pedido cortés, destinatario explícito y léxico preciso.", ["¿A quién le hablás?", "Evitá el imperativo seco.", "Nombrá el objeto.", "Sumá una fórmula de cortesía."]),
    ],
  },
  "LEN-07-U1-T2": {
    summary60s:
      "Escuchar no es solo oír: en una narración buscás hechos, personajes, tiempo y espacio; en una exposición, tema, subtemas y ejemplos. Tomar notas te permite recuperar después lo importante. Al contar o exponer, ordenás y cerrás.",
    microSteps: [
      { title: "Escuchar un relato", body: "Preguntate qué pasó, a quién, dónde y cuándo. Separá el hecho de un comentario. Buscá causas: qué provocó qué." },
      { title: "Escuchar una explicación", body: "Anotá el tema y los subtemas. Marcá definiciones, ejemplos y comparaciones. Si algo no se entiende, pedí aclaración." },
      { title: "Tomar notas", body: "No copies todo. Usá palabras clave, flechas y abreviaturas propias. Después, con las notas, recuperá la idea en voz alta." },
      { title: "Producir", body: "Al narrar, ordená cronológicamente y mostrá causas. Al exponer, presentá el tema, desarrollá dos o tres ideas y cerrá con una síntesis." },
    ],
    workedExamples: [
      { title: "Notas de una exposición", body: "Tema: el agua en La Pampa. Subtemas: napas, uso rural, cuidado. Nota posible: «Agua LP → napas / riego / cuidar». Después se reconstruye con oraciones completas." },
      { title: "Renarrar", body: `${CUENTO_FARO} Renarración breve: Inés ve una luz en el faro, sube y encuentra a su abuelo anotando barcos. Él teme que el mar se olvide. Ella escribe el nombre del bote de su padre.` },
    ],
    typicalErrors: [
      "Copiar palabra por palabra mientras se escucha y perder el hilo.",
      "Mezclar opinión propia con lo que dijo el expositor.",
      "Renarrar sin orden temporal.",
      "Exponer sin cierre: cortar cuando se acaba el tiempo.",
    ],
    cheatSheet: "Narración: hechos · personajes · tiempo · espacio · causas. Exposición: tema · subtemas · ejemplos. Notas: palabras clave. Cierre: síntesis.",
    studyTogether: "Leé en voz alta un párrafo breve y pedile que lo recupere con tres notas, sin mirar el texto.",
    preview: "Vista previa: en una exposición, primero identificá el tema y después los subtemas.",
    items: [
      mc("base", "En una narración oral, ¿qué conviene identificar primero?", ["La opinión del oyente", "Hechos, personajes, tiempo y espacio", "Solo las palabras difíciles", "La tipografía"], "Hechos, personajes, tiempo y espacio", "Esos datos arman el esqueleto del relato.", ["¿Qué arma un cuento?", "No empieces por tu opinión.", "El vocabulario ayuda, pero no es el primer paso.", "Pensá en qué pasó y a quién."]),
      tx("base", "¿Para qué sirve tomar notas mientras escuchás?", "recuperar después la información importante", "Las notas guardan lo relevante para reconstruir después.", ["¿Copiás todo o seleccionás?", "Pensá en el momento posterior a la escucha.", "Sirven de apoyo a la memoria.", "No reemplazan la comprensión."]),
      mc("base", "En una exposición, un ejemplo sirve para…", ["Cambiar de tema", "Aclarar una idea", "Saludar al público", "Cerrar sin síntesis"], "Aclarar una idea", "El ejemplo concreta lo que se explicó.", ["¿El ejemplo informa o decora?", "Se usa después de una idea general.", "No es un saludo.", "Ayuda a entender."]),
      tx("base", "Nombrá las tres partes básicas de una exposición oral.", "presentación desarrollo cierre", "Presentación, desarrollo y cierre.", ["¿Cómo empieza?", "¿Dónde van las ideas?", "¿Cómo termina?", "Son tres momentos."]),
      mc("estandar", `${CUENTO_FARO} ¿Cuál es el conflicto?`, ["Inés no sabe leer", "El abuelo teme que el mar olvide los barcos si deja de anotarlos", "El pueblo no tiene plaza", "El padre es farero"], "El abuelo teme que el mar olvide los barcos si deja de anotarlos", "El conflicto es el temor del abuelo y la tarea de sostener la memoria.", ["Buscá el problema, no un detalle.", "¿Qué teme el abuelo?", "El padre aparece al final.", "El conflicto mueve la historia."]),
      tx("estandar", "Escribí dos notas posibles sobre: «La fotosíntesis transforma luz en alimento para la planta».", "fotosíntesis luz alimento planta", "Notas posibles: fotosíntesis → luz → alimento planta.", ["Sacá palabras clave.", "No copies la oración entera.", "Relacioná proceso y resultado.", "Dos o tres términos alcanzan."]),
      mc("estandar", "Si no entendiste un subtema, lo más adecuado es…", ["Inventar el dato", "Pedir una aclaración", "Dejar de escuchar", "Cambiar de tema"], "Pedir una aclaración", "La escucha activa incluye pedir que se aclare.", ["¿Qué hace un oyente responsable?", "Inventar distorsiona.", "Cortar la escucha no resuelve.", "Pedir aclaración es parte de la consigna escolar."]),
      tx("estandar", "Ordená: cierre / desarrollo / presentación.", "presentación desarrollo cierre", "Primero se presenta el tema, después se desarrolla y al final se cierra.", ["¿Qué va primero?", "El desarrollo va en el medio.", "El cierre sintetiza.", "Tres pasos en orden."]),
      mc("desafio", `${CUENTO_FARO} ¿Qué inferencia es válida?`, ["Inés no quiere a su padre", "Escribir el nombre del bote es un modo de cuidar el regreso", "El abuelo odia el mar", "El faro nunca se apagó"], "Escribir el nombre del bote es un modo de cuidar el regreso", "El texto no lo dice literal, pero se deduce de la creencia del abuelo y del gesto de Inés.", ["Una inferencia no está dicha tal cual.", "Relacioná la frase del abuelo con el gesto final.", "No inventes odio.", "El texto dice que el faro se apagaba."]),
      tx("desafio", "Armá un inicio atractivo para exponer sobre «por qué conviene tomar notas».", "si no anotás se te escapa lo importante", "Un buen inicio plantea el problema o una pregunta, sin adelantar todo el desarrollo.", ["Pensá en el oyente.", "Podés abrir con una pregunta o una situación.", "No empieces por el cierre.", "Una oración alcanza."]),
      mc("desafio", "¿Cuál nota es más útil?", ["«Hoy la profe habló mucho y hacía calor»", "«Ciclo del agua: evaporación, condensación, precipitación»", "«No entendí nada de nada»", "«Página 12, renglón 4, letra chica»"], "«Ciclo del agua: evaporación, condensación, precipitación»", "Conserva el tema y los subtemas.", ["¿La nota recupera el contenido?", "Descartá comentarios personales.", "Una queja no reconstruye la clase.", "Buscá palabras clave del tema."]),
      tx("desafio", "Renarrá en dos oraciones el cuento del faro, con orden temporal.", "ines ve luz sube encuentra abuelo escribe nombre", "Debe aparecer la subida al faro, el encuentro con el abuelo y el gesto final de Inés.", ["Empezá por lo que ve Inés.", "Después, a quién encuentra.", "Cerrá con lo que ella hace.", "Dos oraciones, sin copiar todo."]),
    ],
  },
  "LEN-07-U2-T1": {
    summary60s:
      "Leer con estrategia es mirar el paratexto, anticipar, ubicar el tema, distinguir lo dicho de lo inferido y resolver vocabulario con pistas del texto, familia de palabras o diccionario.",
    microSteps: [
      { title: "Antes de leer", body: "Mirá título, subtítulos, imágenes, epígrafe y fuente. Eso te dice de qué va y para qué sirve el texto." },
      { title: "Tema e ideas", body: "El tema responde «¿de qué trata?». Las ideas principales desarrollan ese tema. Un detalle puede ser cierto y no ser la idea central." },
      { title: "Explícito e inferido", body: "Lo explícito está escrito. La inferencia se deduce combinando pistas. Si no hay pistas, no es inferencia: es invento." },
      { title: "Palabras nuevas", body: "Probá el contexto, la familia de palabras y, si hace falta, el diccionario. Elegí la acepción que encaja en esa oración." },
    ],
    workedExamples: [
      { title: "Paratexto", body: `${NOTICIA} El título anticipa el hecho. El lugar y la fecha ubican la noticia. El copete resume reapertura, refacción y cantidad de libros.` },
      { title: "Inferencia", body: "Si el texto dice «Inés tomó el lápiz y escribió el nombre del bote de su padre», se infiere que el padre está en el mar o ausente, aunque no se diga «el padre no volvió»." },
    ],
    typicalErrors: [
      "Confundir tema con un detalle llamativo.",
      "Presentar una opinión personal como si fuera inferencia del texto.",
      "Ignorar el paratexto y leer a ciegas.",
      "Copiar la primera acepción del diccionario sin mirar el contexto.",
    ],
    cheatSheet: "Paratexto → anticipar. Tema = de qué trata. Explícito = está escrito. Inferencia = se deduce con pistas. Vocabulario: contexto → familia → diccionario.",
    studyTogether: "Mostrale solo el título de una noticia y pedile tres anticipaciones. Después lean y confirmen cuáles se sostienen.",
    preview: "Vista previa: el título y la bajada forman parte del paratexto y orientan la lectura.",
    items: [
      mc("base", "¿Qué es el paratexto?", ["Solo el último párrafo", "Elementos que rodean el texto: título, imágenes, epígrafe", "La opinión del lector", "El diccionario"], "Elementos que rodean el texto: título, imágenes, epígrafe", "El paratexto acompaña y orienta.", ["¿Está adentro o alrededor?", "Pensá en título e imagen.", "No es la opinión.", "Ayuda a anticipar."]),
      tx("base", "¿Qué pregunta responde el tema de un texto?", "de qué trata", "El tema responde de qué trata el texto.", ["No es un detalle.", "Es una pregunta corta.", "Empieza con «de qué».", "Trata el texto en conjunto."]),
      mc("base", `${NOTICIA} ¿Cuál dato es explícito?`, ["La biblioteca es la mejor del país", "Se sumaron 400 libros", "Nadie lee en Santa Rosa", "El techo se rompió ayer"], "Se sumaron 400 libros", "Ese número está escrito.", ["Buscá lo que el texto dice.", "Descartá juicios.", "El techo se renovó, no se rompió ayer.", "El dato numérico está en el cuerpo."]),
      tx("base", "Nombrá dos estrategias para entender una palabra desconocida.", "contexto diccionario", "Contexto, familia de palabras o diccionario.", ["Mirá la oración.", "Pensá en palabras parientes.", "También hay una obra de consulta.", "Dos estrategias alcanzan."]),
      mc("estandar", `${NOTICIA} ¿Cuál es el tema?`, ["La historia de Santa Rosa", "La reapertura de la biblioteca del barrio Norte", "El precio de los libros", "Un ciclo de cine"], "La reapertura de la biblioteca del barrio Norte", "El título y el cuerpo giran en torno a esa reapertura.", ["Leé el título.", "El ciclo de lectura es un detalle asociado.", "No habla de precios.", "El hecho central es la reapertura."]),
      tx("estandar", `${CUENTO_FARO} Inferí por qué Inés escribe el nombre del bote de su padre.`, "para que el mar no se olvide y lo traiga", "Si anotar nombres evita el olvido del mar, escribir el bote del padre busca proteger su regreso.", ["Releé la frase del abuelo.", "Relacioná esa creencia con el gesto final.", "No está dicho con esas palabras.", "La inferencia usa dos pistas."]),
      mc("estandar", "«La comisión vecinal» en la noticia se entiende mejor si sabés que comisión aquí significa…", ["Un examen", "Un grupo encargado de una tarea", "Una multa", "Un edificio"], "Un grupo encargado de una tarea", "En este contexto es un grupo de vecinos organizados.", ["Mirá quién reabre la biblioteca.", "No es una prueba escolar.", "El contexto es vecinal.", "Es un grupo, no un lugar."]),
      tx("estandar", "¿Cuál es la diferencia entre información explícita e inferencia?", "explícita está escrita inferencia se deduce", "Lo explícito figura en el texto; la inferencia se deduce con pistas.", ["Una se ve escrita.", "La otra se arma con pistas.", "La inferencia no es opinión libre.", "Contrastá las dos."]),
      mc("desafio", `${NOTICIA} ¿Qué inferencia es válida?`, ["La biblioteca nunca cerró", "La refacción permitió volver a abrir", "No hay libros nuevos", "La comisión se disolvió"], "La refacción permitió volver a abrir", "Cerró por refacción y reabre al terminar.", ["Usá causa y efecto del texto.", "Ocho meses de refacción y después reapertura.", "Se sumaron libros.", "La comisión informa, no se disolvió."]),
      tx("desafio", "El texto dice: «El cuaderno estaba húmedo». Inferí una causa posible coherente con un faro junto al mar.", "la humedad del mar o del ambiente", "Cerca del mar, la humedad explica el cuaderno húmedo.", ["¿Dónde está el faro?", "Pensá en el ambiente.", "No hace falta un incendio.", "Una causa climática alcanza."]),
      mc("desafio", "Si el diccionario da tres acepciones de «banco», en «se sentó en el banco de la plaza» elegís…", ["Institución financiera", "Asiento", "Conjunto de peces", "Nube"], "Asiento", "El contexto «se sentó» y «plaza» selecciona asiento.", ["¿Qué acción hace la persona?", "La plaza orienta.", "No es un pez.", "La acepción tiene que encajar."]),
      tx("desafio", "Leé el título «Reabre la biblioteca de barrio» y escribí una anticipación razonable y una pregunta de lectura.", "volverá a prestar libros cuándo reabre", "Anticipación: vuelve a funcionar. Pregunta: qué se renovó o desde cuándo.", ["El verbo reabre da una pista.", "Una anticipación no es un resumen completo.", "La pregunta debe poder responderse leyendo.", "Una de cada una."]),
    ],
  },
  "LEN-07-U2-T2": {
    summary60s:
      "Un relato organiza hechos en una secuencia: situación inicial, conflicto y desenlace. El narrador cuenta; no es lo mismo que el autor. La descripción pinta lugares y personajes. El diálogo hace hablar a los personajes, casi siempre con raya.",
    microSteps: [
      { title: "La secuencia", body: "Al inicio se presenta el mundo. El conflicto rompe el equilibrio. El desenlace muestra cómo queda la situación, aunque no siempre sea feliz." },
      { title: "Narrador", body: "En primera persona, el narrador dice «yo» y participa. En tercera, cuenta desde afuera. El autor escribe el texto; el narrador es una voz interna." },
      { title: "Marco y descripción", body: "Tiempo y espacio ubican la historia. La descripción detiene un momento la acción para mostrar cómo es algo o alguien." },
      { title: "Diálogo", body: "La raya marca la intervención de un personaje. Los verbos de decir (dijo, preguntó, respondió) aclaran quién habla." },
    ],
    workedExamples: [
      { title: "Secuencia", body: `${CUENTO_FARO} Inicio: el faro y la costumbre de apagarse. Conflicto: la luz extra y el temor del abuelo. Desenlace: Inés escribe el nombre del bote.` },
      { title: "Diálogo", body: "—Si dejo de escribirlos —dijo el abuelo—, el mar se olvida.\nLa raya abre el parlamento. El verbo «dijo» atribuye la voz." },
    ],
    typicalErrors: [
      "Confundir autor y narrador.",
      "Llamar conflicto a cualquier detalle, sin ver el problema que mueve la historia.",
      "Escribir diálogo sin raya ni verbo de decir cuando hace falta.",
      "Resumir solo el final y omitir el conflicto.",
    ],
    cheatSheet: "Inicio → conflicto → desenlace. Narrador ≠ autor. 1.ª persona: yo. 3.ª: él/ella. Diálogo: raya + verbo de decir.",
    studyTogether: "Pedile que marque en un cuento breve el inicio, el conflicto y el desenlace con tres colores o tres palabras.",
    preview: "Vista previa: el narrador es la voz que cuenta; el autor es quien escribe el texto.",
    items: [
      mc("base", "¿Cuál es el orden habitual de un relato escolar?", ["Desenlace, inicio, conflicto", "Situación inicial, conflicto, desenlace", "Solo diálogo", "Descripción sin hechos"], "Situación inicial, conflicto, desenlace", "Esa secuencia organiza la mayoría de los cuentos escolares.", ["¿Qué va primero?", "El problema aparece después del inicio.", "El final cierra.", "Tres momentos."]),
      tx("base", "¿Qué diferencia hay entre autor y narrador?", "autor escribe narrador cuenta", "El autor escribe; el narrador es la voz que cuenta dentro del texto.", ["Uno es real.", "El otro es una voz del relato.", "No son sinónimos.", "Separá escritura y voz."]),
      mc("base", "Si el relato dice «yo subí la escalera», el narrador está en…", ["Tercera persona", "Primera persona", "Segunda persona siempre", "Ninguna"], "Primera persona", "«Yo» marca primera persona.", ["Mirá el pronombre.", "¿Participa quien cuenta?", "No es él/ella.", "La persona gramatical lo indica."]),
      tx("base", "¿Para qué sirve la descripción en un relato?", "mostrar cómo es un lugar persona u objeto", "Detiene la acción para mostrar cómo es algo o alguien.", ["¿Avanza la acción o la pinta?", "Pensá en un paisaje o un rostro.", "No reemplaza el conflicto.", "Muestra características."]),
      mc("estandar", `${CUENTO_FARO} ¿Quién narra, según las marcas del fragmento?`, ["Inés en primera persona", "Un narrador en tercera persona", "El abuelo en primera", "El padre"], "Un narrador en tercera persona", "El texto dice «Inés vio», no «yo vi».", ["Buscá pronombres.", "¿Aparece «yo»?", "Los verbos van con Inés o el abuelo.", "Tercera persona."]),
      tx("estandar", `${CUENTO_FARO} Indicá el desenlace en una oración.`, "Inés escribe el nombre del bote de su padre", "El cierre es el gesto de Inés al escribir el nombre.", ["Mirá la última acción.", "No repitas todo el inicio.", "El desenlace resuelve o transforma.", "Una oración."]),
      mc("estandar", "La raya de diálogo se usa para…", ["Separar sílabas", "Marcar la intervención de un personaje", "Indicar el título", "Cerrar el cuento siempre"], "Marcar la intervención de un personaje", "La raya abre el parlamento.", ["No es un guion de palabra.", "Aparece cuando alguien habla.", "No es el título.", "Marca voz directa."]),
      tx("estandar", "Pasá a diálogo con raya: El abuelo dijo que el mar se olvida.", "—El mar se olvida —dijo el abuelo", "El estilo directo usa raya y verbo de decir.", ["Sacá el «que».", "Poné raya al inicio.", "Atribuí la voz.", "Puede ir el verbo en el medio o al final."]),
      mc("desafio", `${CUENTO_FARO} ¿Qué función cumple la descripción «escalera de caracol»?`, ["Cambia el narrador", "Ubica y hace visible el espacio", "Es el conflicto", "Es una opinión del lector"], "Ubica y hace visible el espacio", "Describe el lugar por el que sube Inés.", ["¿Avanza un hecho o muestra un lugar?", "La escalera es espacio.", "El conflicto es otro.", "No es opinión."]),
      tx("desafio", "Reescribí en primera persona: «Inés vio una luz extra».", "yo vi una luz extra", "En primera persona el narrador dice «yo vi».", ["Cambiá el sujeto.", "El verbo pasa a primera.", "No dejes «Inés» como sujeto.", "Yo + verbo."]),
      mc("desafio", "¿Cuál oración es descripción y no acción?", ["Inés subió la escalera", "El cuaderno estaba húmedo y olía a sal", "El abuelo habló", "Ella escribió un nombre"], "El cuaderno estaba húmedo y olía a sal", "Describe un estado y una cualidad.", ["Buscá un verbo de estado.", "Las otras avanzan hechos.", "Oler y estar pintan.", "La descripción no mueve la trama."]),
      tx("desafio", "Explicá por qué el conflicto no es «Inés sube la escalera».", "subir es una acción el conflicto es el temor del abuelo", "Subir es una acción. El conflicto es el problema: el temor a que el mar olvide los barcos.", ["Una acción no siempre es conflicto.", "Buscá el problema que inquieta.", "Relacioná con la frase del abuelo.", "El conflicto mueve la historia."]),
    ],
  },
  "LEN-07-U2-T3": {
    summary60s:
      "El texto expositivo explica un tema con definiciones, ejemplos y comparaciones. El instructivo indica cómo hacer algo: objetivo, materiales y pasos ordenados, casi siempre con verbos en infinitivo o imperativo.",
    microSteps: [
      { title: "Explicar", body: "La exposición presenta un tema, lo desarrolla y cierra. No busca convencer como la argumentación: busca hacer entender." },
      { title: "Recursos", body: "Definición: dice qué es. Ejemplo: muestra un caso. Comparación: acerca lo nuevo a lo conocido. Reformulación: lo dice de otro modo." },
      { title: "Instructivo", body: "Tiene un objetivo claro, a veces materiales, y pasos numerados. El orden importa: si invertís dos pasos, el resultado cambia." },
      { title: "Verbos y claridad", body: "En consignas e instructivos predominan infinitivos o imperativos: mezclar, cortá, anotá. Cada paso debe poder hacerse." },
    ],
    workedExamples: [
      { title: "Expositivo", body: "«La fotosíntesis es el proceso por el cual las plantas elaboran su alimento usando luz. Por ejemplo, una hoja verde transforma energía luminosa en sustancias nutritivas.» Hay definición y ejemplo." },
      { title: "Instructivo", body: "Para preparar una exposición: 1. Elegí el tema. 2. Buscá dos fuentes. 3. Armá un esquema. 4. Ensayá en voz alta. Cada paso es una acción." },
    ],
    typicalErrors: [
      "Confundir exposición con opinión.",
      "Escribir un instructivo sin orden o sin verbos de acción.",
      "Dar un ejemplo que no ilustra la definición.",
      "Mezclar materiales y pasos en un solo bloque confuso.",
    ],
    cheatSheet: "Expositivo: definir · explicar · ejemplificar. Instructivo: objetivo · materiales · pasos numerados · verbos de acción.",
    studyTogether: "Pedile que convierta «cómo preparar el mate» en cuatro pasos numerados con verbos claros.",
    preview: "Vista previa: un instructivo se reconoce por los pasos ordenados y los verbos de acción.",
    items: [
      mc("base", "El texto expositivo busca sobre todo…", ["Contar una aventura", "Explicar un tema", "Dar una orden de cocina", "Expresar un sentimiento íntimo"], "Explicar un tema", "La exposición hace entender.", ["¿Narra o explica?", "No es un cuento.", "La cocina sería instructivo.", "El objetivo es comprender."]),
      tx("base", "Nombrá tres partes posibles de un instructivo.", "objetivo materiales pasos", "Objetivo, materiales y pasos.", ["¿Qué se quiere lograr?", "¿Qué se necesita?", "¿Qué se hace?", "Tres partes."]),
      mc("base", "«Por ejemplo» introduce…", ["Una tesis", "Un caso que ilustra", "Un saludo", "Un conflicto"], "Un caso que ilustra", "El ejemplo concreta la idea.", ["¿General o particular?", "Sirve para aclarar.", "No es un saludo.", "Ilustra."]),
      tx("base", "Escribí un verbo típico de instructivo.", "mezclar", "Infinitivo o imperativo: mezclar, cortá, anotá.", ["Pensá en una receta.", "Es un verbo de acción.", "Puede ir en infinitivo.", "Una palabra alcanza."]),
      mc("estandar", "«La cohesión es la relación entre las partes de un texto». Esto es…", ["Un ejemplo", "Una definición", "Una orden", "Un diálogo"], "Una definición", "Dice qué es el término.", ["¿Explica el significado?", "No da un caso.", "No ordena.", "Define."]),
      tx("estandar", "Ordená: servir / calentar el agua / cebar.", "calentar el agua cebar servir", "Primero se calienta, después se ceba y al final se sirve.", ["¿Qué va antes de cebar?", "El agua tiene que estar lista.", "Servir es el final.", "Tres pasos."]),
      mc("estandar", "¿Cuál fragmento es expositivo?", ["—¿Venís? —preguntó Ana.", "El río Colorado nace en la cordillera y recorre varias provincias.", "¡Qué lindo día!", "Comprá pan."], "El río Colorado nace en la cordillera y recorre varias provincias.", "Informa y explica un hecho geográfico.", ["Descartá diálogo y orden.", "Buscá información.", "No es una exclamación.", "Explica un tema."]),
      tx("estandar", "Reformulá: «La fotosíntesis elabora alimento».", "las plantas fabrican su comida", "Reformular es decir lo mismo con otras palabras.", ["No cambies el sentido.", "Usá un verbo más cotidiano.", "Mantené la idea de alimento.", "Otra formulación."]),
      mc("desafio", "Si un instructivo dice «horneá» antes de «amasá», el problema es de…", ["Rima", "Orden de los pasos", "Narrador", "Rima consonante"], "Orden de los pasos", "El orden altera el resultado.", ["¿El problema es estético?", "Pensá en la secuencia.", "No hay narrador.", "Los pasos están invertidos."]),
      tx("desafio", "Escribí una definición breve de «paratexto».", "elementos que rodean el texto como título e imágenes", "El paratexto son los elementos que acompañan al texto y orientan la lectura.", ["No des solo un ejemplo.", "Decí qué es.", "Podés mencionar título.", "Una oración."]),
      mc("desafio", "¿Cuál consigna es más clara?", ["Hacé lo del texto", "Leé el párrafo 2 y subrayá dos causas", "Bueno, eso", "Mirá"], "Leé el párrafo 2 y subrayá dos causas", "Indica acción, lugar y cantidad.", ["Buscá verbo y objeto.", "Las otras son vagas.", "Tiene un número.", "Se puede cumplir."]),
      tx("desafio", "Convertí en paso de instructivo: «sería bueno buscar dos fuentes».", "buscá dos fuentes", "El instructivo usa verbo de acción directo.", ["Sacá la fórmula vaga.", "Usá imperativo o infinitivo.", "Conservá la cantidad.", "Un paso claro."]),
    ],
  },
  "LEN-07-U2-T4": {
    summary60s:
      "La carta y el correo tienen destinatario, propósito y registro. La formal lleva lugar y fecha, saludo, cuerpo y despedida. El correo suma asunto. El tono cambia si le escribís a un amigo o a la dirección.",
    microSteps: [
      { title: "Partes de la carta", body: "Lugar y fecha, destinatario, saludo, cuerpo, despedida y firma. En la formal, el saludo y el cierre son más cuidados." },
      { title: "Correo", body: "El asunto anticipa el tema. El cuerpo va al grano. La firma identifica. No uses el mismo tono en un mail a un docente que en un chat." },
      { title: "Registro", body: "Informal: «Hola, ¿me pasás la tarea?». Formal: «Buenos días. Solicito, si es posible, el material de la clase del martes»." },
      { title: "Textos breves", body: "Nota, aviso y mensaje: una idea clara, destinatario visible y datos necesarios. Lo breve no significa incompleto." },
    ],
    workedExamples: [
      { title: "Carta formal", body: "Santa Rosa, 4 de abril. Sra. directora: Me dirijo a usted para solicitar autorización para usar la biblioteca el jueves. Saludo a usted atentamente. Martina López, 1.º A." },
      { title: "Asunto de correo", body: "Asunto poco claro: «Hola». Asunto útil: «Consulta sobre la prueba de Lengua del viernes»." },
    ],
    typicalErrors: [
      "Usar registro informal en una carta a una autoridad.",
      "Olvidar fecha, destinatario o firma.",
      "Poner un asunto vacío o genérico.",
      "Mezclar varios pedidos sin orden.",
    ],
    cheatSheet: "Carta: lugar/fecha · destinatario · saludo · cuerpo · despedida · firma. Correo: asunto claro. Registro según destinatario.",
    studyTogether: "Pedile que escriba el mismo pedido a un amigo y a la preceptora, y que compare el tono.",
    preview: "Vista previa: el asunto del correo debe anticipar el tema del mensaje.",
    items: [
      mc("base", "En una carta formal, el saludo suele ser…", ["«Qué onda»", "«De mi consideración» o «Estimada directora»", "Solo un emoji", "«Chau»"], "«De mi consideración» o «Estimada directora»", "El registro formal usa fórmulas de cortesía.", ["Pensá en destinatario institucional.", "Descartá lo coloquial.", "No es la despedida.", "Fórmula de respeto."]),
      tx("base", "Nombrá cuatro partes de una carta.", "lugar fecha saludo cuerpo despedida firma", "Lugar y fecha, saludo, cuerpo, despedida y firma.", ["Arriba suele ir la fecha.", "Después el saludo.", "El pedido va en el cuerpo.", "Al final, cierre y firma."]),
      mc("base", "El asunto de un correo sirve para…", ["Decorarlo", "Anticipar el tema", "Reemplazar la firma", "Poner la fecha"], "Anticipar el tema", "Quien recibe sabe de qué se trata antes de abrir.", ["¿Qué lee primero el destinatario?", "No es la firma.", "Orienta.", "Resume el tema."]),
      tx("base", "¿Qué cambia si el destinatario es un amigo o la dirección?", "el registro o el tono", "Cambia el registro: más coloquial o más formal.", ["No cambia el idioma necesariamente.", "Cambia el trato.", "Pensá en vos o usted.", "El tono se adecua."]),
      mc("estandar", "¿Cuál asunto es más adecuado?", ["Hola", "Consulta por la fecha de la prueba de Lengua", "Cosas", "asdf"], "Consulta por la fecha de la prueba de Lengua", "Anticipa el tema con precisión.", ["Descartá lo vacío.", "Tiene que informar.", "Menciona el tema.", "Es específico."]),
      tx("estandar", "Pasá a registro formal: «Che, ¿me das el programa?»", "solicito el programa por favor", "En formal: pedido cortés, sin muletillas.", ["Sacá «che».", "Usá un verbo de pedido.", "Nombrá el objeto.", "Podés sumar cortesía."]),
      mc("estandar", "La firma en una carta escolar sirve para…", ["Adornar", "Identificar a quien escribe", "Poner el clima", "Cerrar el sobre"], "Identificar a quien escribe", "Dice quién envía el mensaje.", ["¿Para qué se firma?", "El destinatario necesita saber quién es.", "No es decoración.", "Identifica."]),
      tx("estandar", "Escribí una despedida formal breve.", "saludo atentamente", "«Saludo a usted atentamente» o «Atentamente».", ["No uses «besos» en formal.", "Una fórmula de cierre.", "Registro cuidado.", "Pocas palabras."]),
      mc("desafio", "Un mail a un docente dice: «q onda pasame la nota». El problema principal es…", ["Falta de emojis", "Registro inadecuado para el destinatario", "Demasiada formalidad", "Uso de asunto"], "Registro inadecuado para el destinatario", "El tono coloquial no se ajusta a esa relación.", ["¿A quién se dirige?", "El problema no es la falta de emoji.", "No es demasiado formal.", "El trato no corresponde."]),
      tx("desafio", "Redactá el cuerpo de un pedido formal: necesitás faltar el viernes por un turno médico.", "solicito autorización para ausentarme el viernes por un turno médico", "Debe incluir el pedido, el día y el motivo, en registro formal.", ["Decí qué pedís.", "Indicá el día.", "Mencioná el motivo.", "Sin tono de chat."]),
      mc("desafio", "¿Cuál nota está completa?", ["«No voy»", "«Mañana no asisto a clase por un turno médico. Lucía, 1.º B»", "«Después te cuento»", "«Ok»"], "«Mañana no asisto a clase por un turno médico. Lucía, 1.º B»", "Tiene hecho, motivo e identificación.", ["Buscá datos necesarios.", "«No voy» no alcanza.", "Falta destinatario implícito pero hay firma.", "La nota clara se entiende sola."]),
      tx("desafio", "Explicá por qué «Hola» no es un buen asunto.", "no anticipa el tema del mensaje", "No dice de qué trata el correo.", ["Pensá en quien recibe muchos mails.", "El asunto debe orientar.", "Hola es saludo, no tema.", "Falta información."]),
    ],
  },
  "LEN-07-U2-T5": {
    summary60s:
      "La noticia informa un hecho de interés con las preguntas qué, quién, cuándo, dónde, cómo y por qué. Suele ir de lo más importante a lo menos importante. La crónica breve cuenta el hecho en orden temporal. Hay que separar hechos de opiniones.",
    microSteps: [
      { title: "Las preguntas", body: "Una noticia responde qué pasó, quiénes intervinieron, cuándo, dónde, cómo y, si se sabe, por qué." },
      { title: "Partes", body: "Titular: anuncia. Copete o bajada: resume. Cuerpo: desarrolla. A veces hay epígrafe de foto." },
      { title: "Pirámide invertida", body: "Lo más importante va primero. Después se agregan detalles. Así se puede cortar el final sin perder el hecho central." },
      { title: "Hecho y opinión", body: "«Reabrió la biblioteca» es un hecho. «Es la mejor noticia del año» es una opinión. En la noticia predomina el hecho." },
    ],
    workedExamples: [
      { title: "Leer una noticia", body: `${NOTICIA} Qué: reabrió la biblioteca. Dónde: barrio Norte, Santa Rosa. Cuándo: ayer / 12 de marzo. Quién: comisión vecinal. Detalle: 400 libros.` },
      { title: "Crónica", body: "A las 9 abrieron la puerta. Después entraron los primeros lectores. Al mediodía, la sala ya estaba llena. La crónica sigue el tiempo." },
    ],
    typicalErrors: [
      "Titular con opinión en lugar del hecho.",
      "Omitir cuándo o dónde.",
      "Mezclar crónica y noticia sin criterio de orden.",
      "Presentar un juicio como si fuera un dato.",
    ],
    cheatSheet: "Noticia: qué · quién · cuándo · dónde · cómo · por qué. Titular · copete · cuerpo. Primero lo importante. Hecho ≠ opinión.",
    studyTogether: "Lean una noticia breve y completen juntos las seis preguntas.",
    preview: "Vista previa: en la noticia, lo más importante suele ir al comienzo.",
    items: [
      mc("base", `${NOTICIA} ¿Qué pasó?`, ["Se cerró la biblioteca", "Reabrió la biblioteca", "Se incendió el techo", "Empezó un torneo"], "Reabrió la biblioteca", "El hecho central es la reapertura.", ["Leé el título.", "No es un cierre.", "El techo se renovó.", "El hecho está anunciado."]),
      tx("base", "Nombrá las seis preguntas de la noticia.", "qué quién cuándo dónde cómo por qué", "Qué, quién, cuándo, dónde, cómo y por qué.", ["Empieza por el hecho.", "Después las personas.", "Tiempo y lugar.", "Modo y causa."]),
      mc("base", "El copete o bajada sirve para…", ["Firmar", "Resumir lo central", "Poner la publicidad", "Cerrar el diario"], "Resumir lo central", "Amplía el titular con el dato principal.", ["Va debajo del título.", "No es la firma.", "Resume.", "Orienta la lectura."]),
      tx("base", `${NOTICIA} ¿Dónde ocurrió?`, "santa rosa barrio norte", "En Santa Rosa, biblioteca del barrio Norte.", ["Buscá el lugar.", "Hay ciudad y barrio.", "Está al inicio.", "Dos datos de lugar."]),
      mc("estandar", "«Es la mejor noticia del año» es…", ["Un hecho verificable", "Una opinión", "Un copete obligatorio", "Una fecha"], "Una opinión", "Es un juicio, no un dato comprobable tal cual.", ["¿Se puede verificar como hecho?", "Hay valoración.", "No es fecha.", "Opinión."]),
      tx("estandar", `${NOTICIA} Escribí un titular informativo.`, "reabre la biblioteca del barrio norte", "Un titular informativo nombra el hecho sin opinar.", ["Usá el hecho.", "Evitá juicios.", "Puede incluir el lugar.", "Una línea."]),
      mc("estandar", "La pirámide invertida ordena…", ["De lo menos a lo más importante", "De lo más importante a los detalles", "Por rima", "Por orden alfabético"], "De lo más importante a los detalles", "Primero el hecho central.", ["¿Qué va primero?", "Los detalles después.", "No es rima.", "Orden de importancia."]),
      tx("estandar", "¿En qué se diferencia una crónica breve de una noticia?", "la crónica sigue el orden temporal", "La crónica suele contar en orden temporal; la noticia prioriza lo importante.", ["Pensá en el tiempo.", "La noticia no siempre sigue el reloj.", "La crónica recorre el hecho.", "Orden distinto."]),
      mc("desafio", `${NOTICIA} ¿Cuál dato responde «quién»?`, ["12 de marzo", "La comisión vecinal", "400 libros", "Barrio Norte"], "La comisión vecinal", "Es el actor que informa y gestiona.", ["Buscá personas o grupos.", "La fecha es cuándo.", "Los libros son detalle.", "El barrio es dónde."]),
      tx("desafio", "Convertí en hecho: «Fue un día hermoso porque reabrió la biblioteca».", "reabrió la biblioteca", "El hecho es la reapertura; «hermoso» es valoración.", ["Sacá el juicio.", "Dejá lo verificable.", "El hecho central.", "Sin adjetivo de opinión."]),
      mc("desafio", "Si cortás el último párrafo de una noticia bien armada, ¿qué debería conservarse?", ["Solo la opinión", "El hecho central", "Nada", "Únicamente el epígrafe"], "El hecho central", "Por la pirámide invertida, lo esencial ya está arriba.", ["Pensá en el orden.", "Lo importante va primero.", "No se pierde el hecho.", "El inicio sostiene la noticia."]),
      tx("desafio", "Escribí el inicio de una crónica: la biblioteca abrió a las 9 y a las 10 llegó el primer grupo.", "a las 9 abrió la biblioteca y a las 10 llegó el primer grupo", "La crónica ordena por tiempo.", ["Usá marcas horarias.", "Primero lo que pasó antes.", "Después lo siguiente.", "Orden temporal."]),
    ],
  },
  "LEN-07-U3-T1": {
    summary60s:
      "Los géneros literarios se agrupan en narrativo, lírico y dramático. El mito explica orígenes con dioses o fuerzas sagradas. La leyenda se ancla en un lugar y una comunidad. El cuento es breve, con pocos personajes y un conflicto concentrado.",
    microSteps: [
      { title: "Tres grandes géneros", body: "Narrativo: cuenta hechos (cuento, novela, mito, leyenda). Lírico: expresa una voz y una emoción (poema). Dramático: está escrito para ser representado (obra de teatro)." },
      { title: "Mito", body: "Suele explicar el origen del mundo, de un fenómeno o de una costumbre. Hay dioses, héroes o seres extraordinarios. No se lee como noticia: se lee como relato simbólico." },
      { title: "Leyenda", body: "Se transmite de boca en boca. Nombra un lugar reconocible y una comunidad. Mezcla un núcleo posible con elementos maravillosos." },
      { title: "Cuento", body: "Es breve. Hay pocos personajes y un conflicto. El final suele concentrar el efecto. Puede ser tradicional o de autor." },
    ],
    workedExamples: [
      { title: "Mito y leyenda", body: "Un mito puede explicar por qué existe la noche. Una leyenda puede contar que en un puente de un pueblo aparece una luz cada aniversario. El mito apunta al origen; la leyenda, a un lugar y una memoria colectiva." },
      { title: "Cuento", body: `${CUENTO_FARO} Es un cuento: pocos personajes, un conflicto concentrado y un final que cierra el efecto.` },
    ],
    typicalErrors: [
      "Decir que mito y leyenda son lo mismo.",
      "Leer un mito como si fuera un texto científico.",
      "Clasificar un poema como cuento porque «cuenta algo».",
      "Olvidar que el teatro pertenece al género dramático aunque se lea.",
    ],
    cheatSheet: "Narrativo · lírico · dramático. Mito: origen y lo sagrado. Leyenda: lugar y comunidad. Cuento: breve + conflicto.",
    studyTogether: "Pedile tres ejemplos: un mito conocido, una leyenda de su zona y un cuento. Que diga en qué se diferencian.",
    preview: "Vista previa: la leyenda se ancla en un lugar; el mito suele explicar un origen.",
    items: [
      mc("base", "Un poema pertenece sobre todo al género…", ["Narrativo", "Lírico", "Dramático", "Periodístico"], "Lírico", "La poesía es el género lírico.", ["¿Cuenta hechos o expresa una voz?", "No es teatro.", "No es noticia.", "Lírico."]),
      tx("base", "Nombrá los tres grandes géneros literarios.", "narrativo lírico dramático", "Narrativo, lírico y dramático.", ["Uno cuenta.", "Otro expresa.", "El tercero se representa.", "Tres nombres."]),
      mc("base", "La leyenda se caracteriza porque…", ["Siempre es científica", "Se ancla en un lugar y una comunidad", "No tiene personajes", "Es una noticia"], "Se ancla en un lugar y una comunidad", "Lugar y transmisión oral son rasgos típicos.", ["¿Es un paper?", "Pensá en un pueblo o un río.", "Tiene personajes.", "No es periodismo."]),
      tx("base", "¿Qué suele explicar un mito?", "un origen o un sentido del mundo", "Orígenes, fenómenos o costumbres, en clave simbólica.", ["No es una noticia.", "Pensá en el comienzo de algo.", "Puede haber dioses.", "Origen o sentido."]),
      mc("estandar", `${CUENTO_FARO} ¿Por qué es un cuento y no una novela?`, ["Porque es breve y concentra un conflicto", "Porque tiene capítulos", "Porque es una obra de teatro", "Porque es un mito griego"], "Porque es breve y concentra un conflicto", "Brevedad y unidad de efecto.", ["Mirá la extensión.", "No hay capítulos.", "No está en parlamentos.", "Es relato breve."]),
      tx("estandar", "Diferenciá mito y leyenda en una oración.", "el mito explica orígenes la leyenda se ancla en un lugar", "El mito apunta al origen; la leyenda, a un lugar y una comunidad.", ["Uno explica el comienzo.", "La otra nombra un sitio.", "No son sinónimos.", "Dos rasgos."]),
      mc("estandar", "Una obra escrita en parlamentos y didascalias es…", ["Cuento", "Poema", "Teatro", "Noticia"], "Teatro", "El género dramático se organiza en parlamentos.", ["¿Hay narrador o personajes que hablan?", "No es lírica.", "No es periodismo.", "Dramático."]),
      tx("estandar", "¿Por qué un mito no se corrige como si fuera una noticia falsa?", "porque es un relato simbólico no un informe", "El mito no pretende informar un hecho periodístico: construye un sentido.", ["Pensá en el propósito.", "No responde a las 6 preguntas.", "Es simbólico.", "Otro pacto de lectura."]),
      mc("desafio", "«En el cerro de mi pueblo, cada invierno se oye un galope sin jinete». Esto se parece más a…", ["Una definición", "Una leyenda", "Un instructivo", "Una ecuación"], "Una leyenda", "Lugar, comunidad y hecho maravilloso.", ["Hay un lugar.", "Hay algo inexplicable.", "No da pasos.", "Tradición oral."]),
      tx("desafio", "Clasificá: «Prometeo entrega el fuego a los hombres».", "mito", "Es un mito: origen de un bien cultural y seres extraordinarios.", ["¿Explica un origen?", "Hay un héroe o titán.", "No es noticia.", "Género y tipo."]),
      mc("desafio", "Si un texto cuenta hechos, tiene narrador y conflicto, predomina…", ["Lo lírico", "Lo narrativo", "Lo dramático puro", "Lo instructivo"], "Lo narrativo", "Contar hechos es propio de la narración.", ["¿Hay historia?", "No es solo emoción.", "Si hay narrador, no es teatro puro.", "Narrativo."]),
      tx("desafio", "Explicá por qué un cuento puede incluir un mito sin ser él mismo un mito.", "puede mencionar un mito dentro de una historia breve de autor", "El cuento es la forma; el mito puede ser el tema o un relato intercalado.", ["Separá forma y tema.", "El cuento es breve.", "El mito es un tipo de relato.", "Puede aparecer adentro."]),
    ],
  },
  "LEN-07-U3-T2": {
    summary60s:
      "El poema se organiza en versos y estrofas. El ritmo nace de acentos y pausas. La rima puede ser asonante o consonante. Comparación, metáfora e imágenes sensoriales construyen sentido. Leerlo en voz alta ayuda a oírlo.",
    microSteps: [
      { title: "Verso y estrofa", body: "El verso es cada línea. La estrofa es un grupo de versos. El poema no se lee igual que un párrafo en prosa." },
      { title: "Ritmo y rima", body: "El ritmo se oye. Rima consonante: coinciden vocales y consonantes desde la vocal tónica (harina / orilla no; harina / cocina sí). Asonante: coinciden solo las vocales (patio / manto)." },
      { title: "Recursos", body: "Comparación: usa como, parece o similar. Metáfora: identifica sin nexo. Imagen sensorial: hace ver, oír o tocar." },
      { title: "Lectura", body: "Leé respetando pausas de verso, no solo el punto. El tono cambia el sentido." },
    ],
    workedExamples: [
      { title: "Leer un poema", body: `${POEMA} Hay cuatro versos. «Como un mantel de harina» es comparación. «El perro sueña» personifica. Harina / orilla no riman; se puede trabajar el ritmo igual.` },
      { title: "Metáfora", body: "«La siesta es un mantel» sería metáfora. En el poema aparece con «como», así que es comparación." },
    ],
    typicalErrors: [
      "Creer que sin rima no hay poesía.",
      "Confundir comparación y metáfora.",
      "Leer el poema como si fuera prosa, sin pausas de verso.",
      "Buscar solo el «mensaje» y no mirar cómo está dicho.",
    ],
    cheatSheet: "Verso · estrofa. Rima consonante: vocales y consonantes. Asonante: solo vocales. Comparación: con nexo. Metáfora: sin nexo.",
    studyTogether: "Lean el poema en voz alta dos veces: una apurada y otra marcando cada verso. Preguntá qué cambió.",
    preview: "Vista previa: si aparece «como», suele ser comparación; si no hay nexo, puede ser metáfora.",
    items: [
      mc("base", "Cada línea de un poema se llama…", ["Párrafo", "Verso", "Capítulo", "Titular"], "Verso", "La línea poética es el verso.", ["No es prosa.", "Unidad mínima visible.", "No es capítulo.", "Verso."]),
      tx("base", "¿Qué es una estrofa?", "un grupo de versos", "Conjunto de versos.", ["No es un solo verso.", "Agrupa líneas.", "Como un párrafo poético.", "Grupo de versos."]),
      mc("base", `${POEMA} «Como un mantel de harina» es…`, ["Metáfora", "Comparación", "Hipérbole", "Diálogo"], "Comparación", "Aparece el nexo «como».", ["Buscá el nexo.", "No identifica de golpe.", "No exagera una cantidad.", "Hay «como»."]),
      tx("base", "¿Para qué sirve leer un poema en voz alta?", "oír ritmo pausas y tono", "Permite percibir ritmo, pausas y tono.", ["No es solo pronunciar.", "El poema se oye.", "Las pausas importan.", "Ritmo y sentido."]),
      mc("estandar", "Rima consonante significa que coinciden…", ["Solo las vocales", "Vocales y consonantes desde la tónica", "Solo la primera letra", "Nada"], "Vocales y consonantes desde la tónica", "Esa es la definición escolar habitual.", ["Asonante es solo vocales.", "Consonante es más completa.", "Desde la tónica.", "Vocales y consonantes."]),
      tx("estandar", `${POEMA} ¿Qué personificación hay?`, "el perro sueña o el río sueña", "Se atribuye una acción humana a un animal o al río.", ["Buscá un verbo humano.", "El perro o el río sueñan.", "No es una persona.", "Personificación."]),
      mc("estandar", "«La luna es un pan de plata» es…", ["Comparación", "Metáfora", "Instructivo", "Noticia"], "Metáfora", "Identifica sin nexo.", ["¿Hay «como»?", "Dice que es.", "No da pasos.", "Metáfora."]),
      tx("estandar", "Da un ejemplo breve de imagen sensorial.", "el olor a pan caliente", "Una imagen sensorial hace ver, oír, oler, gustar o tocar.", ["Elegí un sentido.", "No hace falta un poema entero.", "Que se pueda percibir.", "Una imagen."]),
      mc("desafio", "Patio / manto riman de forma…", ["Consonante", "Asonante", "No riman", "Solo visual"], "Asonante", "Coinciden las vocales a-o.", ["Mirá las vocales.", "Las consonantes cambian.", "A-o / a-o.", "Asonante."]),
      tx("desafio", "Pasá a metáfora: «la siesta cae como un mantel».", "la siesta es un mantel", "Sin nexo, la identificación es metáfora.", ["Sacá el «como».", "Usá el verbo ser.", "Mantené las dos ideas.", "Metáfora."]),
      mc("desafio", `${POEMA} ¿Cuál lectura respeta mejor el poema?`, ["Leerlo todo seguido sin pausas", "Marcar una pausa al final de cada verso", "Saltear los versos pares", "Leer solo la última palabra"], "Marcar una pausa al final de cada verso", "El verso organiza el ritmo.", ["El corte de línea importa.", "No es prosa.", "No se saltean versos.", "Pausa de verso."]),
      tx("desafio", "Explicá por qué un poema sin rima puede seguir siendo poema.", "porque el ritmo la imagen y la voz también construyen poesía", "La rima es un recurso, no el único.", ["Pensá en verso libre.", "El ritmo no depende solo de la rima.", "Hay imágenes.", "La rima no es obligatoria."]),
    ],
  },
  "LEN-07-U4-T1": {
    summary60s:
      "Las palabras se clasifican según su función: sustantivo, adjetivo, verbo, adverbio, pronombre, artículo, preposición y conjunción. La oración simple tiene sujeto y predicado. El sujeto puede estar tácito. Sujeto y verbo concuerdan.",
    microSteps: [
      { title: "Clases", body: "Sustantivo nombra. Adjetivo califica. Verbo indica acción, estado o proceso. Adverbio modifica verbo, adjetivo u otro adverbio. Pronombre reemplaza. Artículo presenta. Preposición relaciona. Conjunción une." },
      { title: "Sujeto y predicado", body: "El sujeto es de quién se habla. El predicado dice algo de ese sujeto. En «Inés subió», Inés es sujeto y «subió» es predicado." },
      { title: "Tácito", body: "Si el verbo está en primera persona, el sujeto puede no escribirse: «Subí la escalera» tiene sujeto tácito «yo»." },
      { title: "Concordancia", body: "El verbo concuerda con el núcleo del sujeto: «La biblioteca reabrió», no «reabriron»." },
    ],
    workedExamples: [
      { title: "Análisis", body: "«El abuelo anotaba nombres». Sujeto: el abuelo. Núcleo: abuelo. Predicado: anotaba nombres. Verbo: anotaba." },
      { title: "Clases", body: "«Esa luz extra». Esa: determinante/artículo o demostrativo según el enfoque escolar. Luz: sustantivo. Extra: adjetivo." },
    ],
    typicalErrors: [
      "Marcar como sujeto cualquier sustantivo de la oración.",
      "Olvidar el sujeto tácito.",
      "Confundir adjetivo y adverbio.",
      "Hacer concordar el verbo con un complemento y no con el sujeto.",
    ],
    cheatSheet: "Sustantivo nombra · adjetivo califica · verbo predica. Sujeto + predicado. Tácito: no está escrito. Concordancia: sujeto y verbo.",
    studyTogether: "Escribí «Los chicos leen cuentos» y pedile sujeto, predicado y clase de cada palabra principal.",
    preview: "Vista previa: en «Subí al faro», el sujeto tácito es «yo».",
    items: [
      mc("base", "«Biblioteca» es…", ["Verbo", "Sustantivo", "Adverbio", "Preposición"], "Sustantivo", "Nombra una cosa o institución.", ["¿Nombra o indica acción?", "No modifica un verbo.", "Es un nombre.", "Sustantivo."]),
      tx("base", "¿Qué es el sujeto de una oración?", "de quién se dice algo", "Es aquello de lo que se habla o predica.", ["No es cualquier nombre.", "Se relaciona con el verbo.", "Preguntá quién o qué.", "De quién se habla."]),
      mc("base", "En «Inés subió», el predicado es…", ["Inés", "subió", "la escalera siempre", "nada"], "subió", "El predicado dice algo del sujeto.", ["El sujeto es Inés.", "Lo que se dice de ella.", "El verbo está en el predicado.", "subió."]),
      tx("base", "¿Qué clase de palabra es «rápidamente»?", "adverbio", "Modifica al verbo: indica modo.", ["No nombra un objeto.", "Termina en -mente.", "Modifica la acción.", "Adverbio."]),
      mc("estandar", "«Subí la escalera». El sujeto es…", ["la escalera", "tácito: yo", "subí", "no hay sujeto"], "tácito: yo", "El verbo en primera indica el sujeto no escrito.", ["¿Quién subió?", "No está escrito.", "La escalera es objeto.", "Yo."]),
      tx("estandar", "Marcá el núcleo del sujeto: «La última luz del faro brillaba».", "luz", "El núcleo es el sustantivo luz.", ["Sacá los modificadores.", "No es faro.", "El artículo no es núcleo.", "Luz."]),
      mc("estandar", "¿Cuál oración concuerda?", ["Los alumnos lee", "Los alumnos leen", "Los alumnos leyendo", "Los alumnos lectura"], "Los alumnos leen", "Plural con plural.", ["Mirá número.", "El sujeto es plural.", "El verbo también.", "leen."]),
      tx("estandar", "Clasificá «y» en «Inés y su abuelo».", "conjunción", "Une dos núcleos.", ["No nombra.", "Une.", "No es preposición.", "Conjunción."]),
      mc("desafio", "En «Ayer llegó temprano», «ayer» y «temprano» son…", ["Sustantivos", "Adverbios", "Verbos", "Artículos"], "Adverbios", "Indican tiempo.", ["¿Nombran cosas?", "Modifican al verbo.", "No son artículos.", "Adverbios."]),
      tx("desafio", "Separá sujeto y predicado: «El cuaderno húmedo estaba sobre la mesa».", "sujeto el cuaderno húmedo predicado estaba sobre la mesa", "Sujeto: el cuaderno húmedo. Predicado: estaba sobre la mesa.", ["Preguntá qué estaba.", "El verbo parte el análisis.", "Lo de la izquierda suele ser sujeto.", "Dos bloques."]),
      mc("desafio", "¿Cuál palabra es adjetivo?", ["correr", "húmedo", "ayer", "de"], "húmedo", "Califica al sustantivo.", ["No es verbo.", "No es adverbio.", "No es preposición.", "Califica."]),
      tx("desafio", "Explicá por qué «faro» no es el sujeto en «Inés miró el faro».", "el sujeto es Inés faro es objeto", "Quien mira es Inés. El faro es lo mirado.", ["Preguntá quién miró.", "El faro recibe la acción.", "No concuerda como sujeto.", "Inés es sujeto."]),
    ],
  },
  "LEN-07-U4-T2": {
    summary60s:
      "El verbo marca persona, número, tiempo y modo. En el relato, el pretérito perfecto simple hace avanzar los hechos y el imperfecto describe o muestra acciones habituales. La cohesión une el texto con pronombres, sinónimos y conectores. La tilde distingue agudas, graves y esdrújulas. El español tiene variedades y registros.",
    microSteps: [
      { title: "El verbo", body: "Cantá: segunda persona, singular, presente, modo imperativo, o según el contexto. Identificar la forma ayuda a no mezclar tiempos." },
      { title: "Perfecto e imperfecto", body: "«Subió, encontró, escribió»: avanzan. «El faro se apagaba, el cuaderno estaba húmedo»: marco o hábito." },
      { title: "Cohesión y tilde", body: "«Inés… ella» evita repetir. «Después, entonces» ordenan. Agudas llevan tilde si terminan en n, s o vocal. Graves, si no terminan así. Esdrújulas, siempre." },
      { title: "Variedades", body: "En Argentina usamos voseo: «vos tenés». Eso no es un error: es una variedad. El registro formal pide otras elecciones, no burlarse de una variedad." },
    ],
    workedExamples: [
      { title: "Tiempos en el cuento", body: `${CUENTO_FARO} «Se apagaba» es imperfecto: costumbre. «Vio», «subió», «encontró» son perfectos: hechos que avanzan.` },
      { title: "Tilde", body: "Canción: aguda terminada en n, lleva tilde. Árbol: grave terminada en l, lleva tilde. Lápiz: grave terminada en z, lleva tilde. Pájaro: esdrújula, siempre." },
    ],
    typicalErrors: [
      "Usar imperfecto para todos los hechos que avanzan.",
      "Poner tilde a todas las palabras largas.",
      "Creer que el voseo es incorrecto en cualquier situación.",
      "Repetir el mismo sustantivo sin necesidad y perder cohesión.",
    ],
    cheatSheet: "Perfecto simple: avanza. Imperfecto: marco o hábito. Agudas n/s/vocal. Graves: al revés. Esdrújulas: siempre. Voseo: variedad, no error.",
    studyTogether: "Pedile que cuente su mañana usando al menos dos perfectos y un imperfecto.",
    preview: "Vista previa: «corría» suele marcar marco o hábito; «corrió», un hecho puntual.",
    items: [
      mc("base", "«Escribió» está en…", ["Presente", "Pretérito perfecto simple", "Futuro", "Imperativo"], "Pretérito perfecto simple", "Acción terminada y puntual.", ["¿Pasado o presente?", "No es imperfecto.", "Hecho cerrado.", "Perfecto simple."]),
      tx("base", "¿Qué tiempo suele usarse para describir el marco de un relato?", "pretérito imperfecto", "El imperfecto describe o muestra hábito.", ["No es el que hace avanzar.", "Pensá en «había» o «estaba».", "Marco.", "Imperfecto."]),
      mc("base", "«Pájaro» es…", ["Aguda", "Grave", "Esdrújula", "Sobreesdrújula"], "Esdrújula", "La tónica está en la antepenúltima.", ["Contá sílabas.", "pá-ja-ro.", "Siempre lleva tilde.", "Esdrújula."]),
      tx("base", "¿El voseo es un error?", "no es una variedad", "Es una variedad del español, habitual en Argentina.", ["Pensá en «vos tenés».", "No es falta de estudio.", "Es uso regional.", "Variedad."]),
      mc("estandar", `${CUENTO_FARO} «El faro se apagaba» está en imperfecto porque…`, ["Es un hecho único que cierra", "Marca una costumbre o marco", "Es futuro", "Es una orden"], "Marca una costumbre o marco", "La costumbre del faro se presenta como marco.", ["¿Se repite?", "No es el desenlace.", "Describe la situación.", "Imperfecto."]),
      tx("estandar", "Reemplazá la repetición: «Inés subió. Inés encontró al abuelo».", "Inés subió y encontró al abuelo", "Se puede elidir el sujeto o usar un pronombre.", ["Evitá repetir Inés.", "El sujeto se mantiene.", "Una sola mención alcanza.", "Cohesión."]),
      mc("estandar", "«Canción» lleva tilde porque es…", ["Grave terminada en vocal", "Aguda terminada en n", "Esdrújula", "Grave terminada en s"], "Aguda terminada en n", "Aguda + n = tilde.", ["¿Dónde está el acento?", "Termina en n.", "La última sílaba es tónica.", "Aguda."]),
      tx("estandar", "Uní con un conector temporal: «Subió la escalera. Encontró el cuaderno».", "subió la escalera y después encontró el cuaderno", "Después, luego o entonces ordenan los hechos.", ["Los hechos van en secuencia.", "Usá después o luego.", "No cambies el orden.", "Conector temporal."]),
      mc("desafio", "¿Cuál par está bien tildado?", ["cancion / arbol", "canción / árbol", "cáncion / arbol", "cancion / árbol"], "canción / árbol", "Aguda en n y grave en l.", ["Aplicá las reglas.", "Canción termina en n.", "Árbol es grave en l.", "Las dos tildes."]),
      tx("desafio", "Pasá a registro más formal: «Vos tenés que traer el cuaderno».", "usted tiene que traer el cuaderno", "En formal escolar a una autoridad, suele usarse usted.", ["Cambiá el pronombre.", "El verbo concuerda.", "Mantené el pedido.", "Registro."]),
      mc("desafio", "En «Llegó, miró y escribió», los verbos hacen…", ["Describir un paisaje", "Avanzar la acción", "Dar una definición", "Marcar futuro"], "Avanzar la acción", "Perfectos en cadena narrativa.", ["¿Pintan o avanzan?", "Son hechos puntuales.", "La trama se mueve.", "Avance."]),
      tx("desafio", "Explicá la diferencia entre «corría» y «corrió» en un relato.", "corría marco o proceso corrió hecho puntual", "Imperfecto: proceso o marco. Perfecto: hecho cerrado que avanza.", ["Uno dura o se reitera.", "El otro ocurre y termina.", "En el cuento cumplen roles distintos.", "Marco vs avance."]),
    ],
  },
};
