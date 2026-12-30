import type { Topic, Unit } from "@/lib/catalog";

type TopicDraft = {
  id: string;
  title: string;
  aliases: string[];
  subtopics: string[];
  layer?: Topic["layer"];
  layerLabel?: string;
  jurisdictions?: string[];
  crossLinks?: string[];
};

type UnitDraft = {
  id: string;
  canonicalYear: number;
  order: number;
  title: string;
  topics: TopicDraft[];
};

const UNITS: UnitDraft[] = [
  {
    id: "LEN-07-U1",
    canonicalYear: 7,
    order: 1,
    title: "Comprensión y producción oral",
    topics: [
      {
        id: "LEN-07-U1-T1",
        title: "Comunicación, circuito del habla y funciones del lenguaje",
        aliases: ["circuito de la comunicación", "funciones del lenguaje", "emisor y receptor"],
        subtopics: [
          "Emisor, receptor, mensaje, canal, código y contexto",
          "Función referencial, emotiva, apelativa, fática, metalingüística y poética",
          "Ruidos y malentendidos en la comunicación",
          "Registro según destinatario y situación",
        ],
      },
      {
        id: "LEN-07-U1-T2",
        title: "Narración y exposición oral: escuchar, tomar notas y contar",
        aliases: ["narración oral", "exposición oral", "toma de notas"],
        subtopics: [
          "Escucha de narraciones: hechos, personajes, tiempo y espacio",
          "Escucha de exposiciones: tema, subtemas y ejemplos",
          "Toma de notas y recuperación oral",
          "Renarrar con orden temporal y causal",
          "Exponer con presentación, desarrollo y cierre",
        ],
      },
    ],
  },
  {
    id: "LEN-07-U2",
    canonicalYear: 7,
    order: 2,
    title: "Lectura y producción escrita",
    topics: [
      {
        id: "LEN-07-U2-T1",
        title: "Estrategias de lectura: paratexto, tema, inferencias y vocabulario",
        aliases: ["comprensión lectora", "paratexto", "inferencias"],
        subtopics: [
          "Paratexto verbal e icónico",
          "Tema e ideas principales",
          "Información explícita e inferencias",
          "Vocabulario por contexto, familia de palabras y diccionario",
          "Propósitos de lectura",
        ],
      },
      {
        id: "LEN-07-U2-T2",
        title: "Texto narrativo: secuencia, narrador, descripción y diálogo",
        aliases: ["texto narrativo", "narrador", "descripción y diálogo"],
        subtopics: [
          "Situación inicial, conflicto y desenlace",
          "Narrador en primera y tercera persona",
          "Marco: tiempo y espacio",
          "Descripción en el relato",
          "Diálogo y raya de diálogo",
        ],
      },
      {
        id: "LEN-07-U2-T3",
        title: "Texto expositivo e instructivo",
        aliases: ["texto expositivo", "texto instructivo", "consignas"],
        subtopics: [
          "Trama expositiva: definir, explicar y ejemplificar",
          "Recursos: definición, ejemplo, comparación y reformulación",
          "Texto instructivo: objetivo, materiales y pasos",
          "Orden, verbos y claridad de las consignas",
        ],
      },
      {
        id: "LEN-07-U2-T4",
        title: "Carta, correo y textos de la vida cotidiana",
        aliases: ["carta formal", "correo electrónico", "textos cotidianos"],
        subtopics: [
          "Carta formal e informal: partes y registro",
          "Correo electrónico: asunto, saludo y cierre",
          "Nota, aviso y mensaje breve",
          "Adecuación al destinatario",
        ],
      },
      {
        id: "LEN-07-U2-T5",
        title: "Textos periodísticos iniciales: noticia y crónica breve",
        aliases: ["noticia", "crónica", "pirámide invertida"],
        subtopics: [
          "Noticia: qué, quién, cuándo, dónde, cómo y por qué",
          "Titular, copete y cuerpo",
          "Hechos y opiniones",
          "Crónica breve: orden temporal",
        ],
      },
    ],
  },
  {
    id: "LEN-07-U3",
    canonicalYear: 7,
    order: 3,
    title: "Literatura",
    topics: [
      {
        id: "LEN-07-U3-T1",
        title: "Géneros literarios: mito, leyenda y cuento",
        aliases: ["géneros literarios", "mito", "leyenda", "cuento"],
        subtopics: [
          "Género narrativo, lírico y dramático",
          "Mito: origen, dioses y explicación simbólica",
          "Leyenda: lugar, comunidad y transmisión oral",
          "Cuento: brevedad, unidad de efecto y conflicto",
        ],
      },
      {
        id: "LEN-07-U3-T2",
        title: "Poesía: verso, ritmo, rima y recursos iniciales",
        aliases: ["poesía", "rima", "recursos poéticos"],
        subtopics: [
          "Verso, estrofa y poema",
          "Ritmo y rima asonante y consonante",
          "Comparación, metáfora e imagen sensorial",
          "Lectura en voz alta",
        ],
      },
    ],
  },
  {
    id: "LEN-07-U4",
    canonicalYear: 7,
    order: 4,
    title: "Reflexión sobre la lengua",
    topics: [
      {
        id: "LEN-07-U4-T1",
        title: "Clases de palabras y oración simple",
        aliases: ["clases de palabras", "sujeto y predicado", "oración simple"],
        subtopics: [
          "Sustantivo, adjetivo, verbo, adverbio y pronombre",
          "Artículo, preposición y conjunción",
          "Sujeto expreso y tácito",
          "Predicado verbal simple",
          "Concordancia",
        ],
      },
      {
        id: "LEN-07-U4-T2",
        title: "Verbos, cohesión, ortografía y variedades lingüísticas",
        aliases: ["tiempos verbales", "cohesión", "ortografía", "variedades lingüísticas"],
        subtopics: [
          "Persona, número, tiempo y modo: panorama",
          "Pretérito perfecto simple e imperfecto en el relato",
          "Referencia, sinonimia y conectores temporales",
          "Acentuación: agudas, graves y esdrújulas",
          "Variedades y registros del español",
        ],
        crossLinks: ["LEN-08-U4-T3"],
      },
    ],
  },
  {
    id: "LEN-08-U1",
    canonicalYear: 8,
    order: 1,
    title: "Comprensión y producción oral",
    topics: [
      {
        id: "LEN-08-U1-T1",
        title: "Conversación, discusión y debate inicial",
        aliases: ["debate", "discusión", "hechos y opiniones"],
        subtopics: [
          "Sostener el tema y pedir aclaraciones",
          "Hechos, opiniones y valoraciones",
          "Turnos de habla y escucha",
          "Defender una postura con una razón",
        ],
      },
    ],
  },
  {
    id: "LEN-08-U2",
    canonicalYear: 8,
    order: 2,
    title: "Literatura",
    topics: [
      {
        id: "LEN-08-U2-T1",
        title: "Cuento realista, fantástico y de terror",
        aliases: ["cuento fantástico", "cuento de terror", "realismo"],
        subtopics: [
          "Cuento realista: verosimilitud cotidiana",
          "Cuento fantástico: irrupción de lo inexplicable",
          "Cuento de terror: amenaza, atmósfera y suspenso",
          "Punto de vista y efecto en el lector",
        ],
      },
      {
        id: "LEN-08-U2-T2",
        title: "Relato policial y ciencia ficción",
        aliases: ["cuento policial", "ciencia ficción", "enigma"],
        subtopics: [
          "Policial clásico: enigma, pistas y resolución",
          "Investigador, sospechosos y falsa pista",
          "Ciencia ficción: hipótesis científica o tecnológica",
          "Mundo posible y consecuencias",
        ],
      },
      {
        id: "LEN-08-U2-T3",
        title: "Teatro: texto dramático, didascalias y conflicto",
        aliases: ["teatro", "didascalias", "texto dramático"],
        subtopics: [
          "Diálogo, parlamento y acotación",
          "Actos, cuadros y escenas",
          "Conflicto dramático y personajes",
          "Lectura dramatizada",
        ],
      },
    ],
  },
  {
    id: "LEN-08-U3",
    canonicalYear: 8,
    order: 3,
    title: "Lectura y producción escrita",
    topics: [
      {
        id: "LEN-08-U3-T1",
        title: "Noticia, crónica y entrevista periodística",
        aliases: ["noticia", "crónica periodística", "entrevista"],
        subtopics: [
          "Pirámide invertida y datos verificables",
          "Crónica: orden, testimonios y detalles",
          "Entrevista: pregunta, respuesta y perfil",
          "Fuentes y atribución",
        ],
      },
      {
        id: "LEN-08-U3-T2",
        title: "Texto argumentativo inicial: opinión, tesis y argumentos",
        aliases: ["argumentación", "tesis", "carta de lectores"],
        subtopics: [
          "Tema, problema y postura",
          "Tesis y argumentos",
          "Hechos, ejemplos y razones",
          "Carta de lectores",
        ],
        crossLinks: ["LEN-09-U3-T3"],
      },
      {
        id: "LEN-08-U3-T3",
        title: "Texto descriptivo y retrato",
        aliases: ["descripción", "retrato", "prosopografía"],
        subtopics: [
          "Descripción de lugares, objetos y procesos",
          "Retrato físico y psicológico",
          "Orden espacial y sensorial",
          "Adjetivación precisa",
        ],
      },
    ],
  },
  {
    id: "LEN-08-U4",
    canonicalYear: 8,
    order: 4,
    title: "Reflexión sobre la lengua",
    topics: [
      {
        id: "LEN-08-U4-T1",
        title: "Oración compuesta: coordinación",
        aliases: ["coordinación", "oraciones coordinadas", "nexos"],
        subtopics: [
          "Proposición y oración compuesta",
          "Copulativas, disyuntivas y adversativas",
          "Nexos: y, ni, o, pero, sino, aunque inicial",
          "Yuxtaposición",
        ],
        crossLinks: ["LEN-07-U4-T1"],
      },
      {
        id: "LEN-08-U4-T2",
        title: "Subordinadas iniciales: adjetivas, sustantivas y adverbiales",
        aliases: ["subordinadas", "proposición subordinada", "relativos"],
        subtopics: [
          "Subordinada y nexo subordinante",
          "Adjetivas con que, quien, cual",
          "Sustantivas con que",
          "Adverbiales de tiempo, causa y lugar",
        ],
        crossLinks: ["LEN-09-U4-T1"],
      },
      {
        id: "LEN-08-U4-T3",
        title: "Cohesión, conectores y correlación de tiempos verbales",
        aliases: ["conectores", "cohesión", "correlación verbal"],
        subtopics: [
          "Referencia, elipsis y sustitución",
          "Conectores de orden, causa, contraste y consecuencia",
          "Correlación de pretéritos en la narración",
          "Progresión del texto",
        ],
        crossLinks: ["LEN-07-U4-T2"],
      },
      {
        id: "LEN-08-U4-T4",
        title: "Estilo directo e indirecto, normativa y producción escrita",
        aliases: ["estilo directo", "estilo indirecto", "puntuación", "acentuación"],
        subtopics: [
          "Estilo directo: raya, dos puntos y verbos de decir",
          "Estilo indirecto: cambios de persona y tiempo",
          "Puntuación del diálogo y de la enumeración",
          "Tilde diacrítica y casos frecuentes de ortografía",
          "Planificar, escribir y revisar un texto breve",
        ],
      },
    ],
  },
  {
    id: "LEN-09-U1",
    canonicalYear: 9,
    order: 1,
    title: "Comprensión y producción oral",
    topics: [
      {
        id: "LEN-09-U1-T1",
        title: "Exposición oral, entrevista y toma de notas",
        aliases: ["exposición oral", "entrevista", "toma de notas"],
        subtopics: [
          "Preparar una exposición: fuentes y esquema",
          "Inicio, desarrollo, apoyos y cierre",
          "Entrevista oral: guion y repregunta",
          "Notas, abreviaturas y recuperación",
        ],
      },
    ],
  },
  {
    id: "LEN-09-U2",
    canonicalYear: 9,
    order: 2,
    title: "Literatura",
    topics: [
      {
        id: "LEN-09-U2-T1",
        title: "Novela: estructura, personajes, tiempo y conflicto",
        aliases: ["novela", "personajes", "conflicto narrativo"],
        subtopics: [
          "Diferencia entre cuento y novela",
          "Trama, subtramas y capítulos",
          "Personajes principales y secundarios",
          "Tiempo del relato y tiempo de la historia",
          "Conflicto y transformación",
        ],
      },
      {
        id: "LEN-09-U2-T2",
        title: "Poesía: yo lírico, figuras y análisis de un poema",
        aliases: ["yo lírico", "figuras retóricas", "análisis de poesía"],
        subtopics: [
          "Yo lírico y destinatario",
          "Metáfora, comparación, personificación e hipérbole",
          "Campo semántico y tono",
          "Comentario breve de un poema",
        ],
      },
      {
        id: "LEN-09-U2-T3",
        title: "Mito, tragedia y relato de tradición oral",
        aliases: ["mito", "tragedia", "tradición oral"],
        subtopics: [
          "Mito y héroe",
          "Tragedia: conflicto, destino y coro",
          "Relatos orales regionales y pueblos originarios",
          "Versiones y reescrituras",
        ],
      },
    ],
  },
  {
    id: "LEN-09-U3",
    canonicalYear: 9,
    order: 3,
    title: "Lectura y producción escrita",
    topics: [
      {
        id: "LEN-09-U3-T1",
        title: "Crónica, entrevista y reportaje",
        aliases: ["crónica", "reportaje", "entrevista"],
        subtopics: [
          "Crónica: escena, voces y contexto",
          "Reportaje: investigación y fuentes múltiples",
          "Citas y discurso referido en la prensa",
          "Objetividad, enfoque y selección",
        ],
      },
      {
        id: "LEN-09-U3-T2",
        title: "Editorial, carta de lectores y textos de opinión",
        aliases: ["editorial", "carta de lectores", "opinión"],
        subtopics: [
          "Editorial: voz institucional del medio",
          "Carta de lectores: réplica y experiencia",
          "Marcas de subjetividad",
          "Hechos, interpretaciones y juicios",
        ],
      },
      {
        id: "LEN-09-U3-T3",
        title: "Argumentación: tesis, argumentos, contraargumentos y conectores",
        aliases: ["tesis", "contraargumento", "conectores argumentativos"],
        subtopics: [
          "Tesis explícita e implícita",
          "Argumentos de hecho, ejemplo, autoridad y causa",
          "Contraargumento y refutación",
          "Conectores: porque, aunque, sin embargo, por lo tanto",
          "Cierre y reformulación de la postura",
        ],
        crossLinks: ["LEN-08-U3-T2", "LEN-10-U3-T1"],
      },
    ],
  },
  {
    id: "LEN-09-U4",
    canonicalYear: 9,
    order: 4,
    title: "Reflexión sobre la lengua",
    topics: [
      {
        id: "LEN-09-U4-T1",
        title: "Subordinadas adjetivas, sustantivas y adverbiales",
        aliases: ["subordinadas adjetivas", "subordinadas sustantivas", "subordinadas adverbiales"],
        subtopics: [
          "Adjetivas especificativas y explicativas",
          "Sustantivas de sujeto, objeto y término",
          "Adverbiales de tiempo, modo, causa, fin y condición",
          "Queísmo y dequeísmo frecuentes",
        ],
        crossLinks: ["LEN-08-U4-T2", "LEN-10-U4-T1"],
      },
      {
        id: "LEN-09-U4-T2",
        title: "Coherencia, cohesión y progresión temática",
        aliases: ["coherencia", "cohesión", "progresión temática"],
        subtopics: [
          "Coherencia: tema, orden y no contradicción",
          "Cohesión léxica y gramatical",
          "Progresión lineal y de tema constante",
          "Párrafo y conectores de organización",
        ],
      },
      {
        id: "LEN-09-U4-T3",
        title: "Variedades lingüísticas, registros y norma",
        aliases: ["variedades lingüísticas", "registro", "norma"],
        subtopics: [
          "Variedad geográfica, social y situacional",
          "Registro formal, coloquial y especializado",
          "Norma y uso en la escuela",
          "Lenguas y variedades en Argentina",
        ],
      },
      {
        id: "LEN-09-U4-T4",
        title: "Producción escrita: planificar, escribir, revisar y normativa",
        aliases: ["proceso de escritura", "revisión", "puntuación", "acentuación"],
        subtopics: [
          "Plan: propósito, destinatario y esquema",
          "Borrador y párrafos",
          "Revisión de coherencia, cohesión y normativa",
          "Puntuación: coma, punto y coma, dos puntos y raya",
          "Acentuación y ortografía de uso frecuente",
        ],
      },
    ],
  },
  {
    id: "LEN-10-U1",
    canonicalYear: 10,
    order: 1,
    title: "Literatura: mito, épica y tragedia",
    topics: [
      {
        id: "LEN-10-U1-T1",
        title: "Cosmovisión mítica y mitología grecolatina",
        aliases: ["mito", "mitología griega", "cosmovisión"],
        subtopics: [
          "Mito como relato de origen y sentido",
          "Dioses, héroes y destino",
          "Mitos grecolatinos de amplia circulación escolar",
          "Pervivencia del mito en relatos posteriores",
        ],
      },
      {
        id: "LEN-10-U1-T2",
        title: "Épica antigua y medieval",
        aliases: ["épica", "epopeya", "cantar de gesta"],
        subtopics: [
          "Epopeya: héroe, viaje y valores colectivos",
          "Rasgos de la épica clásica",
          "Cantar de gesta y épica medieval",
          "Narrador épico y fórmulas",
        ],
      },
      {
        id: "LEN-10-U1-T3",
        title: "Tragedia griega y teatro isabelino",
        aliases: ["tragedia griega", "Shakespeare", "teatro isabelino"],
        subtopics: [
          "Tragedia: hybris, destino y catarsis",
          "Personaje trágico y conflicto",
          "Teatro isabelino: escenario, verso y prosa",
          "Comedia y tragedia: contrastes",
        ],
      },
    ],
  },
  {
    id: "LEN-10-U2",
    canonicalYear: 10,
    order: 2,
    title: "Lectura literaria y otras artes",
    topics: [
      {
        id: "LEN-10-U2-T1",
        title: "Análisis literario: tema, estructura, narrador y recursos",
        aliases: ["análisis literario", "narrador", "tema y estructura"],
        subtopics: [
          "Tema, motivo y tópico",
          "Estructura y organización temporal",
          "Narrador, punto de vista y voces",
          "Recursos y efecto de sentido",
        ],
      },
      {
        id: "LEN-10-U2-T2",
        title: "Literatura, otras artes e intertextualidad inicial",
        aliases: ["intertextualidad", "literatura y cine", "reescritura"],
        subtopics: [
          "Diálogo entre literatura, cine, historieta y música",
          "Adaptación y cambio de lenguaje",
          "Cita, alusión y reescritura",
          "Lectura comparada breve",
        ],
      },
    ],
  },
  {
    id: "LEN-10-U3",
    canonicalYear: 10,
    order: 3,
    title: "Textos no literarios y oralidad",
    topics: [
      {
        id: "LEN-10-U3-T1",
        title: "Texto argumentativo y ensayo breve",
        aliases: ["ensayo", "argumentación", "texto de opinión"],
        subtopics: [
          "Ensayo: voz, pregunta y recorrido",
          "Tesis, desarrollo y cierre",
          "Argumentos y concesiones",
          "Diferencia entre ensayo, editorial y monografía",
        ],
        crossLinks: ["LEN-09-U3-T3", "LEN-12-U2-T1"],
      },
      {
        id: "LEN-10-U3-T2",
        title: "Debate y exposición sobre temas de cultura",
        aliases: ["debate", "exposición", "oralidad formal"],
        subtopics: [
          "Preparar una postura con fuentes",
          "Escucha de argumentos ajenos",
          "Refutar sin descalificar",
          "Exposición con apoyos y preguntas del público",
        ],
      },
      {
        id: "LEN-10-U3-T3",
        title: "Lectura crítica de medios y discursos sociales",
        aliases: ["lectura crítica", "medios", "discurso social"],
        subtopics: [
          "Intencionalidad y destinatario",
          "Selección, omisión y enfoque",
          "Publicidad y opinión",
          "Contrastar fuentes",
        ],
      },
    ],
  },
  {
    id: "LEN-10-U4",
    canonicalYear: 10,
    order: 4,
    title: "Reflexión sobre el lenguaje",
    topics: [
      {
        id: "LEN-10-U4-T1",
        title: "Subordinadas complejas y correlación verbal",
        aliases: ["subordinadas", "correlación verbal", "modo subjuntivo"],
        subtopics: [
          "Subordinadas adverbiales de concesión, condición y consecuencia",
          "Indicativo y subjuntivo en la subordinación",
          "Correlación de tiempos en textos formales",
          "Ambigüedad y claridad sintáctica",
        ],
        crossLinks: ["LEN-09-U4-T1"],
      },
      {
        id: "LEN-10-U4-T2",
        title: "Cohesión y coherencia en textos de estudio",
        aliases: ["textos de estudio", "resumen", "cohesión académica"],
        subtopics: [
          "Resumen y toma de notas de estudio",
          "Definiciones, clasificaciones y ejemplos",
          "Conectores de reformulación y ejemplificación",
          "Cita breve y paráfrasis",
        ],
      },
    ],
  },
  {
    id: "LEN-11-U1",
    canonicalYear: 11,
    order: 1,
    title: "Literatura argentina del siglo XIX",
    topics: [
      {
        id: "LEN-11-U1-T1",
        title: "Romanticismo y literatura argentina del siglo XIX",
        aliases: ["romanticismo", "generación del 37", "literatura argentina siglo XIX"],
        subtopics: [
          "Romanticismo: yo, libertad, paisaje e historia",
          "Contexto de organización nacional",
          "Temas: civilización, frontera y exilio",
          "Lectura de fragmentos originales o de dominio público",
        ],
      },
      {
        id: "LEN-11-U1-T2",
        title: "Relato, ensayo y gauchesca: El Matadero, Facundo y Martín Fierro",
        aliases: ["El Matadero", "Facundo", "Martín Fierro", "gauchesca"],
        subtopics: [
          "El Matadero: violencia, política y descripción",
          "Facundo: ensayo, biografía y tesis",
          "Martín Fierro: voz gauchesca, denuncia y payada",
          "Cruce entre literatura e historia",
        ],
        layer: "DELTA",
        layerLabel: "Delta La Pampa / PBA (literatura argentina)",
        jurisdictions: ["LPA", "BA"],
      },
    ],
  },
  {
    id: "LEN-11-U2",
    canonicalYear: 11,
    order: 2,
    title: "Realismo, fantástico y literatura latinoamericana",
    topics: [
      {
        id: "LEN-11-U2-T1",
        title: "Realismo, naturalismo y novela",
        aliases: ["realismo", "naturalismo", "novela realista"],
        subtopics: [
          "Realismo: observación social y verosimilitud",
          "Naturalismo: medio, herencia y determinación",
          "Narrador y descripción social",
          "Novela como representación de un mundo",
        ],
      },
      {
        id: "LEN-11-U2-T2",
        title: "Fantástico, maravilloso y realismo mágico",
        aliases: ["fantástico", "maravilloso", "realismo mágico"],
        subtopics: [
          "Maravilloso: lo sobrenatural aceptado",
          "Fantástico: vacilación ante lo inexplicable",
          "Realismo mágico: lo insólito en clave cotidiana",
          "Efectos de lectura y ambigüedad",
        ],
      },
      {
        id: "LEN-11-U2-T3",
        title: "Boom latinoamericano y cuento contemporáneo",
        aliases: ["Boom latinoamericano", "cuento contemporáneo", "nueva narrativa"],
        subtopics: [
          "Contexto del Boom: circulación y renovación formal",
          "Experimentos con tiempo, narrador y estructura",
          "Identidad, ciudad y memoria en el cuento",
          "Lectura de técnicas sin copiar obras protegidas",
        ],
      },
      {
        id: "LEN-11-U2-T4",
        title: "Ciencia ficción y distopía",
        aliases: ["ciencia ficción", "distopía", "utopía"],
        subtopics: [
          "Hipótesis científica y mundo futuro",
          "Utopía y distopía",
          "Control, tecnología y libertad",
          "Advertencia social y alegoría",
        ],
      },
    ],
  },
  {
    id: "LEN-11-U3",
    canonicalYear: 11,
    order: 3,
    title: "Escritura académica y oralidad",
    topics: [
      {
        id: "LEN-11-U3-T1",
        title: "Monografía e informe académico",
        aliases: ["monografía", "informe", "escritura académica"],
        subtopics: [
          "Tema, problema y recorte",
          "Estructura: introducción, desarrollo y conclusión",
          "Fuentes, paráfrasis y citas",
          "Informe: objetivo, método, resultados y cierre",
        ],
        crossLinks: ["LEN-12-U2-T2"],
      },
      {
        id: "LEN-11-U3-T2",
        title: "Reseña crítica y comentario de lectura",
        aliases: ["reseña", "comentario de lectura", "crítica"],
        subtopics: [
          "Presentar la obra y su contexto",
          "Síntesis sin adelantar todo el final",
          "Valoración fundamentada",
          "Diferencia entre resumen y reseña",
        ],
      },
      {
        id: "LEN-11-U3-T3",
        title: "Ponencia oral y defensa de un trabajo",
        aliases: ["ponencia", "defensa oral", "exposición académica"],
        subtopics: [
          "Guion de ponencia",
          "Tiempo, apoyos y registro formal",
          "Responder preguntas",
          "Defender decisiones de un trabajo escrito",
        ],
      },
    ],
  },
  {
    id: "LEN-11-U4",
    canonicalYear: 11,
    order: 4,
    title: "Reflexión sobre el lenguaje",
    topics: [
      {
        id: "LEN-11-U4-T1",
        title: "Sintaxis, estilo y normativa en textos académicos",
        aliases: ["estilo académico", "sintaxis", "normativa"],
        subtopics: [
          "Oraciones claras y jerarquía de ideas",
          "Nominalización y precisión léxica",
          "Puntuación en citas y enumeraciones",
          "Errores frecuentes de concordancia y régimen",
        ],
      },
    ],
  },
  {
    id: "LEN-12-U1",
    canonicalYear: 12,
    order: 1,
    title: "Literatura argentina y latinoamericana contemporánea",
    topics: [
      {
        id: "LEN-12-U1-T1",
        title: "Vanguardias y ruptura",
        aliases: ["vanguardias", "ultraísmo", "ruptura estética"],
        subtopics: [
          "Vanguardia: provocación, imagen nueva y experimentación",
          "Poesía de ruptura y collage",
          "Manifiesto y programa estético",
          "Continuidades y cortes con la tradición",
        ],
      },
      {
        id: "LEN-12-U1-T2",
        title: "Literatura argentina contemporánea",
        aliases: ["literatura argentina contemporánea", "narrativa actual"],
        subtopics: [
          "Ciudad, identidad y vida cotidiana",
          "Voces, géneros y cruces con la crónica",
          "Reescrituras de la tradición nacional",
          "Lectura de un relato original contemporáneo",
        ],
      },
      {
        id: "LEN-12-U1-T3",
        title: "Literatura y memoria: dictadura y derechos humanos",
        aliases: ["literatura y memoria", "dictadura", "derechos humanos"],
        subtopics: [
          "Memoria, testimonio y ficción",
          "Decir lo indecible: elipsis, fragmento y silencio",
          "Infancia, familia y Estado",
          "Lectura ética y literaria",
        ],
      },
      {
        id: "LEN-12-U1-T4",
        title: "Humor, parodia y reescritura",
        aliases: ["parodia", "humor", "reescritura"],
        subtopics: [
          "Humor verbal y de situación",
          "Parodia: imitación con distancia crítica",
          "Ironía y doble sentido",
          "Reescritura de géneros y tópicos",
        ],
      },
      {
        id: "LEN-12-U1-T5",
        title: "Literatura latinoamericana contemporánea",
        aliases: ["literatura latinoamericana", "narrativa contemporánea"],
        subtopics: [
          "Después del Boom: nuevas búsquedas",
          "Violencia, migración y frontera",
          "Oralidad, crónica y ficción",
          "Lectura comparada regional",
        ],
      },
    ],
  },
  {
    id: "LEN-12-U2",
    canonicalYear: 12,
    order: 2,
    title: "Discurso académico y crítico",
    topics: [
      {
        id: "LEN-12-U2-T1",
        title: "Ensayo argumentativo y discurso crítico",
        aliases: ["ensayo argumentativo", "discurso crítico", "texto académico"],
        subtopics: [
          "Pregunta de ensayo y tesis",
          "Diálogo con otras voces",
          "Concesión, refutación y matiz",
          "Cierre que no se limita a repetir la tesis",
        ],
        crossLinks: ["LEN-10-U3-T1"],
      },
      {
        id: "LEN-12-U2-T2",
        title: "Citas, bibliografía y honestidad académica",
        aliases: ["citas", "bibliografía", "plagio"],
        subtopics: [
          "Cita textual y paráfrasis",
          "Referencias y lista de fuentes",
          "Plagio y uso responsable",
          "Integrar voces sin perder la propia",
        ],
        crossLinks: ["LEN-11-U3-T1"],
      },
      {
        id: "LEN-12-U2-T3",
        title: "Lectura y escritura para el ingreso universitario",
        aliases: ["ingreso universitario", "comprensión de consignas", "texto académico"],
        subtopics: [
          "Leer consignas de examen",
          "Textos académicos: tesis, desarrollo y vocabulario",
          "Respuesta de desarrollo: plan y justificación",
          "Administrar el tiempo de una prueba",
        ],
      },
    ],
  },
  {
    id: "LEN-12-U3",
    canonicalYear: 12,
    order: 3,
    title: "Oralidad, ciudadanía e integración",
    topics: [
      {
        id: "LEN-12-U3-T1",
        title: "Debate público, opinión y ciudadanía",
        aliases: ["debate público", "opinión", "ciudadanía"],
        subtopics: [
          "Temas polémicos de la vida ciudadana",
          "Argumentar con evidencia y respeto",
          "Detectar falacias frecuentes",
          "Intervención oral breve y fundada",
        ],
      },
      {
        id: "LEN-12-U3-T2",
        title: "Integración: análisis de un corpus literario y no literario",
        aliases: ["trabajo integrador", "corpus", "análisis comparado"],
        subtopics: [
          "Armar un corpus con criterio",
          "Comparar un texto literario y uno no literario",
          "Ejes de análisis: tema, voces, recursos y contexto",
          "Escritura integradora y defensa oral",
        ],
      },
    ],
  },
];

export const lenguaUnits: Unit[] = UNITS.map((unit) => ({
  id: unit.id,
  subject: "LEN",
  canonicalYear: unit.canonicalYear,
  order: unit.order,
  title: unit.title,
}));

export const lenguaTopics: Topic[] = UNITS.flatMap((unit) =>
  unit.topics.map((topic, index, list) => {
    const previousInUnit = index > 0 ? list[index - 1].id : null;
    const previousUnit = UNITS.filter((u) => u.canonicalYear === unit.canonicalYear && u.order === unit.order - 1)[0];
    const previousYearLast = previousUnit?.topics[previousUnit.topics.length - 1]?.id;
    const prerequisites = previousInUnit ? [previousInUnit] : previousYearLast ? [previousYearLast] : [];
    return {
      id: topic.id,
      unitId: unit.id,
      subject: "LEN" as const,
      canonicalYear: unit.canonicalYear,
      order: index + 1,
      title: topic.title,
      aliases: topic.aliases,
      subtopics: topic.subtopics,
      prerequisites,
      crossLinks: topic.crossLinks ?? [],
      layer: topic.layer ?? "NAP_BASE",
      layerLabel: topic.layerLabel ?? "NAP Base",
      jurisdictions: topic.jurisdictions ?? [],
      cefr: null,
      estMinutesMin: 45,
      estMinutesMax: 90,
      status: (topic.id === "LEN-07-U4-T1" || topic.id === "LEN-09-U3-T3" || topic.id === "LEN-11-U1-T2"
        ? "publicado_completo"
        : "draft") as Topic["status"],
      version: 1,
    };
  }),
);
