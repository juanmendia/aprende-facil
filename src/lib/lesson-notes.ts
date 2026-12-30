import type { Topic } from "@/lib/catalog";

const NOTES: Record<string, string> = {
  "múltiplos y divisores": "Un múltiplo de $n$ se obtiene multiplicando $n$ por un entero. Un divisor de $n$ es un número que lo divide exacto. $12$ es múltiplo de $3$ porque $3\\times 4=12$, y $3$ es divisor de $12$.",
  "criterios de divisibilidad": "Un número es divisible por $2$ si termina en cifra par; por $3$ si la suma de sus cifras es múltiplo de $3$; por $5$ si termina en $0$ o $5$; por $10$ si termina en $0$.",
  "números primos y compuestos": "Un primo tiene exactamente dos divisores: $1$ y sí mismo. $2, 3, 5, 7, 11$ son primos. $1$ no es primo. Un compuesto tiene más de dos divisores, como $9=3\\times 3$.",
  "descomposición en factores primos": "Todo compuesto se escribe como producto de primos. $60=2^2\\times 3\\times 5$. Esa escritura es única, salvo el orden.",
  "mcm y dcm en problemas": "El MCM es el menor múltiplo común y sirve para coincidencias o denominadores. El DCM es el mayor divisor común y sirve para repartos en partes iguales. Para $12$ y $18$: DCM $=6$, MCM $=36$.",
  "lectura, escritura y orden": "En el sistema decimal cada cifra vale según su lugar: unidades, decenas, centenas. $3.508$ se lee tres mil quinientos ocho y es mayor que $3.499$.",
  "jerarquía de operaciones y paréntesis": "Primero paréntesis, después potencias, después multiplicación y división de izquierda a derecha, y al final suma y resta. $3+4\\times 2=11$, no $14$.",
  "fracciones equivalentes": "Dos fracciones son equivalentes si representan la misma cantidad. $\\dfrac{1}{2}=\\dfrac{2}{4}=\\dfrac{3}{6}$. Se obtienen multiplicando o dividiendo numerador y denominador por el mismo número.",
  "suma y resta con igual y distinto denominador": "Con igual denominador se suman o restan los numeradores. Con distinto denominador, primero se busca un denominador común.",
  "verb to be": "To be se usa para identidad, origen y estados: I am, he/she/it is, you/we/they are.",
  "present simple": "El Present Simple habla de rutinas. En tercera persona se agrega -s: she works. Las preguntas usan Do/Does + verbo base.",
  "past simple": "El Past Simple habla de acciones terminadas. Los regulares llevan -ed; los irregulares cambian de forma. En negativa y pregunta se usa did + verbo base.",
  "present perfect": "Have/has + participio conecta una experiencia o un resultado con el presente. No se usa con una fecha cerrada como yesterday.",
};

function lookup(text: string) {
  const key = text.toLowerCase();
  for (const [needle, note] of Object.entries(NOTES)) {
    if (key.includes(needle)) return note;
  }
  return null;
}

export function explainSubtopic(topic: Topic, subtopic: string) {
  const known = lookup(subtopic) || lookup(topic.title);
  if (known) return known;
  if (topic.subject === "MAT") {
    return `En “${subtopic}” el procedimiento importa tanto como el resultado. Escribí los datos, elegí la operación o la propiedad que corresponde a ${topic.title.toLowerCase()}, resolvé paso a paso y verificá si el resultado tiene sentido en el problema.`;
  }
  if (topic.subject === "LEN") {
    return `En “${subtopic}” leé la consigna, volvé al texto o a la definición y justificá con una pista concreta. En Lengua no alcanza con una palabra suelta: explicá el sentido.`;
  }
  return `“${subtopic}” se practica en una oración completa. Primero armá la forma correcta, después usala en una situación escolar: presentarte, contar una experiencia o dar una opinión. Revisá concordancia, tiempo verbal y orden de las palabras.`;
}

export function workedExample(topic: Topic, index: number) {
  const sub = topic.subtopics[index] ?? topic.subtopics[0];
  if (topic.subject === "LEN") {
    return {
      title: `Ejemplo ${index + 1}`,
      body: `Consigna tipo prueba sobre “${sub}”. Leé el texto o la definición, marcá la pista y respondé con una justificación breve. Después revisá si tu respuesta se sostiene sin copiar el ejemplo.`,
    };
  }
  if (topic.subject === "ING") {
    return {
      title: `Ejemplo ${index + 1}`,
      body: `Consigna: usá “${sub}” en dos oraciones. Modelo: una afirmativa correcta y una pregunta. Después corregí un error típico de concordancia o de tiempo verbal relacionado con ${topic.title}.`,
    };
  }
  if (topic.title.toLowerCase().includes("divisib")) {
    return index === 0
      ? { title: "Ejemplo resuelto 1", body: "¿$84$ es divisible por $3$? Sumá las cifras: $8+4=12$, y $12$ es múltiplo de $3$. Sí. La descomposición es $84=2^2\\times 3\\times 7$." }
      : { title: "Ejemplo resuelto 2", body: "Dos colectivos pasan cada $12$ y $18$ minutos. Vuelven a coincidir en el MCM: $36$ minutos. Si hay $12$ lapiceras y $18$ cuadernos para armar kits iguales, el DCM es $6$ kits." };
  }
  if (topic.title.toLowerCase().includes("fracc")) {
    return index === 0
      ? { title: "Ejemplo resuelto 1", body: "$\\dfrac{2}{3}$ y $\\dfrac{4}{6}$ son equivalentes porque $2\\times 2=4$ y $3\\times 2=6$." }
      : { title: "Ejemplo resuelto 2", body: "Compará $\\dfrac{3}{4}$ y $\\dfrac{2}{3}$: $\\dfrac{9}{12}>\\dfrac{8}{12}$, entonces $\\dfrac{3}{4}$ es mayor." };
  }
  return {
    title: `Ejemplo resuelto ${index + 1}`,
    body: `Problema tipo prueba sobre “${sub}”. Identificá los datos, aplicá la idea central de ${topic.title} y cerrá con una verificación: reemplazo, unidad o sentido del resultado.`,
  };
}
