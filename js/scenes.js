// Fünf Szenen: Texte, Strecke, Farben und je ein Tag- und ein Nachtlevel. Der Ablauf ist überall gleich, die Hindernisse nicht.
{
  const day = { top: '#2f9be8', mid: '#7cc8f5', low: '#d3eefa', sun: '#fff2d8', si: 2.7, hi: 1.75, dir: [-0.5, 1, 0.45] };
  const nacht = (sky, hg) => ({ ...sky, top: '#0c1644', mid: '#22397f', low: '#5568ac', sun: '#b9cbff', si: 0.85, hi: 1.15, dir: [0.55, 0.8, -0.4], hs: '#8fa3e6', hg, cloud: '#5b6aa6', cloudE: '#2b3870', nacht: 1 });
  // Zwei gleiche Levels pro Szene mit allen Hindernissen: bei Tag und bei Nacht
  const zwei = (p, sky, base, tag, nt) => { const L = { bus: 1, works: 1, pull: 1, rocks: 6, train: 30, green: 10, red: 13, fuel: 560, ex: 50, flat: 1, ...base }; return [{ ...L, id: p + 'tag', name: 'Tag', neu: 'Alle Hindernisse bei Sonnenschein', sky, ...tag }, { ...L, id: p + 'nacht', name: 'Nacht', neu: 'Alle Hindernisse bei Mondlicht', night: 1, sky: nacht(sky, nt.hg), ...nt }]; };
  const mitte = (y) => [[500, -116, 0], [560, -116, 0], [640, -116, 0], [730, -116, 0], [820, -116, 0], [900, -116, 0], [960, -116, 0]].map(([a, b, c]) => [a, b, c + y]);
  const TZ = -116, desert = {
    id: 'wueste', name: 'Wüste', text: 'Kupfermine, Kakteen und die Stadt Copper Creek', floor: -44, top: 0, railY: 5,
    pts: [[60, -132, 0.5], [130, -123, 1.5], [210, -96, 4], [290, -80, 5], [370, -95, 3.5], [440, -112, 1], ...mitte(0), [1040, -97, 2], [1120, -68, 4.5], [1200, -62, 5], [1280, -84, 2.5], [1350, -107, 0.4], [1410, -112, 0], [1460, -112, 0], [1510, -112, 0]],
    ort: 'Copper Creek', start: 'Mine', inStart: 'in der Mine', zumStart: 'in die Mine', werk: 'Steinwerk', stadt: 'Stadt', gut: 'Gestein', ware: 'Steinplatten', arbeit: 'Steinplatten werden gesägt', weg: 'durch Wüste und Stadt', chef: 'Boone', funk: 'Dusty',
    tafel: 'WELCOME TO\nCOPPER CREEK', tafelF: '#3f8a72', tempo: 'SPEED\nLIMIT\n40', tank: 'GAS & DIESEL', tank2: 'GAS', schild: 'STONE WORKS',
    staub: '#f1d9b5', brocken: ['#b98462', '#9b8d8a', '#c99a78'], haufen: '#b98462', steine: ['#a5714f', '#c99a78', '#9b8d8a', '#d9b08c', '#e39a5c'],
    strasse: ['#e9cfa6', '#dcbc92', '#e4cfb0'], tier: { art: 'kuh', ein: 'Kuh', viele: 'Kühe', wo: 'In der Wüste zwischen Mine und Stadt' }, brock: 'Felsbrocken',
    werkF: { c: '#8fc3d6', rippe: '#7fb3c7', dach: '#e2705a', silo: '#f7efe2', ring: '#e3d5c2', schild: ['#fff5e2', '#b8402f'] },
  };
  desert.levels = zwei('w', day, { cars: 22, crossCars: 3, cows: 6, cowGap: 11, devils: 4, wind: 0.45, use: 1.1, par: 1080 }, { text: 'Vier Windhosen, Kühe, Felsbrocken, der Schnellzug und die Baustelle in Copper Creek warten auf dich. Fülle einen Tieflader mit Steinplatten.', tint: ['#2f9be8', '#ffd46b'] }, { text: 'Dieselbe Strecke mit allen Hindernissen, aber nur im Licht von Mond, Laternen und Scheinwerfern.', tint: ['#16245e', '#7a6a9a'], hg: '#6a5a78' });

  const alpDay = { top: '#2a86dc', mid: '#74bdf2', low: '#dcf0fb', sun: '#fff6e2', si: 2.7, hi: 1.8, dir: [-0.5, 1, 0.45], hg: '#cfe0a8', near: 320, far: 2100 };
  const alpen = {
    id: 'alpen', name: 'Schneeberge', text: 'Steinbruch, Schweizer Bergdorf und Kristallwerk', floor: -44, top: 0, railY: 5,
    pts: [[60, -132, 0.5], [130, -118, 4], [200, -76, 10], [270, -62, 15], [330, -92, 17], [390, -128, 12], [445, -130, 4], ...mitte(0), [1040, -90, 6], [1120, -66, 8.5], [1200, -62, 5], [1280, -88, 5], [1350, -110, 1.5], [1410, -112, 0], [1460, -112, 0], [1510, -112, 0]],
    ort: 'Edelbach', start: 'Steinbruch', inStart: 'im Steinbruch', zumStart: 'in den Steinbruch', werk: 'Kristallwerk', stadt: 'Edelbach', gut: 'Kristallgestein', ware: 'Kristallen', arbeit: 'Kristalle werden geschliffen', weg: 'über den Bergpass und durch das Dorf', chef: 'Bärti', funk: 'Munggi',
    tafel: 'GRÜEZI IN\nEDELBACH', tafelF: '#c9412f', tempo: '40', tank: 'TANKSTELLE', tank2: 'DIESEL', schild: 'KRISTALLWERK',
    staub: '#e6e4e0', brocken: ['#a7a9b3', '#8d8f9b', '#b79af0'], haufen: '#9a9ba6', steine: ['#8d8f9b', '#b4b6c0', '#b592f2', '#c7c9d0', '#7fd6ee'],
    strasse: ['#d6cdbb', '#c2b8a4', '#d9d2c4'], tier: { art: 'alpkuh', ein: 'Kuh', viele: 'Kühe', wo: 'Auf der Alpweide zwischen Steinbruch und Dorf' }, brock: 'Felsbrocken',
    werkF: { c: '#a9744f', rippe: '#8f5f40', dach: '#5d6f86', silo: '#eef4f8', ring: '#b79af0', schild: ['#6a4bb0', '#ffffff'] },
  };
  alpen.levels = zwei('a', alpDay, { cars: 21, crossCars: 3, cows: 6, cowGap: 11, wander: 4, wanderGap: 10, eis: 2, use: 1.1, par: 1080 }, { text: 'Vier Wandergruppen, Kühe, zwei vereiste Stellen, Felsbrocken, der Alpenexpress und die Baustelle in Edelbach warten auf dich. Fülle einen Tieflader mit Kristallen.', tint: ['#2a86dc', '#8fcb5c'] }, { text: 'Dieselbe Strecke mit allen Hindernissen, aber nur im Licht von Mond, Laternen und Scheinwerfern.', tint: ['#141f56', '#4a6a86'], hg: '#4c6076' });

  const sea = { top: '#1c8be6', mid: '#6cc6f6', low: '#dff6fa', sun: '#fff5dc', si: 2.45, hi: 1.7, dir: [-0.5, 1, 0.45], hg: '#f7e6c4', near: 340, far: 2300 };
  const strand = {
    id: 'strand', name: 'Strand', text: 'Salzberge, Palmen und die Stadt Coral Bay', floor: 1, top: 1.5, railY: 2, flach: 1, meer: 1,
    pts: [[60, -132, 1.6], [130, -121, 1.6], [210, -94, 1.6], [290, -82, 1.3], [370, -98, 1.4], [440, -113, 1], ...mitte(0), [1040, -100, 1], [1120, -72, 1.7], [1200, -62, 2], [1280, -82, 1.3], [1350, -106, 0.6], [1410, -112, 0], [1460, -112, 0], [1510, -112, 0]],
    ort: 'Coral Bay', start: 'Saline', inStart: 'in der Saline', zumStart: 'in die Saline', werk: 'Salzwerk', stadt: 'Coral Bay', gut: 'Salz', ware: 'Salzsäcken', arbeit: 'Salz wird gereinigt und abgefüllt', weg: 'der Küste entlang und durch die Stadt', chef: 'Pelle', funk: 'Krabbi',
    tafel: 'WELCOME TO\nCORAL BAY', tafelF: '#1f9bb0', tempo: 'SPEED\nLIMIT\n40', tank: 'GAS & DIESEL', tank2: 'GAS', schild: 'SALT WORKS',
    staub: '#fff6e4', brocken: ['#f0e9da', '#dcd3c1', '#e6decf'], haufen: '#d9d0bd', steine: ['#e6decd', '#cfc5b0', '#ddd3c0', '#e9e2d3', '#c6bca8'],
    strasse: ['#f0dfba', '#e2cda2', '#f1e6cd'], tier: { art: 'badegast', ein: 'Badegast', viele: 'Badegäste', wo: 'Am Strandübergang zwischen Saline und Stadt' }, brock: 'Seestern',
    werkF: { c: '#f6fbfd', rippe: '#cfe6ee', dach: '#2fa6b8', silo: '#ffffff', ring: '#ff9d8a', schild: ['#1f9bb0', '#ffffff'] },
  };
  strand.levels = zwei('b', sea, { cars: 21, crossCars: 3, cows: 6, cowGap: 11, orcas: 4, orcaGap: 4.2, flut: 2, use: 1.1, par: 1080 }, { text: 'Vier Orcas, Badegäste, zwei überflutete Stellen, Seesterne, die Strandbahn und die Baustelle in Coral Bay warten auf dich. Fülle einen Tieflader mit Salz.', tint: ['#1c8be6', '#ffe2a6'] }, { text: 'Dieselbe Strecke mit allen Hindernissen, aber nur im Licht von Mond, Laternen und Scheinwerfern.', tint: ['#132660', '#8a86a8'], hg: '#6a6a88' });
  const all = { top: '#080a26', mid: '#1d1b56', low: '#6a5cad', sun: '#fff8ea', si: 2.9, hi: 1.35, dir: [-0.5, 1, 0.45], hs: '#d6d4ff', hg: '#8e8ac0', near: 420, far: 2700, sterne: 1, planet: 1 };
  const mond = {
    id: 'mond', name: 'Mond', text: 'Edelsteinkrater, Raumschiffe und Luna City', floor: -44, top: 0, railY: 5, g: 4.5,
    pts: [[60, -132, 0.5], [130, -120, 3.5], [205, -86, 9], [285, -66, 12], [365, -90, 9], [440, -116, 3], ...mitte(0), [1040, -92, 3.5], [1120, -68, 7], [1200, -62, 5], [1280, -80, 4.5], [1350, -106, 1], [1410, -112, 0], [1460, -112, 0], [1510, -112, 0]],
    ort: 'Luna City', start: 'Krater', inStart: 'im Mondkrater', zumStart: 'in den Krater', werk: 'Edelsteinwerk', stadt: 'Luna City', gut: 'Mondedelsteine', ware: 'Mondedelsteinen', arbeit: 'Edelsteine werden mit Lasern geschliffen', weg: 'über die Mondhügel und durch Luna City', chef: 'Nova', funk: 'Zorp',
    tafel: 'WELCOME TO\nLUNA CITY', tafelF: '#4a35b0', tempo: 'SPEED\nLIMIT\n40', tank: 'MOON DIESEL', tank2: 'FUEL', schild: 'GEM FACTORY', fliegt: 1, haufen2: '#a5a1ca', licht: '#6f8cff', fund: 'Sternenstaub', ring: 'Dort liegen die besten Edelsteine', zug: 'Magnetbahn', zugV: 52,
    staub: '#d3cfe8', brocken: ['#9a96c0', '#35d6ff', '#ff5fc8'], haufen: '#8f8bb8', steine: ['#a5a1ca', '#35d6ff', '#c3bfe0', '#ff5fc8', '#7dff8a'],
    strasse: ['#b3afd2', '#9d99c2', '#a6a2cb'], tier: { art: 'alien', ein: 'Alien', viele: 'Aliens', wo: 'Am grünen Übergang zwischen Krater und Luna City' }, brock: 'Meteoritbrocken',
    werkF: { c: '#c9b5ff', rippe: '#a98be8', dach: '#4a35b0', silo: '#f4f4fb', ring: '#35d6ff', schild: ['#17163f', '#35f0ff'] },
  };
  mond.levels = zwei('m', all, { cars: 20, crossCars: 3, cows: 6, cowGap: 11, ufos: 2, meteore: 2, schwebe: 2, gems: 1, use: 1.1, par: 1080 }, { text: 'Ufos mit Traktorstrahl, Meteoritenschauer, zwei schwerelose Felder, Aliens, Meteoritbrocken, die Magnetbahn und die Baustelle in Luna City warten auf dich. Fülle einen Tieflader mit Mondedelsteinen.', tint: ['#1d1b56', '#b9b5dc'] }, { text: 'Dieselbe Strecke mit allen Hindernissen, aber nur im Licht von Erde, Neonlinien und Scheinwerfern.', tint: ['#070820', '#6f6aa6'], hg: '#4a4680' });
  mond.levels[1].neu = 'Alle Hindernisse im Licht der Erde';
  mond.levels[1].sky = { ...all, top: '#03040f', mid: '#0c0e33', low: '#2c2869', sun: '#9fd4ff', si: 0.8, hi: 1.05, dir: [0.8, 0.7, -0.46], hs: '#8f9af0', hg: '#4a4680', nacht: 1 };
  const rosa = { top: '#6fb4ff', mid: '#c9b0ff', low: '#ffd0ea', sun: '#fff1e6', si: 2.35, hi: 1.65, dir: [-0.5, 1, 0.45], hs: '#ffe9fa', hg: '#f3b7dc', near: 380, far: 2500, planet: 1, wolken: 1, cloud: '#ffb3dc', cloudE: '#e58cc4' };
  const einhorn = {
    id: 'einhorn', name: 'Einhornwelt', text: 'Zaubersteine, Regenbogen und Unicorn City', floor: -44, top: 0, railY: 5, g: 9,
    pts: [[60, -132, 0.5], [130, -122, 2.5], [205, -92, 7], [285, -72, 8], [365, -94, 6.5], [440, -115, 2], ...mitte(0), [1040, -96, 3], [1120, -70, 6], [1200, -62, 5], [1280, -82, 3.5], [1350, -107, 1], [1410, -112, 0], [1460, -112, 0], [1510, -112, 0]],
    ort: 'Unicorn City', start: 'Steinbruch', inStart: 'im Zaubersteinbruch', zumStart: 'in den Zaubersteinbruch', werk: 'Zauberwerk', stadt: 'Unicorn City', gut: 'Zaubersteine', ware: 'Zaubersteinen und Zauberstaub', arbeit: 'Zaubersteine werden zu Zauberstaub gemahlen', weg: 'über die Regenbogenwiesen und durch Unicorn City', chef: 'Stella', funk: 'Lilli',
    tafel: 'WELCOME TO\nUNICORN CITY', tafelF: '#e0559f', tempo: 'SPEED\nLIMIT\n40', tank: 'RAINBOW DIESEL', tank2: 'FUEL', schild: 'MAGIC FACTORY', fliegt: 1, haufen2: '#d3a8e6', licht: '#ff9ad6', fund: 'Einhornhaar', ring: 'Dort liegen die schönsten Zaubersteine', zug: 'Regenbogenexpress', zugV: 27,
    staub: '#ffd0ea', brocken: ['#c79be0', '#ff8fd0', '#ffe07a'], haufen: '#c79be0', steine: ['#d3b0ea', '#ff8fd0', '#ead7f5', '#7fe3f0', '#ffd86b'], asphalt: '#b795cc',
    strasse: ['#ffe6ad', '#ffd88a', '#ffe9c4'], tier: { art: 'einhorn', ein: 'Einhorn', viele: 'Einhörner', wo: 'Am Regenbogenstreifen zwischen Steinbruch und Unicorn City' }, brock: 'Riesenbonbon',
    werkF: { c: '#ffc2e2', rippe: '#ff9ccf', dach: '#a582f0', silo: '#fff6fb', ring: '#ffc83a', schild: ['#fff6fb', '#e0559f'] },
  };
  einhorn.levels = zwei('e', rosa, { cars: 20, crossCars: 3, cows: 6, cowGap: 11, drachen: 2, pegasi: 2, zauberzonen: 1, gems: 1, use: 1.1, par: 1080 }, { text: 'Babydrachen mit Glitzerpuste, Pegasusse im Tiefflug, Regenbogenrutsche, klebrige Zuckerwatte, Einhörner, Riesenbonbons, der Regenbogenexpress und die Baustelle in Unicorn City warten auf dich. Fülle einen Tieflader mit Zaubersteinen und Zauberstaub.', tint: ['#c9b0ff', '#ffc4e1'] }, { text: 'Dieselbe Strecke mit allen Hindernissen, aber nur im Licht von Herzmond, Laternen und Scheinwerfern.', tint: ['#3b2478', '#b887d8'], hg: '#8a5aa8' });
  einhorn.levels[1].neu = 'Alle Hindernisse im Licht des Herzmonds';
  einhorn.levels[1].sky = { ...rosa, top: '#1c1150', mid: '#4a2c8f', low: '#8a5cb8', sun: '#e6c9ff', si: 0.9, hi: 1.15, dir: [0.75, 0.8, -0.4], hs: '#b9a0ff', hg: '#8a5aa8', cloud: '#a06ac8', cloudE: '#5f3a94', nacht: 1, sterne: 1 };
  DD.scenes = [desert, alpen, strand, mond, einhorn];
  for (const s of DD.scenes) s.levels.forEach((L, i) => { L.sz = s.id; L.nr = i + 1; L.rang = L.id; });
  DD.sc = desert; DD.levels = desert.levels;
  DD.setScene = (id) => { DD.sc = DD.scenes.find((s) => s.id === id) || desert; DD.levels = DD.sc.levels; return DD.sc; };

  // Farbsätze für Bagger und Dumper
  DD.farben = {
    heute: { name: 'Gelb und Weiss', dumper: { Y: '#ffc928', YD: '#eda91b', SI: '#c3cad4', SID: '#9da6b4' }, bagger: { W: '#fbf7ee', WD: '#ddd8cf', DG: '#5b5e6d', RI: '#c9c5bf', LO: '#4d4f5e' }, muster: { dumper: ['#ffc928', '#eda91b', '#c3cad4'], bagger: ['#fbf7ee', '#ddd8cf', '#5b5e6d'] } },
    rosa: { name: 'Rosa, Lila, Weiss', dumper: { Y: '#ff97c5', YD: '#a66fdc', SI: '#fff8fc', SID: '#c9a3ec' }, bagger: { W: '#ff9fca', WD: '#fff8fc', DG: '#9a6ad6', RI: '#fff8fc', LO: '#8658c4' }, muster: { dumper: ['#ff97c5', '#a66fdc', '#fff8fc'], bagger: ['#ff9fca', '#9a6ad6', '#fff8fc'] } },
    tuerkis: { name: 'Türkis, Blau, Off-White', dumper: { Y: '#35c9c3', YD: '#2c76cf', SI: '#fbf4e2', SID: '#5fa3e0' }, bagger: { W: '#3fcdc6', WD: '#fbf4e2', DG: '#2c6cc2', RI: '#fbf4e2', LO: '#2560ad' }, muster: { dumper: ['#35c9c3', '#2c76cf', '#fbf4e2'], bagger: ['#3fcdc6', '#2c6cc2', '#fbf4e2'] } },
  };
}
