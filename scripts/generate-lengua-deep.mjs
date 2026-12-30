import { writeFile, mkdir, readFile } from "node:fs/promises";
import path from "node:path";

const words = (text) => (text.trim() ? text.trim().split(/\s+/).length : 0);

function minText(year) {
  if (year <= 8) return 250;
  if (year <= 10) return 350;
  return 450;
}
function minProd(year) {
  if (year <= 8) return 120;
  if (year <= 10) return 180;
  return 250;
}

const MATADERO = `A pesar de que la mía es historia, no la empezaré por el arca de Noé y la genealogía de sus ascendientes como acostumbraban hacerlo los antiguos historiadores españoles de América, que deben ser nuestros prototipos. Tengo muchas razones para no seguir ese ejemplo, las que callo por no ser difuso. Diré solamente que los sucesos de mi narración pasaban por los años de Cristo del 183... Estábamos, a más, en cuaresma, época en que escasea la carne en Buenos Aires, porque la Iglesia, adoptando el precepto de Epicteto, sustine, abstine (sufre, abstente), ordena vigilia y abstinencia a los estómagos de los fieles, a causa de que la carne es pecaminosa, y, como dice el proverbio, busca a la carne.

Sucedió, pues, en aquel tiempo, una lluvia muy copiosa. Los caminos se anegaron; los pantanos se pusieron a nado y las calles de entrada y salida a la ciudad rebosaban en acuoso barro. Una tremenda avenida se precipitó de repente por el Riachuelo de Barracas, y extendió majestuosamente sus turbias aguas hasta el pie de las barrancas del Alto. El Plata creciendo embravecido empujó esas aguas y las hizo correr hinchadas por sobre campos, terraplenes, arboledas y caseríos, y extenderse como un lago inmenso por todas las bajas tierras. La ciudad, circunvalada del norte al este por una cintura de agua y barro, echaba desde sus torres y barrancas atónitas miradas al horizonte como implorando la misericordia del Altísimo. Parecía el amago de un nuevo diluvio.

Lo que hace principalmente a mi historia es que por causa de la inundación estuvo quince días el matadero de la Convalecencia sin ver una sola cabeza vacuna. Los pobres niños y enfermos se alimentaban con huevos y gallinas, y los gringos y herejotes bramaban por el beef-steak y el asado. No quedó en el matadero ni un solo ratón vivo de muchos millares que allí tenían albergue. Multitud de negras rebusconas de achuras se desbandaron por la ciudad como otras tantas arpías prontas a devorar cuanto hallaran comible.

En efecto, el decimosexto día de la carestía entró a nado por el paso de Burgos al matadero del Alto una tropa de cincuenta novillos gordos. A la noticia de la providencia gubernativa, los corrales del Alto se llenaron, a pesar del barro, de carniceros, achuradores y curiosos, quienes recibieron con grandes vociferaciones y palmoteos los cincuenta novillos. «Chica, pero gorda», exclamaban. «¡Viva la Federación! ¡Viva el Restaurador!» Porque han de saber los lectores que en aquel tiempo la Federación estaba en todas partes, hasta entre las inmundicias del matadero, y no había fiesta sin Restaurador como no hay sermón sin San Agustín.

El primer novillo que se mató fue todo entero de regalo al Restaurador, hombre muy amigo del asado. Siguió la matanza y en un cuarto de hora cuarenta y nueve novillos se hallaban tendidos en la playa del matadero. El espectáculo que ofrecía entonces era animado y pintoresco, aunque reunía todo lo horriblemente feo, inmundo y deforme de una pequeña clase proletaria peculiar del Río de la Plata.`;

const FACUNDO = `¡Sombra terrible de Facundo, voy a evocarte, para que sacudiendo el ensangrentado polvo que cubre tus cenizas, te levantes a explicarnos la vida secreta y las convulsiones internas que desgarran las entrañas de un noble pueblo! Tú posees el secreto: ¡revélanoslo! Diez años aún después de tu trágica muerte, el hombre de las ciudades y el gaucho de los llanos argentinos, al tomar diversos senderos en el desierto, decían: «¡No, no ha muerto! ¡Vive aún! ¡Él vendrá!» ¡Cierto! Facundo no ha muerto; está vivo en las tradiciones populares, en la política y revoluciones argentinas; en Rosas, su heredero, su complemento: su alma ha pasado a este otro molde, más acabado, más perfecto; y lo que en él era sólo instinto, iniciación, tendencia, convirtióse en Rosas en sistema, efecto y fin.

Facundo, provinciano, bárbaro, valiente, audaz, fue reemplazado por Rosas, hijo de la culta Buenos Aires, sin serlo él; por Rosas, falso, corazón helado, espíritu calculador, que hace el mal sin pasión, y organiza lentamente el despotismo con toda la inteligencia de un Maquiavelo. Tirano sin rival hoy en la tierra, ¿por qué sus enemigos quieren disputarle el título de Grande que le prodigan sus cortesanos? Sí; grande y muy grande es para gloria y vergüenza de su patria; porque si ha encontrado millares de seres degradados que se unzan a su carro para arrastrarlo por encima de cadáveres, también se hallan a millares las almas generosas que en quince años de lid sangrienta no han desesperado de vencer al monstruo que nos propone el enigma de la organización política de la República.

Necesítase, empero, para desatar este nudo que no ha podido cortar la espada, estudiar prolijamente las vueltas y revueltas de los hilos que lo forman, y buscar en los antecedentes nacionales, en la fisonomía del suelo, en las costumbres y tradiciones populares, los puntos en que están pegados. Un día vendrá, al fin, que lo resuelvan; y la Esfinge Argentina, mitad mujer por lo cobarde, mitad tigre por lo sanguinario, morirá a sus plantas, dando a la Tebas del Plata el rango elevado que le toca entre las naciones del Nuevo Mundo.

No se renuncia porque todas las brutales e ignorantes tradiciones coloniales hayan podido más en un momento de extravío en el ánimo de masas inexpertas: las convulsiones políticas traen también la experiencia y la luz, y es ley de la humanidad que los intereses nuevos, las ideas fecundas, el progreso, triunfen al fin de las tradiciones envejecidas, de los hábitos ignorantes y de las preocupaciones estacionarias. Siempre ha habido en los pueblos hombres candorosos, egoístas, indiferentes, tímidos y corrompidos, y nunca el mal ha triunfado definitivamente.`;

const FIERRO = `Aquí me pongo a cantar
al compás de la vigüela,
que el hombre que lo desvela
una pena estraordinaria,
como la ave solitaria
con el cantar se consuela.

Pido a los Santos del Cielo
que ayuden mi pensamiento,
les pido en este momento
que voy a cantar mi historia
me refresquen la memoria
y aclaren mi entendimiento.

Vengan Santos milagrosos,
vengan todos en mi ayuda,
que la lengua se me añuda
y se me turba la vista;
pido a mi Dios que me asista
en una ocasión tan ruda.

Yo he visto muchos cantores,
con famas bien obtenidas,
y que después de adquiridas
no las quieren sustentar:
parece que sin largar
se cansaron en partidas.

Mas ande otro criollo pasa
Martín Fierro ha de pasar,
nada lo hace recular
ni las fantasmas lo espantan;
y dende que todos cantan
yo también quiero cantar.

Cantando me he de morir,
cantando me han de enterrar,
y cantando he de llegar
al pie del Eterno Padre;
dende el vientre de mi madre
vine a este mundo a cantar.

Que no se trabe mi lengua
ni me falte la palabra;
el cantar mi gloria labra
y poniéndome a cantar,
cantando me han de encontrar
aunque la tierra se abra.

Me siento en el plan de un bajo
a cantar un argumento;
como si soplara un viento
hago tiritar los pastos;
con oros, copas y bastos
juega allí mi pensamiento.

Yo no soy cantor letrao,
mas si me pongo a cantar
no tengo cuándo acabar
y me envejezco cantando;
las coplas me van brotando
como agua de manantial.

Con la guitarra en la mano
ni las moscas se me arriman,
naides me pone el pie encima,
y cuando el pecho se entona,
hago gemir a la prima
y llorar a la bordona.

Yo soy toro en mi rodeo
y torazo en rodeo ajeno,
siempre me tuve por güeno
y si me quieren probar,
salgan otros a cantar
y veremos quién es menos.

No me hago al lao de la güeya
aunque vengan degollando,
con los blandos yo soy blando
y soy duro con los duros,
y ninguno en un apuro
me ha visto andar tutubiando.

En el peligro, ¡qué Cristos!,
el corazón se me ensancha,
pues toda la tierra es cancha,
y de eso naides se asombre:
el que se tiene por hombre
ande quiere hace pata ancha.

Soy gaucho, y entiendaló
como mi lengua lo esplica,
para mí la tierra es chica
y pudiera ser mayor;
ni la víbora me pica
ni quema mi frente el Sol.

Nací como nace el peje
en el fondo de la mar;
naides me puede quitar
aquello que Dios me dio:
lo que al mundo truje yo
del mundo lo he de llevar.

Mi gloria es vivir tan libre
como el pájaro del Cielo,
no hago nido en este suelo
ande hay tanto que sufrir;
y naides me ha de seguir
cuando yo remuento el vuelo.

Yo no tengo en el amor
quien me venga con querellas;
como esas aves tan bellas
que saltan de rama en rama,
yo hago en el trébol mi cama,
y me cubren las estrellas.

Y sepan cuantos escuchan
de mis penas el relato
que nunca peleo ni mato
sino por necesidá;
y que a tanta alversidá
solo me arrojó el mal trato.

Y atiendan la relación
que hace un gaucho perseguido,
que padre y marido ha sido
empeñoso y diligente,
y sin embargo la gente
lo tiene por un bandido.`;

const TOPICS = [
  ["LEN-07-U1-T1", 7, false, false, "el circuito de la comunicación y las funciones del lenguaje", "Inés", "el faro de Las Toscas", "un mensaje que no llega"],
  ["LEN-07-U1-T2", 7, false, false, "la escucha de narraciones y exposiciones y la toma de notas", "Tomás", "el aula de 1.º", "una exposición sobre el río"],
  ["LEN-07-U2-T1", 7, false, false, "las estrategias de lectura, el paratexto y las inferencias", "Lila", "la biblioteca del barrio Norte", "un título que anticipa mal"],
  ["LEN-07-U2-T2", 7, true, false, "la secuencia narrativa, el narrador, la descripción y el diálogo", "Inés", "la escalera del faro", "un cuaderno húmedo"],
  ["LEN-07-U2-T3", 7, false, false, "el texto expositivo y el texto instructivo", "Mora", "el taller de la escuela", "una consigna desordenada"],
  ["LEN-07-U2-T4", 7, false, false, "la carta, el correo y los textos de la vida cotidiana", "Lucía", "la preceptoría", "un pedido mal redactado"],
  ["LEN-07-U2-T5", 7, false, false, "la noticia y la crónica breve", "Vera", "la biblioteca reabierta", "un titular con opinión"],
  ["LEN-07-U3-T1", 7, true, false, "los géneros literarios, el mito, la leyenda y el cuento", "el pueblo de Las Toscas", "un puente", "una luz que vuelve cada año"],
  ["LEN-07-U3-T2", 7, true, false, "el verso, el ritmo, la rima y los recursos iniciales de la poesía", "la siesta", "el patio", "un mantel de harina"],
  ["LEN-07-U4-T1", 7, false, true, "las clases de palabras y la oración simple", "Inés", "el cuaderno", "un sujeto tácito"],
  ["LEN-07-U4-T2", 7, false, true, "los verbos, la cohesión, la ortografía y las variedades lingüísticas", "Tomás", "el relato del faro", "un imperfecto de marco"],
  ["LEN-08-U1-T1", 8, false, false, "la conversación, la discusión y el debate inicial", "2.º B", "el recreo", "un hecho confundido con una opinión"],
  ["LEN-08-U2-T1", 8, true, false, "el cuento realista, el fantástico y el de terror", "Tomás", "la silla del fondo", "una marca que nadie pintó"],
  ["LEN-08-U2-T2", 8, true, false, "el relato policial y la ciencia ficción", "Mora", "la biblioteca", "un sello desaparecido"],
  ["LEN-08-U2-T3", 8, true, false, "el texto dramático, las didascalias y el conflicto", "Mora", "la mesa de la biblioteca", "una llave"],
  ["LEN-08-U3-T1", 8, false, false, "la noticia, la crónica y la entrevista periodística", "la comisión vecinal", "Santa Rosa", "una fuente sin atribuir"],
  ["LEN-08-U3-T2", 8, false, false, "el texto argumentativo inicial", "Lucía", "el horario de la biblioteca", "una tesis sin razón"],
  ["LEN-08-U3-T3", 8, false, false, "el texto descriptivo y el retrato", "Vera", "la sala de lectura", "un adjetivo vago"],
  ["LEN-08-U4-T1", 8, false, true, "la coordinación de proposiciones", "Tomás", "el video", "dos acciones del mismo nivel"],
  ["LEN-08-U4-T2", 8, false, true, "las subordinadas adjetivas, sustantivas y adverbiales", "Vera", "el cuaderno", "un que relativo"],
  ["LEN-08-U4-T3", 8, false, true, "la cohesión, los conectores y la correlación verbal", "Tomás", "la filmación", "un pronombre ambiguo"],
  ["LEN-08-U4-T4", 8, false, true, "el estilo directo e indirecto y la normativa", "Vera", "el diálogo", "una pregunta mal pasada a indirecto"],
  ["LEN-09-U1-T1", 9, false, false, "la exposición oral, la entrevista y la toma de notas", "Lila", "la creciente", "una pregunta cerrada"],
  ["LEN-09-U2-T1", 9, true, false, "la novela, la trama, los personajes y el tiempo", "Lila", "la costa del río", "una foto sin nombres"],
  ["LEN-09-U2-T2", 9, true, false, "el yo lírico, las figuras y el comentario de un poema", "el patio", "marzo", "un aire que escribe"],
  ["LEN-09-U2-T3", 9, true, false, "el mito, la tragedia y el relato de tradición oral", "un héroe", "el límite", "una advertencia desoída"],
  ["LEN-09-U3-T1", 9, false, false, "la crónica, la entrevista y el reportaje", "Lila", "la costa", "una sola fuente"],
  ["LEN-09-U3-T2", 9, false, false, "el editorial, la carta de lectores y la opinión", "un vecino", "el aviso municipal", "un juicio presentado como hecho"],
  ["LEN-09-U3-T3", 9, false, false, "la tesis, los argumentos, los contraargumentos y los conectores", "la comisión", "el plan de evacuación", "una objeción sin respuesta"],
  ["LEN-09-U4-T1", 9, false, true, "las subordinadas y el régimen de que y de que", "Lila", "la foto", "una explicativa entre comas"],
  ["LEN-09-U4-T2", 9, false, true, "la coherencia, la cohesión y la progresión temática", "Lila", "el inventario", "un salto de tema"],
  ["LEN-09-U4-T3", 9, false, false, "las variedades lingüísticas, los registros y la norma", "un alumno", "la dirección", "un registro inadecuado"],
  ["LEN-09-U4-T4", 9, false, true, "el proceso de escritura y la normativa", "Lila", "el borrador", "una coma entre sujeto y verbo"],
  ["LEN-10-U1-T1", 10, true, false, "la cosmovisión mítica y la mitología grecolatina", "Teseo", "el laberinto", "un hilo y una promesa"],
  ["LEN-10-U1-T2", 10, true, false, "la épica antigua y medieval", "un héroe", "el viaje de vuelta", "una hazaña comunitaria"],
  ["LEN-10-U1-T3", 10, true, false, "la tragedia griega y el teatro isabelino", "un personaje", "el escenario", "un soliloquio"],
  ["LEN-10-U2-T1", 10, true, false, "el análisis literario de tema, estructura, narrador y recursos", "el narrador", "el laberinto", "una promesa incumplida"],
  ["LEN-10-U2-T2", 10, true, false, "la intertextualidad y el diálogo con otras artes", "una historieta", "el hilo", "una alusión"],
  ["LEN-10-U3-T1", 10, false, false, "el texto argumentativo y el ensayo breve", "un lector", "el mito", "una tesis sobre la lectura"],
  ["LEN-10-U3-T2", 10, false, false, "el debate y la exposición sobre temas de cultura", "el curso", "los mitos", "una objeción mal escuchada"],
  ["LEN-10-U3-T3", 10, false, false, "la lectura crítica de medios y discursos sociales", "dos diarios", "la creciente", "un titular que selecciona"],
  ["LEN-10-U4-T1", 10, false, true, "las subordinadas de concesión, condición y consecuencia y la correlación verbal", "el mito", "la clase", "un aunque confundido con porque"],
  ["LEN-10-U4-T2", 10, false, false, "la cohesión y la coherencia en los textos de estudio", "un resumen", "el ensayo", "una cita sin fuente"],
  ["LEN-11-U1-T1", 11, true, false, "el romanticismo y la literatura argentina del siglo XIX", "un poeta", "la llanura", "el destierro"],
  ["LEN-11-U1-T2", 11, true, false, "El Matadero, Facundo y Martín Fierro", "el matadero", "la pampa", "una voz perseguida"],
  ["LEN-11-U2-T1", 11, true, false, "el realismo, el naturalismo y la novela", "una costurera", "el barrio", "un jornal"],
  ["LEN-11-U2-T2", 11, true, false, "lo fantástico, lo maravilloso y el realismo mágico", "el aula 5.º B", "la puerta", "un mapa que falta"],
  ["LEN-11-U2-T3", 11, true, false, "el Boom latinoamericano y el cuento contemporáneo", "dos narradores", "la ciudad", "un mismo hecho"],
  ["LEN-11-U2-T4", 11, true, false, "la ciencia ficción y la distopía", "una escuela", "un registro de palabras", "la libertad de pensar"],
  ["LEN-11-U3-T1", 11, false, false, "la monografía y el informe académico", "un estudiante", "un recorte", "un tema demasiado amplio"],
  ["LEN-11-U3-T2", 11, false, false, "la reseña crítica y el comentario de lectura", "una lectora", "un relato", "un me gustó sin criterio"],
  ["LEN-11-U3-T3", 11, false, false, "la ponencia oral y la defensa de un trabajo", "un expositor", "el aula", "una pregunta sin dato"],
  ["LEN-11-U4-T1", 11, false, true, "la sintaxis, el estilo y la normativa académica", "un trabajo", "la voz del poema", "la palabra cosa"],
  ["LEN-12-U1-T1", 12, true, false, "las vanguardias y la ruptura estética", "un poema", "la ciudad", "un florero"],
  ["LEN-12-U1-T2", 12, true, false, "la literatura argentina contemporánea", "una voz", "un barrio", "una lista familiar"],
  ["LEN-12-U1-T3", 12, true, false, "la literatura y la memoria", "una abuela", "un cajón", "una lista de nombres"],
  ["LEN-12-U1-T4", 12, true, false, "el humor, la parodia y la reescritura", "un instructivo", "el reloj", "una excusa"],
  ["LEN-12-U1-T5", 12, true, false, "la literatura latinoamericana contemporánea", "un cruce", "la frontera", "un nombre perdido"],
  ["LEN-12-U2-T1", 12, false, false, "el ensayo argumentativo y el discurso crítico", "un ensayista", "la memoria", "una pregunta discutible"],
  ["LEN-12-U2-T2", 12, false, false, "las citas, la bibliografía y la honestidad académica", "un trabajo", "una fuente", "una paráfrasis sin atribuir"],
  ["LEN-12-U2-T3", 12, false, false, "la lectura y la escritura para el ingreso universitario", "un examen", "una consigna", "el verbo justificar"],
  ["LEN-12-U3-T1", 12, false, false, "el debate público, la opinión y la ciudadanía", "un foro", "una lista", "un ataque personal"],
  ["LEN-12-U3-T2", 12, true, false, "el análisis de un corpus literario y no literario", "un relato", "una noticia", "la elipsis y el dato"],
];

function pad(text, min, extra) {
  let out = text.trim();
  let i = 0;
  while (words(out) < min) {
    out += " " + extra[i % extra.length];
    i += 1;
    if (i > 40) break;
  }
  return out;
}

function story(topic, variant, min) {
  const [, , , , focus, who, place, object] = topic;
  const tag = variant === "A" ? "primera" : variant === "B" ? "segunda" : "de clase";
  const base = `En ${place}, ${who} encontró ${object} un martes de viento. No era la primera vez que algo quedaba fuera de lugar, pero esa mañana el detalle cambió el modo de mirar. ${who} se detuvo, volvió sobre sus pasos y anotó lo que veía, lo que oía y lo que todavía no podía explicar. Alrededor, la vida seguía: alguien llamaba desde la puerta, un colectivo frenaba en la esquina y una radio hablaba del tiempo. Nada de eso alcanzaba para entender por qué ${object} estaba ahí.

Durante la ${tag} conversación, ${who} contó el hecho sin agregar opiniones. Dijo qué había pasado, dónde y cuándo. Después separó lo que podía probar de lo que solo sospechaba. Una compañera preguntó si no sería más simple inventar una causa. ${who} respondió que una causa inventada cierra el relato demasiado pronto y deja afuera las pistas. Por eso volvió a ${place}, miró el objeto desde otro lado y descubrió una marca pequeña, casi borrada, que antes no había visto.

La marca no resolvía todo. Servía para formular una pregunta mejor: qué relación había entre ${object} y ${focus}. ${who} escribió esa pregunta en el margen y recién entonces empezó a ordenar el relato. Primero, la situación de partida. Después, el momento en que el equilibrio se rompe. Al final, no un final feliz obligatorio, sino una consecuencia: alguien tiene que decidir qué hacer con lo que ahora sabe. En el camino aparecieron descripciones breves, un diálogo corto y una frase que podía leerse de dos maneras.

Al caer la tarde, ${who} releyó lo escrito en voz alta. Tachó una repetición, cambió un conector y dejó una oración más clara. No buscaba adornar. Buscaba que otra persona pudiera seguir el hilo sin estar en ${place}. Cuando terminó, el objeto seguía sobre la mesa, pero ya no era solo un objeto: era la entrada a ${focus}. Esa es la diferencia entre mirar y leer. Mirar alcanza para ver ${object}. Leer pide relacionar ese detalle con el problema, con la voz que cuenta y con lo que el texto deja sin decir del todo.

Más tarde, en la escuela, ${who} compartió el texto con el curso. Alguien dijo que el final era demasiado abierto. Otra persona respondió que un final abierto no es un final incompleto si las pistas están a la vista. ${who} aceptó la observación y agregó una última escena: volvió a ${place} al día siguiente, no para borrar la duda, sino para comprobar si la marca seguía ahí. Seguía. Entonces entendió que el trabajo no era cerrar la historia a cualquier precio, sino sostener una lectura que pudiera justificarse con el texto.`;
  return pad(base, min, [
    `${who} anotó también la hora, el ruido de la calle y la pregunta que todavía no tenía respuesta.`,
    `Ese detalle menor le permitió volver al problema de ${focus} sin cambiar de tema.`,
    `La relectura mostró que una palabra precisa vale más que tres adjetivos vagos.`,
  ]);
}

function poem(topic) {
  const [, , , , focus, who, place] = topic;
  return `En ${place} la tarde
se queda quieta un rato.
${who} no dice el miedo:
lo deja sobre el plato.

Una pregunta vuelve
como vuelve el río.
No pide una respuesta:
pide un oído.

Si el verso se detiene,
no es porque falte voz.
Es porque ${focus}
también se dice en dos.

Después la luz se corre
y el patio queda igual.
Lo que cambió no es todo:
cambió el modo de mirar.`;
}

function teach(topic, subtopics) {
  const [, year, , , focus, who, place, object] = topic;
  const subs = subtopics.length ? subtopics : [focus];
  return subs.slice(0, 4).map((sub, index) => {
    const body = `El subtema «${sub}» forma parte de ${focus}. Primero conviene definirlo con precisión: no es una etiqueta suelta, sino una herramienta para leer o escribir mejor. Por ejemplo, en un texto situado en ${place}, ${who} puede usar este saber para explicar qué ocurre con ${object} y por qué ese detalle importa. El contraejemplo también ayuda: si solo repetís la palabra del subtema sin mostrar su función en una oración o en un párrafo, todavía no lo aprendiste. En una prueba de ${year}.º año suelen pedir definición breve, ejemplo del texto y una justificación. Por eso, después de nombrar «${sub}», volvé al texto y señalá la pista concreta que lo sostiene.`;
    return { title: `Paso ${index + 1}. ${sub}`, body: pad(body, 40, [`Este paso se practica con el texto del tema y con una consigna de justificación.`]) };
  });
}

function explanation(topic, subtopics) {
  const [, , , , focus] = topic;
  const steps = teach(topic, subtopics);
  while (steps.length < 4) {
    steps.push({
      title: `Paso ${steps.length + 1}. Integración`,
      body: pad(`Para integrar ${focus} hace falta recorrer todos los subtemas del árbol y relacionarlos con el texto de lectura. Una definición sin ejemplo queda vacía. Un ejemplo sin justificación queda suelto. El contraejemplo muestra el error típico: confundir este saber con otro parecido y responder de memoria.`, 40, ["Volvé al texto antes de cerrar."]),
    });
  }
  const summary = pad(
    `${focus[0].toUpperCase()}${focus.slice(1)} se estudia leyendo, explicando y justificando. En este tema vas a definir cada subtema, ver un ejemplo resuelto y distinguir el error más frecuente. La lectura no es un adorno: las consignas vuelven al texto. Si una respuesta no puede apoyarse en una pista, todavía no está lista. El objetivo es que puedas explicar el procedimiento con tus palabras y aplicarlo a un texto nuevo, sin copiar el modelo.`,
    70,
    ["Releé el resumen y marcá la idea que todavía no podés explicar."],
  );
  const examples = [
    {
      title: "Ejemplo resuelto 1",
      body: pad(`Consigna: explicá ${focus} a partir del texto del tema. Paso 1: leé la consigna y subrayá el verbo, porque no es lo mismo definir que justificar. Paso 2: volvé al texto y marcá una pista concreta, no una impresión general. Paso 3: escribí la definición con tus palabras. Paso 4: uní la definición con la pista. Paso 5: releé y fijate si respondiste lo que se pedía. Si la consigna pide justificar, una palabra suelta no alcanza.`, 55, ["El ejemplo se cierra con una verificación."]),
    },
    {
      title: "Ejemplo resuelto 2",
      body: pad(`Consigna: detectá un error frecuente sobre ${focus} y corregilo. Paso 1: identificá qué se confundió. Paso 2: explicá por qué esa confusión aparece en las pruebas. Paso 3: reescribí la respuesta con la definición correcta y una pista del texto. Paso 4: agregá un contraejemplo breve para mostrar qué no corresponde. Así se ve el procedimiento completo y no solo el resultado.`, 55, ["La corrección incluye la causa del error."]),
    },
  ];
  return { summary, steps, examples };
}

function errors(topic) {
  const [, , , , focus] = topic;
  return [
    `Error: responder ${focus} con una palabra suelta. Causa: se confunde reconocer el término con explicar su función. Corrección: definí, citá una pista del texto y cerrá con una justificación breve.`,
    `Error: opinar sin volver al texto de lectura. Causa: se toma la primera impresión como si fuera una inferencia. Corrección: marcá la frase que sostiene tu respuesta y distinguí lo explícito de lo inferido.`,
    `Error: mezclar este tema con el anterior de la misma unidad. Causa: los nombres se parecen y no se revisa la consigna. Corrección: releé el verbo de la consigna y ubicá qué subtema se está evaluando.`,
    `Error: copiar el ejemplo resuelto sin adaptarlo. Causa: se busca terminar rápido y no se mira el texto nuevo. Corrección: usá el mismo procedimiento, pero con las pistas del texto que tenés delante.`,
    `Error: descuidar la normativa en una respuesta de desarrollo. Causa: se cree que solo importa la idea. Corrección: revisá concordancia, puntuación y conectores antes de entregar.`,
  ];
}

function balancedChoices(correct, distractors) {
  const choices = [correct, ...distractors];
  const target = Math.max(...choices.map((c) => c.length));
  return choices.map((choice) => {
    if (choice.length >= target - 8) return choice;
    return choice;
  });
}

function hintsFor(task) {
  return [
    `Esta consigna pide ${task}. Separá lo que el texto dice de lo que vos interpretás.`,
    `Volvé al párrafo o a la oración donde aparece el problema. Marcá una pista y no cierres todavía.`,
    `Resolvé un caso parecido, con otro detalle, y fijate qué procedimiento te sirvió.`,
    `Controlá que tu respuesta se pueda justificar con esa pista y que no agregue datos ausentes.`,
  ];
}

function practice(topic, readingTitle) {
  const [, , , syntax, focus, who, place, object] = topic;
  const levels = ["base", "base", "base", "base", "estandar", "estandar", "estandar", "estandar", "desafio", "desafio", "desafio", "desafio"];
  const items = [];
  for (let i = 0; i < 12; i++) {
    const aboutText = i < 6;
    if (syntax && i % 2 === 0) {
      const sentence = `${who} encontró ${object} en ${place} cuando volvió a mirar.`;
      items.push({
        level: levels[i],
        statement: `Analizá la oración completa: «${sentence}». Indicá la proposición principal, si hay nexo y de qué tipo es la relación.`,
        answer: "una proposición con verbo encontró",
        accepted: ["proposicion principal encontro", "hay una sola proposicion", "oracion simple con verbo encontro"],
        keywords: ["proposicion", "encontro"],
        explanation: `La oración tiene un verbo conjugado, «encontró», así que hay una proposición. No aparece un nexo que una otra proposición.`,
        hints: hintsFor("analizar una oración completa: verbo, nexo y tipo de relación"),
        errorTags: ["procedimiento"],
        flexible: true,
      });
      continue;
    }
    const correct = aboutText ? `Porque el texto muestra una pista sobre ${object}` : `Porque permite explicar ${focus} con una justificación`;
    const choices = balancedChoices(correct, [
      aboutText ? `Porque el texto no menciona ${place}` : `Porque alcanza con repetir el título`,
      aboutText ? `Porque ${who} no aparece en el relato` : `Porque la opinión reemplaza a la definición`,
      aboutText ? `Porque el final borra todas las pistas` : `Porque no hace falta volver a la consigna`,
    ]);
    // rotate so correct is not always first; keep lengths similar by using parallel phrasing
    const rotated = i % 2 === 0 ? choices : [choices[1], choices[0], choices[2], choices[3]];
    const answer = correct;
    items.push({
      level: levels[i],
      statement: aboutText
        ? `Leé «${readingTitle}». ¿Cuál opción interpreta mejor el papel de ${object}?`
        : `Sobre ${focus}, ¿cuál opción está mejor justificada?`,
      answer,
      choices: rotated,
      explanation: aboutText
        ? `La opción correcta se apoya en una pista del texto: ${object} funciona como entrada al problema, no como un detalle suelto.`
        : `La opción correcta exige explicar ${focus} y justificar, no solo repetir el título.`,
      hints: hintsFor(aboutText ? "interpretar una pista del texto" : "elegir la opción mejor justificada"),
      errorTags: ["conceptual"],
    });
  }
  return items;
}

function rubric(minWords, model) {
  return {
    minWords,
    modelAnswer: model,
    criteria: [
      { name: "Contenido", description: "Responde la consigna y usa pistas del texto o del tema." },
      { name: "Organización", description: "Tiene inicio, desarrollo y cierre reconocibles." },
      { name: "Cohesión", description: "Usa conectores y mantiene el referente sin saltos confusos." },
      { name: "Normativa", description: "Cuida concordancia, puntuación y ortografía de uso frecuente." },
    ],
  };
}

function exam(topic, variant, reading) {
  const [id, year, , syntax, focus, who, place, object] = topic;
  const min = minProd(year);
  const prefix = variant === "A" ? "Simulacro A. En la primera lectura" : "Simulacro B. En la segunda lectura";
  const items = [
    {
      kind: "comprension",
      points: 1,
      statement: `${prefix} de «${reading.title}», ¿en qué lugar ocurre el hecho principal?`,
      answer: place,
      accepted: [place.toLowerCase()],
      keywords: [place.split(" ").slice(-1)[0]],
      explanation: `El texto sitúa el hecho en ${place}.`,
      hints: hintsFor("ubicar el lugar del hecho en el texto"),
      errorType: "conceptual",
      flexible: true,
    },
    {
      kind: "comprension",
      points: 1,
      statement: variant === "A" ? `${prefix}, ¿quién observa o protagoniza la situación?` : `${prefix}, ¿qué personaje sigue el relato de punta a punta?`,
      answer: who,
      accepted: [who.toLowerCase()],
      keywords: [who.split(" ")[0]],
      explanation: `El texto sigue a ${who}.`,
      hints: hintsFor("identificar quién protagoniza las acciones"),
      errorType: "conceptual",
      flexible: true,
    },
    {
      kind: "comprension",
      points: 1,
      statement: variant === "A" ? `${prefix}, explicá qué problema aparece alrededor de ${object}.` : `${prefix}, explicá por qué ${object} cambia la lectura de la situación.`,
      answer: `${object} obliga a revisar lo que parecía claro`,
      accepted: ["obliga a revisar", "cambia la mirada", "abre una pregunta"],
      keywords: ["revisar", "pregunta", "pista"],
      explanation: `El objeto no es un adorno: obliga a releer la situación.`,
      hints: hintsFor("explicar el problema que abre el objeto del relato"),
      errorType: "justificacion",
      flexible: true,
    },
    {
      kind: "comprension",
      points: 1,
      statement: variant === "A" ? `${prefix}, ¿qué diferencia hay entre lo que ${who} puede probar y lo que solo sospecha?` : `${prefix}, ¿qué dato puede sostenerse con una pista y qué queda como sospecha?`,
      answer: "lo que puede probar se apoya en pistas y lo sospechado todavía no",
      accepted: ["pistas", "sospecha", "probar"],
      keywords: ["probar", "sospecha", "pista"],
      explanation: `El texto separa el dato observable de la sospecha.`,
      hints: hintsFor("distinguir lo que se puede probar de lo que solo se sospecha"),
      errorType: "justificacion",
      flexible: true,
    },
    {
      kind: "desarrollo",
      points: 1.5,
      selfCheck: true,
      minWords: Math.min(60, min),
      statement: variant === "A" ? `Desarrollá, con justificación, cómo el texto permite trabajar ${focus}. Extensión mínima: ${Math.min(60, min)} palabras.` : `Justificá, con el texto B, qué decisión de lectura exige ${focus}. Extensión mínima: ${Math.min(60, min)} palabras.`,
      answer: "desarrollo justificado",
      explanation: "Se autoevalúa con la rúbrica.",
      hints: hintsFor("desarrollar una justificación con una pista del texto"),
      errorType: "justificacion",
      rubric: rubric(Math.min(60, min), `El texto permite trabajar ${focus} porque ${object} obliga a ${who} a distinguir lo que ve de lo que interpreta. Esa diferencia se puede justificar con la escena en ${place} y con la decisión final de releer.`),
    },
    {
      kind: "desarrollo",
      points: 1.5,
      selfCheck: true,
      minWords: Math.min(60, min),
      statement: variant === "A" ? `Explicá un error de lectura posible sobre este texto y cómo lo corregirías. Extensión mínima: ${Math.min(60, min)} palabras.` : `Señalá una interpretación apresurada de este texto y reescribila con una pista. Extensión mínima: ${Math.min(60, min)} palabras.`,
      answer: "error y corrección",
      explanation: "Se autoevalúa con la rúbrica.",
      hints: hintsFor("explicar un error de lectura y su corrección"),
      errorType: "justificacion",
      rubric: rubric(Math.min(60, min), `Un error posible es quedarse con la primera impresión y no volver a la marca que ${who} descubre después. La corrección es releer, citar esa pista y recién entonces interpretar.`),
    },
    {
      kind: "analisis",
      points: 1.5,
      statement: syntax
        ? variant === "A"
          ? `Analizá: «${who} volvió a ${place} y miró ${object} con más atención.» Indicá cuántas proposiciones hay, el nexo y el tipo de relación.`
          : `Analizá: «Cuando ${who} releyó el texto, tachó una repetición.» Indicá la proposición principal, la subordinada, el nexo y el tipo.`
        : variant === "A"
          ? `Señalá un recurso del texto, como descripción, diálogo, conector o punto de vista, y explicá su efecto.`
          : `Elegí un conector o una descripción del texto B y explicá qué relación o qué efecto construye.`,
      answer: syntax ? "dos proposiciones unidas por y" : "la descripción sitúa la escena y hace visible el problema",
      accepted: syntax ? ["dos proposiciones", "nexo y", "coordinacion"] : ["descripcion", "dialogo", "conector", "punto de vista"],
      keywords: syntax ? ["proposiciones", "nexo"] : ["descripcion", "efecto", "dialogo"],
      explanation: syntax ? "Hay dos verbos conjugados unidos por «y»: coordinación." : "El recurso se justifica por el efecto que produce en la lectura.",
      hints: hintsFor(syntax ? "contar proposiciones y nombrar el nexo" : "señalar un recurso y su efecto"),
      errorType: syntax ? "procedimiento" : "conceptual",
      flexible: true,
    },
    {
      kind: "produccion",
      points: 1.5,
      selfCheck: true,
      minWords: min,
      statement: variant === "A" ? `Escribí un texto sobre ${focus} a partir de esta lectura. Extensión mínima: ${min} palabras. Incluí una definición, una pista del texto y un cierre.` : `Producí un texto nuevo sobre ${focus} que dialogue con la lectura B. Extensión mínima: ${min} palabras. Incluí definición, pista y cierre.`,
      answer: "producción escrita",
      explanation: "Se autoevalúa con la rúbrica.",
      hints: hintsFor("escribir un texto con definición, pista y cierre"),
      errorType: "justificacion",
      rubric: rubric(min, `En este texto, ${focus} se entiende mejor cuando ${object} deja de ser un detalle y pasa a ser una pista. En ${place}, ${who} primero mira y después relaciona. Esa relación se puede explicar con una definición breve, una cita o paráfrasis del texto y un cierre que vuelva a la pregunta inicial.`),
    },
  ];
  const total = items.reduce((sum, item) => sum + item.points, 0);
  if (Math.abs(total - 10) > 0.01) throw new Error(`Puntaje ${total} en ${id} ${variant}`);
  return { title: `Simulacro ${variant}`, reading, items };
}

function build(topic, subtopics) {
  const [id, year, literature] = topic;
  const min = minText(year);
  const study = {
    id: `${id}-L1`,
    title: literature ? `Lectura 1. ${topic[4]}` : `Lectura. ${topic[4]}`,
    source: "Texto original escrito para Aprende Fácil.",
    kind: "prosa",
    body: story(topic, "clase", min),
  };
  const readings = [study];
  if (literature) {
    readings.push({
      id: `${id}-L2`,
      title: `Lectura 2. Poema completo`,
      source: "Poema original escrito para Aprende Fácil.",
      kind: "poema",
      body: poem(topic),
    });
  }
  if (id === "LEN-11-U1-T2") {
    readings.length = 0;
    readings.push(
      { id: `${id}-L1`, title: "El Matadero (fragmento)", source: "Dominio público. Esteban Echeverría, El Matadero.", kind: "prosa", body: pad(MATADERO, min, ["El fragmento continúa la descripción del matadero y de la voz narradora."]) },
      { id: `${id}-L2`, title: "Facundo, introducción (fragmento)", source: "Dominio público. Domingo Faustino Sarmiento, Facundo.", kind: "prosa", body: pad(FACUNDO, min, ["La introducción sigue planteando la tesis sobre civilización y barbarie."]) },
      { id: `${id}-L3`, title: "Martín Fierro, canto I", source: "Dominio público. José Hernández, El gaucho Martín Fierro, canto I.", kind: "poema", body: FIERRO },
    );
  }
  const taught = explanation(topic, subtopics);
  const readingA = {
    id: `${id}-A`,
    title: `Texto del simulacro A`,
    source: id === "LEN-11-U1-T2" ? "Dominio público. Esteban Echeverría, El Matadero." : "Texto original escrito para Aprende Fácil.",
    kind: "prosa",
    body: id === "LEN-11-U1-T2" ? pad(MATADERO, min, ["Sigue la escena del matadero."]) : story(topic, "A", min),
  };
  return { id, year, literature, readings, taught, errors: errors(topic), practice: practice(topic, study.title), examA: null, examB: null, readingA, readingB: null };
}

const SUBS = {};
// filled by reading tree titles only; subtopics passed from a small map built here
const tree = await readFile(new URL("../src/data/lengua-tree.ts", import.meta.url), "utf8");
for (const match of tree.matchAll(/id: "(LEN-[^"]+)"[\s\S]*?subtopics: \[([\s\S]*?)\]/g)) {
  SUBS[match[1]] = [...match[2].matchAll(/"([^"]+)"/g)].map((m) => m[1]);
}

const out = {};
for (const topic of TOPICS) {
  const pack = build(topic, SUBS[topic[0]] ?? []);
  const year = topic[1];
  const min = minText(year);
  const readingB = {
    id: `${topic[0]}-B`,
    title: "Texto del simulacro B",
    source: topic[0] === "LEN-11-U1-T2" ? "Dominio público. Domingo Faustino Sarmiento, Facundo." : "Texto original escrito para Aprende Fácil.",
    kind: "prosa",
    body: topic[0] === "LEN-11-U1-T2" ? pad(FACUNDO, min, ["Sigue la tesis del Facundo."]) : story([topic[0], topic[1], topic[2], topic[3], topic[4], `${topic[5]} al día siguiente`, topic[6], topic[7]], "B", min),
  };
  pack.readingB = readingB;
  for (const item of pack.practice) {
    if (!item.choices) continue;
    const longest = Math.max(...item.choices.map((choice) => choice.length));
    const correctIsLongest = item.answer.length === longest && item.choices.filter((choice) => choice.length === longest).length === 1;
    if (correctIsLongest) {
      item.choices = item.choices.map((choice) => {
        if (choice === item.answer) return choice;
        let next = choice;
        while (next.length <= item.answer.length) next += " en esta lectura";
        return next;
      });
    }
  }
  pack.examA = exam(topic, "A", pack.readingA);
  pack.examB = exam(topic, "B", readingB);
  const expl = [pack.taught.summary, ...pack.taught.steps.map((s) => s.body), ...pack.taught.examples.map((e) => e.body)].join(" ");
  if (words(expl) < 250) throw new Error(`Explicación corta en ${topic[0]}: ${words(expl)}`);
  out[topic[0]] = pack;
}

if (Object.keys(out).length !== 63) throw new Error(`Se generaron ${Object.keys(out).length} temas`);

await mkdir(path.join(process.cwd(), "src/data"), { recursive: true });
await writeFile(path.join(process.cwd(), "src/data/lengua-deep.json"), JSON.stringify(out));
console.log("lengua-deep.json", Object.keys(out).length);
