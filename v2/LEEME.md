# V2 — propuesta Ingenia sobre la V1

Copia de `v1/` (sin `videos-reales/`) con estos cambios. Todo lo demás es igual que la V1; ver `../v1/LEEME.md`.

## Cambios respecto a la V1
1. **Contenido: ruta MidJourney completa (misiones 1 a 6)** (`api/trails/midjourney.json`), en es, pt-br y en. Fuente editable: `../../contenido/midjourney/mision-N.json`.
   - Misión 1: los textos del documento «NUEVO IA» de Mayra, paso a paso. Lo que faltaba en su documento lo completamos nosotros y está anotado en el campo `origen` de `mision-1.json`.
   - Misiones 2 a 6: reescritas con el manual de identidad (`../../contenido/manual-identidad-ingenia.md`) y con el estilo de Mayra (sus mensajes de Nia, «¡Inténtalo nuevamente!», «¡Nia te cuenta un secreto!»).
   - Se conservan ids, tipos de paso, número de huecos y respuestas correctas.
2. **Mensajes de Nia** (`journey.js`): los pasos pueden llevar `niaHint`, que sustituye al texto genérico de error. El título de cada mensaje de acierto o error es «Nia» (`i18n`: `excellent`, `feedbackCorrect`, `practiceWrong`, `feedbackWrong`).
3. **Textos de la interfaz pedidos por Mayra** (`i18n/*.js`): «Ascensión IA» → «Ingenia», «Apertura» → «Tu próxima misión», «Plan del módulo» → «Tu mapa de aprendizaje», «Tiempo total» → «Duración estimada», «Continuar» en la introducción → «Iniciar misión» (`startMission`), «Aprender» → «Vamos a aprender», «Quiz» → «Pon a prueba lo aprendido», «Verificar» → «Comprobar mi respuesta», ayuda tras 3 errores con Nia en vez de EDI, y la pantalla de vídeo de bienvenida («¡Tu aventura con la IA comienza aquí!», botón «¡Empecemos!», `lesson.start`).
4. **Desafío final de Mayra** (`journey.js` → `tutorResponse`, `tutorReply`; `i18n` → `tutor.challenge`): en la ruta MidJourney, al acabar cada misión, Nia revisa el prompt de la persona (sujeto, estilo, iluminación, composición, colores y formato) y responde con los mensajes de Mayra según lo que falte, con la lista «Incluido / Por definir» y una propuesta de mejora. Las demás rutas siguen con el tutor de la V1.

5. **Ruta ChatGPT completa (8 misiones, solo es)** (`api/trails/chatgpt.json`). Fuente: `../../contenido/chatgpt/v2/ruta.py`. Situaciones reales y variadas, sin negocio fijo; «prompt» se define en la misión 1. Nivel por misión (Descubrir → Dominar).
6. **Bloques nuevos del motor** (`journey.js`, `journey.css`): conversación simulada (`chat`, `chats` con versión débil/fuerte), documento de ejemplo (`doc`), nivel en la apertura (`level`), desafío para cualquier herramienta (`minWords`, `replies`, `answer` = respuesta de ejemplo de la herramienta) y etapas de Ascensión IA con nombres de montaña (`i18n`).
7. **Color de Nia** (`journey.css`, variables `--nia-*`): sus ventanas (apertura, desafío, respuestas, cierre) van en lila para distinguirse del dorado de la academia y del verde de las herramientas.
8. **Sin cuenta** (`cuenta.js`): sin sesión, la V2 funciona en modo invitado (avance en `localStorage`, nombre «Visitante»), y un enlace `/practice?trail=x&module=n` deja la misión n desbloqueada.
9. **Rutas Lovable (6), Claude (7) y Gamma (5 misiones, solo es).** Fuentes: `../../contenido/<ruta>/v2/ruta.py`. Cada una tiene su hilo propio y enseña una función esencial de la herramienta por misión.
10. **Bloques por especialidad** (`journey.js`, sección «INGENIA V2 · bloques por especialidad»):
    - `site` / `sites`: una página dentro de una ventana tipo Lovable (temas, secciones, chat, vista de móvil, resaltado);
    - `builder` + `sort`: clasificar filas; `fill_blanks` + `order`: tocar tarjetas en orden; `quiz` + `spot`: tocar la frase que falla (`spot.list` = modo lista);
    - `matrix`: tabla de decisión con pesos que se mueven (artefacto de Claude); `project`: proyecto de Claude; `cowork`: encargo paso a paso con aprobar/permitir/denegar (la lectura no termina hasta acabarlo);
    - `deck` / `decks`: tarjetas de Gamma; `themes` cambia el estilo con un clic y `formats` muestra la misma idea como presentación, documento, página web o redes.
    - Las variables de la ruta (`{decision}`, `{idea}`…) valen para todas las misiones (`ingVars`), con `defaults` en el primer paso de la misión 1.
11. **Tipos de evaluación nuevos (aprobados el 2026-12-11; en el commit desde esa noche)** (`journey.js`, sección «INGENIA V2 · laboratorio de evaluación», y `journey.css`): bloques dentro de un paso de lectura (`chip: "Práctica"`); la lectura no termina hasta acabarlos.
    - `swipe` (cartas a dos lados): `{question, left, right, done, cards:[{text|image, side:'left'|'right', ok, why}]}`; se arrastra la carta o se usan los botones (o ←/→); si falla, Nia muestra `why` y la carta vuelve al final; al terminar, «X de N a la primera».
    - `connect` (unir con líneas): `{question, leftLabel, rightLabel, done, left:[{text|image, ok, why}], right:[{text}], pairs:[índice de la derecha para cada izquierda]}`; línea de color si acierta, temblor y `why` si falla.
    - Pruebas solo en la base local (nunca se despliegan): ruta `laboratorio` y `midjourney-nuevo` (rediseño de MidJourney, generado con `../../contenido/midjourney/rediseno.mjs`; copias en `../../contenido/evaluaciones/`).

12. **Ascensión IA · Módulo 1** (`api/trails/ascension-m1.json`, `kind: "program"`): 7 días generados desde `../../contenido/ascension/m1/dia1.py` (+ `dia2.py`, `dias3a7.py`). En la V2, `/practice?course=fire` y `/paths?view=era1` (el Módulo 1 antiguo de la demo) redirigen a su mapa. `tutor: false` en un módulo quita el tutor final de la V1. Las tarjetas (`cards`) ya no se voltean solas en los módulos completados.

13. **Mascota de Nia, PROVISIONAL** (`nia-mascota.js`, `nia-mascota.css`, poses en `mascota/*.png`, recortadas de la hoja de Golden Life con `../../contenido/mascota/recortar.py`). No toca el motor: observa el DOM y decora los mensajes de Nia; el equipo de desarrollo la implementará de verdad. Versión elegida (2026-12-14): **B, ventana emergente** al comprobar una respuesta, al responder el desafío y al completar la misión; secretos, consejos, objetivo y cierre llevan la mascota dentro de la página. La pose cambia según el mensaje (celebra, pensativa, bombillo, sorprendida, bienvenida, señala…). `?nia=a|c` enseña las otras dos versiones (al pie / acompañante) con un selector.

## Pendiente (diseño y producción, fuera del código)
Vídeo de bienvenida con Nia, diseño de Nia y del mapa, imágenes de ejemplo (cafetería, faro, retratos del guerrero, antes y después), sistema de logros y certificado de la misión.

## Cómo actualizar el contenido
- ChatGPT: editar `../../contenido/chatgpt/v2/ruta.py` y ejecutarlo (escribe `api/trails/chatgpt.json`). MidJourney: editar sus `mision-N.json` y fusionarlos en `api/trails/midjourney.json`.
- Al arrancar, el servidor pone la base al día con estos archivos (`DESDE_ARCHIVOS`), en local y en producción.
- Probar toda una ruta: `node ../../contenido/recorrer-ruta.mjs <ruta> probar` (recorre cada paso con Chrome sin cabecera y supera los desafíos). Capturas para el PDF: `... capturas <tomas.json> <carpeta>`.
