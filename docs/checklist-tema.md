# Checklist de un tema publicable

Un tema puede pasar a publicado solo si cumple los mínimos comunes, los de su materia y una revisión humana. Mientras la revisión no cierre, `src/data/approved-topics.json` queda vacío y el tema se muestra como Próximamente. El estado de contenido, incluido «contenido completo», no habilita la venta.

## Mínimos comunes

- El tema está escrito a mano, ítem por ítem. No hay plantillas ni generadores.
- La explicación tiene al menos 250 palabras, micropasos propios, dos ejemplos resueltos y contraejemplos.
- Hay 4 o 5 errores típicos, cada uno con error, causa y corrección.
- Hay 12 ejercicios distintos: 4 base, 4 estándar y 4 desafío.
- Cada ejercicio tiene 4 pistas propias, graduales, que no revelan la respuesta ni sus iniciales.
- El enunciado no escribe la respuesta, tampoco una respuesta numérica.
- Los simulacros A y B no comparten consignas con la práctica ni entre sí, y sus puntajes suman 10.
- El tema no repite oraciones, consignas ni pistas de otro tema por encima del umbral del validador.
- Todas las claves y variantes completas dan 100 % en el corrector, usando el mismo dato que recibe el alumno.
- En `accepted` solo quedan respuestas completas. Una respuesta incompleta se declara como parcial.
- Las respuestas parciales aportan una parte real de la información: no son un prefijo trivial de la clave, no se limitan a repetir el enunciado y no valen 0 %.
- Cada ítem abierto declara al menos una respuesta inválida distinta de «No sé». Un ítem de respuesta única puede no declarar parciales.
- Las respuestas parciales e inválidas declaradas dan el puntaje esperado.
- Un examen vacío da 0. La nota escolar se muestra aparte, con su escala.
- `npm test` y `npm run validate:content` pasan antes de la revisión humana.

## Registro de la revisión humana

Cada tema aprobado se anota en `src/data/approved-topics.json` con:

- `id`: el ID exacto del catálogo
- `revisor`: quién hizo la revisión pedagógica
- `fecha`: la fecha de la revisión
- `commit`: el commit revisado

El resultado de la revisión queda asentado como aprobado, aprobado con cambios o no aprobado. Un ID aprobado tiene que pasar el validador completo. `approved-topics.json` es la única fuente de verdad para Matemática, Inglés y Lengua.

## Matemática

- El enunciado incluye todos los datos necesarios para resolverlo. La respuesta no puede estar escrita en el enunciado.
- Las pistas no dan las iniciales ni el resultado.
- Si una consigna dice Desarrollo o pide justificar, se corrige por pasos, con un campo y un puntaje parcial por paso.
- Si una consigna pide dos resultados, se corrigen los dos.
- Cada campo con magnitud declara su unidad. Si la consigna pide una unidad, otra unidad no vale. Si no pide unidad, se acepta con o sin ella.
- Se aceptan respuestas equivalentes cuando la consigna no exige una forma. Si pide forma factorizada o $k\sqrt{2}$, se exige esa forma y el mismo coeficiente principal.
- Al menos un desafío pide una justificación escrita. Se autoevalúa con rúbrica y respuesta modelo, aparte de la nota automática.
- En función cuadrática aparecen el conjunto imagen y al menos un gráfico legible.
- En sistemas 2×2 hay un gráfico con cuadrícula y números en los ejes.
- Las claves numéricas se verifican de forma independiente: Pitágoras, sistemas, raíces y vértice.
- Los distractores de opción múltiple corresponden a errores posibles del procedimiento.
- `npm run validate:content` controla estos mínimos.

## Lengua y Literatura

- La explicación incluye contraejemplos, además de definiciones y ejemplos resueltos.
- Hay al menos un texto de lectura. En 1.º y 2.º año, 250 palabras; en 3.º y 4.º, 350; en 5.º y 6.º, 450. Los temas de literatura tienen al menos dos textos.
- Al menos 6 ejercicios trabajan sobre el texto del tema.
- Las citas canónicas son fieles y los cortes están marcados con «[…]».
- Los ítems de análisis usan un campo por rol: sujeto, predicado, núcleo o clase de palabra.
- Cada simulacro incluye comprensión, desarrollo, análisis y una producción con extensión mínima.
- La producción tiene rúbrica y una respuesta modelo completa: 120 palabras en 1.º y 2.º año, 180 en 3.º y 4.º, y 250 en 5.º y 6.º. Se autoevalúa y no suma puntos automáticos.
- Cada ítem declara parciales e inválidas plausibles. Un parcial no puede ser un prefijo trivial de la clave.
- En `accepted` solo quedan respuestas completas.
- Los tests de corrección usan el mismo ítem que recibe el alumno.
- `npm run validate:content` corre también el validador de Lengua: extensión, pistas, simulacros, claves, parciales, inválidas y similitud, sobre el ítem servido.
- La revisión humana de Lengua se registra en `approved-topics.json` con `id`, `revisor`, `fecha` y `commit`. Un registro inválido no habilita el tema.
