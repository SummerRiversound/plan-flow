# Plan Flow

Plan Flow führt für jeden Agenten ein Live-Planboard. Das Board zeigt, wofür die Arbeit gedacht ist, die Etappen auf dem Weg dorthin mit den Prüfpunkten darunter, den Schritt, an dem der Agent gerade ist, und die Schritte, die nur du bestätigen kannst. Du kannst zwischen vielen Agenten wechseln und siehst trotzdem, wo jeder steht.

## Was du siehst

- **Das Plan-Panel.** Öffne es über die Plan-Flow-Pille über dem Eingabefeld eines Agenten, solange sein Plan offene Arbeit hat, und jederzeit über den Explorer oder mit „Plan Flow öffnen“ im Command Center. Bis zum ersten Plan sagt das Panel, wann einer erscheint. Jede Etappe ist eine Karte, die mit einer Linie an die nächste anschließt; Etappen, die gleichzeitig laufen, stehen nebeneinander. Die Etappe, an der der Agent ist, ist offen, fertige Etappen sind eingeklappt, und ein Fortschrittsbalken zählt die erledigten Schritte.
- **Zu prüfende Schritte.** Ein Schritt, der auf dich wartet (eine Entscheidung, etwas zum Ausprobieren auf einem Gerät, eine Freigabe), ist als zu prüfen markiert und wird oben im Panel gezählt.
- **Eine Zahl in der Zeile des Arbeitsbereichs.** Ein Arbeitsbereich, dessen Agent einen unfertigen Plan hat, zeigt, wie viele seiner Schritte erledigt sind, etwa `3/8`.

## So funktioniert es

1. Wenn der Zug eines Agenten endet, liest das Plugin diesen Zug aus der Zeitleiste des Agenten: deine Anfrage, jeden Werkzeugaufruf in einer Zeile und die Antwort des Agenten.
2. Ein kleines Modell (Claude Haiku) aktualisiert damit das Board: Es beginnt einen Plan für Arbeit, die mehrere Schritte braucht, markiert erledigte Schritte und folgt der Arbeit, wenn sie die Richtung ändert.
3. Ein größeres Modell (Claude Sonnet) formt den Plan aus einem kurzen Protokoll der ganzen Sitzung neu, wenn das kleine Modell das Board nach getaner Arbeit unverändert gelassen hat oder wenn der Agent nach einem Arbeitszug drei Minuten ruht. Es korrigiert Status, ergänzt erledigte Arbeit, die nicht zu sehen war, und benennt, was noch offen ist.

Eine Frage, ein Gespräch oder eine Aufgabe mit nur einem Schritt lassen das Board, wie es ist.

## Einrichtung

- Claude Code muss auf dem Rechner, auf dem der Paseo-Daemon läuft, als Befehl `claude` installiert und angemeldet sein. Jeder Modellaufruf läuft darüber, egal welchen Anbieter der Agent selbst nutzt.
- Paseo 0.17.5 oder neuer. Getestet auf macOS.
- Es gibt keine Einstellungen.

## Daten und Kosten

- Nach jedem Zug sendet das Plugin den Text dieses Zugs über Claude Code an Anthropic, mit dem Claude-Konto des Agenten (dem Konto, das ein Konto-Plugin für diesen Agenten festgelegt hat, sonst dem Konto, mit dem Claude Code auf dem Daemon-Rechner angemeldet ist): deine Anfrage, die Antwort des Agenten, die Befehle und Dateien, die er benutzt hat, und den Anfang dessen, was manche Werkzeuge zurückgegeben haben. Ein Aufruf zum Neuformen sendet auf dieselbe Weise ein kurzes Protokoll der ganzen Sitzung.
- Diese Aufrufe laufen ohne Werkzeuge, ohne deine Claude-Code-Einstellungen, Skills oder MCP-Server und ohne gespeicherte Sitzung.
- Sie werden diesem Claude-Konto berechnet und zählen zu seinen Nutzungslimits. Ein Aufruf des kleinen Modells kostet einen Bruchteil eines Cents. Die Aufrufe des größeren Modells stoppen für einen Agenten, sobald sie 2 $ erreichen.
- Boards werden auf dem Daemon-Rechner gespeichert, unter `plugin-data/plan-flow/` im Paseo-Verzeichnis des Daemons (standardmäßig `~/.paseo`).

## Einschränkungen

- Ohne den Befehl `claude` auf dem Daemon-Rechner wird kein Plan gezeichnet.
- Wenn ein Modellaufruf keine Antwort liefert, etwa weil das Konto ein Nutzungslimit erreicht hat, sagt das Panel, was schiefging und was zu tun ist, etwa Claude Code installieren oder warten, bis das Limit zurückgesetzt ist, zeigt darunter den Grund, den Claude Code genannt hat, und behält den letzten Plan, bis ein Aufruf antwortet. Nach drei fehlgeschlagenen Aufrufen in Folge auf einem Konto pausieren dessen Aufrufe für 15 Minuten.
- Hintergrund-Agenten bekommen keinen Plan.
- Ein Aufruf zum Neuformen liest die neuesten 2.000 Einträge der Zeitleiste einer Sitzung, daher werden die ältesten Züge einer sehr langen Sitzung nicht gelesen.
- Der Plan folgt der Sprache, in der du schreibst.
