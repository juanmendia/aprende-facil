# Checklist de un tema publicable

Un tema puede pasar a publicado solo si cumple los mínimos comunes, los de su materia y una revisión humana. Mientras la revisión no cierre, `src/data/approved-topics.json` queda vacío y el tema se muestra como Próximamente.

## Mínimos comunes

- El tema está escrito a mano, ítem por ítem. No hay plantillas ni generadores.
- La explicación tiene al menos 250 palabras, micropasos propios, dos ejemplos resueltos y contraejemplos.
- Hay 4 o 5 errores típicos, cada uno con error, causa y corrección.
- Hay 12 ejercicios distintos: 4 base, 4 estándar y 4 desafío.
- Cada ejercicio tiene 4 pistas propias, graduales, que no revelan la respuesta ni sus iniciales.
- El enunciado no escribe la respuesta, tampoco una respuesta numérica.
- Los simulacros A y B no comparten consignas con la práctica ni entre sí, tienen entre 6 y 8 consignas y sus puntajes suman 10.
- El tema no repite oraciones, consignas ni pistas de otro tema por encima del umbral del validador.
- Todas las claves y variantes completas dan 100 % en el corrector.
- Cada ítem abierto declara al menos una respuesta inválida.
- Un examen vacío da 0. La nota escolar se muestra aparte, con su escala.
- `npm test` y el validador de la materia pasan antes de la revisión humana.

## Registro de la revisión humana

Cada tema aprobado se anota en `src/data/approved-topics.json` con:

- `id`: el ID exacto del catálogo
- `revisor`: quién hizo la revisión pedagógica
- `fecha`: la fecha de la revisión
- `commit`: el commit revisado

El resultado de la revisión queda asentado como aprobado, aprobado con cambios o no aprobado. Un ID aprobado tiene que pasar el validador completo. `approved-topics.json` es la única fuente de verdad para Matemática, Inglés y Lengua.

## Matemática

- El enunciado incluye todos los datos necesarios para resolverlo.
- Las pistas no dan las iniciales ni el resultado.
- Si una consigna dice Desarrollo o pide justificar, se corrige por pasos, con un campo y un puntaje parcial por paso.
- Si una consigna pide dos resultados, se corrigen los dos.
- Cada campo con magnitud declara su unidad. Si la consigna pide una unidad, otra unidad no vale. Si no pide unidad, se acepta con o sin ella.
- Se aceptan respuestas equivalentes cuando la consigna no exige una forma. Si pide forma factorizada o $k\sqrt{2}$, se exige esa forma y el mismo coeficiente principal.
- Al menos un desafío pide una justificación escrita. Se autoevalúa con rúbrica y respuesta modelo, aparte de la nota automática.
- En función cuadrática aparecen el conjunto imagen y al menos un gráfico legible.
- En sistemas 2×2 hay un gráfico con cuadrícula y números en los ejes.
- Las claves numéricas se verifican de forma independiente: Pitágoras, sistemas, raíces y vértice.
- `npm run validate:content` controla estos mínimos.

## Lengua y Literatura

Esta sección se completa cuando entre el tema de Lengua. Hasta entonces, Lengua usa el mismo registro de aprobación y no se vende ningún tema que no figure en `approved-topics.json`.
