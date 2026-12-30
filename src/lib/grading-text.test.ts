import assert from "node:assert/strict";
import test from "node:test";
import { gradeTextAnswer, schoolGrade } from "./grading-text.ts";

test("acepta la clase con tildes, mayúsculas y puntuación distintas", () => {
  const result = gradeTextAnswer("¡SUSTANTIVO!", {
    answer: "sustantivo",
    elements: [{ rol: "clase", valor: ["sustantivo"] }],
  });
  assert.equal(result.ok, true);
});

test("rechaza la negación de la clase correcta", () => {
  const result = gradeTextAnswer("No es un sustantivo, es un verbo", {
    answer: "sustantivo",
    elements: [{ rol: "clase", valor: ["sustantivo"] }],
  });
  assert.equal(result.ok, false);
});

test("rechaza la inversión entre adjetivo y sustantivo", () => {
  const result = gradeTextAnswer("cartelera modifica a nueva", {
    answer: "nueva modifica a cartelera",
    elements: [
      { rol: "adjetivo", valor: ["nueva"] },
      { rol: "sustantivo", valor: ["cartelera"] },
      { rol: "relacion", valor: ["nueva modifica a cartelera", "nueva modifica cartelera"] },
    ],
    forbidden: ["cartelera modifica a nueva"],
  });
  assert.equal(result.ok, false);
});

test("acepta un análisis completo de sujeto y predicado", () => {
  const result = gradeTextAnswer("Sujeto: Inés. Predicado: leyó la cartelera en voz alta. Núcleo del predicado: leyó.", {
    answer: "sujeto Inés predicado leyó la cartelera en voz alta núcleos Inés y leyó",
    elements: [
      { rol: "sujeto", valor: ["ines"] },
      { rol: "predicado", valor: ["leyo la cartelera en voz alta"] },
      { rol: "nucleo del predicado", valor: ["leyo"] },
    ],
  });
  assert.equal(result.ok, true);
});

test("rechaza sujeto y predicado invertidos", () => {
  const result = gradeTextAnswer("sujeto: la cartelera; predicado: Inés leyó", {
    answer: "sujeto Inés predicado leyó la cartelera en voz alta",
    elements: [
      { rol: "sujeto", valor: ["ines"] },
      { rol: "predicado", valor: ["leyo la cartelera en voz alta", "leyo la cartelera"] },
    ],
  });
  assert.equal(result.ok, false);
});

test("no aprueba un análisis solo porque aparecen palabras sueltas", () => {
  const result = gradeTextAnswer("Es un sujeto compuesto, el núcleo es dos y el verbo es todavía no. Núcleo: compañeros", {
    answer: "sujeto simple dos compañeros nucleo compañeros nucleo del predicado habian llegado",
    elements: [
      { rol: "tipo", valor: ["sujeto simple", "simple"] },
      { rol: "nucleo", valor: ["companeros"] },
      { rol: "nucleo del predicado", valor: ["habian llegado"] },
    ],
    forbidden: ["sujeto compuesto", "nucleo es dos"],
  });
  assert.equal(result.ok, false);
});

test("rechaza el ejemplo de roles invertidos del simulacro", () => {
  const result = gradeTextAnswer("El sujeto es el horario; el predicado es la lluvia anunciada", {
    answer: "sujeto la lluvia anunciada predicado cambió el horario",
    elements: [
      { rol: "sujeto", valor: ["la lluvia anunciada", "lluvia anunciada"] },
      { rol: "predicado", valor: ["cambio el horario"] },
    ],
  });
  assert.equal(result.ok, false);
  assert.equal(result.ratio, 0);
});

test("rechaza una respuesta que dice no saber el sujeto", () => {
  const result = gradeTextAnswer("No sé cuál es el sujeto", {
    answer: "vos",
    elements: [{ rol: "sujeto", valor: ["vos"] }],
  });
  assert.equal(result.ok, false);
});

test("no acepta solo el sustantivo cuando se pide la clase de dos", () => {
  const result = gradeTextAnswer("marcadores", {
    answer: "dos es numeral cardinal y modifica a marcadores",
    elements: [
      { rol: "clase", valor: ["numeral cardinal", "numeral", "adjetivo numeral", "cuantificador", "determinante numeral"] },
      { rol: "modifica", valor: ["marcadores"] },
    ],
  });
  assert.equal(result.ok, false);
  assert.ok(result.ratio < 1);
});

test("acepta paráfrasis de la interrupción de la atención", () => {
  const item = {
    answer: "el argumento practico dice que el celular interrumpe la atencion",
    elements: [{ rol: "razon", valor: ["interrumpe la atencion", "corta la atencion", "distrae a los estudiantes", "el telefono corta la atencion"] }],
  };
  assert.equal(gradeTextAnswer("El teléfono corta la atención de los estudiantes", item).ok, true);
  assert.equal(gradeTextAnswer("Distrae a los estudiantes", item).ok, true);
});

test("rechaza una tesis negada", () => {
  const result = gradeTextAnswer("La biblioteca no debería abrir dos veces por semana hasta las seis", {
    answer: "la biblioteca deberia abrir dos veces por semana hasta las seis",
    elements: [
      { rol: "frecuencia", valor: ["dos veces por semana"] },
      { rol: "horario", valor: ["hasta las seis"] },
    ],
  });
  assert.equal(result.ok, false);
});

test("acepta una paráfrasis de suma", () => {
  const result = gradeTextAnswer("Añade información", {
    answer: "suma un argumento a la refutacion",
    elements: [{ rol: "relacion", valor: ["suma", "agrega", "anade", "anade informacion"] }],
  });
  assert.equal(result.ok, true);
});

test("rechaza un solo letrero cuando se piden los tres", () => {
  const result = gradeTextAnswer("viva la federacion", {
    answer: "viva la federacion viva el restaurador y mueran los salvajes unitarios",
    elements: [
      { rol: "letrero federacion", valor: ["viva la federacion"] },
      { rol: "letrero restaurador", valor: ["viva el restaurador"] },
      { rol: "letrero unitarios", valor: ["mueran los salvajes unitarios"] },
    ],
  });
  assert.equal(result.ok, false);
  assert.ok(result.ratio > 0 && result.ratio < 1);
});

test("rechaza la mirada invertida de Quiroga", () => {
  const result = gradeTextAnswer("Miraba de frente, por encima de las cejas", {
    answer: "no miraba nunca de frente y miraba por entre las cejas",
    elements: [
      { rol: "mirada", valor: ["no miraba nunca de frente", "no miraba de frente"] },
      { rol: "cejas", valor: ["por entre las cejas"] },
    ],
    forbidden: ["miraba de frente", "por encima de las cejas"],
  });
  assert.equal(result.ok, false);
});

test("no acepta una sola obra cuando se piden las tres", () => {
  const result = gradeTextAnswer("voz de hernandez", {
    answer: "echeverria ironiza sarmiento acusa y hernandez hace oir la voz del gaucho",
    elements: [
      { rol: "matadero", valor: ["echeverria", "ironia"] },
      { rol: "facundo", valor: ["sarmiento", "barbarie"] },
      { rol: "fierro", valor: ["hernandez", "voz del gaucho", "voz de hernandez"] },
    ],
  });
  assert.equal(result.ok, false);
});

test("la nota escolar de un resultado vacío es 0", () => {
  assert.equal(schoolGrade(0).value, 0);
  assert.equal(schoolGrade(0).label, "Nota escolar: 0 / 10");
});
