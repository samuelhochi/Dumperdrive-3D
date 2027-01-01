# Dumper Drive 3D

3D-Spiel im Cartoon-Stil für den Browser. Ein Riesenbagger belädt den Dumper, dieser bringt die Ladung durch Landschaft und Ort zum Werk. Zwei Fuhren füllen einen Tieflader und bringen CHF 3’100.

Fünf Szenen stehen zur Wahl, jede bei Tag und bei Nacht mit allen Hindernissen. Pro Level wird ein Tieflader gefüllt:

| Szene | Ladung und Ziel | Besondere Hindernisse |
|---|---|---|
| Wüste | Gestein zum Steinwerk | Windhosen, Kühe, Felsbrocken, Schnellzug |
| Schneeberge | Kristallgestein zum Kristallwerk | Wanderer, Kühe, Glatteis, Alpenexpress |
| Strand | Salz zum Salzwerk | Springende Orcas, Badegäste, Seesterne, Flut, Strandbahn |
| Mond | Mondedelsteine zum Edelsteinwerk | Ufos, Meteoriten, schwerelose Felder, Aliens, Magnetbahn |
| Einhornwelt | Zaubersteine zum Zauberwerk | Babydrachen, Pegasusse, Regenbogenrutsche, Zuckerwatte, Einhörner, Regenbogenexpress |

Die Farben von Bagger und Dumper lassen sich in den Einstellungen getrennt wählen.

## Spielen

<https://samuelhochi.github.io/Dumperdrive-3D/> am Computer in Firefox, Chrome oder Edge öffnen. Es muss nichts installiert werden. Spielstand und Rangliste bleiben im jeweiligen Browser gespeichert.

| Taste | Zweck |
|---|---|
| W, S oder ↑, ↓ | Gas und Bremse, beim Bagger Arm vor und zurück |
| A, D oder ←, → | Lenken, beim Bagger schwenken |
| Leertaste | Graben, Löffel leeren, Mulde kippen |
| E | Kanister in den Bagger füllen |
| H | Hupe |
| C | Kamera wechseln |
| R | Dumper auf die Strasse stellen |
| V | Vollbild ein und aus |
| P | Pause |

## Entwickeln

Es gibt keinen Build. Lokal mit `npx http-server` starten und `http://localhost:8080` öffnen.

| Datei | Inhalt |
|---|---|
| `js/scenes.js` | Szenen, Levels, Texte, Farbsätze |
| `js/world.js` | Strecke, Gelände, Wüstenstadt, Werk |
| `js/orte.js` | Landschaften Schneeberge und Strand |
| `js/mond.js` | Mond: Landschaft, Raumschiffe, Aliens, Hindernisse |
| `js/einhorn.js` | Einhornwelt: Landschaft, Fabelwesen, Hindernisse |
| `js/figuren.js` | Wanderer, Badegäste, Orcas, Seesterne, Kristalle |
| `js/vehicles.js` | Dumper, Bagger, Autos, Zug, Tiere |
| `js/traffic.js` | Ampeln, Autos, Züge, Figuren, Hindernisse |
| `js/game.js` | Spielablauf, Fahrverhalten, Preise |
| `js/ui.js`, `css/style.css` | Menü, Anzeigen, Steuerung |
| `js/store.js` | Spielstand und Rangliste |
| `lib/three.min.js` | three.js r160, MIT-Lizenz in `lib/three-LICENSE.txt` |

Änderungen stehen im [CHANGELOG](CHANGELOG.md).

## Veröffentlichen

GitHub Pages zeigt den Inhalt von `main` direkt an. Jeder Push auf `main` aktualisiert das Spiel nach wenigen Minuten. Eingestellt ist das unter «Settings, Pages» mit der Quelle «Deploy from a branch», Zweig `main`, Ordner `/ (root)`.
