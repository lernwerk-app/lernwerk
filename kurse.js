/* =====================================================================
   LernWerk – kurse.js
   Kurse: kurze Lektionen zu einem Schulthema, nach jeder Lektion ein
   Mini-Test, am Ende ein Abschlusstest. Wer ihn mit mindestens 80 %
   besteht, kann ein Zertifikat ausdrucken.

   Alles bleibt auf dem Gerät: Die Kurse stehen hier in der Datei, der
   Fortschritt steht in S.kurse (localStorage).

   Aufbau:
   1. Kurse (Inhalt in Deutsch, Englisch, Französisch)
   2. Reine Funktionen (ohne Browser, werden in tests/kurse.test.js geprüft)

   Datenformat eines Kurses:
     { id, nr (feste Nummer für die Prüfnummer, nie ändern!), icon, fach, title, desc,
       lessons: [{ title, text: [Absätze], points: [Merksätze], quiz: [Fragen] }],
       final: [zusätzliche Fragen nur für den Abschlusstest] }
   Eine Frage: { q, o: [4 Antworten – die ERSTE ist richtig, angezeigt wird gemischt], w: Erklärung }
   Jeder Text ist ein Objekt { de, en, fr }.
   ===================================================================== */

// Kleiner Helfer, damit die Texte kurz bleiben
function L3(de, en, fr) { return { de, en, fr }; }
function Q(q, o, w) { return { q, o, w }; }

const KURS_PASS = 80;       // ab so viel Prozent ist der Abschlusstest bestanden
const KURS_FINAL_N = 10;    // so viele Fragen hat der Abschlusstest

/* ---------- 1. Kurse ---------- */
const KURSE = [
  {
    id: 'prozent', nr: 1, icon: 'pct',
    fach: L3('Mathematik', 'Maths', 'Mathématiques'),
    title: L3('Prozentrechnung', 'Percentages', 'Les pourcentages'),
    desc: L3('Grundwert, Prozentwert, Prozentsatz – und Rabatte im Alltag.',
      'Base value, percentage value, rate – and discounts in everyday life.',
      'Valeur de base, valeur en pourcentage, taux – et les soldes au quotidien.'),
    lessons: [
      {
        title: L3('Was ist ein Prozent?', 'What is a percent?', 'Qu’est-ce qu’un pour cent ?'),
        text: [
          L3('„Prozent“ heißt „von Hundert“. 1 % ist also ein Hundertstel: 1 % = 1/100 = 0,01.',
            '“Percent” means “per hundred”. So 1 % is one hundredth: 1 % = 1/100 = 0.01.',
            '« Pour cent » veut dire « sur cent ». 1 % est donc un centième : 1 % = 1/100 = 0,01.'),
          L3('Bei jeder Prozentaufgabe gibt es drei Größen: den Grundwert G (das Ganze, immer 100 %), den Prozentwert W (der Teil) und den Prozentsatz p % (wie viel Prozent der Teil ist).',
            'Every percentage problem has three quantities: the base value B (the whole, always 100 %), the percentage value P (the part) and the rate r % (what percent the part is).',
            'Chaque exercice a trois grandeurs : la valeur de base B (le tout, toujours 100 %), la valeur en pourcentage V (la partie) et le taux t % (le pourcentage de la partie).'),
          L3('Beispiel: In einer Klasse mit 24 Kindern tragen 6 eine Brille. 6 von 24 ist ein Viertel, also 25 %.',
            'Example: In a class of 24 children, 6 wear glasses. 6 out of 24 is a quarter, so 25 %.',
            'Exemple : dans une classe de 24 élèves, 6 portent des lunettes. 6 sur 24, c’est un quart, donc 25 %.')
        ],
        points: [
          L3('1 % = 1/100 = 0,01', '1 % = 1/100 = 0.01', '1 % = 1/100 = 0,01'),
          L3('Grundwert = das Ganze = 100 %', 'Base value = the whole = 100 %', 'Valeur de base = le tout = 100 %'),
          L3('½ = 50 %, ¼ = 25 %, ⅒ = 10 %', '½ = 50 %, ¼ = 25 %, ⅒ = 10 %', '½ = 50 %, ¼ = 25 %, ⅒ = 10 %')
        ],
        quiz: [
          Q(L3('Wie schreibt man 1 % als Dezimalzahl?', 'How do you write 1 % as a decimal?', 'Comment écrit-on 1 % en nombre décimal ?'),
            [L3('0,01', '0.01', '0,01'), L3('0,1', '0.1', '0,1'), L3('1', '1', '1'), L3('0,001', '0.001', '0,001')],
            L3('Ein Hundertstel: 1 : 100 = 0,01.', 'One hundredth: 1 ÷ 100 = 0.01.', 'Un centième : 1 : 100 = 0,01.')),
          Q(L3('Welche Größe ist immer 100 %?', 'Which quantity is always 100 %?', 'Quelle grandeur vaut toujours 100 % ?'),
            [L3('Der Grundwert', 'The base value', 'La valeur de base'), L3('Der Prozentwert', 'The percentage value', 'La valeur en pourcentage'),
              L3('Der Prozentsatz', 'The rate', 'Le taux'), L3('Der Rabatt', 'The discount', 'La remise')],
            L3('Der Grundwert ist das Ganze – und das Ganze ist 100 %.', 'The base value is the whole – and the whole is 100 %.', 'La valeur de base est le tout – et le tout vaut 100 %.')),
          Q(L3('Wie viel Prozent ist ein Viertel?', 'What percent is one quarter?', 'Combien de pour cent fait un quart ?'),
            [L3('25 %', '25 %', '25 %'), L3('4 %', '4 %', '4 %'), L3('40 %', '40 %', '40 %'), L3('14 %', '14 %', '14 %')],
            L3('100 % : 4 = 25 %.', '100 % ÷ 4 = 25 %.', '100 % : 4 = 25 %.'))
        ]
      },
      {
        title: L3('Den Prozentwert berechnen', 'Finding the percentage value', 'Calculer la valeur en pourcentage'),
        text: [
          L3('Gesucht ist der Teil, z. B. „Wie viel sind 15 % von 80 €?“. Die Formel lautet: W = G · p : 100.',
            'You are looking for the part, e.g. “What is 15 % of €80?”. The formula is: P = B · r ÷ 100.',
            'On cherche la partie, p. ex. « Combien font 15 % de 80 € ? ». La formule est : V = B · t : 100.'),
          L3('Rechnung: 80 · 15 : 100 = 12. Also sind 15 % von 80 € genau 12 €.',
            'Calculation: 80 · 15 ÷ 100 = 12. So 15 % of €80 is exactly €12.',
            'Calcul : 80 · 15 : 100 = 12. Donc 15 % de 80 € font exactement 12 €.'),
          L3('Ohne Formel geht es mit dem Dreisatz: 100 % sind 80 €, 1 % sind 0,80 €, 15 % sind 15 · 0,80 € = 12 €.',
            'Without the formula, use the rule of three: 100 % is €80, 1 % is €0.80, 15 % is 15 · €0.80 = €12.',
            'Sans formule, on utilise la règle de trois : 100 % = 80 €, 1 % = 0,80 €, 15 % = 15 · 0,80 € = 12 €.')
        ],
        points: [
          L3('W = G · p : 100', 'P = B · r ÷ 100', 'V = B · t : 100'),
          L3('Dreisatz: erst 1 %, dann die gesuchten Prozent', 'Rule of three: first 1 %, then the percent you need', 'Règle de trois : d’abord 1 %, puis le pourcentage cherché'),
          L3('10 % = Komma eine Stelle nach links', '10 % = move the decimal point one place left', '10 % = décaler la virgule d’un rang vers la gauche')
        ],
        quiz: [
          Q(L3('Wie viel sind 20 % von 50?', 'What is 20 % of 50?', 'Combien font 20 % de 50 ?'),
            [L3('10', '10', '10'), L3('2,5', '2.5', '2,5'), L3('20', '20', '20'), L3('25', '25', '25')],
            L3('50 · 20 : 100 = 10.', '50 · 20 ÷ 100 = 10.', '50 · 20 : 100 = 10.')),
          Q(L3('Mit welcher Formel berechnet man den Prozentwert?', 'Which formula gives the percentage value?', 'Quelle formule donne la valeur en pourcentage ?'),
            [L3('W = G · p : 100', 'P = B · r ÷ 100', 'V = B · t : 100'), L3('W = G : p', 'P = B ÷ r', 'V = B : t'),
              L3('W = p : G · 100', 'P = r ÷ B · 100', 'V = t : B · 100'), L3('W = G + p', 'P = B + r', 'V = B + t')],
            L3('Grundwert mal Prozentsatz, geteilt durch 100.', 'Base value times rate, divided by 100.', 'Valeur de base fois taux, divisé par 100.')),
          Q(L3('Wie viel sind 3 % von 200 €?', 'What is 3 % of €200?', 'Combien font 3 % de 200 € ?'),
            [L3('6 €', '€6', '6 €'), L3('60 €', '€60', '60 €'), L3('0,60 €', '€0.60', '0,60 €'), L3('3 €', '€3', '3 €')],
            L3('1 % von 200 € sind 2 €, also 3 % = 6 €.', '1 % of €200 is €2, so 3 % = €6.', '1 % de 200 € = 2 €, donc 3 % = 6 €.'))
        ]
      },
      {
        title: L3('Prozentsatz und Grundwert', 'Finding the rate and the base value', 'Calculer le taux et la valeur de base'),
        text: [
          L3('Prozentsatz gesucht: p = W : G · 100. Beispiel: 9 von 36 Aufgaben richtig → 9 : 36 = 0,25 → 25 %.',
            'Rate wanted: r = P ÷ B · 100. Example: 9 out of 36 tasks correct → 9 ÷ 36 = 0.25 → 25 %.',
            'Taux cherché : t = V : B · 100. Exemple : 9 exercices justes sur 36 → 9 : 36 = 0,25 → 25 %.'),
          L3('Grundwert gesucht: G = W · 100 : p. Beispiel: 30 % sind 12 Schüler → G = 12 · 100 : 30 = 40 Schüler.',
            'Base value wanted: B = P · 100 ÷ r. Example: 30 % are 12 students → B = 12 · 100 ÷ 30 = 40 students.',
            'Valeur de base cherchée : B = V · 100 : t. Exemple : 30 % font 12 élèves → B = 12 · 100 : 30 = 40 élèves.'),
          L3('Tipp: Prüfe am Ende, ob das Ergebnis Sinn ergibt. Der Teil (W) ist bei weniger als 100 % immer kleiner als das Ganze (G).',
            'Tip: Check at the end whether the result makes sense. Below 100 %, the part (P) is always smaller than the whole (B).',
            'Astuce : vérifie à la fin si le résultat a du sens. En dessous de 100 %, la partie (V) est toujours plus petite que le tout (B).')
        ],
        points: [
          L3('p = W : G · 100', 'r = P ÷ B · 100', 't = V : B · 100'),
          L3('G = W · 100 : p', 'B = P · 100 ÷ r', 'B = V · 100 : t'),
          L3('Ergebnis immer auf Sinn prüfen', 'Always check that the result makes sense', 'Toujours vérifier que le résultat a du sens')
        ],
        quiz: [
          Q(L3('18 von 60 sind wie viel Prozent?', '18 out of 60 is what percent?', '18 sur 60, cela fait combien de pour cent ?'),
            [L3('30 %', '30 %', '30 %'), L3('18 %', '18 %', '18 %'), L3('42 %', '42 %', '42 %'), L3('3 %', '3 %', '3 %')],
            L3('18 : 60 = 0,3 = 30 %.', '18 ÷ 60 = 0.3 = 30 %.', '18 : 60 = 0,3 = 30 %.')),
          Q(L3('10 % sind 7 kg. Wie groß ist der Grundwert?', '10 % is 7 kg. What is the base value?', '10 % font 7 kg. Quelle est la valeur de base ?'),
            [L3('70 kg', '70 kg', '70 kg'), L3('0,7 kg', '0.7 kg', '0,7 kg'), L3('17 kg', '17 kg', '17 kg'), L3('700 kg', '700 kg', '700 kg')],
            L3('10 % mal 10 = 100 %, also 7 kg · 10 = 70 kg.', '10 % times 10 = 100 %, so 7 kg · 10 = 70 kg.', '10 % fois 10 = 100 %, donc 7 kg · 10 = 70 kg.')),
          Q(L3('Mit welcher Formel berechnet man den Grundwert?', 'Which formula gives the base value?', 'Quelle formule donne la valeur de base ?'),
            [L3('G = W · 100 : p', 'B = P · 100 ÷ r', 'B = V · 100 : t'), L3('G = W · p : 100', 'B = P · r ÷ 100', 'B = V · t : 100'),
              L3('G = p : W', 'B = r ÷ P', 'B = t : V'), L3('G = W − p', 'B = P − r', 'B = V − t')],
            L3('Vom Teil auf 100 % hochrechnen: W · 100 : p.', 'Scale the part up to 100 %: P · 100 ÷ r.', 'Ramener la partie à 100 % : V · 100 : t.'))
        ]
      },
      {
        title: L3('Prozente im Alltag', 'Percentages in everyday life', 'Les pourcentages au quotidien'),
        text: [
          L3('Rabatt: Der Preis sinkt. Neuer Preis = alter Preis · (1 − p : 100). Eine Jacke für 60 € mit 25 % Rabatt kostet 60 · 0,75 = 45 €.',
            'Discount: the price goes down. New price = old price · (1 − r ÷ 100). A €60 jacket with 25 % off costs 60 · 0.75 = €45.',
            'Remise : le prix baisse. Nouveau prix = ancien prix · (1 − t : 100). Une veste à 60 € avec 25 % de remise coûte 60 · 0,75 = 45 €.'),
          L3('Erhöhung: Der Wert steigt. Neuer Wert = alter Wert · (1 + p : 100). In Deutschland kommen auf viele Preise 19 % Mehrwertsteuer: 50 € · 1,19 = 59,50 €.',
            'Increase: the value goes up. New value = old value · (1 + r ÷ 100). In Germany, many prices include 19 % VAT: €50 · 1.19 = €59.50.',
            'Hausse : la valeur augmente. Nouvelle valeur = ancienne valeur · (1 + t : 100). En Allemagne, beaucoup de prix comprennent 19 % de TVA : 50 € · 1,19 = 59,50 €.'),
          L3('Achtung: +10 % und danach −10 % ergibt nicht den alten Wert. 100 € → 110 € → 99 €, weil die 10 % beim zweiten Mal von 110 € berechnet werden.',
            'Careful: +10 % followed by −10 % does not give the old value. €100 → €110 → €99, because the second 10 % is taken from €110.',
            'Attention : +10 % puis −10 % ne redonne pas la valeur de départ. 100 € → 110 € → 99 €, car les 10 % suivants sont calculés sur 110 €.')
        ],
        points: [
          L3('Rabatt: · (1 − p : 100)', 'Discount: · (1 − r ÷ 100)', 'Remise : · (1 − t : 100)'),
          L3('Erhöhung: · (1 + p : 100)', 'Increase: · (1 + r ÷ 100)', 'Hausse : · (1 + t : 100)'),
          L3('+10 % und −10 % heben sich nicht auf', '+10 % and −10 % do not cancel out', '+10 % et −10 % ne s’annulent pas')
        ],
        quiz: [
          Q(L3('Eine Jacke kostet 60 €. Es gibt 25 % Rabatt. Was kostet sie jetzt?', 'A jacket costs €60 with 25 % off. What does it cost now?', 'Une veste coûte 60 €, avec 25 % de remise. Combien coûte-t-elle ?'),
            [L3('45 €', '€45', '45 €'), L3('15 €', '€15', '15 €'), L3('35 €', '€35', '35 €'), L3('57,50 €', '€57.50', '57,50 €')],
            L3('60 · 0,75 = 45. (15 € ist nur der Rabatt.)', '60 · 0.75 = 45. (€15 is only the discount.)', '60 · 0,75 = 45. (15 €, c’est seulement la remise.)')),
          Q(L3('100 € steigen um 10 % und fallen dann um 10 %. Was kommt heraus?', '€100 rises by 10 % and then falls by 10 %. What is the result?', '100 € augmentent de 10 %, puis baissent de 10 %. Quel est le résultat ?'),
            [L3('99 €', '€99', '99 €'), L3('100 €', '€100', '100 €'), L3('101 €', '€101', '101 €'), L3('90 €', '€90', '90 €')],
            L3('110 € · 0,9 = 99 €.', '€110 · 0.9 = €99.', '110 € · 0,9 = 99 €.')),
          Q(L3('Ein Lohn von 2000 € steigt um 3 %. Wie hoch ist er danach?', 'A wage of €2000 rises by 3 %. What is it afterwards?', 'Un salaire de 2000 € augmente de 3 %. Combien vaut-il ensuite ?'),
            [L3('2060 €', '€2060', '2060 €'), L3('2003 €', '€2003', '2003 €'), L3('2300 €', '€2300', '2300 €'), L3('2600 €', '€2600', '2600 €')],
            L3('3 % von 2000 € sind 60 €, also 2060 €.', '3 % of €2000 is €60, so €2060.', '3 % de 2000 € font 60 €, donc 2060 €.'))
        ]
      }
    ],
    final: [
      Q(L3('Wie viel Prozent sind 0,7?', 'What percent is 0.7?', 'Combien de pour cent fait 0,7 ?'),
        [L3('70 %', '70 %', '70 %'), L3('7 %', '7 %', '7 %'), L3('0,7 %', '0.7 %', '0,7 %'), L3('700 %', '700 %', '700 %')],
        L3('0,7 · 100 = 70.', '0.7 · 100 = 70.', '0,7 · 100 = 70.')),
      Q(L3('Ein Handy kostet nach 20 % Rabatt 240 €. Was hat es vorher gekostet?', 'After 20 % off, a phone costs €240. What did it cost before?', 'Après 20 % de remise, un téléphone coûte 240 €. Combien coûtait-il avant ?'),
        [L3('300 €', '€300', '300 €'), L3('288 €', '€288', '288 €'), L3('260 €', '€260', '260 €'), L3('192 €', '€192', '192 €')],
        L3('240 € sind 80 % → 240 : 0,8 = 300 €.', '€240 is 80 % → 240 ÷ 0.8 = €300.', '240 € font 80 % → 240 : 0,8 = 300 €.')),
      Q(L3('Von 25 Kindern haben 5 eine Brille. Wie viel Prozent sind das?', '5 out of 25 children wear glasses. What percent is that?', '5 enfants sur 25 portent des lunettes. Cela fait combien de pour cent ?'),
        [L3('20 %', '20 %', '20 %'), L3('5 %', '5 %', '5 %'), L3('25 %', '25 %', '25 %'), L3('50 %', '50 %', '50 %')],
        L3('5 : 25 = 0,2 = 20 %.', '5 ÷ 25 = 0.2 = 20 %.', '5 : 25 = 0,2 = 20 %.')),
      Q(L3('50 € plus 19 % Mehrwertsteuer sind …', '€50 plus 19 % VAT is …', '50 € plus 19 % de TVA font …'),
        [L3('59,50 €', '€59.50', '59,50 €'), L3('69 €', '€69', '69 €'), L3('50,19 €', '€50.19', '50,19 €'), L3('40,50 €', '€40.50', '40,50 €')],
        L3('50 · 1,19 = 59,50.', '50 · 1.19 = 59.50.', '50 · 1,19 = 59,50.'))
    ]
  },
  {
    id: 'photosynthese', nr: 2, icon: 'leaf',
    fach: L3('Biologie', 'Biology', 'Biologie'),
    title: L3('Photosynthese', 'Photosynthesis', 'La photosynthèse'),
    desc: L3('Wie Pflanzen aus Licht, Wasser und Luft Zucker und Sauerstoff machen.',
      'How plants turn light, water and air into sugar and oxygen.',
      'Comment les plantes fabriquent du sucre et de l’oxygène avec de la lumière, de l’eau et de l’air.'),
    lessons: [
      {
        title: L3('Was ist Photosynthese?', 'What is photosynthesis?', 'Qu’est-ce que la photosynthèse ?'),
        text: [
          L3('Grüne Pflanzen stellen ihre Nahrung selbst her. Aus Kohlenstoffdioxid und Wasser machen sie mithilfe von Lichtenergie Traubenzucker (Glucose). Dabei wird Sauerstoff frei.',
            'Green plants make their own food. Using light energy, they turn carbon dioxide and water into glucose (a sugar). Oxygen is released in the process.',
            'Les plantes vertes fabriquent elles-mêmes leur nourriture. Grâce à l’énergie lumineuse, elles transforment le dioxyde de carbone et l’eau en glucose (un sucre). De l’oxygène est libéré.'),
          L3('Das passiert in den Chloroplasten, kleinen grünen Bestandteilen der Blattzellen. Sie enthalten den Farbstoff Chlorophyll, der das Licht einfängt.',
            'This happens in the chloroplasts, small green parts of the leaf cells. They contain the pigment chlorophyll, which captures the light.',
            'Cela se passe dans les chloroplastes, de petits éléments verts des cellules des feuilles. Ils contiennent un pigment, la chlorophylle, qui capte la lumière.'),
          L3('So wird Lichtenergie in chemische Energie umgewandelt, die im Zucker gespeichert ist.',
            'In this way, light energy is turned into chemical energy that is stored in the sugar.',
            'Ainsi, l’énergie lumineuse est transformée en énergie chimique, stockée dans le sucre.')
        ],
        points: [
          L3('Lichtenergie → chemische Energie (Zucker)', 'Light energy → chemical energy (sugar)', 'Énergie lumineuse → énergie chimique (sucre)'),
          L3('Ort: Chloroplasten in den Blattzellen', 'Where: chloroplasts in the leaf cells', 'Lieu : les chloroplastes des cellules des feuilles'),
          L3('Chlorophyll fängt das Licht ein', 'Chlorophyll captures the light', 'La chlorophylle capte la lumière')
        ],
        quiz: [
          Q(L3('Wo in der Zelle findet die Photosynthese statt?', 'Where in the cell does photosynthesis take place?', 'Où, dans la cellule, a lieu la photosynthèse ?'),
            [L3('In den Chloroplasten', 'In the chloroplasts', 'Dans les chloroplastes'), L3('In den Mitochondrien', 'In the mitochondria', 'Dans les mitochondries'),
              L3('Im Zellkern', 'In the nucleus', 'Dans le noyau'), L3('In der Zellwand', 'In the cell wall', 'Dans la paroi cellulaire')],
            L3('Chloroplasten enthalten Chlorophyll und sind der Ort der Photosynthese.', 'Chloroplasts contain chlorophyll and are where photosynthesis happens.', 'Les chloroplastes contiennent la chlorophylle : c’est là qu’a lieu la photosynthèse.')),
          Q(L3('Welcher Farbstoff fängt das Licht ein?', 'Which pigment captures the light?', 'Quel pigment capte la lumière ?'),
            [L3('Chlorophyll', 'Chlorophyll', 'La chlorophylle'), L3('Hämoglobin', 'Haemoglobin', 'L’hémoglobine'),
              L3('Melanin', 'Melanin', 'La mélanine'), L3('Keratin', 'Keratin', 'La kératine')],
            L3('Chlorophyll ist der grüne Blattfarbstoff.', 'Chlorophyll is the green leaf pigment.', 'La chlorophylle est le pigment vert des feuilles.')),
          Q(L3('Welche Energie nutzt die Pflanze für die Photosynthese?', 'Which energy does the plant use for photosynthesis?', 'Quelle énergie la plante utilise-t-elle pour la photosynthèse ?'),
            [L3('Lichtenergie', 'Light energy', 'L’énergie lumineuse'), L3('Wärme aus dem Boden', 'Heat from the soil', 'La chaleur du sol'),
              L3('Bewegungsenergie', 'Kinetic energy', 'L’énergie cinétique'), L3('Elektrische Energie', 'Electrical energy', 'L’énergie électrique')],
            L3('„Photo“ heißt Licht: Ohne Licht keine Photosynthese.', '“Photo” means light: no light, no photosynthesis.', '« Photo » veut dire lumière : sans lumière, pas de photosynthèse.'))
        ]
      },
      {
        title: L3('Die Gleichung', 'The equation', 'L’équation'),
        text: [
          L3('Als Wortgleichung: Kohlenstoffdioxid + Wasser → Glucose + Sauerstoff (mit Licht und Chlorophyll).',
            'In words: carbon dioxide + water → glucose + oxygen (with light and chlorophyll).',
            'En mots : dioxyde de carbone + eau → glucose + oxygène (avec lumière et chlorophylle).'),
          L3('Mit Formeln: 6 CO₂ + 6 H₂O → C₆H₁₂O₆ + 6 O₂. Für ein Zuckermolekül braucht die Pflanze 6 CO₂ und 6 H₂O und gibt 6 O₂ ab.',
            'With formulas: 6 CO₂ + 6 H₂O → C₆H₁₂O₆ + 6 O₂. For one sugar molecule, the plant needs 6 CO₂ and 6 H₂O and releases 6 O₂.',
            'Avec les formules : 6 CO₂ + 6 H₂O → C₆H₁₂O₆ + 6 O₂. Pour une molécule de sucre, la plante utilise 6 CO₂ et 6 H₂O et rejette 6 O₂.'),
          L3('Das CO₂ kommt aus der Luft durch winzige Spaltöffnungen an der Blattunterseite. Das Wasser nehmen die Wurzeln aus dem Boden auf. Der Sauerstoff geht durch die Spaltöffnungen hinaus.',
            'The CO₂ comes from the air through tiny pores (stomata) on the underside of the leaf. The roots take up water from the soil. The oxygen leaves through the stomata.',
            'Le CO₂ vient de l’air par de minuscules ouvertures (les stomates) sous la feuille. Les racines puisent l’eau dans le sol. L’oxygène sort par les stomates.')
        ],
        points: [
          L3('6 CO₂ + 6 H₂O → C₆H₁₂O₆ + 6 O₂', '6 CO₂ + 6 H₂O → C₆H₁₂O₆ + 6 O₂', '6 CO₂ + 6 H₂O → C₆H₁₂O₆ + 6 O₂'),
          L3('CO₂ durch die Spaltöffnungen, Wasser durch die Wurzeln', 'CO₂ through the stomata, water through the roots', 'CO₂ par les stomates, eau par les racines'),
          L3('Produkte: Glucose und Sauerstoff', 'Products: glucose and oxygen', 'Produits : glucose et oxygène')
        ],
        quiz: [
          Q(L3('Was sind die Ausgangsstoffe der Photosynthese?', 'What are the starting materials of photosynthesis?', 'Quelles sont les substances de départ de la photosynthèse ?'),
            [L3('Kohlenstoffdioxid und Wasser', 'Carbon dioxide and water', 'Le dioxyde de carbone et l’eau'), L3('Sauerstoff und Zucker', 'Oxygen and sugar', 'L’oxygène et le sucre'),
              L3('Stickstoff und Wasser', 'Nitrogen and water', 'L’azote et l’eau'), L3('Sauerstoff und Wasser', 'Oxygen and water', 'L’oxygène et l’eau')],
            L3('Zucker und Sauerstoff sind die Produkte, nicht die Ausgangsstoffe.', 'Sugar and oxygen are the products, not the starting materials.', 'Le sucre et l’oxygène sont les produits, pas les substances de départ.')),
          Q(L3('Wie kommt das CO₂ in das Blatt?', 'How does CO₂ get into the leaf?', 'Comment le CO₂ entre-t-il dans la feuille ?'),
            [L3('Durch die Spaltöffnungen', 'Through the stomata', 'Par les stomates'), L3('Durch die Wurzeln', 'Through the roots', 'Par les racines'),
              L3('Durch die Blüte', 'Through the flower', 'Par la fleur'), L3('Durch die Rinde', 'Through the bark', 'Par l’écorce')],
            L3('Spaltöffnungen sind winzige Poren in der Blattunterseite.', 'Stomata are tiny pores on the underside of the leaf.', 'Les stomates sont de minuscules pores sous la feuille.')),
          Q(L3('Wie viele Sauerstoff-Moleküle (O₂) entstehen pro Glucose-Molekül?', 'How many oxygen molecules (O₂) are made per glucose molecule?', 'Combien de molécules d’oxygène (O₂) sont produites par molécule de glucose ?'),
            [L3('6', '6', '6'), L3('1', '1', '1'), L3('12', '12', '12'), L3('2', '2', '2')],
            L3('6 CO₂ + 6 H₂O → C₆H₁₂O₆ + 6 O₂.', '6 CO₂ + 6 H₂O → C₆H₁₂O₆ + 6 O₂.', '6 CO₂ + 6 H₂O → C₆H₁₂O₆ + 6 O₂.'))
        ]
      },
      {
        title: L3('Was beeinflusst die Photosynthese?', 'What affects photosynthesis?', 'Qu’est-ce qui influence la photosynthèse ?'),
        text: [
          L3('Wichtig sind vor allem Licht, Kohlenstoffdioxid, Temperatur und Wasser.',
            'The main factors are light, carbon dioxide, temperature and water.',
            'Les facteurs principaux sont la lumière, le dioxyde de carbone, la température et l’eau.'),
          L3('Mehr Licht bedeutet mehr Photosynthese – aber nur bis zu einer Grenze. Bei der Temperatur gibt es einen besten Bereich. Wird es zu heiß, nimmt die Photosynthese wieder ab.',
            'More light means more photosynthesis – but only up to a limit. Temperature has a best range. If it gets too hot, photosynthesis decreases again.',
            'Plus de lumière signifie plus de photosynthèse – mais seulement jusqu’à une limite. Pour la température, il existe une zone idéale. S’il fait trop chaud, la photosynthèse diminue.'),
          L3('Der Faktor, der am knappsten ist, begrenzt das Ganze (Minimumfaktor). Hat eine Pflanze viel Licht, aber wenig CO₂, hilft noch mehr Licht nicht.',
            'The factor in shortest supply limits the whole process (limiting factor). If a plant has lots of light but little CO₂, even more light does not help.',
            'Le facteur le plus rare limite l’ensemble (facteur limitant). Si une plante a beaucoup de lumière mais peu de CO₂, encore plus de lumière n’aide pas.')
        ],
        points: [
          L3('Faktoren: Licht, CO₂, Temperatur, Wasser', 'Factors: light, CO₂, temperature, water', 'Facteurs : lumière, CO₂, température, eau'),
          L3('Zu heiß → weniger Photosynthese', 'Too hot → less photosynthesis', 'Trop chaud → moins de photosynthèse'),
          L3('Der knappste Faktor begrenzt', 'The scarcest factor sets the limit', 'Le facteur le plus rare limite')
        ],
        quiz: [
          Q(L3('Was passiert bei sehr hoher Temperatur?', 'What happens at a very high temperature?', 'Que se passe-t-il à très haute température ?'),
            [L3('Die Photosynthese nimmt ab', 'Photosynthesis decreases', 'La photosynthèse diminue'), L3('Sie wird immer schneller', 'It keeps getting faster', 'Elle devient toujours plus rapide'),
              L3('Nichts ändert sich', 'Nothing changes', 'Rien ne change'), L3('Die Pflanze braucht kein Licht mehr', 'The plant no longer needs light', 'La plante n’a plus besoin de lumière')],
            L3('Über dem besten Bereich arbeitet die Pflanze schlechter.', 'Above the best range, the plant works less well.', 'Au-dessus de la zone idéale, la plante fonctionne moins bien.')),
          Q(L3('Welcher Faktor begrenzt die Photosynthese?', 'Which factor limits photosynthesis?', 'Quel facteur limite la photosynthèse ?'),
            [L3('Der, der am knappsten ist', 'The one in shortest supply', 'Celui qui est le plus rare'), L3('Immer das Licht', 'Always light', 'Toujours la lumière'),
              L3('Immer die Temperatur', 'Always temperature', 'Toujours la température'), L3('Keiner', 'None', 'Aucun')],
            L3('Das nennt man Minimumfaktor.', 'This is called the limiting factor.', 'On l’appelle le facteur limitant.')),
          Q(L3('Mehr Licht bedeutet …', 'More light means …', 'Plus de lumière signifie …'),
            [L3('mehr Photosynthese, bis eine Grenze erreicht ist', 'more photosynthesis, up to a limit', 'plus de photosynthèse, jusqu’à une limite'),
              L3('unbegrenzt mehr Photosynthese', 'unlimited photosynthesis', 'une photosynthèse sans limite'),
              L3('weniger Photosynthese', 'less photosynthesis', 'moins de photosynthèse'), L3('keinen Unterschied', 'no difference', 'aucune différence')],
            L3('Irgendwann bremst ein anderer Faktor, z. B. CO₂.', 'At some point another factor, e.g. CO₂, holds it back.', 'À un moment, un autre facteur, p. ex. le CO₂, freine.'))
        ]
      },
      {
        title: L3('Warum die Photosynthese so wichtig ist', 'Why photosynthesis matters', 'Pourquoi la photosynthèse est si importante'),
        text: [
          L3('Pflanzen sind Produzenten: Sie stellen energiereiche Stoffe selbst her. Tiere und Menschen leben direkt oder indirekt davon – die Photosynthese steht am Anfang fast jeder Nahrungskette.',
            'Plants are producers: they make energy-rich substances themselves. Animals and humans live on them directly or indirectly – photosynthesis is at the start of almost every food chain.',
            'Les plantes sont des producteurs : elles fabriquent elles-mêmes des substances riches en énergie. Les animaux et les humains en vivent, directement ou non : la photosynthèse est au début de presque toutes les chaînes alimentaires.'),
          L3('Der Sauerstoff in der Luft, den wir atmen, stammt aus der Photosynthese. Gleichzeitig nehmen Pflanzen CO₂ auf.',
            'The oxygen in the air we breathe comes from photosynthesis. At the same time, plants take up CO₂.',
            'L’oxygène de l’air que nous respirons vient de la photosynthèse. En même temps, les plantes absorbent du CO₂.'),
          L3('Die Zellatmung ist die Umkehrung: Glucose + Sauerstoff → CO₂ + Wasser + Energie. Sie läuft in allen Lebewesen, auch in Pflanzen, Tag und Nacht. Nachts gibt es keine Photosynthese, die Zellatmung läuft aber weiter.',
            'Cellular respiration is the reverse: glucose + oxygen → CO₂ + water + energy. It runs in all living things, plants included, day and night. At night there is no photosynthesis, but respiration continues.',
            'La respiration cellulaire est l’inverse : glucose + oxygène → CO₂ + eau + énergie. Elle a lieu chez tous les êtres vivants, plantes comprises, jour et nuit. La nuit, il n’y a pas de photosynthèse, mais la respiration continue.')
        ],
        points: [
          L3('Pflanzen = Produzenten', 'Plants = producers', 'Plantes = producteurs'),
          L3('Zellatmung = Umkehrung der Photosynthese', 'Respiration = reverse of photosynthesis', 'Respiration = inverse de la photosynthèse'),
          L3('Nachts: keine Photosynthese, aber Zellatmung', 'At night: no photosynthesis, but respiration', 'La nuit : pas de photosynthèse, mais respiration')
        ],
        quiz: [
          Q(L3('Warum nennt man Pflanzen Produzenten?', 'Why are plants called producers?', 'Pourquoi appelle-t-on les plantes des producteurs ?'),
            [L3('Sie stellen energiereiche Stoffe selbst her', 'They make energy-rich substances themselves', 'Elles fabriquent elles-mêmes des substances riches en énergie'),
              L3('Sie fressen andere Lebewesen', 'They eat other living things', 'Elles mangent d’autres êtres vivants'),
              L3('Sie zersetzen tote Tiere', 'They break down dead animals', 'Elles décomposent les animaux morts'),
              L3('Sie stellen vor allem CO₂ her', 'They mainly produce CO₂', 'Elles produisent surtout du CO₂')],
            L3('Mit der Photosynthese machen sie aus Licht Nahrung.', 'With photosynthesis they turn light into food.', 'Grâce à la photosynthèse, elles transforment la lumière en nourriture.')),
          Q(L3('Die Zellatmung ist …', 'Cellular respiration is …', 'La respiration cellulaire est …'),
            [L3('die Umkehrung der Photosynthese', 'the reverse of photosynthesis', 'l’inverse de la photosynthèse'), L3('dasselbe wie Photosynthese', 'the same as photosynthesis', 'la même chose que la photosynthèse'),
              L3('nur bei Tieren möglich', 'only possible in animals', 'possible seulement chez les animaux'), L3('nur tagsüber aktiv', 'only active during the day', 'active seulement le jour')],
            L3('Sie verbraucht Glucose und Sauerstoff und setzt Energie frei.', 'It uses glucose and oxygen and releases energy.', 'Elle consomme du glucose et de l’oxygène et libère de l’énergie.')),
          Q(L3('Was passiert in einer Pflanze nachts?', 'What happens in a plant at night?', 'Que se passe-t-il dans une plante la nuit ?'),
            [L3('Keine Photosynthese, aber Zellatmung', 'No photosynthesis, but respiration', 'Pas de photosynthèse, mais la respiration'),
              L3('Doppelt so viel Photosynthese', 'Twice as much photosynthesis', 'Deux fois plus de photosynthèse'),
              L3('Sie gibt besonders viel Sauerstoff ab', 'It releases extra oxygen', 'Elle rejette beaucoup d’oxygène'),
              L3('Gar nichts', 'Nothing at all', 'Rien du tout')],
            L3('Ohne Licht keine Photosynthese – die Zellatmung läuft immer.', 'No light, no photosynthesis – respiration always runs.', 'Sans lumière, pas de photosynthèse – la respiration, elle, continue toujours.'))
        ]
      }
    ],
    final: [
      Q(L3('Welches Gas geben Pflanzen bei der Photosynthese ab?', 'Which gas do plants release during photosynthesis?', 'Quel gaz les plantes rejettent-elles pendant la photosynthèse ?'),
        [L3('Sauerstoff', 'Oxygen', 'L’oxygène'), L3('Kohlenstoffdioxid', 'Carbon dioxide', 'Le dioxyde de carbone'), L3('Stickstoff', 'Nitrogen', 'L’azote'), L3('Methan', 'Methane', 'Le méthane')],
        L3('O₂ ist ein Produkt der Photosynthese.', 'O₂ is a product of photosynthesis.', 'L’O₂ est un produit de la photosynthèse.')),
      Q(L3('Wie heißt der Zucker, der bei der Photosynthese entsteht?', 'What is the sugar made in photosynthesis called?', 'Comment s’appelle le sucre produit par la photosynthèse ?'),
        [L3('Glucose (Traubenzucker)', 'Glucose', 'Le glucose'), L3('Laktose (Milchzucker)', 'Lactose (milk sugar)', 'Le lactose (sucre du lait)'),
          L3('Kochsalz', 'Table salt', 'Le sel de cuisine'), L3('Kalk', 'Lime', 'Le calcaire')],
        L3('C₆H₁₂O₆ ist Glucose.', 'C₆H₁₂O₆ is glucose.', 'C₆H₁₂O₆, c’est le glucose.')),
      Q(L3('Warum sehen Blätter grün aus?', 'Why do leaves look green?', 'Pourquoi les feuilles sont-elles vertes ?'),
        [L3('Chlorophyll wirft grünes Licht zurück', 'Chlorophyll reflects green light', 'La chlorophylle renvoie la lumière verte'),
          L3('Chlorophyll nimmt grünes Licht am stärksten auf', 'Chlorophyll absorbs green light most', 'La chlorophylle absorbe surtout la lumière verte'),
          L3('In Blättern ist grünes Wasser', 'Leaves contain green water', 'Les feuilles contiennent de l’eau verte'),
          L3('Wegen des Zuckers', 'Because of the sugar', 'À cause du sucre')],
        L3('Rotes und blaues Licht wird genutzt, grünes zurückgeworfen.', 'Red and blue light are used, green is reflected.', 'La lumière rouge et bleue est utilisée, la verte est renvoyée.')),
      Q(L3('Wofür braucht die Pflanze die Glucose?', 'What does the plant use the glucose for?', 'À quoi sert le glucose pour la plante ?'),
        [L3('Als Energiequelle und Baustoff (z. B. Stärke)', 'As an energy source and building material (e.g. starch)', 'Comme source d’énergie et matériau (p. ex. l’amidon)'),
          L3('Nur zum Färben der Blätter', 'Only to colour the leaves', 'Seulement pour colorer les feuilles'),
          L3('Gar nicht – sie gibt sie ab', 'Not at all – it gives it away', 'À rien – elle le rejette'),
          L3('Zum Einfangen von Licht', 'To capture light', 'Pour capter la lumière')],
        L3('Glucose liefert Energie und wird z. B. zu Stärke umgebaut.', 'Glucose provides energy and is turned into starch, for example.', 'Le glucose fournit de l’énergie et devient p. ex. de l’amidon.'))
    ]
  }
];

/* ---------- 2. Reine Funktionen ---------- */

// Text in der gewünschten Sprache (Fallback: Deutsch)
function kt(obj, lang) {
  if (!obj) return '';
  return obj[lang] || obj.de || '';
}
function kursById(id) { return KURSE.find(k => k.id === id) || null; }

// Fortschritt eines Kurses aus dem gespeicherten Stand { l: [erledigte Lektionen], best, cert }
function kursProgress(kurs, st) {
  const total = kurs.lessons.length;
  const done = st ? st.l.filter(i => i >= 0 && i < total).length : 0;
  return { done, total, pct: Math.round(done / total * 100), finalOpen: done >= total, passed: !!(st && st.cert) };
}

// Prozent aus richtigen Antworten (gerundet)
function kursPct(score, n) { return n > 0 ? Math.round(score / n * 100) : 0; }
function kursPassed(pct) { return pct >= KURS_PASS; }

// Antworten einer Frage gemischt: Liste der Original-Positionen (0 = richtig).
// rnd: Zufallsfunktion (für Tests austauschbar)
function kursOrder(n, rnd = Math.random) {
  const a = [...Array(n).keys()];
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}

// Fragen für den Abschlusstest: alle Fragen der Lektionen + die zusätzlichen, gemischt, davon n Stück.
// Ergebnis: Liste von { q, o, w, ord } (ord = Reihenfolge der Antworten)
function kursFinalQs(kurs, n = KURS_FINAL_N, rnd = Math.random) {
  const pool = [...kurs.lessons.flatMap(l => l.quiz), ...kurs.final];
  return kursOrder(pool.length, rnd).slice(0, n).map(i => ({ ...pool[i], ord: kursOrder(pool[i].o.length, rnd) }));
}
// Fragen einer Lektion (in der festen Reihenfolge, Antworten gemischt)
function kursLessonQs(lesson, rnd = Math.random) {
  return lesson.quiz.map(q => ({ ...q, ord: kursOrder(q.o.length, rnd) }));
}

// Karteikarten aus einem Kurs: jede Frage wird eine Karte (Antwort = richtige Antwort + Erklärung)
function kursCards(kurs, lang) {
  const deck = kt(kurs.title, lang);
  const qs = [...kurs.lessons.flatMap(l => l.quiz), ...kurs.final];
  return qs.map(q => ({ deck, q: kt(q.q, lang), a: kt(q.o[0], lang) + ' – ' + kt(q.w, lang) }));
}

/* ----- Prüfnummer für das Zertifikat -----
   In der Nummer stecken: Datum (Tage seit 1.1.2026), Ergebnis in %, Kursnummer und eine
   Prüfsumme über Name + diese Werte. So kann man später nachsehen, ob Name, Kurs, Datum und
   Ergebnis zusammenpassen (z. B. Tippfehler oder nachträglich geänderte Zahlen).
   Wichtig: Das ist KEIN Fälschungsschutz – der Rechenweg steht offen in dieser Datei.
   Aufbau (48 Bit): 15 Bit Tage | 7 Bit Prozent | 6 Bit Kurs | 20 Bit Prüfsumme
   Schreibweise: LW-XXXXX-XXXXX (Crockford-Base32: ohne I, L, O, U – leicht abzuschreiben) */
const B32 = '0123456789ABCDEFGHJKMNPQRSTVWXYZ';
const CERT_EPOCH = Date.UTC(2026, 0, 1);

function certName(name) { return String(name || '').trim().replace(/\s+/g, ' ').toLowerCase(); }
function certDays(iso) {
  const [y, m, d] = iso.split('-').map(Number);
  return Math.round((Date.UTC(y, m - 1, d) - CERT_EPOCH) / 86400000);
}
function certIso(days) { return new Date(CERT_EPOCH + days * 86400000).toISOString().slice(0, 10); }
// FNV-1a (32 Bit) über die UTF-16-Zeichen – einfache, bekannte Prüfsumme
function fnv(str) {
  let h = 0x811c9dc5;
  for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 0x01000193) >>> 0; }
  return h >>> 0;
}
function certSum(name, nr, days, pct) { return fnv(`${certName(name)}|${nr}|${days}|${pct}`) & 0xFFFFF; }

function certCode(name, nr, iso, pct) {
  const days = certDays(iso);
  if (!(days >= 0 && days < 32768) || !(pct >= 0 && pct <= 100) || !(nr > 0 && nr < 64)) return '';
  // 48 Bit passen genau in eine normale JavaScript-Zahl (bis 2^53) – darum Multiplikation statt Bit-Verschiebung
  let v = ((days * 128 + pct) * 64 + nr) * 1048576 + certSum(name, nr, days, pct);
  let s = '';
  for (let i = 0; i < 10; i++) { s = B32[v % 32] + s; v = Math.floor(v / 32); }
  return `LW-${s.slice(0, 5)}-${s.slice(5)}`;
}

// Prüfen: liefert { ok, nr, iso, pct } oder { ok: false }
function certCheck(name, code) {
  let s = String(code || '').toUpperCase().replace(/^\s*LW/, '').replace(/[\s-]/g, '')
    .replace(/O/g, '0').replace(/[IL]/g, '1');
  if (!/^[0-9A-HJKMNP-TV-Z]{10}$/.test(s) || !certName(name)) return { ok: false };
  let v = 0;
  for (const ch of s) v = v * 32 + B32.indexOf(ch);
  const sum = v % 1048576; v = Math.floor(v / 1048576);
  const nr = v % 64; v = Math.floor(v / 64);
  const pct = v % 128; const days = Math.floor(v / 128);
  if (pct > 100 || nr === 0 || certSum(name, nr, days, pct) !== sum) return { ok: false };
  return { ok: true, nr, iso: certIso(days), pct };
}

if (typeof module !== 'undefined') {
  module.exports = { KURSE, KURS_PASS, KURS_FINAL_N, kt, kursById, kursProgress, kursPct, kursPassed, kursOrder,
    kursFinalQs, kursLessonQs, kursCards, certCode, certCheck, certName, fnv };
}
