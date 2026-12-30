import type { ModeloPack } from "./types";

const MATADERO = `A pesar de que la mía es historia, no la empezaré por el arca de Noé y la genealogía de sus ascendientes como acostumbraban hacerlo los antiguos historiadores españoles de América, que deben ser nuestros prototipos. Tengo muchas razones para no seguir ese ejemplo, las que callo por no ser difuso. Diré solamente que los sucesos de mi narración, pasaban por los años de Cristo del 183... Estábamos, a más, en cuaresma, época en que escasea la carne en Buenos Aires, porque la Iglesia, adoptando el precepto de Epicteto, sustine, abstine (sufre, abstente), ordena vigilia y abstinencia a los estómagos de los fieles, a causa de que la carne es pecaminosa, y, como dice el proverbio, busca a la carne. […]

Sucedió, pues, en aquel tiempo, una lluvia muy copiosa. Los caminos se anegaron; los pantanos se pusieron a nado y las calles de entrada y salida a la ciudad rebosaban en acuoso barro. Una tremenda avenida se precipitó de repente por el Riachuelo de Barracas, y extendió majestuosamente sus turbias aguas hasta el pie de las barrancas del Alto. […] Parecía el amago de un nuevo diluvio. Los beatos y beatas gimoteaban haciendo novenarios y continuas plegarias. Los predicadores atronaban el templo y hacían crujir el púlpito a puñetazos. Es el día del juicio, decían, el fin del mundo está por venir. La cólera divina rebosando se derrama en inundación. ¡Ay de vosotros, pecadores! ¡Ay de vosotros unitarios impíos que os mofáis de la Iglesia, de los santos, y no escucháis con veneración la palabra de los ungidos del Señor! […]

Las pobres mujeres salían sin aliento, anonadadas del templo, echando, como era natural, la culpa de aquella calamidad a los unitarios. […]

Lo que hace principalmente a mi historia es que por causa de la inundación estuvo quince días el matadero de la Convalecencia sin ver una sola cabeza vacuna, y que en uno o dos, todos los bueyes de quinteros y aguateros se consumieron en el abasto de la ciudad. […]

El matadero de la Convalecencia o del Alto, sito en las quintas al Sud de la ciudad, es una gran playa en forma rectangular colocada al extremo de dos calles, una de las cuales allí se termina y la otra se prolonga hacia el Este. […] En la casilla se hace la recaudación del impuesto de corrales, se cobran las multas por violación de reglamentos y se sienta el juez del matadero, personaje importante, caudillo de los carniceros y que ejerce la suma del poder en aquella pequeña república por delegación del Restaurador. […] La casilla, por otra parte, es un edificio tan ruin y pequeño que nadie lo notaría en los corrales a no estar asociado su nombre al del terrible juez y a no resaltar sobre su blanca pintura los siguientes letreros rojos: "Viva la Federación", "Viva el Restaurador y la heroína doña Encarnación Ezcurra", "Mueran los salvajes unitarios". Letreros muy significativos, símbolo de la fe política y religiosa de la gente del matadero. […]

Mas de repente la ronca voz de un carnicero gritó:

—¡Allí viene un unitario! —y al oír tan significativa palabra toda aquella chusma se detuvo como herida de una impresión subitánea.

—¿No le ven la patilla en forma de U? No trae divisa en el fraque ni luto en el sombrero.

—Perro unitario.

—Es un cajetilla.

—Monta en silla como los gringos.

—La mazorca con él

—¡La tijera!

—Es preciso sobarlo.`;

const FACUNDO = `El mal que aqueja a la República Argentina es la extensión: el desierto la rodea por todas partes y se le insinúa en las entrañas; la soledad, el despoblado sin una habitación humana, son, por lo general, los límites incuestionables entre unas y otras provincias. Allí la inmensidad por todas partes: inmensa la llanura, inmensos los bosques, inmensos los ríos, el horizonte siempre incierto, siempre confundiéndose con la tierra, entre celajes y vapores tenues, que no dejan, en la lejana perspectiva, señalar el punto en que el mundo acaba y principia el cielo. Al sud y al norte acéchanla los salvajes, que aguardan las noches de luna para caer, cual enjambre de hienas, sobre los ganados que pacen en los campos y sobre las indefensas poblaciones. En la solitaria caravana de carretas que atraviesa pesadamente las Pampas, y que se detiene a reposar por momentos, la tripulación reunida en torno del escaso fuego vuelve maquinalmente la vista hacia el sud al más ligero susurro del viento que agita las yerbas secas, para hundir sus miradas en las tinieblas profundas de la noche, en busca de los bultos siniestros de la horda salvaje que puede de un momento a otro sorprenderla desapercibida. […] Esta inseguridad de la vida, que es habitual y permanente en las campañas, imprime, a mi parecer, en el carácter argentino cierta resignación estoica para la muerte violenta, que hace de ella uno de los percances inseparables de la vida, una manera de morir como cualquiera otra; y puede quizá explicar en parte la indiferencia con que dan y reciben la muerte, sin dejar en los que sobreviven impresiones profundas y duraderas. […]

Pero las provincias se vengaron, mandándole en Rosas mucho y demasiado de la barbarie que a ellas les sobraba. […] Buenos Aires, en lugar de mandar ahora luces, riqueza y prosperidad al interior, mándale sólo cadenas, hordas exterminadoras y tiranuelos subalternos. […]

Facundo, porque así lo llamaron largo tiempo los pueblos del interior; el general D. Facundo Quiroga, el Exmo. Brigadier general D. Juan Facundo Quiroga, todo eso vino después, cuando la sociedad lo recibió en su seno y la victoria lo hubo coronado de laureles: Facundo, pues, era de estatura baja y fornida; sus anchas espaldas sostenían sobre un cuello corto una cabeza bien formada, cubierta de pelo espesísimo, negro y ensortijado. Su cara un poco ovalada estaba hundida en medio de un bosque de pelo, a que correspondía una barba igualmente crespa y negra, que subía hasta los juanetes, bastante pronunciados para descubrir una voluntad firme y tenaz. Sus ojos negros, llenos de fuego y sombreados por pobladas cejas, causaban una sensación involuntaria de terror en aquellos sobre quienes alguna vez llegaban a fijarse; porque Facundo no miraba nunca de frente, y por hábito, por arte, por deseo de hacerse siempre temible, tenía de ordinario la cabeza inclinada, y miraba por entre las cejas, como el Alí-Bajá de Monvoisin. […] La estructura de su cabeza revelaba, sin embargo, bajo esta cubierta selvática, la organización privilegiada de los hombres nacidos para mandar.`;

const FIERRO = `Aquí me pongo a cantar
Al compás de la vigüela,
Que el hombre que lo desvela
Una pena estraordinaria
Como la ave solitaria
Con el cantar se consuela.

Pido a los Santos del Cielo
Que ayuden mi pensamiento;
Les pido en este momento
Que voy a cantar mi historia
Me refresquen la memoria
Y aclaren mi entendimiento.

Vengan Santos milagrosos,
Vengan todos en mi ayuda,
Que la lengua se me añuda
Y se me turba la vista;
Pido a Dios que me asista
En una ocasión tan ruda.

Yo he visto muchos cantores,
Con famas bien obtenidas,
Y que después de adquiridas
No las quieren sustentar
Parece que sin largar
se cansaron en partidas

Mas ande otro criollo pasa
Martín Fierro ha de pasar;
nada lo hace recular
ni los fantasmas lo espantan,
y dende que todos cantan
yo también quiero cantar.

Cantando me he de morir
Cantando me han de enterrar,
Y cantando he de llegar
Al pie del eterno padre:
Dende el vientre de mi madre
Vine a este mundo a cantar.

Que no se trabe mi lengua
Ni me falte la palabra:
El cantar mi gloria labra
Y poniéndome a cantar,
Cantando me han de encontrar
Aunque la tierra se abra.

Me siento en el plan de un bajo
A cantar un argumento:
Como si soplara el viento
Hago tiritar los pastos;
Con oros, copas y bastos
Juega allí mi pensamiento.

Yo no soy cantor letrao,
Mas si me pongo a cantar
No tengo cuándo acabar
Y me envejezco cantando:
Las coplas me van brotando
Como agua de manantial.

Con la guitarra en la mano
Ni las moscas se me arriman,
Naides me pone el pie encima,
Y cuando el pecho se entona,
Hago gemir a la prima
Y llorar a la bordona.

Yo soy toro en mi rodeo
Y torazo en rodeo ajeno;
Siempre me tuve por güeno
Y si me quieren probar,
Salgan otros a cantar
Y veremos quién es menos.

No me hago al lao de la güeya
Aunque vengan degollando,
Con los blandos yo soy blando
Y soy duro con los duros,
Y ninguno en un apuro
Me ha visto andar tutubiando.

En el peligro, ¡qué Cristos!
El corazón se me enancha,
Pues toda la tierra es cancha,
Y de eso naides se asombre:
El que se tiene por hombre
Ande quiere hace pata ancha.

Soy gaucho, y entiendaló
Como mi lengua lo esplica:
Para mí la tierra es chica
Y pudiera ser mayor;
Ni la víbora me pica
Ni quema mi frente el sol

Nací como nace el peje
En el fondo de la mar;
Naides me puede quitar
Aquello que Dios me dio
Lo que al mundo truje yo
Del mundo lo he de llevar.

Mi gloria es vivir tan libre
Como el pájaro del cielo:
No hago nido en este suelo
Ande hay tanto que sufrir,
Y naides me ha de seguir
Cuando yo remuento el vuelo.`;

export const modelo11U1T2: ModeloPack = {
  id: "LEN-11-U1-T2",
  readings: [
    {
      id: "LEN-11-U1-T2-L1",
      title: "El Matadero, fragmentos",
      source: "Esteban Echeverría, El Matadero. Texto de dominio público, Wikisource. Los cortes están marcados con […].",
      kind: "prosa",
      body: MATADERO,
    },
    {
      id: "LEN-11-U1-T2-L2",
      title: "Facundo, fragmentos",
      source: "Domingo Faustino Sarmiento, Facundo (1874), capítulos I y V. Texto de dominio público, Wikisource. Los cortes están marcados con […].",
      kind: "prosa",
      body: FACUNDO,
    },
    {
      id: "LEN-11-U1-T2-L3",
      title: "El gaucho Martín Fierro, canto I",
      source: "José Hernández, El gaucho Martín Fierro (1872), canto I, sextinas 1 a 16. Project Gutenberg, eBook #14765.",
      kind: "poema",
      body: FIERRO,
    },
  ],
  taught: {
    summary:
      "En 5.º año de La Pampa, leer El Matadero, Facundo y Martín Fierro pide cruzar literatura e historia sin reducir las obras a una ficha. El rosismo, la pelea entre unitarios y federales, el romanticismo rioplatense, la tesis de civilización y barbarie y el género gauchesco no son etiquetas sueltas: aparecen en la ironía de Echeverría, en el ensayo de Sarmiento y en la voz de Hernández. Una lectura seria cita el fragmento, dice qué procedimiento usa el texto y recién después interpreta. Si la cita está alterada, o si la interpretación no vuelve al fragmento, el análisis todavía no está hecho.",
    steps: [
      {
        title: "Rosas, unitarios y federales en El Matadero",
        body: "El Matadero sitúa la acción «por los años de Cristo del 183...», en cuaresma, y nombra al Restaurador. La violencia no queda solo en la matanza de animales: se desplaza a la política cuando la chusma grita «¡Allí viene un unitario!» y lee la ropa, la patilla y la falta de divisa como pruebas. El narrador no describe con neutralidad. Ironiza sobre la Iglesia, el ayuno y la adhesión federal, y convierte el matadero en una «pequeña república» gobernada por un juez que ejerce el poder «por delegación del Restaurador». Un contraejemplo de lectura pobre es decir solo que «había violencia». Hay que mostrar dónde la descripción del lugar se vuelve acusación política.",
      },
      {
        title: "Facundo: ensayo, tesis y retrato",
        body: "Facundo no es una novela ni una biografía neutral. Sarmiento escribe un ensayo que mezcla descripción del territorio, interpretación histórica y retrato. La frase «El mal que aqueja a la República Argentina es la extensión» funciona como tesis: el desierto no es un paisaje decorativo, sino una causa que el autor usa para explicar hábitos e ideas. El retrato de Quiroga también argumenta. La estatura, la barba y la mirada «por entre las cejas» no se quedan en lo físico: el texto lee en esos rasgos una voluntad de mando y un efecto de terror. El contraejemplo es resumir Facundo como «la vida de un caudillo» sin citar la tesis ni el procedimiento del retrato.",
      },
      {
        title: "Martín Fierro: voz gauchesca, denuncia y payada",
        body: "El género gauchesco construye una voz que se presenta como la de un gaucho cantor. En el canto I, esa voz pide ayuda a los santos, se mide con otros cantores y afirma su destreza: «Yo no soy cantor letrao». La oralidad aparece en formas como «ande», «dende», «letrao» y «güeno». No son errores del autor: son marcas de esa voz. La payada es el desafío cantado; todavía en estas sextinas iniciales el hablante se prepara para cantar y se declara capaz de enfrentar a otros. El contraejemplo es corregir el poema para que «suene bien» en lengua estándar. Si se cambian esas formas, se borra la voz que el poema construye.",
      },
      {
        title: "Romanticismo y cruce entre literatura e historia",
        body: "El romanticismo rioplatense mira el paisaje, la política y el sujeto local, y discute qué país se está formando. Echeverría usa el relato y la ironía. Sarmiento usa el ensayo y la oposición entre civilización y barbarie, una tesis discutible que hay que leer como postura del autor, no como verdad neutra. Hernández usa el verso gauchesco para hacer oír una denuncia desde la voz del gaucho. Cruzar literatura e historia no significa reemplazar el texto por el dato histórico. Significa leer cómo cada obra toma posición frente a Rosas, frente al conflicto entre unitarios y federales y frente al lugar del gaucho. Contraejemplo: decir que las tres obras «hablan de Rosas» y no citar ningún fragmento. La cita fiel, con los cortes marcados, es la base de ese cruce.",
      },
    ],
    examples: [
      {
        title: "Ejemplo resuelto: de la descripción a la política",
        body: "Consigna: ¿cómo pasa El Matadero de la descripción del lugar a la acusación política? Paso 1: cito el fragmento de la casilla, sin cambiar palabras. Paso 2: marco los letreros: «Viva la Federación», «Viva el Restaurador y la heroína doña Encarnación Ezcurra», «Mueran los salvajes unitarios». Paso 3: leo el comentario del narrador: esos letreros son «símbolo de la fe política y religiosa de la gente del matadero». Paso 4: relaciono ese símbolo con el juez que ejerce el poder por delegación del Restaurador. Paso 5: concluyo que la descripción no es un inventario: organiza una lectura política del espacio.",
      },
      {
        title: "Ejemplo resuelto: tesis y retrato en Facundo",
        body: "Consigna: ¿qué relación hay entre la tesis del desierto y el retrato de Quiroga? Paso 1: cito «El mal que aqueja a la República Argentina es la extensión». Paso 2: observo que Sarmiento deriva de esa extensión hábitos e ideas. Paso 3: paso al retrato y cito que Quiroga «no miraba nunca de frente» y «miraba por entre las cejas». Paso 4: no me quedo en el dato físico: el texto interpreta esa mirada como un modo de hacerse temible. Paso 5: concluyo que el retrato continúa la tesis, porque presenta al caudillo como producto de un mundo que el ensayo asocia con la barbarie.",
      },
    ],
  },
  errors: [
    "Error: resumir las tres obras como si dijeran lo mismo sobre Rosas. Causa: se reemplaza la lectura por una idea general del período. Corrección: citá un fragmento de cada obra y mostrá qué procedimiento usa cada una para tomar posición.",
    "Error: alterar una cita para que suene más clara. Causa: se confunde explicar con reescribir. Corrección: copiá las palabras del fragmento, marcá los cortes con […] y dejá la explicación fuera de la cita.",
    "Error: corregir la voz gauchesca como si fuera un error de ortografía. Causa: se lee el poema con la norma escolar y no con la construcción de la voz. Corrección: señalá formas como «letrao» o «dende» y explicá qué efecto producen en el canto.",
    "Error: tomar la tesis de civilización y barbarie como un dato objetivo. Causa: se olvida que Facundo es un ensayo con postura. Corrección: presentá esa oposición como tesis de Sarmiento y discutí con qué argumentos la sostiene en el fragmento.",
    "Error: interpretar El Matadero sin volver a la escena del unitario. Causa: se habla de violencia en abstracto. Corrección: citá el grito, las marcas de ropa y de cuerpo, y explicá cómo la chusma convierte esos signos en acusación.",
  ],
  practice: [
    {
      level: "base",
      statement: "Leé el fragmento de El Matadero. ¿En qué años sitúa el narrador los sucesos?",
      answer: "por los años de Cristo del 183",
      accepted: ["183", "años de 1830", "decada de 1830"],
      keywords: ["183"],
      invalid: [{ text: "No sé", ratio: 0 }, { text: "en el año de publicacion de la obra", ratio: 0 }],
      partial: [{ text: "en la epoca de Rosas", ratio: 0.5 }],
      explanation: "El narrador dice que los sucesos pasaban «por los años de Cristo del 183...».",
      hints: [
        "Buscá la oración donde el narrador ubica el tiempo de la historia.",
        "No respondas con el año de publicación de la obra.",
        "El texto deja el año incompleto a propósito.",
        "Copiá la fórmula temporal que usa el narrador.",
      ],
      errorTags: ["conceptual"],
    },
    {
      level: "base",
      statement: "En el fragmento de Facundo, ¿cuál es el mal que, según Sarmiento, aqueja a la República Argentina?",
      answer: "la extension",
      accepted: ["la extensión"],
      partial: [{ text: "habla de un territorio demasiado grande", ratio: 0.5 }],
      keywords: ["extension"],
      invalid: [{ text: "No sé", ratio: 0 }, { text: "el desierto", ratio: 0 }],
      explanation: "Sarmiento escribe: «El mal que aqueja a la República Argentina es la extensión».",
      hints: [
        "Buscá la oración que empieza nombrando un mal.",
        "No respondas con el nombre del caudillo.",
        "Esa frase funciona como tesis del capítulo.",
        "La respuesta es una sola palabra del fragmento.",
      ],
      errorTags: ["conceptual"],
    },
    {
      level: "base",
      statement: "Leé el canto I de Martín Fierro. ¿Con qué instrumento dice el hablante que se pone a cantar?",
      answer: "la viguela",
      accepted: ["vigüela", "la vigüela"],
      keywords: ["viguela"],
      invalid: [{ text: "No sé", ratio: 0 }, { text: "la guitarra", ratio: 0 }],
      partial: [{ text: "un instrumento de cuerda", ratio: 0.5 }],
      explanation: "La primera sextina dice: «Al compás de la vigüela».",
      hints: [
        "Releé la primera sextina del canto.",
        "El instrumento aparece en el segundo verso.",
        "No confundas el instrumento con la guitarra nombrada más adelante.",
        "Respondé con el nombre que usa el poema en esa sextina.",
      ],
      errorTags: ["conceptual"],
    },
    {
      level: "base",
      statement: "¿Qué grito detiene a la chusma en el fragmento de El Matadero?",
      answer: "alli viene un unitario",
      accepted: ["¡Allí viene un unitario!", "allí viene un unitario"],
      keywords: ["unitario"],
      invalid: [{ text: "No sé", ratio: 0 }, { text: "viva la federacion", ratio: 0 }],
      partial: [{ text: "nombra una identidad politica", ratio: 0.5 }],
      explanation: "El texto dice: «¡Allí viene un unitario!».",
      hints: [
        "Buscá el momento en que la matanza ya terminó.",
        "El grito nombra una identidad política.",
        "Después de ese grito, la chusma se detiene.",
        "Copiá el grito tal como aparece en el fragmento.",
      ],
      errorTags: ["conceptual"],
    },
    {
      level: "estandar",
      statement: "En El Matadero, ¿qué letreros aparecen en la casilla y qué dice el narrador que simbolizan?",
      answer: "viva la federacion viva el restaurador mueran los salvajes unitarios simbolizan la fe politica y religiosa",
      accepted: [],
      partial: [{ text: "simbolo de la fe politica y religiosa", ratio: 0.5 }, { text: "mueran los salvajes unitarios", ratio: 0.5 }],
      keywords: ["federacion", "unitarios", "simbolo"],
      invalid: [{ text: "No sé", ratio: 0 }, { text: "los letreros hablan del precio de la carne", ratio: 0 }],
      explanation: "Los letreros aclaman a la Federación y al Restaurador y condenan a los unitarios. El narrador los llama símbolo de la fe política y religiosa de esa gente.",
      hints: [
        "Buscá el párrafo de la casilla.",
        "Copiá los letreros sin cambiar las palabras.",
        "Después leé la oración que empieza con «Letreros muy significativos».",
        "La respuesta tiene que unir los letreros con lo que el narrador dice que simbolizan.",
      ],
      errorTags: ["justificacion"],
    },
    {
      level: "estandar",
      statement: "Según el retrato de Facundo, ¿por qué la mirada de Quiroga causa terror?",
      answer: "porque no miraba de frente y miraba por entre las cejas para hacerse temible",
      accepted: [],
      partial: [{ text: "no miraba nunca de frente", ratio: 0.5 }, { text: "miraba por entre las cejas", ratio: 0.5 }],
      keywords: ["frente", "cejas", "temible"],
      elements: [
        { rol: "mirada", valor: ["no miraba nunca de frente", "no miraba de frente"] },
        { rol: "cejas", valor: ["por entre las cejas", "entre las cejas"] },
      ],
      forbidden: ["miraba de frente", "por encima de las cejas"],
      invalid: [{ text: "No sé", ratio: 0 }, { text: "porque miraba de frente", ratio: 0 }],
      explanation: "El texto dice que no miraba de frente y que miraba por entre las cejas para hacerse temible.",
      hints: [
        "Buscá la oración sobre los ojos negros.",
        "El terror no se explica solo por el color de los ojos.",
        "El fragmento agrega un hábito de la mirada.",
        "Citá ese hábito y el efecto que el texto le atribuye.",
      ],
      errorTags: ["justificacion"],
    },
    {
      level: "estandar",
      statement: "En Martín Fierro, ¿qué significa que el hablante diga «Yo no soy cantor letrao»?",
      answer: "se presenta como cantor de tradicion oral y no como poeta letrado",
      accepted: ["no es un cantor letrado"],
      keywords: ["letrao", "oral"],
      invalid: [{ text: "No sé", ratio: 0 }, { text: "pide perdon porque no sabe cantar", ratio: 0 }],
      partial: [{ text: "voz de tradicion oral", ratio: 0.5 }],
      explanation: "La forma «letrao» marca la voz gauchesca y opone ese canto a la cultura letrada.",
      hints: [
        "No corrijas la palabra antes de interpretarla.",
        "Fijate qué contraste arma el hablante con su propio canto.",
        "La forma de la palabra también es parte del sentido.",
        "Explicá la presentación del hablante, no solo traduzcas el verso.",
      ],
      errorTags: ["conceptual"],
    },
    {
      level: "estandar",
      statement: "¿Cuál opción lee mejor la ironía de El Matadero?",
      answer: "el narrador finge elogiar el orden religioso y político para dejar ver su violencia",
      choices: [
        "el narrador finge elogiar el orden religioso y político para dejar ver su violencia",
        "el narrador describe el matadero con tono neutro y no toma posición sobre el rosismo",
        "el narrador copia un informe oficial y evita cualquier juicio sobre la vida religiosa",
        "el narrador celebra la cuaresma y pide más adhesión pública a los unitarios perseguidos",
      ],
      explanation: "La ironía aparece cuando el narrador presenta como justo un orden que el relato muestra como violento.",
      hints: [
        "Fijate si el tono del comienzo es neutro o si exagera el elogio.",
        "Una lectura irónica no toma al pie de la letra cada elogio.",
        "Descartá la opción que niega cualquier posición del narrador.",
        "Elegí la opción que relaciona el tono con la crítica.",
      ],
      errorTags: ["conceptual"],
    },
    {
      level: "desafio",
      statement: "Explicá cómo la escena «¡Allí viene un unitario!» convierte signos de ropa y de cuerpo en una acusación política.",
      answer: "la patilla el fraque y la falta de divisa se leen como pruebas de ser unitario",
      accepted: [],
      partial: [{ text: "la patilla en forma de u", ratio: 0.5 }, { text: "no trae divisa", ratio: 0.5 }, { text: "el fraque sin la divisa", ratio: 0.5 }],
      keywords: ["patilla", "divisa", "unitario"],
      invalid: [{ text: "No sé", ratio: 0 }, { text: "la escena prueba con documentos que el joven era unitario", ratio: 0 }],
      explanation: "La chusma lee la patilla, el fraque sin divisa y el modo de montar como pruebas de que el hombre es unitario.",
      hints: [
        "Releé las voces que siguen al grito.",
        "Anotá qué detalles miran antes de condenar.",
        "Esos detalles no son una prueba judicial: son signos que el grupo interpreta.",
        "Explicá el paso de la mirada al insulto.",
      ],
      errorTags: ["justificacion"],
    },
    {
      level: "desafio",
      statement: "¿Por qué la tesis de la extensión en Facundo no puede leerse solo como una descripción geográfica?",
      answer: "porque sarmiento usa la extension para explicar habitos ideas y el conflicto politico",
      accepted: ["explica habitos e ideas"],
      keywords: ["habitos", "ideas", "extension"],
      invalid: [{ text: "No sé", ratio: 0 }, { text: "porque es un mapa de la republica", ratio: 0 }],
      partial: [{ text: "deriva costumbres de ese mal", ratio: 0.5 }, { text: "porque habla de la campaña", ratio: 0.5 }],
      explanation: "Sarmiento presenta la extensión como un mal y deriva de ella caracteres, hábitos e ideas.",
      hints: [
        "Leé el título del capítulo I además de la primera tesis.",
        "Fijate si el texto se queda en el mapa o pasa a las costumbres.",
        "La inseguridad de la vida en la campaña es una de esas derivaciones.",
        "Explicá el paso de la geografía a la interpretación.",
      ],
      errorTags: ["justificacion"],
    },
    {
      level: "desafio",
      statement: "¿Cuál opción interpreta mejor la sextina «Yo no soy cantor letrao»?",
      answer: "la voz gauchesca se afirma en el canto oral y no en la cultura letrada",
      choices: [
        "la voz gauchesca se afirma en el canto oral y no en la cultura letrada",
        "el hablante pide disculpas porque no sabe escribir y abandona el canto",
        "el poema corrige la lengua del gaucho y la reemplaza por norma escolar",
        "la sextina describe un instrumento y no dice nada sobre la voz del cantor",
      ],
      explanation: "El hablante no abandona el canto: afirma que su saber está en la voz y en la payada.",
      hints: [
        "Leé la sextina completa, no solo el primer verso.",
        "Fijate si el hablante deja de cantar o si sigue cantando.",
        "La forma «letrao» es parte de esa voz.",
        "Descartá la opción que trata el verso como un error a corregir.",
      ],
      errorTags: ["conceptual"],
    },
    {
      level: "desafio",
      statement: "Compará, con una cita de cada obra, cómo El Matadero, Facundo y Martín Fierro toman posición frente al mundo rosista o frente al lugar del gaucho.",
      answer: "echeverria ironiza el matadero sarmiento acusa la barbarie y hernandez hace oir la voz del gaucho",
      accepted: ["echeverria usa la ironia sarmiento sostiene la tesis de la barbarie y hernandez construye la voz del gaucho"],
      keywords: ["ironia", "barbarie", "gaucho"],
      elements: [
        { rol: "matadero", valor: ["echeverria", "ironia", "ironiza"] },
        { rol: "facundo", valor: ["sarmiento", "barbarie"] },
        { rol: "fierro", valor: ["hernandez", "voz del gaucho", "voz gauchesca"] },
      ],
      invalid: [{ text: "No sé", ratio: 0 }, { text: "las tres obras defienden al rosismo", ratio: 0 }],
      partial: [{ text: "echeverria ironiza el matadero", ratio: 0.5 }],
      explanation: "Cada obra toma posición con un procedimiento distinto: ironía narrativa, tesis ensayística y voz gauchesca.",
      hints: [
        "Elegí una cita breve de cada fragmento.",
        "No compares solo los temas: compará los procedimientos.",
        "En una obra pesa la ironía, en otra la tesis y en otra la voz.",
        "Cerrá diciendo qué posición permite leer cada procedimiento.",
      ],
      errorTags: ["justificacion"],
    },
  ],
  examA: {
    title: "Simulacro A",
    reading: {
      id: "LEN-11-U1-T2-A",
      title: "El Matadero: Matasiete y el joven unitario",
      source: "Esteban Echeverría, El Matadero. Wikisource. El fragmento empieza después del grito trabajado en la lectura de práctica.",
      kind: "prosa",
      body: `—Trae pistoleras por pintar.

—Todos estos cajetillas unitarios son pintores como el diablo.

—¿A que no te le animás, Matasiete?

—¿A qué no?

—A que sí.

Matasiete era hombre de pocas palabras y de mucha acción. Tratándose de violencia, de agilidad, de destreza en el hacha, el cuchillo o el caballo, no hablaba y obraba. Lo habían picado: prendió la espuela a su caballo y se lanzó a brida suelta al encuentro del unitario.

Era éste un joven como de veinticinco años de gallarda y bien apuesta persona que mientras salían en borbotón de aquellas desaforadas bocas las anteriores exclamaciones trotaba hacia Barracas, muy ajeno de temer peligro alguno. Notando empero, las significativas miradas de aquel grupo de dogos de matadero, echa maquinalmente la diestra sobre las pistoleras de su silla inglesa, cuando una pechada al sesgo del caballo de Matasiete lo arroja de los lomos del suyo tendiéndolo a la distancia boca arriba y sin movimiento alguno.

—¡Viva Matasiete! —exclamó toda aquella chusma cayendo en tropel sobre la víctima como los caranchos rapaces sobre la osamenta de un buey devorado por el tigre.

Atolondrado todavía el joven, fue, lanzando una mirada de fuego sobre aquellos hombres feroces, hacia su caballo que permanecía inmóvil no muy distante a buscar en sus pistolas el desagravio y la venganza. Matasiete dando un salto le salió al encuentro y con fornido brazo asiéndolo de la corbata lo tendió en el suelo tirando al mismo tiempo la daga de la cintura y llevándola a su garganta.

Una tremenda carcajada y un nuevo viva estentóreo volvió a vitorearlo.

¡Qué nobleza de alma! ¡Qué bravura en los federales! siempre en pandillas cayendo como buitres sobre la víctima inerte.

—Degüéllalo, Matasiete: quiso sacar las pistolas. Degüéllalo como al toro.

—Pícaro unitario. Es preciso tusarlo.

—Tiene buen pescuezo para el violín.

—Tocale el violín

—Mejor es la resbalosa.

—Probemos, dijo Matasiete y empezó sonriendo a pasar el filo de su daga por la garganta del caído, mientras con la rodilla izquierda le comprimía el pecho y con la siniestra mano le sujetaba por los cabellos.

—No, no lo degüellen, exclamó de lejos la voz imponente del Juez del Matadero que se acercaba a caballo.

—A la casilla con él, a la casilla. Preparen la mazorca y las tijeras. ¡Mueran los salvajes unitarios! ¡Viva el Restaurador de las leyes!

—¡Viva Matasiete!

¡Mueran! ¡Vivan! repitieron en coro los espectadores y atándolo codo con codo, entre moquetes y tirones, entre vociferaciones e injurias, arrastraron al infeliz joven al banco del tormento como los sayones al Cristo.

La sala de la casilla tenía en su centro una grande y fornida mesa de la cual no salían los vasos de bebida y los naipes sino para dar lugar a las ejecuciones y torturas de los sayones federales del Matadero. Notábase además en un rincón otra mesa chica con recado de escribir y un cuaderno de apuntes y porción de sillas entre las que resaltaba un sillón de brazos destinado para el Juez. Un hombre, soldado en apariencia, sentado en una de ellas cantaba al son de la guitarra la resbalosa, tonada de inmensa popularidad entre los federales, cuando la chusma llegando en tropel al corredor de la casilla lanzó a empellones al joven unitario hacia el centro de la sala.`,
    },
    items: [
      {
        kind: "comprension",
        points: 1.5,
        statement: "¿Quién se lanza a caballo contra el joven y cómo lo presenta el narrador?",
        answer: "Matasiete hombre de pocas palabras y de mucha accion",
        accepted: [],
      partial: [{ text: "Matasiete", ratio: 0.5 }, { text: "hombre de pocas palabras y de mucha accion", ratio: 0.5 }],
        invalid: [{ text: "No sé", ratio: 0 }, { text: "el juez del matadero", ratio: 0 }],
      explanation: "El narrador dice que Matasiete era hombre de pocas palabras y de mucha acción, y que se lanzó contra el unitario.",
        hints: [
          "Buscá el nombre que la chusma desafía antes del ataque.",
          "Después leé la oración que presenta a ese hombre.",
          "El narrador contrasta su modo de hablar con su modo de actuar.",
          "La respuesta nombra a esa persona y el rasgo con que se la presenta.",
        ],
        errorType: "conceptual",
      },
      {
        kind: "comprension",
        points: 1.5,
        statement: "¿Hacia dónde trotaba el joven cuando lo atacan?",
        answer: "hacia Barracas",
        accepted: ["Barracas", "trotaba hacia Barracas"],
        invalid: [{ text: "No sé", ratio: 0 }, { text: "hacia la casilla", ratio: 0 }],
      partial: [{ text: "se alejaba del grupo", ratio: 0.5 }],
      explanation: "El texto dice que el joven trotaba hacia Barracas.",
        hints: [
          "Buscá la presentación del joven.",
          "El dato de lugar aparece antes de la caída.",
          "No confundas ese destino con la casilla, adonde lo llevan después.",
          "Respondé con el lugar que nombra el fragmento.",
        ],
        errorType: "conceptual",
      },
      {
        kind: "comprension",
        points: 1,
        statement: "¿Qué ordena el Juez del Matadero cuando llega a caballo?",
        answer: "que no lo degüellen y que lo lleven a la casilla",
        accepted: ["no lo deguellen y a la casilla"],
      partial: [{ text: "llevarlo a la casilla", ratio: 0.5 }],
        invalid: [{ text: "No sé", ratio: 0 }, { text: "que lo deguellen", ratio: 0 }],
      explanation: "El juez dice «No, no lo degüellen» y ordena llevarlo a la casilla.",
        hints: [
          "Buscá la intervención del juez.",
          "Primero detiene una acción que ya estaba empezando.",
          "Después indica adónde hay que llevar al joven.",
          "La respuesta incluye las dos partes de esa orden.",
        ],
        errorType: "conceptual",
      },
      {
        kind: "desarrollo",
        points: 2,
        statement: "Explicá la ironía de «¡Qué nobleza de alma! ¡Qué bravura en los federales!». Justificá con lo que el narrador dice a continuación.",
        answer: "el elogio es ironico porque despues dice que caen en pandillas como buitres sobre la victima inerte",
        accepted: ["elogio ironico porque caen como buitres", "la bravura es falsa porque atacan en pandilla a una victima inerte"],
        invalid: [{ text: "No sé", ratio: 0 }, { text: "el narrador elogia de verdad la bravura federal", ratio: 0 }],
      partial: [{ text: "el elogio no coincide con la escena", ratio: 0.5 }],
      explanation: "El narrador finge elogiar a los federales y enseguida muestra que atacan en grupo a una víctima caída.",
        hints: [
          "No tomes el elogio al pie de la letra.",
          "Leé la continuación inmediata de esa exclamación.",
          "Fijate si el grupo enfrenta a un rival en igualdad o a alguien ya caído.",
          "Explicá el contraste entre el elogio y la escena.",
        ],
        errorType: "justificacion",
      },
      {
        kind: "analisis",
        points: 2,
        statement: "Analizá la comparación «como los caranchos rapaces sobre la osamenta de un buey». ¿Qué imagen construye sobre la chusma?",
        answer: "presenta a la chusma como aves de rapina que caen sobre una victima",
        accepted: ["aves de rapina", "caen sobre la victima como caranchos"],
        invalid: [{ text: "No sé", ratio: 0 }, { text: "presenta a la chusma como un grupo ordenado", ratio: 0 }],
      partial: [{ text: "compara a la chusma con animales", ratio: 0.5 }],
      explanation: "La comparación animaliza a la chusma y la muestra cayendo en grupo sobre la víctima.",
        hints: [
          "Identificá el animal de la comparación.",
          "Preguntate qué hace ese animal con la osamenta.",
          "Después trasladá esa acción al grupo que ataca al joven.",
          "Nombrá la imagen y el efecto, sin cambiar las palabras de la cita.",
        ],
        errorType: "procedimiento",
      },
      {
        kind: "desarrollo",
        points: 1,
        statement: "¿Qué muestra la llegada del juez sobre el poder en el matadero?",
        answer: "el juez detiene el degüello y decide el tormento en la casilla",
        accepted: ["el juez decide que hacer con el joven"],
      partial: [{ text: "su voz detiene a Matasiete", ratio: 0.5 }],
        invalid: [{ text: "No sé", ratio: 0 }, { text: "el juez libera al joven", ratio: 0 }],
      explanation: "La voz del juez detiene el degüello y ordena el traslado a la casilla. El juez impone su autoridad sobre la chusma.",
        hints: [
          "Compará lo que estaba haciendo Matasiete con lo que ocurre cuando llega el juez.",
          "El juez no libera al joven.",
          "Fijate qué orden da después de impedir el degüello.",
          "Explicá qué poder ejerce esa voz.",
        ],
        errorType: "justificacion",
      },
      {
        kind: "analisis",
        points: 1,
        statement: "¿Qué función cumple la comparación final «como los sayones al Cristo»?",
        answer: "presenta el traslado como un tormento y a la victima como un condenado",
        accepted: [],
      partial: [{ text: "tormento", ratio: 0.5 }, { text: "victima como condenado", ratio: 0.5 }],
        invalid: [{ text: "No sé", ratio: 0 }, { text: "compara el traslado con una fiesta", ratio: 0 }],
      explanation: "La comparación eleva el traslado a la casilla a una escena de tormento.",
        hints: [
          "Ubicá la comparación al final del traslado.",
          "Preguntate qué escena religiosa evoca.",
          "No es una comparación festiva.",
          "Nombrá el efecto sobre la víctima y sobre el grupo.",
        ],
        errorType: "procedimiento",
      },
      {
        kind: "produccion",
        points: 0,
        selfCheck: true,
        minWords: 250,
        statement: "Escribí un texto de al menos 250 palabras que interprete este fragmento de El Matadero. Incluí dos citas fieles, la acción de Matasiete y la intervención del juez.",
        answer: "produccion sobre el matadero",
        invalid: [{ text: "No sé", ratio: 0 }],
      partial: [{ text: "produccion", ratio: 0.5 }],
      explanation: "Esta producción se autoevalúa con la rúbrica.",
        hints: [
          "Empezá por la situación del joven antes del ataque.",
          "Citá una frase del narrador sin cambiar las palabras.",
          "Después explicá la ironía o la comparación con los caranchos.",
          "Cerrá con la llegada del juez y el traslado a la casilla.",
        ],
        errorType: "justificacion",
        rubric: {
          minWords: 250,
          fragment:
            "El narrador finge elogiar a los federales y enseguida muestra que atacan en grupo a una víctima caída.",
          modelAnswer:
            "En este fragmento, El Matadero ya no describe solo el lugar de la matanza: muestra cómo la violencia política cae sobre un hombre concreto. El joven «trotaba hacia Barracas, muy ajeno de temer peligro alguno», y esa inocencia dura poco. Matasiete, «hombre de pocas palabras y de mucha acción», lo derriba de una pechada. La chusma no interviene para frenar el ataque: «cayendo en tropel sobre la víctima como los caranchos rapaces sobre la osamenta de un buey devorado por el tigre». La comparación no embellece la escena. Animaliza al grupo y lo muestra como una bandada que se arroja sobre un cuerpo ya vencido.\n\nLa ironía del narrador confirma esa lectura. Después de la carcajada, escribe: «¡Qué nobleza de alma! ¡Qué bravura en los federales! siempre en pandillas cayendo como buitres sobre la víctima inerte». El elogio y la escena se contradicen. No hay bravura individual: hay un grupo que actúa cuando la víctima está en el suelo. Matasiete llega a pasar «el filo de su daga por la garganta del caído», y el relato no presenta ese gesto como justicia, sino como un juego cruel.\n\nLa llegada del juez no corrige esa violencia. Su voz «imponente» detiene el degüello, pero no libera al joven. Ordena llevarlo a la casilla y preparar «la mazorca y las tijeras». El poder cambia de ejecutor y conserva el mismo sentido: el unitario sigue siendo un cuerpo disponible para el castigo. El traslado final, «como los sayones al Cristo», convierte la caminata hacia la casilla en una escena de tormento. Por eso el fragmento no se entiende solo como una pelea. Es una acusación: la Federación aparece aquí como una fuerza que humilla, se ríe y entrega a la víctima al juez del matadero.",
          criteria: [
            { name: "Contenido", description: "Interpreta el fragmento con dos citas fieles, la acción de Matasiete y la intervención del juez." },
            { name: "Organización", description: "Ordena el ataque, la ironía y la llegada del juez." },
            { name: "Cohesión", description: "Relaciona cada cita con la interpretación." },
            { name: "Normativa", description: "Copia las citas sin alterarlas y cuida la escritura." },
          ],
        },
      },
    ],
  },
  examB: {
    title: "Simulacro B",
    reading: {
      id: "LEN-11-U1-T2-B",
      title: "Martín Fierro, canto II",
      source: "José Hernández, El gaucho Martín Fierro, canto II, sextinas 20 a 37. Project Gutenberg, eBook #14765. Este pasaje no forma parte de la lectura de práctica.",
      kind: "poema",
      body: `Ninguno me hable de penas,
porque yo penado vivo,
y naides se muestre altivo
aunque en el estribo esté:
que suele quedarse a pie
el gaucho mas alvertido.

Junta esperencia en la vida
hasta pa dar y prestar
quien la tiene que pasar
entre sufrimiento y llanto,
porque nada enseña tanto
como el sufrir y el llorar.

Viene el hombre ciego al mundo,
cuartiándolo la esperanza,
y a poco andar ya lo alcanzan
las desgracias a empujones,
¡la pucha, que trae liciones
el tiempo con sus mudanzas!

Yo he conocido esta tierra
en que el paisano vivía
y su ranchito tenía
y sus hijos y mujer...
era una delicia el ver
como pasaba sus días.

Entonces... cuando el lucero
brillaba en el cielo santo,
y los gallos con su canto
nos decían que el día llegaba,
a la cocina rumbiaba
el gaucho... que un encanto.

Y sentao junto al jogón
a esperar que venga el día,
al cimarrón le prendía
hasta ponerse rechoncho,
mientras su china dormía
tapadita con su poncho.

Y apenas la madrugada
empezaba coloriar,
los pájaros a cantar,
y las gallinas a apiarse,
era cosa de largarse
cada cual a trabajar.

Este se ata las espuelas,
se sale el otro cantando,
uno busca un pellón blando,
este un lazo, otro un rebenque,
y los pingos relinchando
los llaman dende el palenque.

El que era pion domador
enderezaba al corral,
ande estaba el animal
bufidos que se las pela...
y más malo que su agüela,
se hacia astillas el bagual.

Y allí el gaucho inteligente,
en cuanto el potro enriendó,
los cueros le acomodó
y se le sentó en seguida,
que el hombre muestra en la vida
la astucia que Dios le dio.

Y en las playas corcoviando
pedazos se hacía el sotreta
mientras él por las paletas
le jugaba las lloronas,
y al ruido de las caronas
salía haciendo gambetas.

¡Ah, tiempos!... ¡Si era un orgullo
ver jinetear un paisano!
Cuando era gaucho baquiano,
aunque el potro se boliase,
no había uno que no parese
con el cabresto en la mano.

Y mientras domaban unos,
otros al campo salían
y la hacienda recogían,
las manadas repuntaban,
y ansí sin sentir pasaban
entretenidos el día.

Y verlos al cair la tarde
en la cocina riunidos,
con el juego bien prendido
y mil cosas que contar,
platicar muy divertidos
hasta después de cenar.

Y con el buche bien lleno
era cosa superior
irse en brazos del amor
a dormir como la gente,
pa empezar el día siguiente
las fainas del día anterior.

Ricuerdo ¡qué maravilla!
Cómo andaba la gauchada
siempre alegre y bien montada
y dispuesta pa el trabajo...
pero hoy en día... ¡barajo!
No se la ve de aporriada.

El gaucho más infeliz
tenía tropilla de un pelo,
no le faltaba un consuelo
y andaba la gente lista...
teniendo al campo la vista,
sólo vía hacienda y cielo.

Cuando llegaban las yerras,
¡cosa que daba calor!
Tanto gaucho pialador
y tironiador sin yel.
¡Ah, tiempos... pero si en él
se ha visto tanto primor!`,
    },
    items: [
      {
        kind: "comprension",
        points: 1.5,
        statement: "Según la primera sextina de este fragmento, ¿por qué el hablante pide que nadie le hable de penas?",
        answer: "porque el ya vive penado",
        accepted: ["porque yo penado vivo", "porque el vive penado"],
        invalid: [{ text: "No sé", ratio: 0 }, { text: "porque nadie conoce las penas", ratio: 0 }],
      partial: [{ text: "porque el hablante sufre", ratio: 0.5 }],
      explanation: "El hablante dice: «porque yo penado vivo».",
        hints: [
          "Leé la primera sextina del fragmento.",
          "La razón está en el segundo verso.",
          "No respondas con la idea general del canto anterior.",
          "Explicá la causa con las palabras del poema o con una paráfrasis fiel.",
        ],
        errorType: "conceptual",
      },
      {
        kind: "comprension",
        points: 1.5,
        statement: "¿Qué dice el hablante que enseña más que cualquier otra cosa?",
        answer: "el sufrir y el llorar",
        accepted: ["sufrir y llorar", "nada enseña tanto como el sufrir y el llorar"],
        invalid: [{ text: "No sé", ratio: 0 }, { text: "la esperanza", ratio: 0 }],
      partial: [{ text: "la experiencia de la vida", ratio: 0.5 }],
      explanation: "La sextina dice: «porque nada enseña tanto / como el sufrir y el llorar».",
        hints: [
          "Buscá la sextina que habla de la experiencia.",
          "El verso final de esa sextina nombra lo que enseña.",
          "No respondas solo con la palabra «esperencia».",
          "Copiá o parafraseá esa enseñanza.",
        ],
        errorType: "conceptual",
      },
      {
        kind: "comprension",
        points: 1,
        statement: "¿Qué tenía el paisano en el tiempo que el hablante recuerda?",
        answer: "su ranchito sus hijos y mujer",
        accepted: ["ranchito hijos y mujer"],
      partial: [{ text: "su ranchito", ratio: 0.5 }],
        invalid: [{ text: "No sé", ratio: 0 }, { text: "una tropilla de un pelo", ratio: 0 }],
      explanation: "El poema dice que el paisano «su ranchito tenía / y sus hijos y mujer».",
        hints: [
          "Buscá la sextina que empieza recordando esta tierra.",
          "El hablante enumera lo que el paisano tenía.",
          "No respondas con el trabajo de la mañana.",
          "Nombrá esos bienes del recuerdo.",
        ],
        errorType: "conceptual",
      },
      {
        kind: "desarrollo",
        points: 2,
        statement: "Explicá el contraste entre el recuerdo de la gauchada y el presente, a partir de la sextina que empieza con «Ricuerdo».",
        answer: "antes la gauchada andaba alegre y bien montada y hoy no se la ve de aporriada",
        accepted: ["antes alegre y hoy aporriada", "el recuerdo es de alegria y el presente de maltrato"],
        invalid: [{ text: "No sé", ratio: 0 }, { text: "hoy la gauchada sigue alegre y bien montada", ratio: 0 }],
      partial: [{ text: "antes la gauchada andaba alegre", ratio: 0.5 }],
      explanation: "El hablante recuerda a la gauchada alegre y bien montada, y dice que hoy no se la ve de aporriada.",
        hints: [
          "Leé la sextina del recuerdo.",
          "Separá lo que el hablante dice del pasado y lo que dice del presente.",
          "La palabra final de esa sextina nombra el estado actual.",
          "Explicá el contraste, no solo copies un verso.",
        ],
        errorType: "justificacion",
      },
      {
        kind: "analisis",
        points: 2,
        statement: "Elegí dos formas de la voz gauchesca en este fragmento, como «naides», «jogón» o «dende», y explicá qué efecto producen.",
        answer: "formas como naides y dende marcan la oralidad de la voz gauchesca",
        accepted: [],
      partial: [{ text: "marcan la oralidad", ratio: 0.5 }, { text: "construyen la voz del gaucho", ratio: 0.5 }],
        invalid: [{ text: "No sé", ratio: 0 }, { text: "son errores que hay que corregir", ratio: 0 }],
      explanation: "Esas formas no son descuidos: construyen una voz oral, distinta de la lengua escrita estándar.",
        hints: [
          "Buscá palabras que no coinciden con la forma escolar.",
          "No las corrijas: preguntate quién habla así.",
          "Compará esa forma con la que usarías en un texto formal.",
          "Nombrá dos formas y el efecto de oralidad.",
        ],
        errorType: "procedimiento",
      },
      {
        kind: "desarrollo",
        points: 1,
        statement: "¿Qué imagen del trabajo aparece en las sextinas de la madrugada y la doma?",
        answer: "un trabajo compartido de campo en el que cada uno sale a su tarea",
        accepted: ["cada cual a trabajar"],
      partial: [{ text: "trabajo de campo", ratio: 0.5 }],
        invalid: [{ text: "No sé", ratio: 0 }, { text: "un trabajo individual en la ciudad", ratio: 0 }],
      explanation: "Al amanecer cada uno sale a trabajar, y el domador enfrenta al bagual con destreza.",
        hints: [
          "Leé las sextinas que empiezan con la madrugada.",
          "Fijate si el trabajo es de una sola persona o de varios.",
          "Después mirá la escena del domador.",
          "Resumí esa imagen del trabajo.",
        ],
        errorType: "justificacion",
      },
      {
        kind: "analisis",
        points: 1,
        statement: "¿Qué función cumple la exclamación «¡Ah, tiempos!» en este fragmento?",
        answer: "marca la nostalgia por un tiempo pasado que el hablante valora",
        accepted: ["nostalgia", "valora el tiempo pasado"],
        invalid: [{ text: "No sé", ratio: 0 }, { text: "celebra el presente de la gauchada", ratio: 0 }],
      partial: [{ text: "abre un recuerdo", ratio: 0.5 }],
      explanation: "La exclamación abre el recuerdo valorado y prepara el contraste con el presente.",
        hints: [
          "Ubicá la exclamación en el fragmento.",
          "Fijate si celebra el presente o evoca otro tiempo.",
          "Después mirá qué dice de la gauchada.",
          "Nombrá la función de esa exclamación.",
        ],
        errorType: "procedimiento",
      },
      {
        kind: "produccion",
        points: 0,
        selfCheck: true,
        minWords: 250,
        statement: "Escribí un texto de al menos 250 palabras sobre este fragmento de Martín Fierro. Incluí dos citas fieles, el contraste entre pasado y presente, y una comparación con el procedimiento de Facundo o de El Matadero.",
        answer: "produccion sobre martin fierro",
        invalid: [{ text: "No sé", ratio: 0 }],
      partial: [{ text: "produccion", ratio: 0.5 }],
      explanation: "Esta producción se autoevalúa con la rúbrica.",
        hints: [
          "Empezá por la voz que habla en el fragmento.",
          "Citá un verso sin cambiar las palabras.",
          "Después explicá el contraste entre el recuerdo y el presente.",
          "Cerrá comparando esa voz con la tesis de Facundo o con la ironía de El Matadero.",
        ],
        errorType: "justificacion",
        rubric: {
          minWords: 250,
          fragment:
            "El hablante recuerda a la gauchada alegre y bien montada, y dice que hoy no se la ve de aporriada.",
          modelAnswer:
            "En este fragmento del canto II, Martín Fierro no se presenta solo como cantor: recuerda una forma de vida y denuncia lo que vino después. La voz es oral desde el comienzo. Dice «naides», «jogón» y «dende», y esas formas no deben corregirse como si fueran errores. Construyen a un hablante que cuenta desde adentro de la experiencia gauchesca. Cuando afirma «porque yo penado vivo», no pide compasión abstracta: dice que su conocimiento sale del padecimiento. Por eso puede sostener que «nada enseña tanto / como el sufrir y el llorar».\n\nEl recuerdo organiza el contraste. El paisano «su ranchito tenía / y sus hijos y mujer», y el día empezaba con el trabajo compartido: uno se ata las espuelas, otro sale cantando, el domador enfrenta al bagual. Esa escena no es solo costumbrista. Muestra una comunidad con tareas, destreza y orgullo. La exclamación «¡Ah, tiempos!» marca la nostalgia, y la sextina del recuerdo la vuelve denuncia: «Cómo andaba la gauchada / siempre alegre y bien montada / y dispuesta pa el trabajo... / pero hoy en día... ¡barajo! / No se la ve de aporriada». El pasado aparece como plenitud; el presente, como maltrato.\n\nEse procedimiento se distingue del de las otras obras del tema. Facundo interpreta la campaña desde una tesis, «El mal que aqueja a la República Argentina es la extensión», y lee en el paisaje y en el caudillo una explicación del país. El Matadero usa la ironía y la escena violenta para acusar al rosismo. Martín Fierro, en cambio, hace oír la voz del gaucho y convierte el recuerdo en una queja. Las tres obras miran el mismo mundo rural y político, pero no lo dicen del mismo modo. Aquí la denuncia no llega como ensayo ni como relato irónico: llega como canto de alguien que dice haber vivido lo que cuenta.",
          criteria: [
            { name: "Contenido", description: "Interpreta el fragmento con dos citas fieles, el contraste temporal y una comparación con otra obra." },
            { name: "Organización", description: "Ordena voz, recuerdo, denuncia y comparación final." },
            { name: "Cohesión", description: "Integra las citas en el comentario." },
            { name: "Normativa", description: "Mantiene las citas fieles y una escritura clara." },
          ],
        },
      },
    ],
  },
};
