# Checklist de un tema publicable de Matemática

Un tema de Matemática solo puede entrar en `src/data/approved-topics.json` cuando cumple todos estos mínimos. Mientras la revisión no cierre, la lista de aprobados queda vacía y el tema se muestra como Próximamente.

## Contenido

- El tema está escrito a mano, ítem por ítem. No hay plantillas ni generadores.
- La explicación tiene al menos 250 palabras y cubre los subtemas del catálogo, con definiciones.
- Hay al menos 2 ejemplos resueltos paso a paso, con KaTeX cuando corresponde.
- Hay 4 o 5 errores típicos, cada uno con causa y corrección.
- El diagnóstico tiene 4 o 5 ítems del tema.
- La práctica tiene 12 ejercicios distintos: 4 Base, 4 Estándar y 4 Desafío.
- Cada ejercicio tiene 4 pistas graduales. Ninguna pista contiene la respuesta ni da letras iniciales.
- El enunciado no escribe la respuesta. Puede pedir un formato, pero no dictar el texto a copiar.
- El mini-check y el machete son propios del tema.
- Los simulacros A y B son distintos entre sí y distintos de la práctica.
- Cada simulacro tiene 6 a 8 consignas, incluye problemas y desarrollo, y el puntaje suma 10.
- Si una consigna dice Desarrollo o pide justificar, se corrige por pasos: cada paso tiene su campo y su puntaje parcial.
- Si una consigna pide dos resultados, se corrigen los dos.
- Al menos un desafío pide justificación o demostración, con criterio de corrección.
- En función cuadrática aparecen el conjunto imagen y al menos un gráfico legible.
- En sistemas 2×2 hay un gráfico para el método gráfico.

## Corrección

- Matemática acepta `.5`, `+7`, `x=7`, `x = 7`, fracciones y decimales equivalentes.
- Si la consigna no pide unidad, se acepta la respuesta con o sin unidad.
- Si la consigna pide una unidad, otra unidad de la misma magnitud no vale.
- Las respuestas de texto no se recortan: `infinita` no vale por `infinitas`, ni `compá` por `compás`.
- Cada ítem declara las respuestas equivalentes aceptadas, o la consigna aclara la forma pedida.
- Un simulacro vacío o sin aciertos da 0 puntos. La nota escolar se muestra aparte, con su escala.
- En opción múltiple, el orden se mezcla de forma determinista por ítem y la correcta no queda siempre primera.

## Validación

- `npm run validate:content` revisa mínimos, respuestas en el enunciado, pistas con iniciales, similitud entre temas, orden de opciones en los ítems reales y las claves con sus variantes válidas e inválidas.
- `approved-topics.json` permanece vacío hasta una nueva revisión pedagógica.
