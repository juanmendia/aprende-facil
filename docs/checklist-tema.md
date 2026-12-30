# Checklist de un tema publicable

Un tema puede pasar a publicado solo si cumple los mínimos comunes, los de su materia y una revisión humana. La revisión tiene que quedar registrada con el nombre de quien revisa, la fecha y el resultado: aprobado, aprobado con cambios o no aprobado.

## Mínimos comunes

- La explicación tiene al menos 250 palabras, micropasos propios, dos ejemplos resueltos y contraejemplos.
- Hay 4 o 5 errores típicos, cada uno con error, causa y corrección.
- Hay 12 ejercicios distintos: 4 base, 4 estándar y 4 desafío.
- Cada ejercicio tiene 4 pistas propias, graduales, que no revelan la respuesta.
- Los simulacros A y B no comparten consignas con la práctica ni entre sí, y sus puntajes suman 10.
- El tema no repite oraciones, consignas ni pistas de otro tema publicado por encima del umbral del validador.
- Todas las claves y variantes completas dan 100 % en el corrector, usando el mismo dato que recibe el alumno.
- En `accepted` solo quedan respuestas completas. Una respuesta incompleta se declara como parcial.
- Las respuestas parciales aportan una parte real de la información: no son un prefijo trivial de la clave, no se limitan a repetir el enunciado y no valen 0 %.
- Cada ítem abierto declara al menos una respuesta inválida distinta de «No sé». Un ítem de respuesta única puede no declarar parciales.
- Las respuestas parciales e inválidas declaradas dan el puntaje esperado.
- Un examen vacío da 0. La nota escolar se muestra aparte.
- `npm test` y el validador de la materia pasan antes de la revisión humana.

## Lengua y Literatura

- Hay al menos un texto de lectura. En 1.º y 2.º año, 250 palabras; en 3.º y 4.º, 350; en 5.º y 6.º, 450. Los temas de literatura tienen al menos dos textos.
- Al menos 6 ejercicios trabajan sobre el texto del tema.
- Las citas canónicas son fieles y los cortes están marcados con «[…]».
- Los ítems de análisis usan un campo por rol: sujeto, predicado, núcleo o clase de palabra.
- Cada simulacro incluye comprensión, desarrollo, análisis y una producción con extensión mínima.
- La producción tiene rúbrica y una respuesta modelo completa. Se autoevalúa y no suma puntos automáticos.
- `npm run validate:lengua` controla extensión, pistas, simulacros, claves, parciales, inválidas y similitud entre temas publicados, sobre el ítem que se le sirve al alumno.

## Matemática

- El enunciado incluye todos los datos necesarios para resolverlo. La respuesta no puede estar escrita en el enunciado.
- Las pistas no dan las iniciales ni el resultado.
- El desarrollo se corrige por pasos, no solo por el resultado final.
- La respuesta indica las unidades cuando el problema las pide.
- Se aceptan respuestas equivalentes, como fracciones iguales o la misma cantidad escrita de otra forma.
- Los distractores de opción múltiple corresponden a errores posibles del procedimiento.
- El resultado y las unidades se verifican antes de publicar el tema.
