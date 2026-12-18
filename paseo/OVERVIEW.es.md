# Plan Flow

Plan Flow mantiene un tablero de plan en vivo para cada agente. El tablero muestra para qué es el trabajo, las etapas del camino con los puntos de control debajo, el paso en el que está el agente y los pasos que solo tú puedes confirmar. Puedes pasar de un agente a otro y seguir viendo en qué punto está cada uno.

## Qué ves

- **El panel del plan.** Ábrelo desde la píldora de Plan Flow sobre el campo de mensaje de un agente mientras a su plan le quede trabajo, y en cualquier momento desde el Explorer o con «Abrir Plan Flow» en el Command Center. Hasta el primer plan, el panel explica cuándo aparece uno. Cada etapa es una tarjeta unida a la siguiente por una línea; las etapas que van a la vez se colocan una al lado de otra. La etapa en la que está el agente está abierta, las terminadas se pliegan y una barra de progreso cuenta los pasos hechos.
- **Pasos por comprobar.** Un paso que te espera (una elección, algo que probar en un dispositivo, una aprobación) se marca como por comprobar y se cuenta en la parte superior del panel.
- **Un contador en la fila del espacio de trabajo.** Un espacio de trabajo cuyo agente tiene un plan sin terminar muestra cuántos de sus pasos están hechos, por ejemplo `3/8`.

## Cómo funciona

1. Cuando termina el turno de un agente, el plugin lee ese turno en la línea de tiempo del agente: tu petición, cada llamada a una herramienta en una línea y la respuesta del agente.
2. Un modelo pequeño (Claude Haiku) actualiza el tablero con eso: empieza un plan para un trabajo de varios pasos, marca los pasos hechos y sigue el trabajo cuando cambia de dirección.
3. Un modelo más grande (Claude Sonnet) rehace el plan a partir de un registro breve de toda la sesión cuando el modelo pequeño dejó el tablero sin cambios después de trabajar, o cuando el agente descansa tres minutos tras un turno de trabajo. Corrige estados, añade trabajo hecho que no se veía y nombra lo que queda.

Una pregunta, una charla o un trabajo de un solo paso dejan el tablero como está.

## Configuración

- Claude Code debe estar instalado y con la sesión iniciada en la máquina que ejecuta el daemon de Paseo, como el comando `claude`. Todas las llamadas a modelos pasan por él, sea cual sea el proveedor que use el agente.
- Paseo 0.17.5 o posterior. Probado en macOS.
- No hay ajustes.

## Datos y costes

- Después de cada turno, el plugin envía el texto de ese turno a Anthropic a través de Claude Code con la cuenta de Claude del agente (la cuenta que un plugin de cuentas asignó a ese agente o, si no hay ninguna, la cuenta con la que Claude Code tiene la sesión iniciada en la máquina del daemon): tu petición, la respuesta del agente, los comandos y archivos que usó y el comienzo de lo que devolvieron algunas herramientas. Una llamada para rehacer el plan envía de la misma forma un registro breve de toda la sesión.
- Estas llamadas se ejecutan sin herramientas, sin tus ajustes de Claude Code, sin skills ni servidores MCP y sin una sesión guardada.
- Se cobran a esa cuenta de Claude y cuentan para sus límites de uso. Una llamada del modelo pequeño cuesta una fracción de céntimo. Las llamadas del modelo más grande se detienen para un agente cuando llegan a 2 $.
- Los tableros se guardan en la máquina del daemon, en `plugin-data/plan-flow/` dentro del directorio de Paseo del daemon (`~/.paseo` por defecto).

## Limitaciones

- Sin el comando `claude` en la máquina del daemon no se dibuja ningún plan.
- Cuando una llamada a un modelo no da respuesta, por ejemplo porque la cuenta llegó a un límite de uso, el panel dice qué falló y qué hacer, como instalar Claude Code o esperar a que se restablezca el límite, muestra debajo el motivo que dio Claude Code y conserva el último plan hasta que una llamada responda. Tras tres llamadas fallidas seguidas en una cuenta, sus llamadas se pausan 15 minutos.
- Los agentes en segundo plano no se planifican.
- Una llamada para rehacer el plan lee las 2.000 entradas más recientes de la línea de tiempo de una sesión, así que los turnos más antiguos de una sesión muy larga no se leen.
- El plan sigue el idioma en el que escribes.
