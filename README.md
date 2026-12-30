# Dumper Drive 3D

3D-Spiel im Cartoon-Stil für den Browser. Ein Riesenbagger belädt den Dumper, dieser fährt aus der Mine durch Wüste und Stadt zum Steinwerk. Zwei Fuhren füllen einen Tieflader mit Steinplatten und bringen CHF 3’100.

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
| `js/levels.js` | Levels, Verkehr, Zeitziele, Himmel |
| `js/world.js` | Strecke, Gelände, Stadt, Steinwerk |
| `js/vehicles.js` | Dumper, Bagger, Autos, Zug, Tiere |
| `js/traffic.js` | Ampeln, Autos, Kühe, Güterzug, Hindernisse |
| `js/game.js` | Spielablauf, Fahrverhalten, Preise |
| `js/ui.js`, `css/style.css` | Menü, Anzeigen, Steuerung |
| `js/store.js` | Spielstand und Rangliste |
| `lib/three.min.js` | three.js r160, MIT-Lizenz in `lib/three-LICENSE.txt` |

Änderungen stehen im [CHANGELOG](CHANGELOG.md).

## Veröffentlichen

GitHub Pages zeigt den Inhalt von `main` direkt an. Jeder Push auf `main` aktualisiert das Spiel nach wenigen Minuten. Eingestellt ist das unter «Settings, Pages» mit der Quelle «Deploy from a branch», Zweig `main`, Ordner `/ (root)`.
