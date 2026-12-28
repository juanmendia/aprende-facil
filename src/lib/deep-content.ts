import type { TopicContent } from "@/lib/pedagogy-types";

export const deepContent: Record<string, Partial<TopicContent>> = {
  "MAT-07-U2-T2": {
    summary60s:
      "Sumar o restar fracciones exige el mismo denominador. Multiplicar es numerador por numerador y denominador por denominador. Dividir es multiplicar por el inverso. En problemas, primero identificá la operación y recién después calculá.",
    microSteps: [
      {
        title: "Mismo denominador",
        body: "Si las fracciones ya tienen el mismo denominador, sumás o restás solo los numeradores y dejás el denominador. $\\dfrac{3}{8}+\\dfrac{2}{8}=\\dfrac{5}{8}$.",
      },
      {
        title: "Distinto denominador",
        body: "Buscá el mínimo común múltiplo de los denominadores, reescribí cada fracción equivalente y recién ahí sumá o restá. $\\dfrac{1}{4}+\\dfrac{1}{6}=\\dfrac{3}{12}+\\dfrac{2}{12}=\\dfrac{5}{12}$.",
      },
      {
        title: "Multiplicación y división",
        body: "Para multiplicar: $\\dfrac{a}{b}\\cdot\\dfrac{c}{d}=\\dfrac{a\\cdot c}{b\\cdot d}$. Para dividir: $\\dfrac{a}{b}:\\dfrac{c}{d}=\\dfrac{a}{b}\\cdot\\dfrac{d}{c}$. Simplificá al final, o antes si ves factores comunes.",
      },
      {
        title: "Operaciones combinadas",
        body: "Respetá la jerarquía: primero paréntesis, después multiplicación y división, al final suma y resta. No mezcles denominadores distintos en una suma sin unificarlos.",
      },
    ],
    workedExamples: [
      {
        title: "Ejemplo tipo prueba",
        body: "Calculá $\\dfrac{5}{6}-\\dfrac{1}{4}$. El MCM de 6 y 4 es 12. $\\dfrac{10}{12}-\\dfrac{3}{12}=\\dfrac{7}{12}$.",
      },
      {
        title: "Problema",
        body: "De una pizza se comieron $\\dfrac{2}{5}$ y después $\\dfrac{1}{4}$. ¿Qué fracción queda? Se comieron $\\dfrac{8}{20}+\\dfrac{5}{20}=\\dfrac{13}{20}$. Queda $1-\\dfrac{13}{20}=\\dfrac{7}{20}$.",
      },
    ],
    typicalErrors: [
      "Sumar numeradores y denominadores por separado: $\\dfrac{1}{2}+\\dfrac{1}{3}$ no es $\\dfrac{2}{5}$.",
      "Olvidar unificar denominadores antes de restar.",
      "Al dividir, multiplicar derecho sin invertir la segunda fracción.",
      "No simplificar el resultado cuando el enunciado pide la fracción irreducible.",
    ],
    cheatSheet:
      "Suma/resta: mismo denominador. Multiplicación: derecho. División: por el inverso. Jerarquía: paréntesis → ×÷ → +−. Simplificá al final.",
    studyTogether:
      "Pedile que explique con sus palabras por qué $\\dfrac{1}{2}+\\dfrac{1}{3}$ no da $\\dfrac{2}{5}$. Si duda, dibujen una barra partida en 6 y marquen 3 partes más 2 partes.",
    preview: "Vista previa: $\\dfrac{2}{3}+\\dfrac{1}{6}=\\dfrac{4}{6}+\\dfrac{1}{6}=\\dfrac{5}{6}$.",
  },
  "MAT-08-U2-T1": {
    summary60s:
      "Una ecuación de primer grado se resuelve aplicando la misma operación a ambos miembros hasta dejar la incógnita sola. Puede haber una solución, infinitas o ninguna.",
    microSteps: [
      {
        title: "Traducir el enunciado",
        body: "Pasá el texto a símbolos: “el doble de un número, aumentado en 5, da 17” es $2x+5=17$.",
      },
      {
        title: "Despejar",
        body: "Restá 5 en ambos lados: $2x=12$. Dividí por 2: $x=6$. Verificá reemplazando en la ecuación original.",
      },
      {
        title: "Incógnita en ambos miembros",
        body: "En $3x+2=x+10$, restá $x$ y después restá 2: $2x=8$, entonces $x=4$.",
      },
      {
        title: "Casos especiales",
        body: "Si llegás a $0=0$, hay infinitas soluciones. Si llegás a $0=5$, no hay solución.",
      },
    ],
    workedExamples: [
      {
        title: "Ecuación con paréntesis",
        body: "$2(x-3)=10$. Distribuí: $2x-6=10$. Sumá 6: $2x=16$. $x=8$.",
      },
      {
        title: "Problema",
        body: "Un número más su consecutivo da 41. $x+(x+1)=41$, $2x=40$, $x=20$. Los números son 20 y 21.",
      },
    ],
    typicalErrors: [
      "Pasar un término al otro lado sin cambiar el signo.",
      "Dividir solo un término y no toda la expresión.",
      "No verificar el resultado en la ecuación original.",
      "Confundir “el doble de un número más 3” con “el doble de un número más 3”.",
    ],
    cheatSheet: "Misma operación en ambos miembros. Verificá. $0=0$: infinitas. $0=k$: ninguna.",
    studyTogether:
      "Proponé $x+7=12$ y pedile que diga qué operación deshace el +7. Después pasen a $3x=18$.",
    preview: "Vista previa: $2x+4=12 \\Rightarrow 2x=8 \\Rightarrow x=4$.",
  },
  "MAT-09-U2-T2": {
    summary60s:
      "La función lineal se escribe $y=ax+b$. $a$ es la pendiente: cuánto cambia $y$ cuando $x$ aumenta 1. $b$ es la ordenada al origen: el valor de $y$ cuando $x=0$.",
    microSteps: [
      {
        title: "Pendiente",
        body: "Entre dos puntos, $a=\\dfrac{y_2-y_1}{x_2-x_1}$. Si $a>0$ la recta sube; si $a<0$ baja; si $a=0$ es horizontal.",
      },
      {
        title: "Ordenada al origen",
        body: "En $y=3x-2$, cuando $x=0$ queda $y=-2$. Ese es el corte con el eje vertical.",
      },
      {
        title: "Gráfico",
        body: "Marcá el punto $(0,b)$ y desde ahí avanzá 1 en $x$ y $a$ en $y$. Con dos puntos alcanza para trazar la recta.",
      },
      {
        title: "Paralelismo",
        body: "Dos rectas son paralelas si tienen la misma pendiente. Son perpendiculares si el producto de sus pendientes es $-1$.",
      },
    ],
    workedExamples: [
      {
        title: "Ecuación a partir de dos puntos",
        body: "Pasa por $(1,5)$ y $(3,11)$. $a=\\dfrac{11-5}{3-1}=3$. $5=3\\cdot1+b \\Rightarrow b=2$. Queda $y=3x+2$.",
      },
      {
        title: "Modelización",
        body: "Un taxi cobra $800$ de bajada de bandera y $250$ por cuadra. $y=250x+800$. Para 6 cuadras: $y=2300$.",
      },
    ],
    typicalErrors: [
      "Invertir el cociente de la pendiente: poner $\\Delta x/\\Delta y$.",
      "Confundir pendiente con ordenada al origen.",
      "Creer que toda recta pasa por el origen.",
      "Olvidar el signo de una pendiente negativa al graficar.",
    ],
    cheatSheet: "$y=ax+b$. $a=\\Delta y/\\Delta x$. Paralelas: misma $a$. Perpendiculares: $a_1\\cdot a_2=-1$.",
    studyTogether:
      "Dibujen ejes y marquen $(0,1)$. Pedile que avance 1 a la derecha y 2 hacia arriba: esa es pendiente 2.",
    preview: "Vista previa: en $y=2x+1$, la pendiente es 2 y corta el eje $y$ en 1.",
  },
  "MAT-10-U2-T1": {
    summary60s:
      "Un polinomio se ordena por potencias decrecientes. La regla de Ruffini divide por $x-a$ de forma rápida y el último número es el resto. Por el teorema del resto, ese resto coincide con $P(a)$.",
    microSteps: [
      {
        title: "Completar coeficientes",
        body: "Si falta un término, poné coeficiente 0. Para $x^3-4x+1$ los coeficientes son $1, 0, -4, 1$.",
      },
      {
        title: "Armar Ruffini",
        body: "Si dividís por $x-2$, afuera va el 2. Bajás el primer coeficiente, multiplicás por 2 y sumás con el siguiente.",
      },
      {
        title: "Leer el cociente",
        body: "Los números de abajo, salvo el último, son los coeficientes del cociente, con un grado menos.",
      },
      {
        title: "Teorema del resto",
        body: "El resto de dividir $P(x)$ por $x-a$ es $P(a)$. Si el resto es 0, $a$ es raíz y $x-a$ es factor.",
      },
    ],
    workedExamples: [
      {
        title: "División",
        body: "Dividí $x^3-6x^2+11x-6$ por $x-1$. Ruffini con 1 da cociente $x^2-5x+6$ y resto 0. Entonces $x=1$ es raíz.",
      },
      {
        title: "Resto sin dividir",
        body: "El resto de dividir $P(x)=2x^2-3x+4$ por $x-2$ es $P(2)=8-6+4=6$.",
      },
    ],
    typicalErrors: [
      "Usar $a$ cuando el divisor es $x+a$: hay que usar $-a$.",
      "Olvidar un coeficiente 0 cuando falta un término.",
      "Leer el resto como parte del cociente.",
      "Confundir el teorema del resto con el teorema de Gauss.",
    ],
    cheatSheet: "Divisor $x-a$ → Ruffini con $a$. Resto $=P(a)$. Resto 0 ⇒ raíz.",
    studyTogether:
      "Escribí los coeficientes de $x^2-5x+6$ y dividan por $x-2$ juntos, un casillero por vez.",
    preview: "Vista previa: el resto de $x^2-1$ dividido por $x-1$ es $0$, porque $1^2-1=0$.",
  },
  "MAT-10-U3-T1": {
    summary60s:
      "La función cuadrática $y=ax^2+bx+c$ tiene gráfico de parábola. Si $a>0$ abre hacia arriba; si $a<0$ hacia abajo. El vértice está en $x=-b/(2a)$.",
    microSteps: [
      {
        title: "Forma polinómica",
        body: "$y=ax^2+bx+c$. El término $c$ es el corte con el eje $y$.",
      },
      {
        title: "Vértice",
        body: "$x_v=-b/(2a)$, $y_v=f(x_v)$. El eje de simetría es la recta vertical $x=x_v$.",
      },
      {
        title: "Raíces",
        body: "Las raíces son los cortes con el eje $x$. Se hallan con la resolvente o factorizando.",
      },
      {
        title: "Forma canónica",
        body: "$y=a(x-x_v)^2+y_v$ muestra el vértice de manera directa.",
      },
    ],
    workedExamples: [
      {
        title: "Vértice",
        body: "$y=x^2-4x+3$. $x_v=4/2=2$, $y_v=4-8+3=-1$. Vértice $(2,-1)$.",
      },
      {
        title: "Raíces",
        body: "$x^2-4x+3=0 \\Rightarrow (x-1)(x-3)=0$. Corta el eje $x$ en 1 y en 3.",
      },
    ],
    typicalErrors: [
      "Olvidar el signo menos en $x_v=-b/(2a)$.",
      "Creer que el vértice siempre es un mínimo, incluso si $a<0$.",
      "Confundir raíces con el vértice.",
      "No evaluar $y_v$ y dejar solo la coordenada $x$.",
    ],
    cheatSheet: "$x_v=-b/(2a)$. $a>0$ mínimo; $a<0$ máximo. Canónica: $a(x-x_v)^2+y_v$.",
    studyTogether:
      "Grafiquen $y=x^2$ y después $y=(x-2)^2$: el vértice se corre a la derecha.",
    preview: "Vista previa: $y=x^2-2x$ tiene vértice en $x=1$.",
  },
  "MAT-11-U1-T3": {
    summary60s:
      "El logaritmo $\\log_b a$ es el exponente al que hay que elevar $b$ para obtener $a$. Solo está definido si $a>0$, $b>0$ y $b\\neq 1$.",
    microSteps: [
      {
        title: "Definición",
        body: "$\\log_b a = c$ significa $b^c=a$. Por ejemplo $\\log_2 8=3$ porque $2^3=8$.",
      },
      {
        title: "Propiedades",
        body: "$\\log(xy)=\\log x+\\log y$, $\\log(x/y)=\\log x-\\log y$, $\\log(x^k)=k\\log x$.",
      },
      {
        title: "Cambio de base",
        body: "$\\log_b a = \\dfrac{\\log_k a}{\\log_k b}$. Sirve para calcular con calculadora en base 10.",
      },
      {
        title: "Ecuaciones",
        body: "Pasá a forma exponencial o igualá argumentos si las bases coinciden, y verificá el dominio.",
      },
    ],
    workedExamples: [
      {
        title: "Cálculo",
        body: "$\\log_3 81=4$ porque $3^4=81$.",
      },
      {
        title: "Ecuación",
        body: "$\\log_2(x-1)=3 \\Rightarrow x-1=8 \\Rightarrow x=9$. El dominio pide $x>1$, y 9 lo cumple.",
      },
    ],
    typicalErrors: [
      "Aplicar $\\log(x+y)=\\log x+\\log y$, que es falso.",
      "Olvidar el dominio: el argumento debe ser positivo.",
      "Confundir $\\log_b a$ con $\\log_a b$.",
      "No verificar soluciones extrañas después de despejar.",
    ],
    cheatSheet: "$\\log_b a=c \\Leftrightarrow b^c=a$. Dominio: argumento $>0$. $\\log(xy)=\\log x+\\log y$.",
    studyTogether:
      "Preguntale: “¿a qué potencia elevo 10 para obtener 100?”. Esa respuesta es $\\log_{10} 100$.",
    preview: "Vista previa: $\\log_5 25=2$.",
  },
  "ING-07-U1-T1": {
    summary60s:
      "To be is the verb for identity, origin and states. Use am with I, is with he/she/it, and are with you/we/they. Questions invert the verb and the subject.",
    microSteps: [
      {
        title: "Greetings and names",
        body: "Hello / Hi / Good morning. I'm Ana. What's your name? Nice to meet you.",
      },
      {
        title: "Affirmative",
        body: "I am a student. She is from Córdoba. They are twelve.",
      },
      {
        title: "Negative and questions",
        body: "I am not tired. Is he your brother? Yes, he is. / No, he isn't.",
      },
      {
        title: "Personal data",
        body: "Numbers, countries and nationalities: Argentina → Argentine. How old are you? I'm thirteen.",
      },
    ],
    workedExamples: [
      {
        title: "Mini dialogue",
        body: "A: Hi, I'm Lucas. B: Hello, Lucas. I'm Mia. A: Where are you from? B: I'm from Rosario.",
      },
      {
        title: "Correction",
        body: "Incorrect: She are my teacher. Correct: She is my teacher.",
      },
    ],
    typicalErrors: [
      "Usar is con I: “I is” en lugar de “I am”.",
      "Olvidar el auxiliar en preguntas: “You are from Salta?” en un examen formal pide “Are you from Salta?”.",
      "Confundir nacionalidad con país: from Argentina / Argentine.",
      "Escribir números en desorden al deletrear datos personales.",
    ],
    cheatSheet: "I am · he/she/it is · you/we/they are. Question: Am/Is/Are + subject?",
    studyTogether:
      "Hagan un ping-pong de 2 minutos: uno pregunta What's your name? / How old are you? y el otro responde con oraciones completas.",
    preview: "Vista previa: Are you a student? Yes, I am.",
  },
  "ING-08-U2-T2": {
    summary60s:
      "Past simple talks about finished actions. Regular verbs take -ed. Irregular verbs change form: go → went, see → saw. Negatives and questions use did + base form.",
    microSteps: [
      {
        title: "Affirmative irregular",
        body: "Yesterday I went to school. She saw a film. They had lunch at two.",
      },
      {
        title: "Negative",
        body: "I didn't go. She didn't see the film. After didn't, the verb goes back to the base form.",
      },
      {
        title: "Questions",
        body: "Did you go? Did she see the film? Short answers: Yes, I did. / No, she didn't.",
      },
      {
        title: "Time markers",
        body: "yesterday, last week, two days ago, in 2019, then, after that.",
      },
    ],
    workedExamples: [
      {
        title: "Biography",
        body: "Messi was born in Rosario. He started playing football as a child. He didn't stay in one club forever.",
      },
      {
        title: "Correction",
        body: "Incorrect: Did you went home? Correct: Did you go home?",
      },
    ],
    typicalErrors: [
      "Usar did y el pasado juntos: did went.",
      "Olvidar el pasado en afirmativa: yesterday I go.",
      "Regularizar irregulares: goed, seed.",
      "Mezclar present perfect cuando hay una fecha cerrada.",
    ],
    cheatSheet: "Affirmative: V2. Negative/question: did + base. Yesterday / last / ago.",
    studyTogether:
      "Pidan tres oraciones sobre el fin de semana: una afirmativa, una negativa y una pregunta con Did.",
    preview: "Vista previa: Did she buy the book? Yes, she did.",
  },
  "ING-09-U1-T2": {
    summary60s:
      "Present perfect connects past experience with now. Form: have/has + past participle. Use ever/never for experience, just/already/yet for recent or expected actions.",
    microSteps: [
      {
        title: "Form",
        body: "I have visited. She has finished. They haven't arrived.",
      },
      {
        title: "Experience",
        body: "Have you ever been to Mendoza? I have never tried sushi.",
      },
      {
        title: "Just / already / yet",
        body: "I have just eaten. She has already left. Have you finished yet?",
      },
      {
        title: "Participles",
        body: "Irregular participles: go-gone, see-seen, write-written, eat-eaten.",
      },
    ],
    workedExamples: [
      {
        title: "Experience",
        body: "I have been to Bariloche twice. I went there in 2022. The first sentence is experience; the second gives a finished time.",
      },
      {
        title: "Correction",
        body: "Incorrect: She has went home. Correct: She has gone home.",
      },
    ],
    typicalErrors: [
      "Usar past simple participle: has went.",
      "Poner una fecha cerrada con present perfect: I have seen it yesterday.",
      "Olvidar has en tercera persona.",
      "Confundir been y gone.",
    ],
    cheatSheet: "have/has + participle. ever/never · just/already/yet. No closed past date.",
    studyTogether:
      "Hagan una lista de 5 experiencias con Have you ever…? y respuestas completas.",
    preview: "Vista previa: Have you ever read this book? No, I haven't.",
  },
  "ING-10-U3-T1": {
    summary60s:
      "Second conditional talks about unreal or unlikely present situations: If + past simple, would + base verb. Use If I were for advice.",
    microSteps: [
      {
        title: "Meaning",
        body: "If I had more time, I would study French. The speaker does not have more time now.",
      },
      {
        title: "Form",
        body: "If + past, would + infinitive. If I lived near school, I would walk.",
      },
      {
        title: "If I were",
        body: "If I were you, I would talk to the teacher. Were is accepted for all persons in this structure.",
      },
      {
        title: "Wish",
        body: "I wish I had a bike. Wish + past expresses a present regret.",
      },
    ],
    workedExamples: [
      {
        title: "Advice",
        body: "If I were you, I wouldn't leave the project for the last night.",
      },
      {
        title: "Correction",
        body: "Incorrect: If I would have time, I would help. Correct: If I had time, I would help.",
      },
    ],
    typicalErrors: [
      "Poner would en la cláusula con if.",
      "Usar present simple como en el first conditional.",
      "Olvidar were en If I were you.",
      "Mezclar third conditional cuando la situación es presente.",
    ],
    cheatSheet: "If + past, would + base. If I were you… I wish + past.",
    studyTogether:
      "Propongan: If I had a free Saturday, I would… y completen con una idea realista.",
    preview: "Vista previa: If I were you, I would revise today.",
  },
  "ING-11-U3-T1": {
    summary60s:
      "Reported questions use asked if/whether or asked + question word, with statement word order. Reported orders use told + object + to/not to + base verb.",
    microSteps: [
      {
        title: "Yes/No questions",
        body: "“Are you ready?” → She asked if I was ready. No question mark, no inversion.",
      },
      {
        title: "Wh- questions",
        body: "“Where do you live?” → He asked where I lived.",
      },
      {
        title: "Orders",
        body: "“Sit down.” → The teacher told us to sit down. “Don't talk.” → She told us not to talk.",
      },
      {
        title: "Backshift",
        body: "Present often moves to past: am → was, do → did, will → would.",
      },
    ],
    workedExamples: [
      {
        title: "Question",
        body: "“Did you finish?” → Mum asked if I had finished.",
      },
      {
        title: "Order",
        body: "“Please open the window.” → He asked me to open the window.",
      },
    ],
    typicalErrors: [
      "Dejar el orden de pregunta: asked where did I live.",
      "Olvidar if/whether en yes/no.",
      "Usar say to para órdenes en lugar de tell/ask + to.",
      "No cambiar pronombres según el nuevo hablante.",
    ],
    cheatSheet: "asked if/whether · asked + wh + statement order · told someone (not) to + verb.",
    studyTogether:
      "Uno dice una pregunta corta y el otro la reporta: She asked if…",
    preview: "Vista previa: “Are you OK?” → He asked if I was OK.",
  },
  "ING-12-U2-T1": {
    summary60s:
      "Some verbs take -ing, others take to + infinitive, and a few change meaning. After a preposition, use -ing.",
    microSteps: [
      {
        title: "Verb + -ing",
        body: "enjoy, finish, mind, avoid, suggest: I enjoy reading.",
      },
      {
        title: "Verb + to",
        body: "want, decide, hope, need, plan: She decided to stay.",
      },
      {
        title: "Change of meaning",
        body: "stop smoking = leave the habit. stop to smoke = pause in order to smoke. remember doing / remember to do.",
      },
      {
        title: "Preposition + -ing",
        body: "interested in learning, good at solving, before leaving.",
      },
    ],
    workedExamples: [
      {
        title: "Choice",
        body: "They suggested going by train. Not: suggested to go.",
      },
      {
        title: "Meaning",
        body: "I remembered to lock the door. I remembered locking the door. The first is a duty; the second is a memory.",
      },
    ],
    typicalErrors: [
      "Usar to después de enjoy o suggest.",
      "Poner -ing después de want.",
      "Olvidar -ing después de preposición.",
      "Ignorar el cambio de significado de stop/remember/try.",
    ],
    cheatSheet: "enjoy/finish + -ing · want/decide + to · preposition + -ing · stop doing ≠ stop to do.",
    studyTogether:
      "Armen dos columnas: verbos + -ing y verbos + to, y completen 4 oraciones.",
    preview: "Vista previa: I enjoy studying in the morning.",
  },
};
