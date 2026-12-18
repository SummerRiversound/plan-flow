# Plan Flow

[English](README.md) | [한국어](README.ko.md) | [日本語](README.ja.md) | [简体中文](README.zh-CN.md) | [繁體中文](README.zh-TW.md) | [Español](README.es.md) | [Português](README.pt-BR.md) | **Deutsch** | [Français](README.fr.md)

Ein [Claude Code](https://claude.com/claude-code)-Mod, der den Plan der Arbeit, die Claude gerade erledigt, direkt in Claude Code zeigt. Ein eigenes kleines Modell des Mods beobachtet die Sitzung von der Seite und gliedert die Arbeit in Etappen, Aufgaben und Prüfpunkte, und du siehst zu, wie sie vorankommt: als Live-Baum über dem Prompt, während Claude arbeitet, und als Flussdiagramm in einer seitlichen Schublade, wenn du das ganze Bild sehen willst.

![Der Planbaum über dem Prompt: Etappen, die Aufgaben darunter und der laufende Schritt mit dem, was er tut](docs/images/en/band.png)

## Schnellstart

Im Prompt einer Claude-Code-Sitzung:

```text
/plugin marketplace add https://github.com/SummerRiversound/plan-flow.git
/plugin install plan-flow@plan-flow
```

Bitte Claude dann um eine beliebige Aufgabe, die mehr als ein paar Schritte braucht. Innerhalb weniger Sekunden erscheint ein Plan über dem Prompt und folgt der Arbeit, während sie läuft. Mit `/flow` öffnest du das Flussdiagramm.

## Paseo-Plugin

Seit 0.3.0 gibt es Plan Flow auch als [Paseo](https://paseo.sh)-Plugin. Es führt für jeden Agenten ein Live-Planboard, sodass du zwischen vielen Agenten wechseln kannst und trotzdem siehst, wo jeder steht: ein Plan-Panel, das du über die Plan-Flow-Pille über dem Eingabefeld eines Agenten öffnest, solange sein Plan offene Arbeit hat, und jederzeit über den Explorer oder mit „Plan Flow öffnen“ im Command Center, und die Zahl der erledigten Schritte in der Zeile des Arbeitsbereichs.

![Das Plan-Flow-Panel im Explorer von Paseo neben dem Chat des Agenten, mit der Pille über dem Eingabefeld und der Zahl in der Zeile des Arbeitsbereichs](paseo/assets/desk.png)

Zum Installieren öffne die Plugin-Liste von Paseo und suche nach „Plan Flow“. Es braucht Paseo 0.17.5 oder neuer und einen angemeldeten Befehl `claude` auf dem Rechner, auf dem der Paseo-Daemon läuft. [Die Übersicht des Plugins](paseo/OVERVIEW.de.md) sagt, was es sendet und was es kostet.

## Was du siehst

- **Der Baum über dem Prompt.** Der Titel des Plans, eine blasse Zeile dazu, wofür die Arbeit gedacht ist, und ein Fortschrittsbalken, darunter die Etappen mit ihren Aufgaben. Der laufende Schritt ist fett und zeigt einen Satz dazu, was er tut und warum. Wenn Claude auf dich wartet (eine Frage, eine Erlaubnis oder ein Zug, der mit offener Arbeit endete, während keine Hintergrund-Agenten, Workflows oder Shells mehr laufen; solange sie laufen, sagt die Zeile das in normalem Text), erscheint unter dem Fortschrittsbalken ein blauviolettes `● Wartet auf deine Antwort`, und der laufende Schritt nimmt dieselbe Farbe an. Fertige Etappen klappen auf eine Zeile zusammen, und der Baum beschränkt sich auf 10 Zeilen um den aktuellen Schritt, sodass er deine Unterhaltung nie wegschiebt. Drück auf den Titel (`▴`), um ihn auf den Titel, diese Zeile und den Fortschrittsbalken zu verkleinern, und noch einmal (`▾`), um ihn zu öffnen. `Flussdiagramm ▸` rechts öffnet die Schublade. Wenn der Plan fertig ist, klappt der Baum auf seinen Titel, diese Zeile und den vollen Fortschrittsbalken zusammen und bleibt, bis der nächste Plan beginnt; drück auf den Titel, um ihn zu öffnen.
- **Das Flussdiagramm in der Schublade.** `/flow` öffnet sie neben der Unterhaltung. Jede Etappe ist ein Kasten; Schritte, die gleichzeitig laufen, stehen nebeneinander und laufen darunter wieder zusammen. Kästen klappen eine Ebene nach der anderen auf, und die Schublade folgt dem laufenden Schritt, bis du scrollst. In einer schmalen Schublade oder mit `Listenansicht` erscheint derselbe Plan als eingerückte Liste. In der Desktop-App und im Editor sind Baum und Schublade in der Schrift der App gesetzt: Jede Etappe ist eine abgerundete Karte, verbunden durch Linien, der Fortschrittsbalken ist ein echter Balken, die Schublade scrollt von selbst, und der Schritt, an dem Claude ist, bekommt den Fokus.
- **Links zu dem, was jeder Schritt hervorgebracht hat.** Ein Schritt kann seinen Pull Request, sein Issue, seinen Commit, sein Artefakt oder seine Datei tragen, in der Schublade als kurze Namen gezeigt, die sich per Klick öffnen.
- **Schritte, die nur du bestätigen kannst.** Manche Schritte brauchen dich: etwas auf einem Handy ausprobieren, dich anmelden, eine Abwägung treffen. Sie warten auf deine Prüfung, ohne den Fortschritt aufzuhalten, und stehen gesammelt unter dem Fortschrittsbalken. Drück in der Schublade auf einen, um ihn als `Geprüft` zu markieren, oder auf `Besprechen`, um im Prompt eine Nachricht dazu zu beginnen.
- **Ein Abschlussvermerk.** Wenn alle Schritte erledigt sind, endet die Schublade damit, wofür der Plan gedacht war und wie das erreicht wurde.

![Das Flussdiagramm in der Schublade: Etappenkästen, zwei Zweige, die nebeneinander laufen, und Links unter den Schritten, die sie hervorgebracht haben](docs/images/en/drawer.png)

## Wie der Plan deiner Sitzung folgt

Das Board folgt der Arbeit der ganzen Sitzung, nicht jeder einzelnen Nachricht:

- Mehr Arbeit an derselben Aufgabe kommt in den aktuellen Plan, unter die Etappe, die sie fortsetzt; eine neue Etappe entsteht nur für einen neuen Teil der Arbeit.
- Ein Umweg (etwa ein schneller Bugfix zwischendurch) stellt den aktuellen Plan zurück, und er kommt wieder, wenn der Umweg erledigt ist. Die zurückgestellten Pläne stehen ganz unten in der Schublade; drück auf einen, um seine Schritte zu sehen.
- Neu anfangen bricht den aktuellen Plan ab.
- Ein Schritt, der noch einmal gemacht werden muss, öffnet sich wieder und trägt `↺`, bis er erledigt ist.
- Arbeit, mit der Claude ohne Nachfrage weitermacht, ist ein Schritt, einschließlich Review, Merge oder Release, die auf die Anfrage folgen. Arbeit nach dem Plan, die auf dein Okay oder auf jemand anderen wartet (etwa ein Merge, über den du entscheidest, oder Review-Kommentare, die noch kommen), hängt blass und gepunktet hinter der letzten Etappe, höchstens zwei. Sie zählt nicht zum Fortschritt, wird zu einem Schritt, wenn sie beginnt, und bleibt, nachdem der Plan fertig ist.
- Eine neue Aufgabe nach einem fertigen Plan beginnt einen neuen Plan. Der fertige bleibt oben in der Schublade gelistet und in einer Zeile über dem Prompt genannt, sodass ein Blick alles zeigt, was die Sitzung getan hat; kehrt die Arbeit zu ihm zurück, wird er wieder der aktuelle Plan.

Der Planer des Mods entscheidet anhand deiner Nachrichten, der Aufrufe, die Claude macht, und dessen, was Claude sagt, welcher dieser Fälle passt. Nach einer Antwort, der genug Arbeit vorausging, bittet eine Kopie der Unterhaltung Claude, den Plan zu entwerfen: das Ziel als das Ergebnis, auf das du hinauswillst, die Etappen als der ganze Weg dorthin, und wo jeder Schritt gerade steht. Die arbeitende Unterhaltung sieht das Board nie: Zu dem, was sie liest, kommt nichts hinzu, also ändert der Mod nicht, wie sie arbeitet.

## Optionen

Stell sie im Installationsbildschirm ein oder später in `/config`.

| Option | Standard | Was sie tut |
| --- | --- | --- |
| `language` | `auto` | Die Sprache des Baums, der Schublade und der Hinweise: `en`, `ko`, `ja`, `zh-CN`, `zh-TW`, `es`, `pt-BR`, `de` oder `fr`. `auto` folgt der Spracheinstellung von Claude Code, dann der Locale des Systems, dann Englisch. |
| `autoShow` | an | Zeigt den Baum, sobald ein Plan beginnt. Aus, erscheint er erst, nachdem du `/flow` eingibst. |
| `enabled` | an | Lässt plan-flow in jeder neuen Sitzung laufen. Aus, startet eine Sitzung ohne Board und ohne Modellaufrufe, bis du `/flow on` eingibst. |
| `design` | an | Nach einer Antwort, der Arbeit vorausging und die das Board unverändert ließ, formt Claude den Plan in einem Fork der Unterhaltung neu und sagt, welche Schritte erledigt sind. Aus, pflegt nur Haiku das Board, was weniger kostet und der Arbeit weniger genau folgt. |

`/flow off` schaltet plan-flow nur in der aktuellen Sitzung aus: Baum und Schublade verschwinden, und kein Modell wird aufgerufen. `/flow on` schaltet es wieder ein und holt nach, was inzwischen passiert ist. Die Wahl überdauert `/reload-plugins`. `/flow status` sagt, ob es hier an ist und wie viele Tokens seine letzten Aufrufe verbraucht haben.

## Ausprobieren ohne Aufgabe

`/flow demo` führt durch Beispiel-Boards: ein Plan mit parallelen Zweigen, ein langer Plan, hinzugefügte und wieder geöffnete Schritte, ein Umweg, blockierte und übersprungene Schritte, ein fertiger Plan. `/flow demo next` geht weiter und `/flow demo stop` beendet die Demo. Dein eigenes Board bleibt unberührt.

## Was er liest und behält

Der Mod schreibt keine Dateien und arbeitet nur über die Hooks von Claude Code. Er fügt kein Werkzeug hinzu und nichts zu dem, was Claude liest.

- **Behält** das Board deiner 100 neuesten Sitzungen im Speicher, den Claude Code diesem Mod gibt, damit eine fortgesetzte Sitzung ihren Plan wiederfindet. Ein Board enthält die Schritttitel, Details, Notizen und Links, die Claude geschrieben hat. Daneben liegen für die 20 neuesten Sitzungen die letzten 50 Modellaufrufe des Mods für diese Sitzung (wann, welcher Aufruf, wie lange er dauerte, wie er endete, wie viele Tokens er verbrauchte), damit sich erklären lässt, warum ein Board sich nicht mehr ändert.
- **Bittet ein kleines Modell (Haiku, mit geringem Denkaufwand), das Board zu pflegen**: wenn du eine Nachricht sendest, nach je 6 Aufrufen, die etwas ändern, einmal pro Minute, solange Claude nur liest, wenn Claude zwischen seinen Aufrufen etwas sagt, wenn Claude antwortet, und wenn du im Kopf der Schublade auf `↻` drückst, was ihm das zuletzt Geschehene noch einmal gibt, um das Board daran zu prüfen; während Claude arbeitet, liegen mindestens 20 Sekunden zwischen den Blicken. Ein fehlgeschlagener Blick wird 15 Sekunden später noch einmal versucht. Er sendet das Board, deine Nachricht, eine Zeile pro Werkzeugaufruf, die eines Subagenten eingeschlossen (wofür der Aufruf laut eigener Angabe da ist, die Datei, die er berührt, oder das Muster, das er sucht, markiert, wenn er fehlschlug; nie Dateiinhalte oder Befehlsausgaben), eine Zeile pro Hinweis, den Claude bekommt (eine Hintergrundaufgabe, die fertig wird), den Anfang dessen, was Claude zwischen seinen Aufrufen sagt, und den Anfang von Claudes Antwort. Diese Aufrufe laufen über den eigenen Modellzugang von Claude Code, außerhalb der Gesamtkosten der Sitzung, und brauchen je ein paar tausend Tokens, die meisten davon gecacht.
- **Bittet eine Kopie der Unterhaltung, den Plan zu entwerfen**: nur wenn das Board danebenlag: nach einer Antwort, der Arbeit vorausging, wenn das kleine Modell sie angesehen und nichts geändert hat, und bei der nächsten Antwort, wenn ein Plan nach einem Umweg zurückkommt. Eine Kopie, die keine Antwort gab, wird bei der nächsten Antwort nach Arbeit erneut gefragt. Eine Antwort ohne Werkzeugaufruf dahinter, etwa eine erklärte Frage, fragt nichts. Die Kopie ist die eigene Unterhaltung der Sitzung mit dem Board und einer Frage dahinter, ausgeführt ohne Werkzeuge; ihre Antwort formt das Board neu, legt fest, welche Schritte erledigt sind, und geht nirgendwo anders hin. Sie läuft neben den Blicken des kleinen Modells, ohne sie je aufzuhalten; der Mod wartet höchstens zwei Minuten auf sie und verwirft eine Antwort, die kommt, nachdem der Plan ersetzt wurde. Sie liest die Unterhaltung aus dem Cache der Sitzung, daher kostet eine etwa so viel wie eine von Claudes eigenen Anfragen.
- **Beobachtet Werkzeugaufrufe**, um zu zeigen, was Claude gerade tut (zum Beispiel `Führt Edit aus`), und für die Zeilen oben. Er ändert oder verweigert nie einen Aufruf.
- **Liest** die Einstellung `language` von Claude Code und die Umgebungsvariablen `LC_ALL`, `LC_MESSAGES` und `LANG`, nur wenn `language` auf `auto` steht.
- **Sucht nach einer neueren Version**: Er listet den Ordner, in dem seine installierte Kopie liegt, und liest einmal am Tag `.claude-plugin/plugin.json` aus diesem Repository auf raw.githubusercontent.com. Wenn eine neuere Kopie installiert oder veröffentlicht ist, sagt es die Titelzeile des Bands. Mit gesetztem `CLAUDE_CODE_DISABLE_NONESSENTIAL_TRAFFIC` entfällt das Lesen übers Netz.
- **Füllt dein Eingabefeld** nur, wenn du bei einem Schritt auf `Besprechen` drückst; nichts wird gesendet, bevor du es sendest.

## Voraussetzungen

Claude Code 2.1.318 oder neuer, mit Mods (Funktions-Hook-Plugins). Mods sind im Early Access, und ihre API kann sich zwischen Releases ändern. Baum und Schublade sind fürs Terminal gezeichnet; die Desktop-App und die Editor-Erweiterungen bekommen dieselben Ansichten.

## Aktualisieren und deinstallieren

```sh
claude plugin marketplace update plan-flow
claude plugin update plan-flow@plan-flow
claude plugin uninstall plan-flow@plan-flow
```

Ein Update greift nach einem Neustart. Was sich in jeder Version geändert hat, steht im [Changelog](CHANGELOG.md).

## Entwicklung

```sh
claude plugin validate .
claude plugin test .
claude --plugin-dir .
```

`tsconfig.json` erweitert `.claude-plugin/types/tsconfig.json`, das Claude Code beim ersten Laden des Mods aus diesem Ordner schreibt; führe also einmal `claude --plugin-dir .` aus, bevor du mit `tsc -p .` die Typen prüfst. Das Aussehen ist in [DESIGN.md](DESIGN.md) beschrieben, und Releases folgen [RELEASING.md](RELEASING.md).

Um zu sehen, wie das Board einer echten Sitzung gedient hat, listet `bun scripts/review.ts` die Sitzungen mit gespeichertem Board, und `bun scripts/review.ts <session>` lässt Opus das Board bewerten, das die Person zuletzt gesehen hat, gemessen an der Messlatte, die ihr Nutzer beim Arbeiten gesetzt hat, und an den Entscheidungen in `.claude/CLAUDE.md`. Mit `--replay` läuft der seitliche Planer noch einmal über das Transkript der Sitzung, die Aufrufe der Subagenten eingeschlossen, und bewertet auch dieses Board; das zeigt, was eine Änderung an den Regeln des Planers mit derselben Sitzung macht. Die Seite listet auch die aufgezeichneten Modellaufrufe der Sitzung. Seite und Bewertungen landen in `.scratch/review/`; die Modelle werden über `claude -p` mit deiner eigenen Anmeldung aufgerufen. `bun scripts/review-all.ts` bewertet alle gespeicherten Sitzungen, fünf auf einmal, und sammelt die Bewertungen in `.scratch/review/index.html`; `--limit N` nimmt nur die neuesten N, und `--replay` wird durchgereicht.

## Unterstützung

Wenn dir Plan Flow hilft, kannst du mir [einen Kaffee spendieren](https://ko-fi.com/riversound). Danke!

## Lizenz

[MIT](LICENSE)
