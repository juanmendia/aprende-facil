import type { ModeloPack } from "./types";

const MATADERO = `A pesar de que la mía es historia, no la empezaré por el arca de Noé y la genealogía de sus ascendientes como acostumbraban hacerlo los antiguos historiadores españoles de América, que deben ser nuestros prototipos. Tengo muchas razones para no seguir ese ejemplo, las que callo por no ser difuso. Diré solamente que los sucesos de mi narración, pasaban por los años de Cristo del 183... Estábamos, a más, en cuaresma, época en que escasea la carne en Buenos Aires, porque la Iglesia, adoptando el precepto de Epicteto, sustine, abstine (sufre, abstente), ordena vigilia y abstinencia a los estómagos de los fieles, a causa de que la carne es pecaminosa, y, como dice el proverbio, busca a la carne. […]

Sucedió, pues, en aquel tiempo, una lluvia muy copiosa. Los caminos se anegaron; los pantanos se pusieron a nado y las calles de entrada y salida a la ciudad rebosaban en acuoso barro. Una tremenda avenida se precipitó de repente por el Riachuelo de Barracas, y extendió majestuosamente sus turbias aguas hasta el pie de las barrancas del Alto. […] Parecía el amago de un nuevo diluvio. Los beatos y beatas gimoteaban haciendo novenarios y continuas plegarias. Los predicadores atronaban el templo y hacían crujir el púlpito a puñetazos. Es el día del juicio, decían, el fin del mundo está por venir. La cólera divina rebosando se derrama en inundación. ¡Ay de vosotros, pecadores! ¡Ay de vosotros unitarios impíos que os mofáis de la Iglesia, de los santos, y no escucháis con veneración la palabra de los ungidos del Señor! […]

Las pobres mujeres salían sin aliento, anonadadas del templo, echando, como era natural, la culpa de aquella calamidad a los unitarios. […]

Lo que hace principalmente a mi historia es que por causa de la inundación estuvo quince días el matadero de la Convalecencia sin ver una sola cabeza vacuna, y que en uno o dos, todos los bueyes de quinteros y aguateros se consumieron en el abasto de la ciudad. […]

El matadero de la Convalecencia o del Alto, sito en las quintas al Sud de la ciudad, es una gran playa en forma rectangular colocada al extremo de dos calles, una de las cuales allí se termina y la otra se prolonga hacia el Este. […] En la casilla se hace la recaudación del impuesto de corrales, se cobran las multas por violación de reglamentos y se sienta el juez del matadero, personaje importante, caudillo de los carniceros y que ejerce la suma del poder en aquella pequeña república por delegación del Restaurador. […] a no resaltar sobre su blanca pintura los siguientes letreros rojos: "Viva la Federación", "Viva el Restaurador y la heroína doña Encarnación Ezcurra", "Mueran los salvajes unitarios". Letreros muy significativos, símbolo de la fe política y religiosa de la gente del matadero. […]

Mas de repente la ronca voz de un carnicero gritó:

—¡Allí viene un unitario! —y al oír tan significativa palabra toda aquella chusma se detuvo como herida de una impresión subitánea.

—¿No le ven la patilla en forma de U? No trae divisa en el fraque ni luto en el sombrero.

—Perro unitario.

—Es un cajetilla.

—Monta en silla como los gringos.

—La mazorca con él

—¡La tijera!

—Es preciso sobarlo.`;

const FACUNDO = `La inmensa extensión de país que está en sus extremos, es enteramente despoblada, y ríos navegables posee que no ha surcado aún el frágil barquichuelo. […] El mal que aqueja a la República Argentina es la extensión: el desierto la rodea por todas partes y se le insinúa en las entrañas; la soledad, el despoblado sin una habitación humana, son, por lo general, los límites incuestionables entre unas y otras provincias. Allí la inmensidad por todas partes: inmensa la llanura, inmensos los bosques, inmensos los ríos, el horizonte siempre incierto, siempre confundiéndose con la tierra, entre celajes y vapores tenues, que no dejan, en la lejana perspectiva, señalar el punto en que el mundo acaba y principia el cielo. Al sud y al norte acéchanla los salvajes, que aguardan las noches de luna para caer, cual enjambre de hienas, sobre los ganados que pacen en los campos y sobre las indefensas poblaciones. En la solitaria caravana de carretas que atraviesa pesadamente las Pampas, y que se detiene a reposar por momentos, la tripulación reunida en torno del escaso fuego vuelve maquinalmente la vista hacia el sud al más ligero susurro del viento que agita las yerbas secas, para hundir sus miradas en las tinieblas profundas de la noche, en busca de los bultos siniestros de la horda salvaje que puede de un momento a otro sorprenderla desapercibida. […] Esta inseguridad de la vida, que es habitual y permanente en las campañas, imprime, a mi parecer, en el carácter argentino cierta resignación estoica para la muerte violenta, que hace de ella uno de los percances inseparables de la vida, una manera de morir como cualquiera otra; y puede quizá explicar en parte la indiferencia con que dan y reciben la muerte, sin dejar en los que sobreviven impresiones profundas y duraderas. […]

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
Y veremos quién es menos.`;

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
      source: "José Hernández, El gaucho Martín Fierro (1872), canto I, sextinas 1 a 11. Project Gutenberg, eBook #14765.",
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
        body: "El romanticismo rioplatense mira el paisaje, la política y el sujeto local, y discute qué país se está formando. Echeverría usa el relato y la ironía. Sarmiento usa el ensayo y la oposición entre civilización y barbarie, una tesis discutible que hay que leer como postura del autor, no como verdad neutra. Hernández usa el verso gauchesco para hacer oír una denuncia desde la voz del gaucho. Cruzar literatura e historia no significa reemplazar el texto por el dato histórico. Significa leer cómo cada obra toma posición frente a Rosas, frente al conflicto entre unitarios y federales y frente al lugar del gaucho. La cita fiel, con los cortes marcados, es la base de ese cruce.",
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
      accepted: ["la extensión", "el desierto"],
      keywords: ["extension"],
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
      accepted: ["simbolo de la fe politica y religiosa", "mueran los salvajes unitarios"],
      keywords: ["federacion", "unitarios", "simbolo"],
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
      accepted: ["no miraba nunca de frente", "miraba por entre las cejas"],
      keywords: ["frente", "cejas", "temible"],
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
      accepted: ["no es un cantor letrado", "voz de tradicion oral"],
      keywords: ["letrao", "oral"],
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
      accepted: ["la patilla en forma de u", "no trae divisa", "signos de ropa"],
      keywords: ["patilla", "divisa", "unitario"],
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
      accepted: ["explica habitos e ideas", "no es solo geografia"],
      keywords: ["habitos", "ideas", "extension"],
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
      accepted: ["ironia de echeverria", "tesis de sarmiento", "voz de hernandez"],
      keywords: ["ironia", "barbarie", "gaucho"],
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
      title: "El Matadero: la casilla y el unitario",
      source: "Esteban Echeverría, El Matadero. Wikisource. Cortes marcados con […].",
      kind: "prosa",
      body: `El matadero de la Convalecencia o del Alto, sito en las quintas al Sud de la ciudad, es una gran playa en forma rectangular colocada al extremo de dos calles, una de las cuales allí se termina y la otra se prolonga hacia el Este. Esta playa con declive al Sud, está cortada por un zanjón labrado por la corriente de las aguas pluviales en cuyos bordes laterales se muestran innumerables cuevas de ratones y cuyo cauce, recoge en tiempo de lluvia, toda la sangraza seca o reciente del matadero. En la junción del ángulo recto hacia el Oeste está lo que llaman la casilla, edificio bajo, de tres piezas de media agua con corredor al frente que da a la calle y palenque para atar caballos, a cuya espalda se notan varios corrales de palo a pique de ñandubay con sus fornidas puertas para encerrar el ganado.

Estos corrales son en tiempo de invierno un verdadero lodazal en el cual los animales apeñuscados se hunden hasta el encuentro y quedan como pegados y casi sin movimiento. En la casilla se hace la recaudación del impuesto de corrales, se cobran las multas por violación de reglamentos y se sienta el juez del matadero, personaje importante, caudillo de los carniceros y que ejerce la suma del poder en aquella pequeña república por delegación del Restaurador. Fácil es calcular qué clase de hombre se requiere para el desempeño de semejante cargo. La casilla, por otra parte, es un edificio tan ruin y pequeño que nadie lo notaría en los corrales a no estar asociado su nombre al del terrible juez y a no resaltar sobre su blanca pintura los siguientes letreros rojos: "Viva la Federación", "Viva el Restaurador y la heroína doña Encarnación Ezcurra", "Mueran los salvajes unitarios". Letreros muy significativos, símbolo de la fe política y religiosa de la gente del matadero. […]

La perspectiva del matadero a la distancia era grotesca, llena de animación. Cuarenta y nueve reses estaban tendidas sobre sus cueros y cerca de doscientas personas hollaban aquel suelo de lodo regado con la sangre de sus arterias. En torno de cada res resaltaba un grupo de figuras humanas de tez y raza distinta. La figura más prominente de cada grupo era el carnicero con el cuchillo en mano, brazo y pecho desnudos, cabello largo y revuelto, camisa y chiripá y rostro embadurnado de sangre. […]

Mas de repente la ronca voz de un carnicero gritó:

—¡Allí viene un unitario! —y al oír tan significativa palabra toda aquella chusma se detuvo como herida de una impresión subitánea.

—¿No le ven la patilla en forma de U? No trae divisa en el fraque ni luto en el sombrero.

—Perro unitario.

—Es un cajetilla.

—Monta en silla como los gringos.

—La mazorca con él

—¡La tijera!

—Es preciso sobarlo.`,
    },
    items: [
      {
        kind: "comprension",
        points: 1.5,
        statement: "Según el fragmento, ¿quién ejerce el poder en la casilla y de quién lo recibe?",
        answer: "el juez del matadero por delegacion del restaurador",
        accepted: ["el juez del matadero", "por delegacion del restaurador"],
        keywords: ["juez", "restaurador"],
        explanation: "El juez del matadero ejerce el poder por delegación del Restaurador.",
        hints: [
          "Buscá el párrafo donde se nombra al juez.",
          "El texto dice de quién recibe ese poder.",
          "No respondas solo con el nombre del Restaurador.",
          "La respuesta tiene que unir al juez con esa delegación.",
        ],
        errorType: "conceptual",
      },
      {
        kind: "comprension",
        points: 1.5,
        statement: "¿Qué tres letreros resaltan sobre la pintura de la casilla?",
        answer: "viva la federacion viva el restaurador y mueran los salvajes unitarios",
        accepted: ["viva la federacion", "mueran los salvajes unitarios"],
        keywords: ["federacion", "restaurador", "unitarios"],
        explanation: "Los letreros son «Viva la Federación», «Viva el Restaurador y la heroína doña Encarnación Ezcurra» y «Mueran los salvajes unitarios».",
        hints: [
          "Buscá la oración que presenta los letreros rojos.",
          "Copiá las fórmulas, no las parafrasees.",
          "Son tres consignas, no una sola.",
          "La respuesta tiene que incluir las tres ideas.",
        ],
        errorType: "conceptual",
      },
      {
        kind: "comprension",
        points: 1,
        statement: "¿Qué detalle de la patilla menciona la chusma para reconocer al unitario?",
        answer: "la patilla en forma de u",
        accepted: ["patilla en forma de u", "forma de u"],
        keywords: ["patilla"],
        explanation: "Una voz pregunta: «¿No le ven la patilla en forma de U?».",
        hints: [
        "Releé las voces del simulacro que siguen al grito.",
        "El detalle está formulado como pregunta.",
          "No respondas con la divisa: ese es otro signo.",
          "Copiá la forma que el texto nombra.",
        ],
        errorType: "conceptual",
      },
      {
        kind: "desarrollo",
        points: 2,
        statement: "Explicá por qué el narrador llama a los letreros «símbolo de la fe política y religiosa». Justificá con el fragmento.",
        answer: "porque unen la adhesion federal el culto al restaurador y la condena de los unitarios",
        accepted: ["fe politica y religiosa", "adhesion federal"],
        keywords: ["politica", "religiosa", "unitarios"],
        explanation: "Los letreros mezclan consigna política, culto al Restaurador y condena religiosa de los unitarios.",
        hints: [
          "No te quedes en la palabra «símbolo».",
          "Relacioná cada letrero con una adhesión o una condena.",
          "El narrador une lo político y lo religioso en la misma frase.",
          "Justificá con los letreros citados.",
        ],
        errorType: "justificacion",
      },
      {
        kind: "analisis",
        points: 2,
        statement: "Analizá el procedimiento descriptivo del comienzo del fragmento: ¿qué elementos del lugar selecciona el narrador y qué efecto produce esa selección?",
        answer: "selecciona el zanjon la sangraza los corrales y el lodazal y produce un efecto de degradacion",
        accepted: ["sangraza", "lodazal", "degradacion"],
        keywords: ["sangraza", "lodazal"],
        explanation: "La descripción selecciona zanjón, sangraza, corrales y lodazal, y construye un espacio degradado antes de la escena política.",
        hints: [
          "Anotá los elementos concretos del lugar.",
          "Preguntate si esa selección embellece o degrada el espacio.",
          "Después relacioná ese efecto con lo que ocurre en la casilla.",
          "La respuesta tiene que nombrar elementos y efecto.",
        ],
        errorType: "procedimiento",
      },
      {
        kind: "desarrollo",
        points: 1,
        statement: "¿Por qué la falta de divisa funciona, en esta escena, como una prueba para la chusma?",
        answer: "porque la divisa era una marca de adhesion federal y su ausencia se lee como oposicion",
        accepted: ["marca de adhesion federal", "ausencia de divisa"],
        keywords: ["divisa", "federal"],
        explanation: "En el contexto rosista, la divisa marcaba adhesión. La chusma lee su ausencia como signo de unitario.",
        hints: [
          "Buscá la voz que dice que el hombre no trae divisa.",
          "Relacioná ese detalle con el conflicto entre unitarios y federales.",
          "La chusma no pide otra prueba.",
          "Explicá qué valor político tenía ese signo.",
        ],
        errorType: "justificacion",
      },
      {
        kind: "analisis",
        points: 1,
        statement: "¿Qué efecto produce la acumulación de voces después del grito «¡Allí viene un unitario!»?",
        answer: "muestra una condena colectiva que se arma antes de cualquier juicio",
        accepted: ["condena colectiva", "voces de la chusma"],
        keywords: ["colectiva", "voces"],
        explanation: "La acumulación de voces muestra que la condena se arma en grupo y de inmediato.",
        hints: [
          "Contá cuántas voces intervienen.",
          "Fijate si alguna voz pide pruebas o si todas condenan.",
          "El efecto no es de diálogo ordenado.",
          "Nombrá el efecto de esa acumulación.",
        ],
        errorType: "procedimiento",
      },
      {
        kind: "produccion",
        points: 0,
        selfCheck: true,
        minWords: 250,
        statement: "Escribí un texto de al menos 250 palabras que interprete este fragmento de El Matadero. Incluí dos citas fieles, el papel del Restaurador y la escena del unitario.",
        answer: "produccion sobre el matadero",
        explanation: "Esta producción se autoevalúa con la rúbrica.",
        hints: [
          "Empezá por una idea sobre el espacio del matadero.",
          "Citá un letrero sin cambiar las palabras.",
          "Después pasá a la escena del unitario y citá el grito o un signo de ropa.",
          "Cerrá relacionando descripción, poder y violencia política.",
        ],
        errorType: "justificacion",
        rubric: {
          minWords: 250,
          modelAnswer:
            "En este fragmento, El Matadero convierte un espacio de faena en una escena política. El narrador describe el zanjón, la sangraza y el lodazal, y después presenta la casilla, donde el juez «ejerce la suma del poder en aquella pequeña república por delegación del Restaurador». Los letreros «Viva la Federación» y «Mueran los salvajes unitarios» no decoran el edificio: el narrador los llama «símbolo de la fe política y religiosa de la gente del matadero». Cuando la matanza termina, el grito «¡Allí viene un unitario!» desplaza la violencia hacia un hombre leído por la patilla, la falta de divisa y el modo de montar. La descripción prepara esa condena: el lugar ya estaba organizado por el poder rosista antes de que apareciera la víctima.",
          criteria: [
            { name: "Contenido", description: "Interpreta el fragmento con citas fieles, el poder del Restaurador y la escena del unitario." },
            { name: "Organización", description: "Ordena descripción, casilla, letreros y escena final." },
            { name: "Cohesión", description: "Relaciona las citas con la interpretación y no las deja sueltas." },
            { name: "Normativa", description: "Copia las citas sin alterarlas y cuida la escritura del comentario." },
          ],
        },
      },
    ],
  },
  examB: {
    title: "Simulacro B",
    reading: {
      id: "LEN-11-U1-T2-B",
      title: "Facundo: la extensión y el retrato",
      source: "Domingo Faustino Sarmiento, Facundo (1874), capítulos I y V. Wikisource. Cortes marcados con […].",
      kind: "prosa",
      body: `El mal que aqueja a la República Argentina es la extensión: el desierto la rodea por todas partes y se le insinúa en las entrañas; la soledad, el despoblado sin una habitación humana, son, por lo general, los límites incuestionables entre unas y otras provincias. Allí la inmensidad por todas partes: inmensa la llanura, inmensos los bosques, inmensos los ríos, el horizonte siempre incierto, siempre confundiéndose con la tierra, entre celajes y vapores tenues, que no dejan, en la lejana perspectiva, señalar el punto en que el mundo acaba y principia el cielo. Al sud y al norte acéchanla los salvajes, que aguardan las noches de luna para caer, cual enjambre de hienas, sobre los ganados que pacen en los campos y sobre las indefensas poblaciones. […] Esta inseguridad de la vida, que es habitual y permanente en las campañas, imprime, a mi parecer, en el carácter argentino cierta resignación estoica para la muerte violenta, que hace de ella uno de los percances inseparables de la vida, una manera de morir como cualquiera otra; y puede quizá explicar en parte la indiferencia con que dan y reciben la muerte, sin dejar en los que sobreviven impresiones profundas y duraderas. […]

Pero las provincias se vengaron, mandándole en Rosas mucho y demasiado de la barbarie que a ellas les sobraba. Harto caro la han pagado los que decían: "la República Argentina acaba en el Arroyo del Medio." Ahora llega desde los Andes hasta el mar: la barbarie y la violencia bajaron a Buenos Aires más allá del nivel de las provincias. […] Buenos Aires, en lugar de mandar ahora luces, riqueza y prosperidad al interior, mándale sólo cadenas, hordas exterminadoras y tiranuelos subalternos. ¡También se venga del mal que las provincias le hicieron con prepararle a Rosas!

Facundo, porque así lo llamaron largo tiempo los pueblos del interior; el general D. Facundo Quiroga, el Exmo. Brigadier general D. Juan Facundo Quiroga, todo eso vino después, cuando la sociedad lo recibió en su seno y la victoria lo hubo coronado de laureles: Facundo, pues, era de estatura baja y fornida; sus anchas espaldas sostenían sobre un cuello corto una cabeza bien formada, cubierta de pelo espesísimo, negro y ensortijado. Su cara un poco ovalada estaba hundida en medio de un bosque de pelo, a que correspondía una barba igualmente crespa y negra, que subía hasta los juanetes, bastante pronunciados para descubrir una voluntad firme y tenaz. Sus ojos negros, llenos de fuego y sombreados por pobladas cejas, causaban una sensación involuntaria de terror en aquellos sobre quienes alguna vez llegaban a fijarse; porque Facundo no miraba nunca de frente, y por hábito, por arte, por deseo de hacerse siempre temible, tenía de ordinario la cabeza inclinada, y miraba por entre las cejas, como el Alí-Bajá de Monvoisin. […] La estructura de su cabeza revelaba, sin embargo, bajo esta cubierta selvática, la organización privilegiada de los hombres nacidos para mandar.`,
    },
    items: [
      {
        kind: "comprension",
        points: 1.5,
        statement: "Según el fragmento de Facundo, ¿qué mal aqueja a la República Argentina?",
        answer: "la extension",
        accepted: ["la extensión"],
        keywords: ["extension"],
        explanation: "Sarmiento afirma que el mal es la extensión.",
        hints: [
          "Leé la primera oración del fragmento.",
          "La tesis nombra un mal, no un caudillo.",
          "Esa palabra vuelve a explicarse con el desierto y la soledad.",
          "Respondé con la palabra de la tesis.",
        ],
        errorType: "conceptual",
      },
      {
        kind: "comprension",
        points: 1.5,
        statement: "¿Qué efecto, según Sarmiento, imprime en el carácter argentino la inseguridad de la vida en las campañas?",
        answer: "cierta resignacion estoica para la muerte violenta",
        accepted: ["resignacion estoica", "muerte violenta"],
        keywords: ["resignacion", "muerte"],
        explanation: "El texto habla de «cierta resignación estoica para la muerte violenta».",
        hints: [
          "Buscá el párrafo de la inseguridad de la vida.",
          "El efecto no es solo el miedo.",
          "El texto nombra una resignación.",
          "Copiá la fórmula del fragmento.",
        ],
        errorType: "conceptual",
      },
      {
        kind: "comprension",
        points: 1,
        statement: "¿Cómo miraba Facundo, según el retrato?",
        answer: "no miraba nunca de frente y miraba por entre las cejas",
        accepted: ["por entre las cejas", "no miraba de frente"],
        keywords: ["frente", "cejas"],
        explanation: "El retrato dice que no miraba de frente y que miraba por entre las cejas.",
        hints: [
          "Buscá la oración de los ojos negros.",
          "El texto explica el hábito de la mirada.",
          "No respondas solo con el color de los ojos.",
          "Copiá el modo de mirar que describe Sarmiento.",
        ],
        errorType: "conceptual",
      },
      {
        kind: "desarrollo",
        points: 2,
        statement: "Explicá cómo el retrato de Quiroga pasa de los rasgos físicos a una interpretación del mando. Justificá con el fragmento.",
        answer: "los rasgos fisicos se leen como voluntad de mando y como deseo de hacerse temible",
        accepted: ["voluntad firme y tenaz", "hacerse siempre temible"],
        keywords: ["voluntad", "temible", "mandar"],
        explanation: "Sarmiento lee en los juanetes una voluntad tenaz, en la mirada un deseo de hacerse temible y en la cabeza una organización para mandar.",
        hints: [
          "Anotá primero dos rasgos físicos.",
          "Después buscá qué interpretación agrega el narrador a cada rasgo.",
          "El cierre del retrato habla de hombres nacidos para mandar.",
          "La justificación tiene que mostrar ese paso.",
        ],
        errorType: "justificacion",
      },
      {
        kind: "analisis",
        points: 2,
        statement: "Analizá la enumeración «inmensa la llanura, inmensos los bosques, inmensos los ríos». ¿Qué efecto produce la repetición?",
        answer: "la repeticion amplifica la idea de inmensidad y sostiene la tesis de la extension",
        accepted: ["amplifica la inmensidad", "refuerza la tesis"],
        keywords: ["inmensidad", "repeticion"],
        explanation: "La repetición de «inmensa» e «inmensos» amplifica el desierto y sostiene la tesis de la extensión.",
        hints: [
          "Fijate qué palabra se repite con variaciones de género y número.",
          "Preguntate si la enumeración informa o intensifica.",
          "Relacioná ese efecto con la tesis del comienzo.",
          "Nombrá el recurso y su efecto.",
        ],
        errorType: "procedimiento",
      },
      {
        kind: "desarrollo",
        points: 1,
        statement: "¿Por qué la frase sobre Rosas y la barbarie debe leerse como tesis y no como dato neutral?",
        answer: "porque sarmiento interpreta el conflicto y toma posicion contra esa barbarie",
        accepted: ["toma posicion", "interpreta el conflicto"],
        keywords: ["posicion", "barbarie"],
        explanation: "Sarmiento no solo informa: acusa a las provincias de haber mandado barbarie en Rosas.",
        hints: [
          "Leé la oración que nombra a Rosas.",
          "Fijate si el tono es descriptivo o acusatorio.",
          "La palabra «barbarie» ya es una valoración.",
          "Explicá por qué esa valoración es una postura.",
        ],
        errorType: "justificacion",
      },
      {
        kind: "analisis",
        points: 1,
        statement: "¿Qué función cumple la comparación de la mirada de Quiroga con el Alí-Bajá de Monvoisin?",
        answer: "vuelve visible el efecto de terror de esa mirada",
        accepted: ["efecto de terror", "comparacion"],
        keywords: ["terror", "mirada"],
        explanation: "La comparación acerca la mirada de Quiroga a una imagen conocida de amenaza.",
        hints: [
          "Ubicá la comparación al final de la oración de la mirada.",
          "Preguntate qué agrega esa referencia que el dato físico solo no muestra.",
          "La comparación no describe el paisaje.",
          "Nombrá el efecto sobre el lector.",
        ],
        errorType: "procedimiento",
      },
      {
        kind: "produccion",
        points: 0,
        selfCheck: true,
        minWords: 250,
        statement: "Escribí un texto de al menos 250 palabras que relacione la tesis de la extensión con el retrato de Quiroga. Incluí dos citas fieles de Facundo y una comparación con la voz de Martín Fierro.",
        answer: "produccion sobre facundo",
        explanation: "Esta producción se autoevalúa con la rúbrica.",
        hints: [
          "Empezá por la tesis de la extensión y citala sin cambiar palabras.",
          "Después pasá al retrato y citá la mirada de Quiroga.",
          "Explicá cómo el ensayo interpreta esos rasgos.",
          "Cerrá comparando ese procedimiento con la voz gauchesca de Martín Fierro.",
        ],
        errorType: "justificacion",
        rubric: {
          minWords: 250,
          modelAnswer:
            "Sarmiento abre su interpretación con una tesis: «El mal que aqueja a la República Argentina es la extensión». Esa frase no describe solo un mapa. El ensayo deriva de la extensión, el desierto y la inseguridad de la campaña ciertos hábitos, entre ellos «cierta resignación estoica para la muerte violenta». El retrato de Quiroga continúa esa operación. Los rasgos físicos no quedan sueltos: la barba y los juanetes se leen como «una voluntad firme y tenaz», y la mirada «por entre las cejas» se explica por el «deseo de hacerse siempre temible». Así, el caudillo aparece como figura de un mundo que el ensayo asocia con la barbarie. Martín Fierro trabaja de otro modo: no interpreta al gaucho desde afuera, sino que construye su voz. Cuando el hablante dice «Yo no soy cantor letrao», la denuncia y la identidad pasan por el canto. Facundo argumenta con tesis y retrato; el poema gauchesco hace oír una voz.",
          criteria: [
            { name: "Contenido", description: "Relaciona la tesis de la extensión con el retrato y compara ese procedimiento con Martín Fierro." },
            { name: "Organización", description: "Ordena tesis, derivaciones, retrato y comparación final." },
            { name: "Cohesión", description: "Integra las citas en la argumentación." },
            { name: "Normativa", description: "Mantiene las citas fieles y una escritura clara." },
          ],
        },
      },
    ],
  },
};
