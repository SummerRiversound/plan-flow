# Plan Flow

[English](README.md) | [한국어](README.ko.md) | [日本語](README.ja.md) | [简体中文](README.zh-CN.md) | [繁體中文](README.zh-TW.md) | **Español** | [Português](README.pt-BR.md) | [Deutsch](README.de.md) | [Français](README.fr.md)

Un mod de [Claude Code](https://claude.com/claude-code) que muestra el plan del trabajo que Claude está haciendo, dentro del propio Claude Code. Un modelo pequeño del mod observa la sesión desde un lado y organiza el trabajo en etapas, tareas y puntos de control, y tú lo ves avanzar: un árbol en vivo sobre el prompt mientras trabaja, y un diagrama de flujo en un cajón lateral cuando quieres ver el conjunto.

![El árbol del plan sobre el prompt: las etapas, las tareas debajo y el paso en curso con lo que hace](docs/images/en/band.png)

## Inicio rápido

En el prompt de una sesión de Claude Code:

```text
/plugin marketplace add https://github.com/SummerRiversound/plan-flow.git
/plugin install plan-flow@plan-flow
```

Después pide a Claude cualquier tarea de más de un par de pasos. En pocos segundos aparece un plan sobre el prompt que sigue el trabajo a medida que avanza. Escribe `/flow` para abrir el diagrama de flujo.

## Plugin de Paseo

Desde la 0.3.0, Plan Flow también es un plugin de [Paseo](https://paseo.sh). Mantiene un tablero de plan en vivo para cada agente, así que puedes pasar de un agente a otro y seguir viendo en qué punto está cada uno: un panel del plan que abres desde la píldora de Plan Flow sobre el campo de mensaje de un agente mientras a su plan le quede trabajo, o en cualquier momento desde el Explorer o con «Abrir Plan Flow» en el Command Center, y un contador de pasos hechos en la fila del espacio de trabajo.

![El panel de Plan Flow en el Explorer de Paseo, junto al chat del agente, con la píldora sobre el campo de mensaje y el contador en la fila del espacio de trabajo](paseo/assets/desk.png)

Para instalarlo, abre la lista de plugins de Paseo y busca "Plan Flow". Necesita Paseo 0.17.5 o posterior y el comando `claude` con la sesión iniciada en la máquina que ejecuta el daemon de Paseo. [La presentación del plugin](paseo/OVERVIEW.es.md) dice qué envía y cuánto cuesta.

## Qué ves

- **El árbol sobre el prompt.** El título del plan, una línea tenue sobre para qué es el trabajo y una barra de progreso; después, las etapas con sus tareas. El paso en curso va en negrita y muestra una frase sobre qué hace y por qué. Cuando Claude te espera (una pregunta, un permiso, o un turno que terminó con trabajo pendiente y sin agentes, workflows ni shells en segundo plano todavía en marcha; mientras corren, la línea lo dice en texto normal), aparece un `● Esperando tu respuesta` azul violeta bajo la barra de progreso y el paso en curso toma el mismo color. Las etapas terminadas se pliegan a una línea, y el árbol se limita a 10 filas alrededor del paso actual, así que nunca empuja tu conversación fuera de la vista. Pulsa el título (`▴`) para reducirlo al título, esa línea y la barra de progreso, y otra vez (`▾`) para abrirlo. `Diagrama ▸` a la derecha abre el cajón. Cuando el plan termina, el árbol se pliega a su título, esa línea y la barra de progreso completa, y se queda hasta que empieza el siguiente plan; pulsa el título para abrirlo.
- **El diagrama de flujo en el cajón.** `/flow` lo abre junto a la conversación. Cada etapa es una caja; los pasos que van a la vez se colocan uno al lado de otro y se vuelven a unir abajo. Las cajas se despliegan de un nivel en uno, y el cajón sigue el paso en curso hasta que te desplazas. En un cajón estrecho, o con `Vista de lista`, el mismo plan se muestra como una lista sangrada. En la app de escritorio y en el editor, el árbol y el cajón usan la tipografía de la propia app: cada etapa es una tarjeta redondeada unida por líneas, la barra de progreso es una barra de verdad, el cajón se desplaza solo y el paso en el que está Claude recibe el foco.
- **Enlaces a lo que produjo cada paso.** Un paso puede llevar su pull request, issue, commit, artefacto o archivo, que aparecen en el cajón con nombres cortos y se abren al hacer clic.
- **Pasos que solo tú puedes confirmar.** Algunos pasos te necesitan: probar algo en un teléfono, iniciar sesión, decidir algo. Esperan tu comprobación sin frenar el progreso y se listan juntos bajo la barra de progreso. Pulsa uno en el cajón para marcarlo como `Comprobado`, o pulsa `Comentar` para empezar un mensaje sobre él en el prompt.
- **Una nota de cierre.** Cuando todos los pasos están hechos, el cajón termina con para qué era el plan y cómo se logró.

![El diagrama de flujo en el cajón: cajas de etapa, dos ramas que avanzan a la vez y enlaces bajo los pasos que los produjeron](docs/images/en/drawer.png)

## Cómo sigue el plan a tu sesión

El tablero sigue el trabajo de toda la sesión, no cada mensaje:

- Más trabajo sobre la misma tarea se suma al plan actual, bajo la etapa que continúa; solo se añade una etapa nueva para una parte nueva del trabajo.
- Un desvío (por ejemplo, un arreglo rápido de un bug a mitad de camino) aparca el plan actual, que vuelve cuando termina el desvío. Los planes aparcados están al final del cajón; pulsa uno para ver sus pasos.
- Empezar de nuevo cancela el plan actual.
- Un paso que hay que rehacer se vuelve a abrir y lleva la marca `↺` hasta que está hecho.
- El trabajo que Claude continúa sin preguntar es un paso, incluida la revisión, el merge o la publicación que siguen a la petición. El trabajo posterior al plan que espera tu visto bueno o a otra persona (por ejemplo, un merge que decides tú, o comentarios de revisión que aún no han llegado) cuelga tenue y punteado tras la última etapa, dos como mucho. No cuenta para el progreso, se convierte en un paso cuando empieza y se queda después de que el plan termina.
- Una tarea nueva después de un plan terminado empieza un plan nuevo. El terminado sigue en la lista de arriba del cajón y nombrado en una línea sobre el prompt, así que de un vistazo ves todo lo que hizo la sesión; cuando el trabajo vuelve a él, vuelve a ser el plan en curso.

El planificador del mod decide cuál de estos casos aplica a partir de tus mensajes, las llamadas que hace Claude y lo que dice Claude. Tras una respuesta que siguió a bastante trabajo, una copia de la conversación pide a Claude que diseñe el plan: el objetivo como el resultado final que buscas, las etapas como todo el camino hasta allí, y dónde está ahora cada paso. La conversación de trabajo nunca ve el tablero: no se añade nada a lo que lee, así que el mod no cambia su forma de trabajar.

## Opciones

Se ajustan en la pantalla de instalación o después en `/config`.

| Opción | Por defecto | Qué hace |
| --- | --- | --- |
| `language` | `auto` | El idioma del árbol, el cajón y los avisos: `en`, `ko`, `ja`, `zh-CN`, `zh-TW`, `es`, `pt-BR`, `de` o `fr`. `auto` sigue el ajuste de idioma de Claude Code, luego el locale del sistema y luego el inglés. |
| `autoShow` | activado | Muestra el árbol en cuanto empieza un plan. Desactivado, solo aparece después de escribir `/flow`. |
| `enabled` | activado | Ejecuta plan-flow en cada sesión nueva. Desactivado, una sesión empieza sin tablero y sin llamadas a modelos hasta que escribes `/flow on`. |
| `design` | activado | Tras una respuesta que siguió a trabajo y dejó el tablero sin cambios, Claude rehace el plan en un fork de la conversación e indica qué pasos están hechos. Desactivado, solo Haiku mantiene el tablero, lo que cuesta menos y sigue el trabajo con menos precisión. |

`/flow off` desactiva plan-flow solo en la sesión actual: el árbol y el cajón desaparecen y no se llama a ningún modelo. `/flow on` lo vuelve a activar y se pone al día con lo que pasó entretanto. La elección se mantiene tras `/reload-plugins`. `/flow status` dice si está activado aquí y cuántos tokens usaron sus llamadas recientes.

## Pruébalo sin una tarea

`/flow demo` recorre tableros de ejemplo: un plan con ramas en paralelo, un plan largo, pasos añadidos y reabiertos, un desvío, pasos bloqueados y omitidos, un plan terminado. `/flow demo next` pasa al siguiente y `/flow demo stop` termina. Tu propio tablero no se toca.

## Qué lee y qué guarda

El mod no escribe archivos y funciona solo a través de los hooks de Claude Code. No añade ninguna herramienta, ni nada a lo que lee Claude.

- **Guarda** el tablero de tus 100 sesiones más recientes en el almacenamiento que Claude Code da a este mod, para que una sesión que se reanuda encuentre de nuevo su plan. Un tablero contiene los títulos de los pasos, los detalles, las notas y los enlaces que escribió Claude. Junto a él, para las 20 sesiones más recientes, van las últimas 50 llamadas a modelos del mod en esa sesión (cuándo, qué llamada, cuánto tardó, cómo terminó, cuántos tokens usó), para poder explicar un tablero que dejó de cambiar.
- **Pide a un modelo pequeño (Haiku, pensando con poco esfuerzo) que mantenga el tablero**: cuando envías un mensaje, cada 6 llamadas que cambian algo, una vez por minuto mientras Claude solo lee, cuando Claude dice algo entre sus llamadas, cuando Claude responde, y cuando pulsas `↻` en la cabecera del cajón, que le vuelve a pasar lo ocurrido últimamente para contrastarlo con el tablero; mientras Claude trabaja, las consultas van separadas al menos 20 segundos. Una consulta que falla se reintenta una vez 15 segundos después. Envía el tablero, tu mensaje, una línea por llamada a una herramienta, incluidas las de un subagente (para qué dice ser la llamada, el archivo que toca o el patrón que busca, marcada si falló; nunca contenidos de archivos ni salidas de comandos), una línea por aviso que recibe Claude (una tarea en segundo plano que termina), el comienzo de lo que dice Claude entre sus llamadas y el comienzo de la respuesta de Claude. Estas llamadas usan el propio acceso a modelos de Claude Code, fuera del coste total de la sesión, y gastan unos pocos miles de tokens cada una, la mayoría en caché.
- **Pide a una copia de la conversación que diseñe el plan**: solo cuando el tablero se quedó atrás: tras una respuesta que siguió a trabajo, cuando el modelo pequeño la miró y no cambió nada, y en la siguiente respuesta cuando un plan vuelve tras un desvío. Si la copia no respondió, se le vuelve a preguntar en la siguiente respuesta tras trabajo. Una respuesta sin ninguna llamada a herramientas detrás, como la explicación de una pregunta, no pide nada. La copia es la propia conversación de la sesión con el tablero y una pregunta al final, ejecutada sin herramientas; su respuesta rehace el tablero, fija qué pasos están hechos y no va a ningún otro sitio. Se ejecuta en paralelo a las consultas del modelo pequeño, sin bloquearlas nunca; el mod deja de esperarla a los dos minutos y descarta una respuesta que llega después de que el plan se haya sustituido. Lee la conversación de la caché de la sesión, así que cada una cuesta más o menos lo mismo que una petición del propio Claude.
- **Observa las llamadas a herramientas** para mostrar qué está haciendo Claude (por ejemplo `Ejecutando Edit`) y para las líneas de arriba. Nunca cambia ni rechaza una llamada.
- **Lee** el ajuste `language` de Claude Code y las variables de entorno `LC_ALL`, `LC_MESSAGES` y `LANG`, solo cuando `language` es `auto`.
- **Busca una versión más nueva**: lista la carpeta en la que está su copia instalada y, una vez al día, lee `.claude-plugin/plugin.json` de este repositorio en raw.githubusercontent.com. Cuando hay una copia más nueva instalada o publicada, la línea de título de la banda lo dice. Definir `CLAUDE_CODE_DISABLE_NONESSENTIAL_TRAFFIC` omite la lectura por red.
- **Rellena tu prompt** solo cuando pulsas `Comentar` en un paso; no se envía nada hasta que lo envías tú.

## Requisitos

Claude Code 2.1.318 o posterior, con mods (plugins de hooks de funciones). Los mods están en acceso anticipado y su API puede cambiar entre versiones. El árbol y el cajón se dibujan para la terminal; la app de escritorio y las extensiones del editor muestran las mismas vistas.

## Actualizar y desinstalar

```sh
claude plugin marketplace update plan-flow
claude plugin update plan-flow@plan-flow
claude plugin uninstall plan-flow@plan-flow
```

Una actualización se aplica tras reiniciar. Consulta el [registro de cambios](CHANGELOG.md) para ver qué cambió cada versión.

## Desarrollo

```sh
claude plugin validate .
claude plugin test .
claude --plugin-dir .
```

`tsconfig.json` extiende `.claude-plugin/types/tsconfig.json`, que Claude Code escribe la primera vez que carga el mod desde esta carpeta, así que ejecuta `claude --plugin-dir .` una vez antes de comprobar los tipos con `tsc -p .`. El aspecto se describe en [DESIGN.md](DESIGN.md), y las publicaciones siguen [RELEASING.md](RELEASING.md).

Para ver cómo sirvió el tablero en una sesión real, `bun scripts/review.ts` lista las sesiones con un tablero guardado, y `bun scripts/review.ts <session>` hace que Opus puntúe el último tablero que vio la persona, según el listón que fijó su usuario al usarlo y las decisiones de `.claude/CLAUDE.md`. Añade `--replay` para volver a ejecutar el planificador lateral sobre la transcripción de la sesión, incluidas las llamadas de los subagentes, y puntuar también ese tablero, lo que muestra qué hace un cambio en las reglas del planificador a la misma sesión. La página también lista las llamadas a modelos registradas de la sesión. La página y las puntuaciones quedan en `.scratch/review/`; los modelos se llaman con `claude -p` con tu propia sesión. `bun scripts/review-all.ts` puntúa todas las sesiones guardadas de cinco en cinco y reúne las puntuaciones en `.scratch/review/index.html`; `--limit N` toma solo las N más recientes y `--replay` se pasa tal cual.

## Apoyo

Si Plan Flow te resulta útil, puedes [invitarme a un café](https://ko-fi.com/riversound). ¡Gracias!

## Licencia

[MIT](LICENSE)
