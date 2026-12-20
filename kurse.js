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
       final: [zusätzliche Fragen nur für den Abschlusstest],
       rechnen: [Eingabe-Aufgaben für die Prüfung, optional] }
   Eine Eingabe-Aufgabe: { q, a: [erlaubte Antworten], w: Erklärung }
   Eine Frage: { q, o: [4 Antworten – die ERSTE ist richtig, angezeigt wird gemischt], w: Erklärung }
   Jeder Text ist ein Objekt { de, en, fr }.
   ===================================================================== */

// Kleiner Helfer, damit die Texte kurz bleiben
// say: optionaler gesprochener Text (Deutsch) für die Erklärvideos
function L3(de, en, fr, say) { return say ? { de, en, fr, say } : { de, en, fr }; }
function Q(q, o, w) { return { q, o, w }; }
// Eingabe-Aufgabe (nur in der Prüfung): a = erlaubte Antworten (Zahl oder kurzes Wort)
function E(q, a, w) { return { q, a, w }; }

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
            '« Pour cent » veut dire « sur cent ». 1 % est donc un centième : 1 % = 1/100 = 0,01.',
            '„Prozent“ heißt „von Hundert“. 1 Prozent ist also ein Hundertstel, als Dezimalzahl null Komma null eins.'),
          L3('Bei jeder Prozentaufgabe gibt es drei Größen: den Grundwert G (das Ganze, immer 100 %), den Prozentwert W (der Teil) und den Prozentsatz p % (wie viel Prozent der Teil ist).',
            'Every percentage problem has three quantities: the base value B (the whole, always 100 %), the percentage value P (the part) and the rate r % (what percent the part is).',
            'Chaque exercice a trois grandeurs : la valeur de base B (le tout, toujours 100 %), la valeur en pourcentage V (la partie) et le taux t % (le pourcentage de la partie).',
            'Bei jeder Prozentaufgabe gibt es drei Größen: den Grundwert G, das ist das Ganze, immer 100 Prozent. Den Prozentwert W, das ist der Teil. Und den Prozentsatz p, er sagt, wie viel Prozent der Teil ist.'),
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
            'On cherche la partie, p. ex. « Combien font 15 % de 80 € ? ». La formule est : V = B · t : 100.',
            'Gesucht ist der Teil, zum Beispiel: Wie viel sind 15 Prozent von 80 Euro? Die Formel lautet: W gleich G mal p geteilt durch 100.'),
          L3('Rechnung: 80 · 15 : 100 = 12. Also sind 15 % von 80 € genau 12 €.',
            'Calculation: 80 · 15 ÷ 100 = 12. So 15 % of €80 is exactly €12.',
            'Calcul : 80 · 15 : 100 = 12. Donc 15 % de 80 € font exactement 12 €.'),
          L3('Ohne Formel geht es mit dem Dreisatz: 100 % sind 80 €, 1 % sind 0,80 €, 15 % sind 15 · 0,80 € = 12 €.',
            'Without the formula, use the rule of three: 100 % is €80, 1 % is €0.80, 15 % is 15 · €0.80 = €12.',
            'Sans formule, on utilise la règle de trois : 100 % = 80 €, 1 % = 0,80 €, 15 % = 15 · 0,80 € = 12 €.',
            'Ohne Formel geht es mit dem Dreisatz: 100 Prozent sind 80 Euro, 1 Prozent sind 80 Cent, 15 Prozent sind 15 mal 80 Cent, also 12 Euro.')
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
            'Remise : le prix baisse. Nouveau prix = ancien prix · (1 − t : 100). Une veste à 60 € avec 25 % de remise coûte 60 · 0,75 = 45 €.',
            'Rabatt: Der Preis sinkt. Neuer Preis gleich alter Preis mal, in Klammern, 1 minus p geteilt durch 100. Eine Jacke für 60 Euro mit 25 Prozent Rabatt kostet 60 mal null Komma sieben fünf, also 45 Euro.'),
          L3('Erhöhung: Der Wert steigt. Neuer Wert = alter Wert · (1 + p : 100). In Deutschland kommen auf viele Preise 19 % Mehrwertsteuer: 50 € · 1,19 = 59,50 €.',
            'Increase: the value goes up. New value = old value · (1 + r ÷ 100). In Germany, many prices include 19 % VAT: €50 · 1.19 = €59.50.',
            'Hausse : la valeur augmente. Nouvelle valeur = ancienne valeur · (1 + t : 100). En Allemagne, beaucoup de prix comprennent 19 % de TVA : 50 € · 1,19 = 59,50 €.',
            'Erhöhung: Der Wert steigt. Neuer Wert gleich alter Wert mal, in Klammern, 1 plus p geteilt durch 100. In Deutschland kommen auf viele Preise 19 Prozent Mehrwertsteuer: 50 Euro mal eins Komma eins neun ergibt 59 Euro 50.'),
          L3('Achtung: +10 % und danach −10 % ergibt nicht den alten Wert. 100 € → 110 € → 99 €, weil die 10 % beim zweiten Mal von 110 € berechnet werden.',
            'Careful: +10 % followed by −10 % does not give the old value. €100 → €110 → €99, because the second 10 % is taken from €110.',
            'Attention : +10 % puis −10 % ne redonne pas la valeur de départ. 100 € → 110 € → 99 €, car les 10 % suivants sont calculés sur 110 €.',
            'Achtung: plus 10 Prozent und danach minus 10 Prozent ergibt nicht den alten Wert. Aus 100 Euro werden erst 110 Euro und dann 99 Euro, weil die 10 Prozent beim zweiten Mal von 110 Euro berechnet werden.')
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
    ],
    rechnen: [
      E(L3('Eine Jacke kostet 80 € und wird um 25 % reduziert. Wie viel Euro kostet sie jetzt?', 'A jacket costs €80 and is reduced by 25%. How many euros does it cost now?', 'Une veste coûte 80 € et est soldée de 25 %. Combien coûte-t-elle maintenant en euros ?'), ['60'],
        L3('25 % von 80 € sind 20 €, 80 − 20 = 60.', '25% of €80 is €20, 80 − 20 = 60.', '25 % de 80 € font 20 €, 80 − 20 = 60.')),
      E(L3('Wie viel sind 15 % von 240?', 'What is 15% of 240?', 'Combien font 15 % de 240 ?'), ['36'],
        L3('240 · 0,15 = 36.', '240 × 0.15 = 36.', '240 × 0,15 = 36.')),
      E(L3('12 von 48 Schülern fahren Rad. Wie viel Prozent sind das?', '12 of 48 students cycle. What percentage is that?', '12 élèves sur 48 viennent à vélo. Quel pourcentage cela fait-il ?'), ['25'],
        L3('12 : 48 = 0,25 = 25 %.', '12 ÷ 48 = 0.25 = 25%.', '12 : 48 = 0,25 = 25 %.'))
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
            'En mots : dioxyde de carbone + eau → glucose + oxygène (avec lumière et chlorophylle).',
            'Als Wortgleichung: Kohlenstoffdioxid und Wasser reagieren mit Licht und Chlorophyll zu Glucose und Sauerstoff.'),
          L3('Mit Formeln: 6 CO₂ + 6 H₂O → C₆H₁₂O₆ + 6 O₂. Für ein Zuckermolekül braucht die Pflanze 6 CO₂ und 6 H₂O und gibt 6 O₂ ab.',
            'With formulas: 6 CO₂ + 6 H₂O → C₆H₁₂O₆ + 6 O₂. For one sugar molecule, the plant needs 6 CO₂ and 6 H₂O and releases 6 O₂.',
            'Avec les formules : 6 CO₂ + 6 H₂O → C₆H₁₂O₆ + 6 O₂. Pour une molécule de sucre, la plante utilise 6 CO₂ et 6 H₂O et rejette 6 O₂.',
            'Mit Formeln: 6 C O 2 plus 6 H 2 O reagieren zu C 6 H 12 O 6 plus 6 O 2. Für ein Zuckermolekül braucht die Pflanze also 6 Moleküle Kohlenstoffdioxid und 6 Moleküle Wasser und gibt 6 Moleküle Sauerstoff ab.'),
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
            'La respiration cellulaire est l’inverse : glucose + oxygène → CO₂ + eau + énergie. Elle a lieu chez tous les êtres vivants, plantes comprises, jour et nuit. La nuit, il n’y a pas de photosynthèse, mais la respiration continue.',
            'Die Zellatmung ist die Umkehrung: Glucose und Sauerstoff werden zu Kohlenstoffdioxid und Wasser, dabei wird Energie frei. Sie läuft in allen Lebewesen, auch in Pflanzen, Tag und Nacht. Nachts gibt es keine Photosynthese, die Zellatmung läuft aber weiter.')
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
  },
  {
    id: 'pythagoras', nr: 3, icon: 'tri',
    fach: L3('Mathematik', 'Maths', 'Mathématiques'),
    title: L3('Satz des Pythagoras', 'Pythagorean theorem', 'Le théorème de Pythagore'),
    desc: L3('Rechtwinklige Dreiecke verstehen und fehlende Seiten berechnen.',
      'Understand right-angled triangles and work out missing sides.',
      'Comprendre les triangles rectangles et calculer les côtés manquants.'),
    lessons: [
      {
        title: L3('Das rechtwinklige Dreieck', 'The right-angled triangle', 'Le triangle rectangle'),
        text: [
          L3('Ein rechtwinkliges Dreieck hat einen Winkel von genau 90°. Die Seite gegenüber dem rechten Winkel ist die längste Seite und heißt Hypotenuse.',
            'A right-angled triangle has one angle of exactly 90°. The side opposite the right angle is the longest side and is called the hypotenuse.',
            'Un triangle rectangle a un angle de exactement 90°. Le côté opposé à l’angle droit est le plus long : c’est l’hypoténuse.',
            'Ein rechtwinkliges Dreieck hat einen Winkel von genau 90 Grad. Die Seite gegenüber dem rechten Winkel ist die längste Seite und heißt Hypotenuse.'),
          L3('Die beiden anderen Seiten bilden zusammen den rechten Winkel. Sie heißen Katheten.',
            'The two other sides form the right angle. They are called the legs (or catheti).',
            'Les deux autres côtés forment l’angle droit. On les appelle les côtés de l’angle droit (ou cathètes).'),
          L3('Meist nennt man die Katheten a und b und die Hypotenuse c. Die Hypotenuse liegt also immer gegenüber dem rechten Winkel.',
            'Usually the legs are called a and b and the hypotenuse c. So the hypotenuse is always opposite the right angle.',
            'En général, on note les cathètes a et b et l’hypoténuse c. L’hypoténuse est donc toujours en face de l’angle droit.')
        ],
        points: [
          L3('Rechter Winkel = 90°', 'Right angle = 90°', 'Angle droit = 90°'),
          L3('Hypotenuse: gegenüber dem rechten Winkel, längste Seite', 'Hypotenuse: opposite the right angle, longest side', 'Hypoténuse : en face de l’angle droit, côté le plus long'),
          L3('Katheten: bilden den rechten Winkel', 'Legs: form the right angle', 'Cathètes : forment l’angle droit')
        ],
        quiz: [
          Q(L3('Wie heißt die längste Seite im rechtwinkligen Dreieck?', 'What is the longest side of a right-angled triangle called?', 'Comment s’appelle le côté le plus long d’un triangle rectangle ?'),
            [L3('Hypotenuse', 'Hypotenuse', 'L’hypoténuse'), L3('Kathete', 'Leg', 'Une cathète'), L3('Höhe', 'Height', 'La hauteur'), L3('Diagonale', 'Diagonal', 'La diagonale')],
            L3('Sie liegt gegenüber dem rechten Winkel.', 'It lies opposite the right angle.', 'Il est en face de l’angle droit.')),
          Q(L3('Wie groß ist ein rechter Winkel?', 'How big is a right angle?', 'Combien mesure un angle droit ?'),
            [L3('90°', '90°', '90°'), L3('180°', '180°', '180°'), L3('45°', '45°', '45°'), L3('60°', '60°', '60°')],
            L3('Ein rechter Winkel misst genau 90°.', 'A right angle measures exactly 90°.', 'Un angle droit mesure exactement 90°.')),
          Q(L3('Welche Seiten bilden den rechten Winkel?', 'Which sides form the right angle?', 'Quels côtés forment l’angle droit ?'),
            [L3('Die beiden Katheten', 'The two legs', 'Les deux cathètes'), L3('Die Hypotenuse und eine Kathete', 'The hypotenuse and one leg', 'L’hypoténuse et une cathète'),
              L3('Nur die Hypotenuse', 'Only the hypotenuse', 'Seulement l’hypoténuse'), L3('Gar keine Seiten', 'No sides at all', 'Aucun côté')],
            L3('Die Katheten treffen sich im rechten Winkel.', 'The legs meet at the right angle.', 'Les cathètes se rejoignent à l’angle droit.'))
        ]
      },
      {
        title: L3('Der Satz des Pythagoras', 'The theorem', 'Le théorème'),
        text: [
          L3('In jedem rechtwinkligen Dreieck gilt: a² + b² = c². Die Quadrate über den beiden Katheten sind zusammen genauso groß wie das Quadrat über der Hypotenuse.',
            'In every right-angled triangle: a² + b² = c². The squares on the two legs together are as big as the square on the hypotenuse.',
            'Dans tout triangle rectangle : a² + b² = c². Les carrés construits sur les deux cathètes ont ensemble la même aire que le carré construit sur l’hypoténuse.',
            'In jedem rechtwinkligen Dreieck gilt: a Quadrat plus b Quadrat gleich c Quadrat. Die Quadrate über den beiden Katheten sind zusammen genauso groß wie das Quadrat über der Hypotenuse.'),
          L3('Beispiel: a = 3 cm und b = 4 cm. Dann ist c² = 9 + 16 = 25 und damit c = 5 cm.',
            'Example: a = 3 cm and b = 4 cm. Then c² = 9 + 16 = 25, so c = 5 cm.',
            'Exemple : a = 3 cm et b = 4 cm. Alors c² = 9 + 16 = 25, donc c = 5 cm.',
            'Ein Beispiel: a ist 3 Zentimeter und b ist 4 Zentimeter. Dann ist c Quadrat gleich 9 plus 16, also 25. Damit ist c gleich 5 Zentimeter.'),
          L3('Der Satz gilt nur für rechtwinklige Dreiecke. Er ist nach dem griechischen Mathematiker Pythagoras von Samos benannt, der um 570 v. Chr. geboren wurde.',
            'The theorem only works for right-angled triangles. It is named after the Greek mathematician Pythagoras of Samos, born around 570 BC.',
            'Le théorème ne vaut que pour les triangles rectangles. Il porte le nom du mathématicien grec Pythagore de Samos, né vers 570 av. J.-C.',
            'Der Satz gilt nur für rechtwinklige Dreiecke. Er ist nach dem griechischen Mathematiker Pythagoras von Samos benannt, der um 570 vor Christus geboren wurde.')
        ],
        points: [
          L3('a² + b² = c²', 'a² + b² = c²', 'a² + b² = c²'),
          L3('Gilt nur im rechtwinkligen Dreieck', 'Only true in right-angled triangles', 'Vrai seulement dans un triangle rectangle'),
          L3('c ist immer die Hypotenuse', 'c is always the hypotenuse', 'c est toujours l’hypoténuse')
        ],
        quiz: [
          Q(L3('Wie lautet der Satz des Pythagoras?', 'What does the Pythagorean theorem say?', 'Que dit le théorème de Pythagore ?'),
            [L3('a² + b² = c²', 'a² + b² = c²', 'a² + b² = c²'), L3('a + b = c', 'a + b = c', 'a + b = c'), L3('a² − b² = c²', 'a² − b² = c²', 'a² − b² = c²'), L3('2a + 2b = c', '2a + 2b = c', '2a + 2b = c')],
            L3('Die Quadrate der Katheten ergeben zusammen das Quadrat der Hypotenuse.', 'The squares of the legs add up to the square of the hypotenuse.', 'La somme des carrés des cathètes est égale au carré de l’hypoténuse.')),
          Q(L3('Die Katheten sind 6 cm und 8 cm lang. Wie lang ist die Hypotenuse?', 'The legs are 6 cm and 8 cm long. How long is the hypotenuse?', 'Les cathètes mesurent 6 cm et 8 cm. Combien mesure l’hypoténuse ?'),
            [L3('10 cm', '10 cm', '10 cm'), L3('14 cm', '14 cm', '14 cm'), L3('48 cm', '48 cm', '48 cm'), L3('100 cm', '100 cm', '100 cm')],
            L3('36 + 64 = 100, die Wurzel aus 100 ist 10.', '36 + 64 = 100, and the square root of 100 is 10.', '36 + 64 = 100, et la racine carrée de 100 est 10.')),
          Q(L3('Für welche Dreiecke gilt der Satz des Pythagoras?', 'Which triangles does the theorem apply to?', 'À quels triangles s’applique le théorème ?'),
            [L3('Nur für rechtwinklige', 'Only right-angled ones', 'Seulement aux triangles rectangles'), L3('Für alle Dreiecke', 'All triangles', 'À tous les triangles'),
              L3('Nur für gleichseitige', 'Only equilateral ones', 'Seulement aux triangles équilatéraux'), L3('Nur für stumpfwinklige', 'Only obtuse ones', 'Seulement aux triangles obtusangles')],
            L3('Ohne rechten Winkel stimmt die Gleichung nicht.', 'Without a right angle the equation is not true.', 'Sans angle droit, l’égalité n’est pas vraie.'))
        ]
      },
      {
        title: L3('Rechnen mit dem Satz', 'Calculating with the theorem', 'Calculer avec le théorème'),
        text: [
          L3('Ist die Hypotenuse gesucht, rechnet man c = √(a² + b²): erst die Katheten quadrieren, dann addieren, dann die Wurzel ziehen.',
            'To find the hypotenuse, calculate c = √(a² + b²): square the legs, add them, then take the square root.',
            'Pour trouver l’hypoténuse, on calcule c = √(a² + b²) : on élève les cathètes au carré, on les additionne, puis on prend la racine carrée.',
            'Ist die Hypotenuse gesucht, rechnet man: c gleich Wurzel aus a Quadrat plus b Quadrat. Also erst die Katheten quadrieren, dann addieren, dann die Wurzel ziehen.'),
          L3('Ist eine Kathete gesucht, rechnet man a = √(c² − b²). Beispiel: c = 13 cm, b = 5 cm. Dann ist a² = 169 − 25 = 144, also a = 12 cm.',
            'To find a leg, calculate a = √(c² − b²). Example: c = 13 cm, b = 5 cm. Then a² = 169 − 25 = 144, so a = 12 cm.',
            'Pour trouver une cathète, on calcule a = √(c² − b²). Exemple : c = 13 cm, b = 5 cm. Alors a² = 169 − 25 = 144, donc a = 12 cm.',
            'Ist eine Kathete gesucht, rechnet man: a gleich Wurzel aus c Quadrat minus b Quadrat. Ein Beispiel: c ist 13 Zentimeter, b ist 5 Zentimeter. Dann ist a Quadrat gleich 169 minus 25, also 144. Damit ist a gleich 12 Zentimeter.'),
          L3('Eine Anwendung: Eine 5 m lange Leiter steht unten 3 m von der Wand entfernt. Sie reicht √(25 − 9) = √16 = 4 m hoch.',
            'An application: a 5 m ladder stands 3 m away from the wall at the bottom. It reaches √(25 − 9) = √16 = 4 m high.',
            'Une application : une échelle de 5 m est posée à 3 m du mur. Elle atteint √(25 − 9) = √16 = 4 m de haut.',
            'Eine Anwendung: Eine 5 Meter lange Leiter steht unten 3 Meter von der Wand entfernt. Sie reicht Wurzel aus 25 minus 9, also Wurzel aus 16, das sind 4 Meter hoch.')
        ],
        points: [
          L3('c = √(a² + b²)', 'c = √(a² + b²)', 'c = √(a² + b²)'),
          L3('a = √(c² − b²)', 'a = √(c² − b²)', 'a = √(c² − b²)'),
          L3('Zum Schluss die Wurzel ziehen', 'Take the square root at the end', 'À la fin, prendre la racine carrée')
        ],
        quiz: [
          Q(L3('Hypotenuse c = 13, Kathete b = 5. Wie lang ist die Kathete a?', 'Hypotenuse c = 13, leg b = 5. How long is leg a?', 'Hypoténuse c = 13, cathète b = 5. Combien mesure la cathète a ?'),
            [L3('12', '12', '12'), L3('8', '8', '8'), L3('18', '18', '18'), L3('144', '144', '144')],
            L3('169 − 25 = 144, die Wurzel aus 144 ist 12.', '169 − 25 = 144, and √144 = 12.', '169 − 25 = 144, et √144 = 12.')),
          Q(L3('Was macht man zum Schluss, um c zu erhalten?', 'What is the last step to get c?', 'Quelle est la dernière étape pour obtenir c ?'),
            [L3('Die Wurzel ziehen', 'Take the square root', 'Prendre la racine carrée'), L3('Quadrieren', 'Square it', 'Élever au carré'),
              L3('Durch 2 teilen', 'Divide by 2', 'Diviser par 2'), L3('Mit 2 multiplizieren', 'Multiply by 2', 'Multiplier par 2')],
            L3('a² + b² ergibt c², nicht c – darum noch die Wurzel.', 'a² + b² gives c², not c – so take the root.', 'a² + b² donne c², pas c – il faut donc la racine.')),
          Q(L3('Ein Bildschirm ist 80 cm breit und 60 cm hoch. Wie lang ist die Diagonale?', 'A screen is 80 cm wide and 60 cm high. How long is the diagonal?', 'Un écran mesure 80 cm de large et 60 cm de haut. Combien mesure la diagonale ?'),
            [L3('100 cm', '100 cm', '100 cm'), L3('140 cm', '140 cm', '140 cm'), L3('70 cm', '70 cm', '70 cm'), L3('120 cm', '120 cm', '120 cm')],
            L3('6400 + 3600 = 10 000, die Wurzel ist 100.', '6400 + 3600 = 10,000, and the root is 100.', '6400 + 3600 = 10 000, la racine est 100.'))
        ]
      }
    ],
    final: [
      Q(L3('Hypotenuse 10 cm, eine Kathete 6 cm. Wie lang ist die andere Kathete?', 'Hypotenuse 10 cm, one leg 6 cm. How long is the other leg?', 'Hypoténuse 10 cm, une cathète 6 cm. Combien mesure l’autre cathète ?'),
        [L3('8 cm', '8 cm', '8 cm'), L3('4 cm', '4 cm', '4 cm'), L3('16 cm', '16 cm', '16 cm'), L3('64 cm', '64 cm', '64 cm')],
        L3('100 − 36 = 64, die Wurzel aus 64 ist 8.', '100 − 36 = 64, and √64 = 8.', '100 − 36 = 64, et √64 = 8.')),
      Q(L3('Ist ein Dreieck mit den Seiten 5, 12 und 13 rechtwinklig?', 'Is a triangle with sides 5, 12 and 13 right-angled?', 'Un triangle de côtés 5, 12 et 13 est-il rectangle ?'),
        [L3('Ja, denn 25 + 144 = 169', 'Yes, because 25 + 144 = 169', 'Oui, car 25 + 144 = 169'), L3('Nein, nie', 'No, never', 'Non, jamais'),
          L3('Nur wenn alle Seiten gleich lang sind', 'Only if all sides are equal', 'Seulement si tous les côtés sont égaux'), L3('Das kann man nicht prüfen', 'You cannot check that', 'On ne peut pas le vérifier')],
        L3('Gilt a² + b² = c², ist das Dreieck rechtwinklig (Umkehrung des Satzes).', 'If a² + b² = c², the triangle is right-angled (converse of the theorem).', 'Si a² + b² = c², le triangle est rectangle (réciproque du théorème).')),
      Q(L3('Ein Quadrat hat 1 m Seitenlänge. Wie lang ist seine Diagonale ungefähr?', 'A square has sides of 1 m. About how long is its diagonal?', 'Un carré a des côtés de 1 m. Combien mesure environ sa diagonale ?'),
        [L3('1,41 m', '1.41 m', '1,41 m'), L3('2 m', '2 m', '2 m'), L3('1 m', '1 m', '1 m'), L3('1,5 m', '1.5 m', '1,5 m')],
        L3('√(1 + 1) = √2 ≈ 1,41.', '√(1 + 1) = √2 ≈ 1.41.', '√(1 + 1) = √2 ≈ 1,41.')),
      Q(L3('Wo liegt die Hypotenuse?', 'Where is the hypotenuse?', 'Où se trouve l’hypoténuse ?'),
        [L3('Gegenüber dem rechten Winkel', 'Opposite the right angle', 'En face de l’angle droit'), L3('Am rechten Winkel', 'Next to the right angle', 'Contre l’angle droit'),
          L3('Immer unten', 'Always at the bottom', 'Toujours en bas'), L3('Immer links', 'Always on the left', 'Toujours à gauche')],
        L3('Wie man das Dreieck dreht, ist egal – die Hypotenuse liegt dem rechten Winkel gegenüber.', 'However you turn the triangle, the hypotenuse is opposite the right angle.', 'Peu importe l’orientation : l’hypoténuse est en face de l’angle droit.'))
    ],
    rechnen: [
      E(L3('Die Katheten eines rechtwinkligen Dreiecks sind 6 cm und 8 cm lang. Wie lang ist die Hypotenuse in cm?', 'The legs of a right triangle are 6 cm and 8 cm. How long is the hypotenuse in cm?', 'Les côtés de l’angle droit mesurent 6 cm et 8 cm. Combien mesure l’hypoténuse en cm ?'), ['10'],
        L3('6² + 8² = 36 + 64 = 100, √100 = 10.', '6² + 8² = 36 + 64 = 100, √100 = 10.', '6² + 8² = 36 + 64 = 100, √100 = 10.')),
      E(L3('Hypotenuse 13 cm, eine Kathete 5 cm. Wie lang ist die andere Kathete in cm?', 'Hypotenuse 13 cm, one leg 5 cm. How long is the other leg in cm?', 'Hypoténuse 13 cm, un côté 5 cm. Combien mesure l’autre côté en cm ?'), ['12'],
        L3('13² − 5² = 169 − 25 = 144, √144 = 12.', '13² − 5² = 169 − 25 = 144, √144 = 12.', '13² − 5² = 169 − 25 = 144, √144 = 12.'))
    ]
  },
  {
    id: 'funktionen', nr: 4, icon: 'chart',
    fach: L3('Mathematik', 'Maths', 'Mathématiques'),
    title: L3('Lineare Funktionen', 'Linear functions', 'Les fonctions affines'),
    desc: L3('Steigung, y-Achsenabschnitt und Geraden im Alltag.',
      'Slope, y-intercept and straight lines in everyday life.',
      'Coefficient directeur, ordonnée à l’origine et droites au quotidien.'),
    lessons: [
      {
        title: L3('Was ist eine lineare Funktion?', 'What is a linear function?', 'Qu’est-ce qu’une fonction affine ?'),
        text: [
          L3('Eine lineare Funktion hat die Form y = m · x + b. Ihr Graph ist immer eine Gerade.',
            'A linear function has the form y = m · x + b. Its graph is always a straight line.',
            'Une fonction affine s’écrit y = m · x + b. Sa courbe est toujours une droite.',
            'Eine lineare Funktion hat die Form: y gleich m mal x plus b. Ihr Graph ist immer eine Gerade.'),
          L3('m ist die Steigung: Sie sagt, wie steil die Gerade ist. b ist der y-Achsenabschnitt: Dort schneidet die Gerade die y-Achse.',
            'm is the slope: it tells you how steep the line is. b is the y-intercept: that is where the line crosses the y-axis.',
            'm est le coefficient directeur : il indique la pente de la droite. b est l’ordonnée à l’origine : c’est là que la droite coupe l’axe des y.',
            'm ist die Steigung: Sie sagt, wie steil die Gerade ist. b ist der y Achsenabschnitt: Dort schneidet die Gerade die y Achse.'),
          L3('Beispiel: y = 2x + 1. Für x = 0 ist y = 1, für x = 3 ist y = 2 · 3 + 1 = 7.',
            'Example: y = 2x + 1. For x = 0, y = 1; for x = 3, y = 2 · 3 + 1 = 7.',
            'Exemple : y = 2x + 1. Pour x = 0, y = 1 ; pour x = 3, y = 2 · 3 + 1 = 7.',
            'Ein Beispiel: y gleich 2 x plus 1. Für x gleich 0 ist y gleich 1. Für x gleich 3 ist y gleich 2 mal 3 plus 1, also 7.')
        ],
        points: [
          L3('y = m · x + b', 'y = m · x + b', 'y = m · x + b'),
          L3('m = Steigung', 'm = slope', 'm = coefficient directeur'),
          L3('b = y-Achsenabschnitt', 'b = y-intercept', 'b = ordonnée à l’origine')
        ],
        quiz: [
          Q(L3('Wie sieht der Graph einer linearen Funktion aus?', 'What does the graph of a linear function look like?', 'À quoi ressemble la courbe d’une fonction affine ?'),
            [L3('Wie eine Gerade', 'A straight line', 'Une droite'), L3('Wie eine Parabel', 'A parabola', 'Une parabole'), L3('Wie ein Kreis', 'A circle', 'Un cercle'), L3('Wie eine Welle', 'A wave', 'Une vague')],
            L3('„Linear“ kommt von Linie – der Graph ist eine Gerade.', '“Linear” comes from line – the graph is a straight line.', '« Linéaire » vient de ligne – la courbe est une droite.')),
          Q(L3('Wo schneidet y = 3x + 2 die y-Achse?', 'Where does y = 3x + 2 cross the y-axis?', 'Où y = 3x + 2 coupe-t-elle l’axe des y ?'),
            [L3('Bei y = 2', 'At y = 2', 'En y = 2'), L3('Bei y = 3', 'At y = 3', 'En y = 3'), L3('Bei y = 5', 'At y = 5', 'En y = 5'), L3('Bei y = 0', 'At y = 0', 'En y = 0')],
            L3('b = 2 ist der y-Achsenabschnitt.', 'b = 2 is the y-intercept.', 'b = 2 est l’ordonnée à l’origine.')),
          Q(L3('y = 2x + 1. Welchen Wert hat y für x = 4?', 'y = 2x + 1. What is y when x = 4?', 'y = 2x + 1. Combien vaut y pour x = 4 ?'),
            [L3('9', '9', '9'), L3('7', '7', '7'), L3('8', '8', '8'), L3('6', '6', '6')],
            L3('2 · 4 + 1 = 9.', '2 · 4 + 1 = 9.', '2 · 4 + 1 = 9.'))
        ]
      },
      {
        title: L3('Die Steigung', 'The slope', 'Le coefficient directeur'),
        text: [
          L3('Die Steigung m sagt: Geht man 1 nach rechts, geht die Gerade um m nach oben. Aus zwei Punkten berechnet man sie so: m = (y₂ − y₁) : (x₂ − x₁).',
            'The slope m means: go 1 to the right and the line goes up by m. From two points you calculate it like this: m = (y₂ − y₁) ÷ (x₂ − x₁).',
            'Le coefficient m signifie : quand on avance de 1 vers la droite, la droite monte de m. Avec deux points, on le calcule ainsi : m = (y₂ − y₁) : (x₂ − x₁).',
            'Die Steigung m sagt: Geht man eins nach rechts, geht die Gerade um m nach oben. Aus zwei Punkten berechnet man sie so: m gleich y 2 minus y 1, geteilt durch x 2 minus x 1.'),
          L3('Ist m positiv, steigt die Gerade. Ist m negativ, fällt sie. Ist m = 0, verläuft sie waagerecht.',
            'If m is positive, the line rises. If m is negative, it falls. If m = 0, it is horizontal.',
            'Si m est positif, la droite monte. Si m est négatif, elle descend. Si m = 0, elle est horizontale.',
            'Ist m positiv, steigt die Gerade. Ist m negativ, fällt sie. Ist m gleich null, verläuft sie waagerecht.'),
          L3('Beispiel: Die Punkte (1|3) und (3|7) liegen auf einer Geraden. Dann ist m = (7 − 3) : (3 − 1) = 4 : 2 = 2.',
            'Example: the points (1, 3) and (3, 7) lie on a line. Then m = (7 − 3) ÷ (3 − 1) = 4 ÷ 2 = 2.',
            'Exemple : les points (1 ; 3) et (3 ; 7) sont sur une droite. Alors m = (7 − 3) : (3 − 1) = 4 : 2 = 2.',
            'Ein Beispiel: Der Punkt mit x gleich 1 und y gleich 3 und der Punkt mit x gleich 3 und y gleich 7 liegen auf einer Geraden. Dann ist m gleich 7 minus 3, geteilt durch 3 minus 1. Das ist 4 geteilt durch 2, also 2.')
        ],
        points: [
          L3('m = (y₂ − y₁) : (x₂ − x₁)', 'm = (y₂ − y₁) ÷ (x₂ − x₁)', 'm = (y₂ − y₁) : (x₂ − x₁)'),
          L3('m > 0: steigt, m < 0: fällt', 'm > 0: rises, m < 0: falls', 'm > 0 : monte, m < 0 : descend'),
          L3('m = 0: waagerecht', 'm = 0: horizontal', 'm = 0 : horizontale')
        ],
        quiz: [
          Q(L3('Steigt oder fällt die Gerade y = −2x + 5?', 'Does the line y = −2x + 5 rise or fall?', 'La droite y = −2x + 5 monte-t-elle ou descend-elle ?'),
            [L3('Sie fällt', 'It falls', 'Elle descend'), L3('Sie steigt', 'It rises', 'Elle monte'), L3('Sie ist waagerecht', 'It is horizontal', 'Elle est horizontale'), L3('Sie ist senkrecht', 'It is vertical', 'Elle est verticale')],
            L3('m = −2 ist negativ.', 'm = −2 is negative.', 'm = −2 est négatif.')),
          Q(L3('Eine Gerade geht durch (0|1) und (2|5). Wie groß ist m?', 'A line passes through (0, 1) and (2, 5). What is m?', 'Une droite passe par (0 ; 1) et (2 ; 5). Combien vaut m ?'),
            [L3('2', '2', '2'), L3('4', '4', '4'), L3('3', '3', '3'), L3('0,5', '0.5', '0,5')],
            L3('(5 − 1) : (2 − 0) = 4 : 2 = 2.', '(5 − 1) ÷ (2 − 0) = 4 ÷ 2 = 2.', '(5 − 1) : (2 − 0) = 4 : 2 = 2.')),
          Q(L3('Welche Gerade verläuft waagerecht?', 'Which line is horizontal?', 'Quelle droite est horizontale ?'),
            [L3('y = 4', 'y = 4', 'y = 4'), L3('y = 4x', 'y = 4x', 'y = 4x'), L3('y = x + 4', 'y = x + 4', 'y = x + 4'), L3('y = −4x', 'y = −4x', 'y = −4x')],
            L3('Bei y = 4 ist m = 0.', 'For y = 4, m = 0.', 'Pour y = 4, m = 0.'))
        ]
      },
      {
        title: L3('Lineare Funktionen im Alltag', 'Linear functions in everyday life', 'Les fonctions affines au quotidien'),
        text: [
          L3('Viele Rechnungen im Alltag sind linear. Ein Handytarif kostet zum Beispiel 5 € Grundgebühr und 0,10 € pro Minute. Das ist y = 0,1x + 5.',
            'Many everyday calculations are linear. For example, a phone plan costs €5 per month plus €0.10 per minute. That is y = 0.1x + 5.',
            'Beaucoup de calculs du quotidien sont affines. Par exemple, un forfait coûte 5 € par mois plus 0,10 € par minute. C’est y = 0,1x + 5.',
            'Viele Rechnungen im Alltag sind linear. Ein Handytarif kostet zum Beispiel 5 Euro Grundgebühr und 10 Cent pro Minute. Das ist: y gleich null Komma eins x plus 5.'),
          L3('Hier ist b = 5 der feste Betrag und m = 0,1 der Preis pro Minute. Für 30 Minuten zahlt man 0,1 · 30 + 5 = 8 €.',
            'Here b = 5 is the fixed amount and m = 0.1 is the price per minute. For 30 minutes you pay 0.1 · 30 + 5 = €8.',
            'Ici, b = 5 est le montant fixe et m = 0,1 le prix par minute. Pour 30 minutes, on paie 0,1 · 30 + 5 = 8 €.',
            'Hier ist b gleich 5 der feste Betrag und m gleich null Komma eins der Preis pro Minute. Für 30 Minuten zahlt man null Komma eins mal 30 plus 5, also 8 Euro.'),
          L3('Den Schnittpunkt zweier Geraden findet man, indem man die beiden Terme gleichsetzt. So sieht man zum Beispiel, ab wann ein Tarif günstiger ist als ein anderer.',
            'You find where two lines cross by setting the two expressions equal. This shows, for example, from when on one plan is cheaper than another.',
            'On trouve le point d’intersection de deux droites en égalant les deux expressions. On voit ainsi, par exemple, à partir de quand un forfait est moins cher qu’un autre.')
        ],
        points: [
          L3('b = fester Betrag (Startwert)', 'b = fixed amount (starting value)', 'b = montant fixe (valeur de départ)'),
          L3('m = Änderung pro Einheit', 'm = change per unit', 'm = variation par unité'),
          L3('Schnittpunkt: Terme gleichsetzen', 'Intersection: set the expressions equal', 'Intersection : égaler les expressions')
        ],
        quiz: [
          Q(L3('Ein Taxi kostet 3 € plus 2 € pro Kilometer. Welche Funktion passt?', 'A taxi costs €3 plus €2 per kilometre. Which function fits?', 'Un taxi coûte 3 € plus 2 € par kilomètre. Quelle fonction convient ?'),
            [L3('y = 2x + 3', 'y = 2x + 3', 'y = 2x + 3'), L3('y = 3x + 2', 'y = 3x + 2', 'y = 3x + 2'), L3('y = 5x', 'y = 5x', 'y = 5x'), L3('y = 2x − 3', 'y = 2x − 3', 'y = 2x − 3')],
            L3('2 € pro km ist die Steigung, 3 € der feste Betrag.', '€2 per km is the slope, €3 the fixed amount.', '2 € par km est le coefficient, 3 € le montant fixe.')),
          Q(L3('Tarif y = 0,1x + 5: Was kosten 50 Minuten?', 'Plan y = 0.1x + 5: what do 50 minutes cost?', 'Forfait y = 0,1x + 5 : combien coûtent 50 minutes ?'),
            [L3('10 €', '€10', '10 €'), L3('5,50 €', '€5.50', '5,50 €'), L3('55 €', '€55', '55 €'), L3('15 €', '€15', '15 €')],
            L3('0,1 · 50 + 5 = 5 + 5 = 10.', '0.1 · 50 + 5 = 5 + 5 = 10.', '0,1 · 50 + 5 = 5 + 5 = 10.')),
          Q(L3('Wie findet man den Schnittpunkt zweier Geraden?', 'How do you find where two lines cross?', 'Comment trouve-t-on l’intersection de deux droites ?'),
            [L3('Die Terme gleichsetzen', 'Set the expressions equal', 'En égalant les expressions'), L3('Die Steigungen addieren', 'Add the slopes', 'En additionnant les coefficients'),
              L3('Die y-Achsenabschnitte multiplizieren', 'Multiply the y-intercepts', 'En multipliant les ordonnées à l’origine'), L3('Das kann man nicht berechnen', 'It cannot be calculated', 'On ne peut pas la calculer')],
            L3('Am Schnittpunkt haben beide Geraden denselben y-Wert.', 'At the intersection both lines have the same y-value.', 'Au point d’intersection, les deux droites ont la même valeur de y.'))
        ]
      }
    ],
    final: [
      Q(L3('Bei welchem x schneiden sich y = 2x + 1 und y = x + 4?', 'At which x do y = 2x + 1 and y = x + 4 cross?', 'Pour quel x les droites y = 2x + 1 et y = x + 4 se coupent-elles ?'),
        [L3('x = 3', 'x = 3', 'x = 3'), L3('x = 1', 'x = 1', 'x = 1'), L3('x = 4', 'x = 4', 'x = 4'), L3('x = 5', 'x = 5', 'x = 5')],
        L3('2x + 1 = x + 4 → x = 3.', '2x + 1 = x + 4 → x = 3.', '2x + 1 = x + 4 → x = 3.')),
      Q(L3('Welcher Punkt liegt auf y = 3x − 1?', 'Which point lies on y = 3x − 1?', 'Quel point est sur y = 3x − 1 ?'),
        [L3('(2|5)', '(2, 5)', '(2 ; 5)'), L3('(1|3)', '(1, 3)', '(1 ; 3)'), L3('(0|1)', '(0, 1)', '(0 ; 1)'), L3('(3|7)', '(3, 7)', '(3 ; 7)')],
        L3('3 · 2 − 1 = 5.', '3 · 2 − 1 = 5.', '3 · 2 − 1 = 5.')),
      Q(L3('Was bedeutet m = 0,5?', 'What does m = 0.5 mean?', 'Que signifie m = 0,5 ?'),
        [L3('Pro 1 nach rechts geht es 0,5 nach oben', 'For every 1 to the right, it goes up 0.5', 'Pour 1 vers la droite, on monte de 0,5'),
          L3('Pro 1 nach rechts geht es 5 nach oben', 'For every 1 to the right, it goes up 5', 'Pour 1 vers la droite, on monte de 5'),
          L3('Die Gerade fällt', 'The line falls', 'La droite descend'),
          L3('Die Gerade schneidet die y-Achse bei 0,5', 'The line crosses the y-axis at 0.5', 'La droite coupe l’axe des y en 0,5')],
        L3('Die Steigung gibt den Anstieg pro Einheit an.', 'The slope is the rise per unit.', 'Le coefficient donne la montée par unité.')),
      Q(L3('Zwei Geraden haben dieselbe Steigung, aber ein anderes b. Sie sind …', 'Two lines have the same slope but a different b. They are …', 'Deux droites ont le même coefficient mais un b différent. Elles sont …'),
        [L3('parallel', 'parallel', 'parallèles'), L3('senkrecht zueinander', 'perpendicular', 'perpendiculaires'), L3('genau gleich', 'exactly the same', 'identiques'), L3('immer bei x = 0 geschnitten', 'always crossing at x = 0', 'toujours sécantes en x = 0')],
        L3('Gleich steil, aber verschoben – sie schneiden sich nie.', 'Equally steep but shifted – they never meet.', 'Même pente mais décalées – elles ne se coupent jamais.'))
    ]
  },
  {
    id: 'zelle', nr: 5, icon: 'cell',
    fach: L3('Biologie', 'Biology', 'Biologie'),
    title: L3('Die Zelle', 'The cell', 'La cellule'),
    desc: L3('Woraus Lebewesen bestehen: Tierzelle und Pflanzenzelle im Vergleich.',
      'What living things are made of: animal and plant cells compared.',
      'De quoi sont faits les êtres vivants : cellule animale et cellule végétale comparées.'),
    lessons: [
      {
        title: L3('Bausteine des Lebens', 'The building blocks of life', 'Les briques du vivant'),
        text: [
          L3('Alle Lebewesen bestehen aus Zellen. Bakterien bestehen nur aus einer einzigen Zelle, ein Mensch aus vielen Billionen Zellen.',
            'All living things are made of cells. Bacteria consist of just one cell, a human being of trillions of cells.',
            'Tous les êtres vivants sont faits de cellules. Une bactérie n’a qu’une seule cellule, un être humain en a des dizaines de milliers de milliards.'),
          L3('Die meisten Zellen sind so klein, dass man sie nur mit dem Mikroskop sehen kann. Viele sind etwa 0,01 bis 0,1 Millimeter groß.',
            'Most cells are so small that you can only see them with a microscope. Many are about 0.01 to 0.1 millimetres in size.',
            'La plupart des cellules sont si petites qu’on ne les voit qu’au microscope. Beaucoup mesurent environ 0,01 à 0,1 millimètre.',
            'Die meisten Zellen sind so klein, dass man sie nur mit dem Mikroskop sehen kann. Viele sind etwa ein Hundertstel bis ein Zehntel Millimeter groß.'),
          L3('Jede Zelle ist von einer Zellmembran umgeben. Innen befindet sich das Zellplasma mit kleinen Bestandteilen, den Zellorganellen.',
            'Every cell is surrounded by a cell membrane. Inside is the cytoplasm with small parts called organelles.',
            'Chaque cellule est entourée d’une membrane. À l’intérieur se trouve le cytoplasme avec de petits éléments : les organites.')
        ],
        points: [
          L3('Alle Lebewesen bestehen aus Zellen', 'All living things are made of cells', 'Tous les êtres vivants sont faits de cellules'),
          L3('Zellen sieht man meist nur mit dem Mikroskop', 'Cells are usually only visible under a microscope', 'On voit les cellules surtout au microscope'),
          L3('Die Zellmembran umgibt jede Zelle', 'The cell membrane surrounds every cell', 'La membrane entoure chaque cellule')
        ],
        quiz: [
          Q(L3('Woraus bestehen alle Lebewesen?', 'What are all living things made of?', 'De quoi sont faits tous les êtres vivants ?'),
            [L3('Aus Zellen', 'Cells', 'De cellules'), L3('Aus Kristallen', 'Crystals', 'De cristaux'), L3('Aus Muskeln', 'Muscles', 'De muscles'), L3('Aus Knochen', 'Bones', 'D’os')],
            L3('Die Zelle ist die kleinste Einheit des Lebens.', 'The cell is the smallest unit of life.', 'La cellule est la plus petite unité du vivant.')),
          Q(L3('Womit kann man die meisten Zellen sehen?', 'What do you need to see most cells?', 'Avec quoi peut-on voir la plupart des cellules ?'),
            [L3('Mit dem Mikroskop', 'A microscope', 'Un microscope'), L3('Mit bloßem Auge', 'The naked eye', 'À l’œil nu'), L3('Mit einem Fernrohr', 'A telescope', 'Une longue-vue'), L3('Mit einem Thermometer', 'A thermometer', 'Un thermomètre')],
            L3('Sie sind meist kleiner als 0,1 mm.', 'They are usually smaller than 0.1 mm.', 'Elles mesurent en général moins de 0,1 mm.')),
          Q(L3('Was umgibt jede Zelle?', 'What surrounds every cell?', 'Qu’est-ce qui entoure chaque cellule ?'),
            [L3('Die Zellmembran', 'The cell membrane', 'La membrane cellulaire'), L3('Die Zellwand', 'The cell wall', 'La paroi cellulaire'),
              L3('Ein Chloroplast', 'A chloroplast', 'Un chloroplaste'), L3('Die Vakuole', 'The vacuole', 'La vacuole')],
            L3('Eine Zellwand haben nicht alle Zellen – eine Membran schon.', 'Not every cell has a wall – but every cell has a membrane.', 'Toutes les cellules n’ont pas de paroi – mais toutes ont une membrane.'))
        ]
      },
      {
        title: L3('Die Tierzelle', 'The animal cell', 'La cellule animale'),
        text: [
          L3('Der Zellkern enthält die Erbinformation, die DNA. Er steuert die Vorgänge in der Zelle.',
            'The nucleus contains the genetic information, the DNA. It controls what happens in the cell.',
            'Le noyau contient l’information génétique, l’ADN. Il commande ce qui se passe dans la cellule.'),
          L3('Mitochondrien sind die „Kraftwerke“ der Zelle: Hier wird bei der Zellatmung Energie aus Nährstoffen gewonnen.',
            'Mitochondria are the “power stations” of the cell: here energy is released from nutrients during cellular respiration.',
            'Les mitochondries sont les « centrales électriques » de la cellule : c’est là que la respiration cellulaire tire l’énergie des nutriments.'),
          L3('Die Zellmembran lässt nur bestimmte Stoffe hinein und hinaus. Im Zellplasma laufen viele Stoffwechselvorgänge ab.',
            'The cell membrane only lets certain substances in and out. Many metabolic processes take place in the cytoplasm.',
            'La membrane ne laisse entrer et sortir que certaines substances. De nombreuses réactions du métabolisme ont lieu dans le cytoplasme.')
        ],
        points: [
          L3('Zellkern: Erbinformation, Steuerung', 'Nucleus: genetic information, control', 'Noyau : information génétique, commande'),
          L3('Mitochondrien: Energie durch Zellatmung', 'Mitochondria: energy from respiration', 'Mitochondries : énergie par la respiration'),
          L3('Zellmembran: kontrolliert den Stoffaustausch', 'Membrane: controls what goes in and out', 'Membrane : contrôle les échanges')
        ],
        quiz: [
          Q(L3('Wo liegt die Erbinformation (DNA) vor allem?', 'Where is most of the genetic information (DNA)?', 'Où se trouve surtout l’information génétique (ADN) ?'),
            [L3('Im Zellkern', 'In the nucleus', 'Dans le noyau'), L3('In der Zellmembran', 'In the cell membrane', 'Dans la membrane'), L3('In der Vakuole', 'In the vacuole', 'Dans la vacuole'), L3('In der Zellwand', 'In the cell wall', 'Dans la paroi')],
            L3('Der Zellkern ist die Steuerzentrale mit der DNA.', 'The nucleus is the control centre with the DNA.', 'Le noyau est le centre de commande qui contient l’ADN.')),
          Q(L3('Wofür sind Mitochondrien zuständig?', 'What do mitochondria do?', 'À quoi servent les mitochondries ?'),
            [L3('Für die Energiegewinnung', 'They release energy', 'À produire de l’énergie'), L3('Für die Photosynthese', 'Photosynthesis', 'À la photosynthèse'),
              L3('Für die Stabilität', 'They give support', 'À soutenir la cellule'), L3('Für die Fortbewegung', 'Movement', 'Au déplacement')],
            L3('Bei der Zellatmung wird dort Energie frei.', 'Energy is released there during respiration.', 'L’énergie y est libérée par la respiration.')),
          Q(L3('Was macht die Zellmembran?', 'What does the cell membrane do?', 'Que fait la membrane cellulaire ?'),
            [L3('Sie kontrolliert, welche Stoffe hinein und hinaus gelangen', 'It controls which substances get in and out', 'Elle contrôle les substances qui entrent et sortent'),
              L3('Sie betreibt Photosynthese', 'It carries out photosynthesis', 'Elle fait la photosynthèse'),
              L3('Sie speichert die Erbinformation', 'It stores the genetic information', 'Elle stocke l’information génétique'),
              L3('Sie ist ein harter Panzer', 'It is a hard shell', 'C’est une carapace dure')],
            L3('Sie ist eine dünne, wählerische Hülle.', 'It is a thin, selective boundary.', 'C’est une enveloppe fine et sélective.'))
        ]
      },
      {
        title: L3('Die Pflanzenzelle', 'The plant cell', 'La cellule végétale'),
        text: [
          L3('Pflanzenzellen haben ebenfalls Zellkern, Zellmembran, Zellplasma und Mitochondrien. Dazu kommen drei Bestandteile, die Tierzellen fehlen: Zellwand, Chloroplasten und eine große Vakuole.',
            'Plant cells also have a nucleus, a membrane, cytoplasm and mitochondria. In addition they have three parts that animal cells lack: a cell wall, chloroplasts and a large vacuole.',
            'Les cellules végétales ont aussi un noyau, une membrane, du cytoplasme et des mitochondries. Elles ont en plus trois éléments absents des cellules animales : une paroi, des chloroplastes et une grande vacuole.'),
          L3('Die Zellwand aus Cellulose gibt der Zelle eine feste Form. In den Chloroplasten findet die Photosynthese statt.',
            'The cell wall, made of cellulose, gives the cell a firm shape. Photosynthesis takes place in the chloroplasts.',
            'La paroi en cellulose donne à la cellule une forme rigide. La photosynthèse a lieu dans les chloroplastes.'),
          L3('Die Vakuole ist mit Zellsaft gefüllt. Sie speichert Stoffe und sorgt mit ihrem Druck dafür, dass die Pflanze straff bleibt.',
            'The vacuole is filled with cell sap. It stores substances and its pressure keeps the plant firm.',
            'La vacuole est remplie de suc cellulaire. Elle stocke des substances et, grâce à sa pression, la plante reste ferme.')
        ],
        points: [
          L3('Zusätzlich: Zellwand, Chloroplasten, Vakuole', 'Extra: cell wall, chloroplasts, vacuole', 'En plus : paroi, chloroplastes, vacuole'),
          L3('Zellwand aus Cellulose: feste Form', 'Cellulose wall: firm shape', 'Paroi en cellulose : forme rigide'),
          L3('Chloroplasten: Photosynthese', 'Chloroplasts: photosynthesis', 'Chloroplastes : photosynthèse')
        ],
        quiz: [
          Q(L3('Was hat eine Pflanzenzelle, eine Tierzelle aber nicht?', 'What does a plant cell have that an animal cell does not?', 'Qu’a une cellule végétale qu’une cellule animale n’a pas ?'),
            [L3('Chloroplasten', 'Chloroplasts', 'Des chloroplastes'), L3('Einen Zellkern', 'A nucleus', 'Un noyau'), L3('Eine Zellmembran', 'A cell membrane', 'Une membrane'), L3('Mitochondrien', 'Mitochondria', 'Des mitochondries')],
            L3('Kern, Membran und Mitochondrien haben beide.', 'Both have a nucleus, membrane and mitochondria.', 'Les deux ont un noyau, une membrane et des mitochondries.')),
          Q(L3('Woraus besteht die Zellwand der Pflanzen hauptsächlich?', 'What is the plant cell wall mainly made of?', 'De quoi est faite principalement la paroi des cellules végétales ?'),
            [L3('Aus Cellulose', 'Cellulose', 'De cellulose'), L3('Aus Fett', 'Fat', 'De graisse'), L3('Aus Kalk', 'Lime', 'De calcaire'), L3('Aus Eiweiß', 'Protein', 'De protéines')],
            L3('Cellulose ist ein fester Baustoff aus Zuckerbausteinen.', 'Cellulose is a strong material built from sugar units.', 'La cellulose est un matériau solide fait d’unités de sucre.')),
          Q(L3('Wozu dient die Vakuole?', 'What is the vacuole for?', 'À quoi sert la vacuole ?'),
            [L3('Sie speichert Zellsaft und hält die Zelle straff', 'It stores cell sap and keeps the cell firm', 'Elle stocke le suc cellulaire et garde la cellule ferme'),
              L3('Sie betreibt Photosynthese', 'It carries out photosynthesis', 'Elle fait la photosynthèse'),
              L3('Sie steuert die Zelle', 'It controls the cell', 'Elle commande la cellule'),
              L3('Sie ist das Kraftwerk der Zelle', 'It is the power station of the cell', 'C’est la centrale de la cellule')],
            L3('Fehlt Wasser, schrumpft die Vakuole und die Pflanze welkt.', 'Without water the vacuole shrinks and the plant wilts.', 'Sans eau, la vacuole rétrécit et la plante fane.'))
        ]
      }
    ],
    final: [
      Q(L3('Welches Organell haben Tier- und Pflanzenzellen beide?', 'Which organelle do both animal and plant cells have?', 'Quel organite ont à la fois les cellules animales et végétales ?'),
        [L3('Mitochondrien', 'Mitochondria', 'Les mitochondries'), L3('Chloroplasten', 'Chloroplasts', 'Les chloroplastes'), L3('Zellwand', 'Cell wall', 'La paroi'), L3('Große Vakuole', 'Large vacuole', 'La grande vacuole')],
        L3('Auch Pflanzen brauchen Zellatmung.', 'Plants need respiration too.', 'Les plantes ont aussi besoin de respirer.')),
      Q(L3('Warum sind Pflanzenzellen oft eckig?', 'Why are plant cells often angular?', 'Pourquoi les cellules végétales sont-elles souvent anguleuses ?'),
        [L3('Wegen der festen Zellwand', 'Because of the firm cell wall', 'À cause de la paroi rigide'), L3('Wegen des Zellkerns', 'Because of the nucleus', 'À cause du noyau'),
          L3('Wegen der Mitochondrien', 'Because of the mitochondria', 'À cause des mitochondries'), L3('Weil sie keine Membran haben', 'Because they have no membrane', 'Parce qu’elles n’ont pas de membrane')],
        L3('Die Zellwand gibt die Form vor.', 'The wall gives them their shape.', 'La paroi leur donne leur forme.')),
      Q(L3('Mit welchem Gerät wurden Zellen entdeckt?', 'Which instrument was used to discover cells?', 'Avec quel instrument a-t-on découvert les cellules ?'),
        [L3('Mit dem Mikroskop', 'The microscope', 'Le microscope'), L3('Mit dem Teleskop', 'The telescope', 'Le télescope'), L3('Mit dem Thermometer', 'The thermometer', 'Le thermomètre'), L3('Mit der Waage', 'The scales', 'La balance')],
        L3('Robert Hooke sah 1665 im Mikroskop kleine Kammern in Kork und nannte sie „cells“.', 'In 1665 Robert Hooke saw small chambers in cork under a microscope and called them “cells”.', 'En 1665, Robert Hooke vit au microscope de petites cavités dans du liège et les appela « cells ».')),
      Q(L3('Was enthält der Zellkern?', 'What does the nucleus contain?', 'Que contient le noyau ?'),
        [L3('Die Erbinformation (DNA)', 'The genetic information (DNA)', 'L’information génétique (ADN)'), L3('Zellsaft', 'Cell sap', 'Du suc cellulaire'), L3('Chlorophyll', 'Chlorophyll', 'De la chlorophylle'), L3('Cellulose', 'Cellulose', 'De la cellulose')],
        L3('Die DNA ist der Bauplan des Lebewesens.', 'DNA is the blueprint of the organism.', 'L’ADN est le plan de construction de l’être vivant.'))
    ]
  },
  {
    id: 'atom', nr: 6, icon: 'atom',
    fach: L3('Chemie', 'Chemistry', 'Chimie'),
    title: L3('Atombau und Periodensystem', 'Atoms and the periodic table', 'L’atome et le tableau périodique'),
    desc: L3('Protonen, Neutronen, Elektronen – und wie das Periodensystem geordnet ist.',
      'Protons, neutrons, electrons – and how the periodic table is organised.',
      'Protons, neutrons, électrons – et l’organisation du tableau périodique.'),
    lessons: [
      {
        title: L3('Aufbau eines Atoms', 'The structure of an atom', 'La structure d’un atome'),
        text: [
          L3('Ein Atom besteht aus einem winzigen Atomkern und der Atomhülle. Im Kern sitzen positiv geladene Protonen und meist auch Neutronen ohne Ladung. Nur der gewöhnliche Wasserstoff hat kein Neutron.',
            'An atom consists of a tiny nucleus and the electron shell. The nucleus contains positively charged protons and usually also neutrons, which have no charge. Only ordinary hydrogen has no neutron.',
            'Un atome est formé d’un minuscule noyau et d’un nuage d’électrons. Le noyau contient des protons de charge positive et, en général, des neutrons sans charge. Seul l’hydrogène ordinaire n’a pas de neutron.'),
          L3('In der Hülle bewegen sich die Elektronen. Sie sind negativ geladen und sehr viel leichter als Protonen und Neutronen.',
            'The electrons move in the shell. They are negatively charged and much lighter than protons and neutrons.',
            'Les électrons se déplacent autour du noyau. Ils ont une charge négative et sont beaucoup plus légers que les protons et les neutrons.'),
          L3('Ein Atom ist nach außen elektrisch neutral: Es hat genauso viele Elektronen wie Protonen.',
            'An atom is electrically neutral overall: it has exactly as many electrons as protons.',
            'Un atome est électriquement neutre : il a exactement autant d’électrons que de protons.')
        ],
        points: [
          L3('Kern: Protonen (+) und Neutronen (keine Ladung)', 'Nucleus: protons (+) and neutrons (no charge)', 'Noyau : protons (+) et neutrons (sans charge)'),
          L3('Hülle: Elektronen (−)', 'Shell: electrons (−)', 'Autour : électrons (−)'),
          L3('Neutrales Atom: Elektronen = Protonen', 'Neutral atom: electrons = protons', 'Atome neutre : électrons = protons')
        ],
        quiz: [
          Q(L3('Welche Ladung hat ein Proton?', 'What charge does a proton have?', 'Quelle est la charge d’un proton ?'),
            [L3('Positiv', 'Positive', 'Positive'), L3('Negativ', 'Negative', 'Négative'), L3('Keine', 'None', 'Aucune'), L3('Mal positiv, mal negativ', 'Sometimes positive, sometimes negative', 'Tantôt positive, tantôt négative')],
            L3('Protonen sind positiv, Elektronen negativ, Neutronen neutral.', 'Protons are positive, electrons negative, neutrons neutral.', 'Les protons sont positifs, les électrons négatifs, les neutrons neutres.')),
          Q(L3('Wo befinden sich die Elektronen?', 'Where are the electrons?', 'Où se trouvent les électrons ?'),
            [L3('In der Atomhülle', 'In the shell around the nucleus', 'Autour du noyau'), L3('Im Atomkern', 'In the nucleus', 'Dans le noyau'), L3('In den Neutronen', 'Inside the neutrons', 'Dans les neutrons'), L3('Nirgends', 'Nowhere', 'Nulle part')],
            L3('Der Kern enthält Protonen und Neutronen, die Hülle die Elektronen.', 'The nucleus holds protons and neutrons, the shell the electrons.', 'Le noyau contient protons et neutrons, les électrons sont autour.')),
          Q(L3('Ein neutrales Atom hat 8 Protonen. Wie viele Elektronen hat es?', 'A neutral atom has 8 protons. How many electrons does it have?', 'Un atome neutre a 8 protons. Combien a-t-il d’électrons ?'),
            [L3('8', '8', '8'), L3('16', '16', '16'), L3('4', '4', '4'), L3('0', '0', '0')],
            L3('Neutral heißt: gleich viele Elektronen wie Protonen.', 'Neutral means: as many electrons as protons.', 'Neutre signifie : autant d’électrons que de protons.'))
        ]
      },
      {
        title: L3('Das Periodensystem', 'The periodic table', 'Le tableau périodique'),
        text: [
          L3('Im Periodensystem sind alle chemischen Elemente nach ihrer Ordnungszahl sortiert. Die Ordnungszahl ist die Anzahl der Protonen im Kern.',
            'The periodic table lists all chemical elements in order of their atomic number. The atomic number is the number of protons in the nucleus.',
            'Le tableau périodique classe tous les éléments chimiques selon leur numéro atomique. Ce numéro est le nombre de protons du noyau.'),
          L3('Die waagerechten Zeilen heißen Perioden, die senkrechten Spalten Gruppen. Elemente derselben Hauptgruppe haben ähnliche chemische Eigenschaften.',
            'The horizontal rows are called periods, the vertical columns groups. Elements in the same main group have similar chemical properties.',
            'Les lignes horizontales s’appellent des périodes, les colonnes des groupes. Les éléments d’un même groupe ont des propriétés chimiques semblables.'),
          L3('Beispiel: Kohlenstoff hat die Ordnungszahl 6. Er hat also 6 Protonen und als neutrales Atom auch 6 Elektronen.',
            'Example: carbon has the atomic number 6. So it has 6 protons and, as a neutral atom, also 6 electrons.',
            'Exemple : le carbone a le numéro atomique 6. Il a donc 6 protons et, comme atome neutre, aussi 6 électrons.')
        ],
        points: [
          L3('Ordnungszahl = Anzahl der Protonen', 'Atomic number = number of protons', 'Numéro atomique = nombre de protons'),
          L3('Zeilen = Perioden, Spalten = Gruppen', 'Rows = periods, columns = groups', 'Lignes = périodes, colonnes = groupes'),
          L3('Gleiche Hauptgruppe → ähnliche Eigenschaften', 'Same main group → similar properties', 'Même groupe → propriétés semblables')
        ],
        quiz: [
          Q(L3('Was gibt die Ordnungszahl an?', 'What does the atomic number tell you?', 'Qu’indique le numéro atomique ?'),
            [L3('Die Anzahl der Protonen', 'The number of protons', 'Le nombre de protons'), L3('Die Anzahl der Neutronen', 'The number of neutrons', 'Le nombre de neutrons'),
              L3('Die Masse in Gramm', 'The mass in grams', 'La masse en grammes'), L3('Wie viele Atome es gibt', 'How many atoms exist', 'Combien d’atomes existent')],
            L3('Die Protonenzahl bestimmt, um welches Element es sich handelt.', 'The number of protons decides which element it is.', 'Le nombre de protons détermine de quel élément il s’agit.')),
          Q(L3('Wie heißen die senkrechten Spalten im Periodensystem?', 'What are the vertical columns of the periodic table called?', 'Comment s’appellent les colonnes du tableau périodique ?'),
            [L3('Gruppen', 'Groups', 'Des groupes'), L3('Perioden', 'Periods', 'Des périodes'), L3('Schichten', 'Layers', 'Des couches'), L3('Klassen', 'Classes', 'Des classes')],
            L3('Zeilen sind Perioden, Spalten sind Gruppen.', 'Rows are periods, columns are groups.', 'Les lignes sont des périodes, les colonnes des groupes.')),
          Q(L3('Kohlenstoff hat die Ordnungszahl 6. Wie viele Elektronen hat ein neutrales Kohlenstoffatom?', 'Carbon has atomic number 6. How many electrons does a neutral carbon atom have?', 'Le carbone a le numéro atomique 6. Combien d’électrons a un atome de carbone neutre ?'),
            [L3('6', '6', '6'), L3('12', '12', '12'), L3('3', '3', '3'), L3('0', '0', '0')],
            L3('6 Protonen, also 6 Elektronen.', '6 protons, so 6 electrons.', '6 protons, donc 6 électrons.'))
        ]
      },
      {
        title: L3('Elektronen auf Schalen', 'Electrons in shells', 'Les électrons sur des couches'),
        text: [
          L3('Im Schalenmodell sind die Elektronen auf Schalen um den Kern verteilt. Die erste Schale fasst höchstens 2 Elektronen, die zweite höchstens 8.',
            'In the shell model the electrons are arranged in shells around the nucleus. The first shell holds at most 2 electrons, the second at most 8.',
            'Dans le modèle en couches, les électrons sont répartis sur des couches autour du noyau. La première couche contient au plus 2 électrons, la deuxième au plus 8.'),
          L3('Die Elektronen auf der äußersten Schale heißen Valenzelektronen. Bei den Hauptgruppenelementen entspricht ihre Anzahl der Nummer der Hauptgruppe – nur Helium ist eine Ausnahme.',
            'The electrons in the outermost shell are called valence electrons. For main-group elements their number equals the number of the main group – helium is the only exception.',
            'Les électrons de la couche externe s’appellent électrons de valence. Pour les éléments des groupes principaux, leur nombre correspond au numéro du groupe – seul l’hélium fait exception.'),
          L3('Beispiel Natrium mit der Ordnungszahl 11: 2 Elektronen auf der ersten, 8 auf der zweiten und 1 auf der dritten Schale. Natrium steht in der I. Hauptgruppe.',
            'Example: sodium, atomic number 11: 2 electrons in the first shell, 8 in the second and 1 in the third. Sodium is in main group I.',
            'Exemple : le sodium, numéro atomique 11 : 2 électrons sur la première couche, 8 sur la deuxième et 1 sur la troisième. Le sodium est dans le groupe I.',
            'Ein Beispiel ist Natrium mit der Ordnungszahl 11: 2 Elektronen auf der ersten, 8 auf der zweiten und 1 auf der dritten Schale. Natrium steht in der ersten Hauptgruppe.')
        ],
        points: [
          L3('1. Schale: max. 2, 2. Schale: max. 8', '1st shell: max. 2, 2nd shell: max. 8', '1re couche : max. 2, 2e couche : max. 8'),
          L3('Valenzelektronen = Elektronen der äußersten Schale', 'Valence electrons = electrons in the outer shell', 'Électrons de valence = électrons de la couche externe'),
          L3('Hauptgruppennummer = Zahl der Valenzelektronen', 'Main group number = number of valence electrons', 'Numéro du groupe = nombre d’électrons de valence')
        ],
        quiz: [
          Q(L3('Wie viele Elektronen passen höchstens auf die erste Schale?', 'How many electrons fit in the first shell at most?', 'Combien d’électrons au maximum sur la première couche ?'),
            [L3('2', '2', '2'), L3('8', '8', '8'), L3('18', '18', '18'), L3('1', '1', '1')],
            L3('Erste Schale: höchstens 2.', 'First shell: at most 2.', 'Première couche : au plus 2.')),
          Q(L3('Natrium hat 11 Elektronen. Wie viele sind auf der äußersten Schale?', 'Sodium has 11 electrons. How many are in the outer shell?', 'Le sodium a 11 électrons. Combien sont sur la couche externe ?'),
            [L3('1', '1', '1'), L3('3', '3', '3'), L3('8', '8', '8'), L3('11', '11', '11')],
            L3('2 + 8 + 1 = 11 – außen bleibt 1.', '2 + 8 + 1 = 11 – 1 is left on the outside.', '2 + 8 + 1 = 11 – il en reste 1 à l’extérieur.')),
          Q(L3('Was sind Valenzelektronen?', 'What are valence electrons?', 'Que sont les électrons de valence ?'),
            [L3('Elektronen auf der äußersten Schale', 'Electrons in the outermost shell', 'Les électrons de la couche externe'), L3('Elektronen im Kern', 'Electrons in the nucleus', 'Des électrons dans le noyau'),
              L3('Alle Protonen eines Atoms', 'All protons of an atom', 'Tous les protons d’un atome'), L3('Neutronen in der Hülle', 'Neutrons in the shell', 'Des neutrons autour du noyau')],
            L3('Sie bestimmen, wie ein Element reagiert.', 'They decide how an element reacts.', 'Ils déterminent comment un élément réagit.'))
        ]
      }
    ],
    final: [
      Q(L3('Welche Teilchen haben keine Ladung?', 'Which particles have no charge?', 'Quelles particules n’ont pas de charge ?'),
        [L3('Neutronen', 'Neutrons', 'Les neutrons'), L3('Protonen', 'Protons', 'Les protons'), L3('Elektronen', 'Electrons', 'Les électrons'), L3('Ionen', 'Ions', 'Les ions')],
        L3('„Neutron“ kommt von neutral.', '“Neutron” comes from neutral.', '« Neutron » vient de neutre.')),
      Q(L3('Sauerstoff hat die Ordnungszahl 8. Wie sind seine Elektronen verteilt?', 'Oxygen has atomic number 8. How are its electrons arranged?', 'L’oxygène a le numéro atomique 8. Comment ses électrons sont-ils répartis ?'),
        [L3('2 und 6', '2 and 6', '2 et 6'), L3('8 und 0', '8 and 0', '8 et 0'), L3('4 und 4', '4 and 4', '4 et 4'), L3('2, 2 und 4', '2, 2 and 4', '2, 2 et 4')],
        L3('Erste Schale 2, der Rest (6) auf der zweiten.', 'First shell 2, the other 6 in the second.', 'Première couche 2, les 6 autres sur la deuxième.')),
      Q(L3('Welche Elemente haben ähnliche Eigenschaften?', 'Which elements have similar properties?', 'Quels éléments ont des propriétés semblables ?'),
        [L3('Elemente derselben Hauptgruppe', 'Elements in the same main group', 'Les éléments d’un même groupe'), L3('Elemente mit gleichem Anfangsbuchstaben', 'Elements with the same first letter', 'Les éléments qui commencent par la même lettre'),
          L3('Elemente, die gleich viel wiegen', 'Elements that weigh the same', 'Les éléments qui ont la même masse'), L3('Elemente, die zufällig nebeneinander erfunden wurden', 'Elements discovered in the same year', 'Les éléments découverts la même année')],
        L3('Gleiche Zahl an Valenzelektronen → ähnliches Verhalten.', 'Same number of valence electrons → similar behaviour.', 'Même nombre d’électrons de valence → comportement semblable.')),
      Q(L3('Chlor steht in der VII. Hauptgruppe. Wie viele Valenzelektronen hat es?', 'Chlorine is in main group VII. How many valence electrons does it have?', 'Le chlore est dans le groupe VII. Combien a-t-il d’électrons de valence ?'),
        [L3('7', '7', '7'), L3('1', '1', '1'), L3('17', '17', '17'), L3('8', '8', '8')],
        L3('Hauptgruppe VII → 7 Valenzelektronen.', 'Main group VII → 7 valence electrons.', 'Groupe VII → 7 électrons de valence.'))
    ]
  },
  {
    id: 'strom', nr: 7, icon: 'bolt',
    fach: L3('Physik', 'Physics', 'Physique'),
    title: L3('Stromkreis und ohmsches Gesetz', 'Circuits and Ohm’s law', 'Le circuit électrique et la loi d’Ohm'),
    desc: L3('Spannung, Stromstärke und Widerstand – und wie sie zusammenhängen.',
      'Voltage, current and resistance – and how they are connected.',
      'Tension, intensité et résistance – et le lien entre elles.'),
    lessons: [
      {
        title: L3('Der Stromkreis', 'The circuit', 'Le circuit'),
        text: [
          L3('Strom fließt nur in einem geschlossenen Stromkreis. Dafür braucht man eine Spannungsquelle wie eine Batterie, Leitungen und einen Verbraucher wie eine Lampe.',
            'Current only flows in a closed circuit. You need a voltage source such as a battery, wires and a component such as a lamp.',
            'Le courant ne circule que dans un circuit fermé. Il faut une source de tension comme une pile, des fils et un récepteur comme une lampe.'),
          L3('Elektrischer Strom ist bewegte elektrische Ladung. In Metalldrähten bewegen sich Elektronen.',
            'Electric current is moving electric charge. In metal wires, electrons move.',
            'Le courant électrique est un déplacement de charges électriques. Dans les fils métalliques, ce sont des électrons qui se déplacent.'),
          L3('Mit einem Schalter kann man den Stromkreis öffnen und schließen. Ist er offen, fließt kein Strom.',
            'A switch opens and closes the circuit. When it is open, no current flows.',
            'Un interrupteur ouvre et ferme le circuit. Quand il est ouvert, le courant ne passe pas.')
        ],
        points: [
          L3('Strom fließt nur im geschlossenen Stromkreis', 'Current only flows in a closed circuit', 'Le courant ne passe que dans un circuit fermé'),
          L3('Strom = bewegte Ladung (in Metallen: Elektronen)', 'Current = moving charge (in metals: electrons)', 'Courant = charges en mouvement (dans les métaux : électrons)'),
          L3('Schalter offen → kein Strom', 'Switch open → no current', 'Interrupteur ouvert → pas de courant')
        ],
        quiz: [
          Q(L3('Wann fließt Strom?', 'When does current flow?', 'Quand le courant circule-t-il ?'),
            [L3('Nur im geschlossenen Stromkreis', 'Only in a closed circuit', 'Seulement dans un circuit fermé'), L3('Auch im offenen Stromkreis', 'In an open circuit too', 'Aussi dans un circuit ouvert'),
              L3('Nur bei Tageslicht', 'Only in daylight', 'Seulement à la lumière du jour'), L3('Nur ohne Verbraucher', 'Only without a component', 'Seulement sans récepteur')],
            L3('Die Ladung braucht einen geschlossenen Weg.', 'The charge needs a closed path.', 'Les charges ont besoin d’un chemin fermé.')),
          Q(L3('Was bewegt sich in einem Metalldraht, wenn Strom fließt?', 'What moves in a metal wire when current flows?', 'Qu’est-ce qui se déplace dans un fil métallique quand le courant passe ?'),
            [L3('Elektronen', 'Electrons', 'Des électrons'), L3('Protonen', 'Protons', 'Des protons'), L3('Neutronen', 'Neutrons', 'Des neutrons'), L3('Ganze Atomkerne', 'Whole nuclei', 'Des noyaux entiers')],
            L3('In Metallen sind Elektronen frei beweglich.', 'In metals, electrons can move freely.', 'Dans les métaux, les électrons sont libres de se déplacer.')),
          Q(L3('Was passiert, wenn man den Schalter öffnet?', 'What happens when you open the switch?', 'Que se passe-t-il quand on ouvre l’interrupteur ?'),
            [L3('Der Strom hört auf zu fließen', 'The current stops', 'Le courant s’arrête'), L3('Der Strom wird stärker', 'The current gets stronger', 'Le courant devient plus fort'),
              L3('Die Batterie lädt sich auf', 'The battery charges up', 'La pile se recharge'), L3('Gar nichts', 'Nothing at all', 'Rien du tout')],
            L3('Der Stromkreis ist unterbrochen.', 'The circuit is broken.', 'Le circuit est interrompu.'))
        ]
      },
      {
        title: L3('Spannung, Stromstärke, Widerstand', 'Voltage, current, resistance', 'Tension, intensité, résistance'),
        text: [
          L3('Die Spannung U treibt den Strom an. Man misst sie in Volt (V). Eine normale Batterie hat 1,5 V.',
            'The voltage U drives the current. It is measured in volts (V). A normal battery has 1.5 V.',
            'La tension U met le courant en mouvement. On la mesure en volts (V). Une pile ordinaire a 1,5 V.',
            'Die Spannung, Formelzeichen U, treibt den Strom an. Man misst sie in Volt. Eine normale Batterie hat 1 Komma 5 Volt.'),
          L3('Die Stromstärke I gibt an, wie viel Ladung pro Sekunde fließt. Man misst sie in Ampere (A).',
            'The current I tells you how much charge flows per second. It is measured in amperes (A).',
            'L’intensité I indique quelle quantité de charge passe par seconde. On la mesure en ampères (A).',
            'Die Stromstärke, Formelzeichen I, gibt an, wie viel Ladung pro Sekunde fließt. Man misst sie in Ampere.'),
          L3('Der Widerstand R gibt an, wie stark ein Bauteil den Strom hemmt. Man misst ihn in Ohm (Ω).',
            'The resistance R tells you how strongly a component opposes the current. It is measured in ohms (Ω).',
            'La résistance R indique à quel point un composant freine le courant. On la mesure en ohms (Ω).',
            'Der Widerstand, Formelzeichen R, gibt an, wie stark ein Bauteil den Strom hemmt. Man misst ihn in Ohm.')
        ],
        points: [
          L3('Spannung U in Volt (V)', 'Voltage U in volts (V)', 'Tension U en volts (V)'),
          L3('Stromstärke I in Ampere (A)', 'Current I in amperes (A)', 'Intensité I en ampères (A)'),
          L3('Widerstand R in Ohm (Ω)', 'Resistance R in ohms (Ω)', 'Résistance R en ohms (Ω)')
        ],
        quiz: [
          Q(L3('In welcher Einheit misst man die Stromstärke?', 'What is the unit of current?', 'Quelle est l’unité de l’intensité ?'),
            [L3('Ampere', 'Ampere', 'L’ampère'), L3('Volt', 'Volt', 'Le volt'), L3('Ohm', 'Ohm', 'L’ohm'), L3('Kilogramm', 'Kilogram', 'Le kilogramme')],
            L3('I in Ampere (A).', 'I in amperes (A).', 'I en ampères (A).')),
          Q(L3('Was treibt den Strom an?', 'What drives the current?', 'Qu’est-ce qui met le courant en mouvement ?'),
            [L3('Die Spannung', 'The voltage', 'La tension'), L3('Der Widerstand', 'The resistance', 'La résistance'), L3('Die Farbe des Kabels', 'The colour of the wire', 'La couleur du fil'), L3('Die Länge des Schalters', 'The length of the switch', 'La longueur de l’interrupteur')],
            L3('Ohne Spannung fließt kein Strom.', 'Without voltage there is no current.', 'Sans tension, pas de courant.')),
          Q(L3('In welcher Einheit misst man den Widerstand?', 'What is the unit of resistance?', 'Quelle est l’unité de la résistance ?'),
            [L3('Ohm', 'Ohm', 'L’ohm'), L3('Ampere', 'Ampere', 'L’ampère'), L3('Volt', 'Volt', 'Le volt'), L3('Meter', 'Metre', 'Le mètre')],
            L3('R in Ohm (Ω).', 'R in ohms (Ω).', 'R en ohms (Ω).'))
        ]
      },
      {
        title: L3('Das ohmsche Gesetz', 'Ohm’s law', 'La loi d’Ohm'),
        text: [
          L3('Für viele Leiter gilt bei gleichbleibender Temperatur: U = R · I. Die Spannung ist gleich Widerstand mal Stromstärke.',
            'For many conductors at constant temperature: U = R · I. Voltage equals resistance times current.',
            'Pour beaucoup de conducteurs, à température constante : U = R · I. La tension est égale à la résistance multipliée par l’intensité.',
            'Für viele Leiter gilt bei gleichbleibender Temperatur: U gleich R mal I. Die Spannung ist gleich Widerstand mal Stromstärke.'),
          L3('Umgestellt gilt: I = U : R und R = U : I. Beispiel: 12 V an einem Widerstand von 4 Ω ergeben I = 12 : 4 = 3 A.',
            'Rearranged: I = U ÷ R and R = U ÷ I. Example: 12 V across a 4 Ω resistor gives I = 12 ÷ 4 = 3 A.',
            'En transformant : I = U : R et R = U : I. Exemple : 12 V aux bornes d’une résistance de 4 Ω donnent I = 12 : 4 = 3 A.',
            'Umgestellt gilt: I gleich U geteilt durch R, und R gleich U geteilt durch I. Ein Beispiel: 12 Volt an einem Widerstand von 4 Ohm ergeben I gleich 12 geteilt durch 4, also 3 Ampere.'),
          L3('Doppelte Spannung bei gleichem Widerstand bedeutet doppelte Stromstärke. Ein größerer Widerstand bei gleicher Spannung bedeutet weniger Strom.',
            'Double the voltage with the same resistance means double the current. A bigger resistance with the same voltage means less current.',
            'Une tension double avec la même résistance donne une intensité double. Une résistance plus grande avec la même tension donne moins de courant.')
        ],
        points: [
          L3('U = R · I', 'U = R · I', 'U = R · I'),
          L3('I = U : R und R = U : I', 'I = U ÷ R and R = U ÷ I', 'I = U : R et R = U : I'),
          L3('Doppelte Spannung → doppelte Stromstärke', 'Double voltage → double current', 'Tension double → intensité double')
        ],
        quiz: [
          Q(L3('6 V liegen an einem Widerstand von 2 Ω. Wie groß ist I?', '6 V across a 2 Ω resistor. What is I?', '6 V aux bornes d’une résistance de 2 Ω. Combien vaut I ?'),
            [L3('3 A', '3 A', '3 A'), L3('12 A', '12 A', '12 A'), L3('8 A', '8 A', '8 A'), L3('4 A', '4 A', '4 A')],
            L3('I = U : R = 6 : 2 = 3.', 'I = U ÷ R = 6 ÷ 2 = 3.', 'I = U : R = 6 : 2 = 3.')),
          Q(L3('Ein Gerät an 230 V nimmt 2 A auf. Wie groß ist sein Widerstand?', 'A device on 230 V draws 2 A. What is its resistance?', 'Un appareil sous 230 V consomme 2 A. Quelle est sa résistance ?'),
            [L3('115 Ω', '115 Ω', '115 Ω'), L3('460 Ω', '460 Ω', '460 Ω'), L3('232 Ω', '232 Ω', '232 Ω'), L3('228 Ω', '228 Ω', '228 Ω')],
            L3('R = U : I = 230 : 2 = 115.', 'R = U ÷ I = 230 ÷ 2 = 115.', 'R = U : I = 230 : 2 = 115.')),
          Q(L3('Der Widerstand wird größer, die Spannung bleibt gleich. Was passiert mit der Stromstärke?', 'The resistance increases, the voltage stays the same. What happens to the current?', 'La résistance augmente, la tension reste la même. Que devient l’intensité ?'),
            [L3('Sie wird kleiner', 'It decreases', 'Elle diminue'), L3('Sie wird größer', 'It increases', 'Elle augmente'), L3('Sie bleibt gleich', 'It stays the same', 'Elle reste la même'), L3('Sie wird negativ', 'It becomes negative', 'Elle devient négative')],
            L3('I = U : R – wird R größer, wird I kleiner.', 'I = U ÷ R – a bigger R gives a smaller I.', 'I = U : R – si R augmente, I diminue.'))
        ]
      }
    ],
    final: [
      Q(L3('Wie lautet das ohmsche Gesetz?', 'What is Ohm’s law?', 'Comment s’écrit la loi d’Ohm ?'),
        [L3('U = R · I', 'U = R · I', 'U = R · I'), L3('U = R + I', 'U = R + I', 'U = R + I'), L3('I = R · U', 'I = R · U', 'I = R · U'), L3('R = U · I', 'R = U · I', 'R = U · I')],
        L3('Spannung = Widerstand mal Stromstärke.', 'Voltage = resistance times current.', 'Tension = résistance fois intensité.')),
      Q(L3('9 V und 0,5 A. Wie groß ist der Widerstand?', '9 V and 0.5 A. What is the resistance?', '9 V et 0,5 A. Quelle est la résistance ?'),
        [L3('18 Ω', '18 Ω', '18 Ω'), L3('4,5 Ω', '4.5 Ω', '4,5 Ω'), L3('9,5 Ω', '9.5 Ω', '9,5 Ω'), L3('45 Ω', '45 Ω', '45 Ω')],
        L3('R = 9 : 0,5 = 18.', 'R = 9 ÷ 0.5 = 18.', 'R = 9 : 0,5 = 18.')),
      Q(L3('Mit welchem Messgerät misst man die Spannung?', 'Which instrument measures voltage?', 'Avec quel appareil mesure-t-on la tension ?'),
        [L3('Mit einem Voltmeter', 'A voltmeter', 'Un voltmètre'), L3('Mit einem Amperemeter', 'An ammeter', 'Un ampèremètre'), L3('Mit einem Thermometer', 'A thermometer', 'Un thermomètre'), L3('Mit einem Tachometer', 'A speedometer', 'Un compteur de vitesse')],
        L3('Volt → Voltmeter, Ampere → Amperemeter.', 'Volts → voltmeter, amperes → ammeter.', 'Volts → voltmètre, ampères → ampèremètre.')),
      Q(L3('Was gehört mindestens zu einem Stromkreis?', 'What does a circuit need at least?', 'De quoi un circuit a-t-il besoin au minimum ?'),
        [L3('Spannungsquelle, Leitungen und Verbraucher', 'A voltage source, wires and a component', 'Une source de tension, des fils et un récepteur'), L3('Nur eine Lampe', 'Only a lamp', 'Seulement une lampe'),
          L3('Nur eine Batterie', 'Only a battery', 'Seulement une pile'), L3('Ein Schalter ohne Leitungen', 'A switch without wires', 'Un interrupteur sans fils')],
        L3('Erst alle Teile zusammen ergeben einen geschlossenen Kreis.', 'Only all parts together make a closed circuit.', 'C’est l’ensemble des éléments qui forme un circuit fermé.'))
    ],
    rechnen: [
      E(L3('An einem Widerstand von 20 Ω liegt eine Spannung von 10 V. Wie groß ist die Stromstärke in A?', 'A voltage of 10 V is applied to a 20 Ω resistor. What is the current in A?', 'Une tension de 10 V est appliquée à une résistance de 20 Ω. Quelle est l’intensité en A ?'), ['0,5', '.5'],
        L3('I = U : R = 10 V : 20 Ω = 0,5 A.', 'I = U ÷ R = 10 V ÷ 20 Ω = 0.5 A.', 'I = U : R = 10 V : 20 Ω = 0,5 A.')),
      E(L3('Durch eine Lampe fließen 2 A bei 6 V. Wie groß ist ihr Widerstand in Ω?', 'A lamp draws 2 A at 6 V. What is its resistance in Ω?', 'Une lampe est traversée par 2 A sous 6 V. Quelle est sa résistance en Ω ?'), ['3'],
        L3('R = U : I = 6 V : 2 A = 3 Ω.', 'R = U ÷ I = 6 V ÷ 2 A = 3 Ω.', 'R = U : I = 6 V : 2 A = 3 Ω.'))
    ]
  },
  {
    id: 'revolution', nr: 8, icon: 'flag',
    fach: L3('Geschichte', 'History', 'Histoire'),
    title: L3('Die Französische Revolution', 'The French Revolution', 'La Révolution française'),
    desc: L3('Von der absoluten Monarchie über 1789 bis zu Napoleon.',
      'From absolute monarchy through 1789 to Napoleon.',
      'De la monarchie absolue à Napoléon, en passant par 1789.'),
    lessons: [
      {
        title: L3('Frankreich vor 1789', 'France before 1789', 'La France avant 1789'),
        text: [
          L3('Vor der Revolution war Frankreich eine absolute Monarchie. König Ludwig XVI. hatte fast unbegrenzte Macht.',
            'Before the Revolution, France was an absolute monarchy. King Louis XVI had almost unlimited power.',
            'Avant la Révolution, la France était une monarchie absolue. Le roi Louis XVI avait un pouvoir presque illimité.',
            'Vor der Revolution war Frankreich eine absolute Monarchie. König Ludwig der Sechzehnte hatte fast unbegrenzte Macht.'),
          L3('Die Gesellschaft war in drei Stände geteilt: der Klerus als Erster Stand, der Adel als Zweiter Stand und der Dritte Stand mit etwa 98 % der Bevölkerung.',
            'Society was divided into three estates: the clergy as the First Estate, the nobility as the Second Estate and the Third Estate with about 98 % of the population.',
            'La société était divisée en trois ordres : le clergé (premier ordre), la noblesse (deuxième ordre) et le tiers état, environ 98 % de la population.',
            'Die Gesellschaft war in drei Stände geteilt: der Klerus als Erster Stand, der Adel als Zweiter Stand und der Dritte Stand mit etwa 98 Prozent der Bevölkerung.'),
          L3('Der Dritte Stand trug fast die ganze Steuerlast, während Klerus und Adel große Vorrechte hatten. Dazu kamen hohe Staatsschulden und teures Brot.',
            'The Third Estate bore almost the whole tax burden, while the clergy and nobility had great privileges. On top of that came huge state debts and expensive bread.',
            'Le tiers état supportait presque tous les impôts, tandis que le clergé et la noblesse avaient de grands privilèges. S’y ajoutaient une énorme dette de l’État et le pain cher.')
        ],
        points: [
          L3('Absolute Monarchie unter Ludwig XVI.', 'Absolute monarchy under Louis XVI', 'Monarchie absolue sous Louis XVI'),
          L3('Drei Stände: Klerus, Adel, Dritter Stand', 'Three estates: clergy, nobility, Third Estate', 'Trois ordres : clergé, noblesse, tiers état'),
          L3('Dritter Stand: ca. 98 %, trug die Steuern', 'Third Estate: about 98 %, paid the taxes', 'Tiers état : environ 98 %, payait les impôts')
        ],
        quiz: [
          Q(L3('Wer war 1789 König von Frankreich?', 'Who was King of France in 1789?', 'Qui était roi de France en 1789 ?'),
            [L3('Ludwig XVI.', 'Louis XVI', 'Louis XVI'), L3('Ludwig XIV.', 'Louis XIV', 'Louis XIV'), L3('Napoleon Bonaparte', 'Napoleon Bonaparte', 'Napoléon Bonaparte'), L3('Karl der Große', 'Charlemagne', 'Charlemagne')],
            L3('Ludwig XIV. war der „Sonnenkönig“ und starb schon 1715.', 'Louis XIV was the “Sun King” and died in 1715.', 'Louis XIV, le « Roi-Soleil », était mort en 1715.')),
          Q(L3('Welcher Stand war der größte?', 'Which estate was the largest?', 'Quel ordre était le plus nombreux ?'),
            [L3('Der Dritte Stand', 'The Third Estate', 'Le tiers état'), L3('Der Klerus', 'The clergy', 'Le clergé'), L3('Der Adel', 'The nobility', 'La noblesse'), L3('Alle waren gleich groß', 'All were the same size', 'Ils étaient tous égaux')],
            L3('Etwa 98 % gehörten zum Dritten Stand.', 'About 98 % belonged to the Third Estate.', 'Environ 98 % appartenaient au tiers état.')),
          Q(L3('Wer trug fast alle Steuern?', 'Who paid almost all the taxes?', 'Qui payait presque tous les impôts ?'),
            [L3('Der Dritte Stand', 'The Third Estate', 'Le tiers état'), L3('Der Adel', 'The nobility', 'La noblesse'), L3('Der Klerus', 'The clergy', 'Le clergé'), L3('Der König', 'The king', 'Le roi')],
            L3('Klerus und Adel waren weitgehend von Steuern befreit.', 'The clergy and nobility were largely exempt from taxes.', 'Le clergé et la noblesse étaient en grande partie exemptés d’impôts.'))
        ]
      },
      {
        title: L3('1789 – die Revolution beginnt', '1789 – the Revolution begins', '1789 – la Révolution commence'),
        text: [
          L3('Im Mai 1789 trafen sich die Generalstände in Versailles. Am 17. Juni erklärten sich die Vertreter des Dritten Standes zur Nationalversammlung.',
            'In May 1789 the Estates-General met in Versailles. On 17 June the representatives of the Third Estate declared themselves the National Assembly.',
            'En mai 1789, les états généraux se réunirent à Versailles. Le 17 juin, les députés du tiers état se proclamèrent Assemblée nationale.',
            'Im Mai 1789 trafen sich die Generalstände in Versailles. Am siebzehnten Juni erklärten sich die Vertreter des Dritten Standes zur Nationalversammlung.'),
          L3('Am 14. Juli 1789 stürmten Pariser Bürger die Bastille, ein Gefängnis und Symbol der Königsmacht. Der 14. Juli ist heute der französische Nationalfeiertag.',
            'On 14 July 1789 the people of Paris stormed the Bastille, a prison and a symbol of royal power. 14 July is France’s national holiday today.',
            'Le 14 juillet 1789, les Parisiens prirent la Bastille, une prison et un symbole du pouvoir royal. Le 14 juillet est aujourd’hui la fête nationale française.',
            'Am vierzehnten Juli 1789 stürmten Pariser Bürger die Bastille, ein Gefängnis und Symbol der Königsmacht. Der vierzehnte Juli ist heute der französische Nationalfeiertag.'),
          L3('Am 26. August 1789 beschloss die Nationalversammlung die Erklärung der Menschen- und Bürgerrechte. Darin heißt es: Die Menschen sind frei und gleich an Rechten geboren.',
            'On 26 August 1789 the National Assembly adopted the Declaration of the Rights of Man and of the Citizen. It says: men are born free and equal in rights.',
            'Le 26 août 1789, l’Assemblée nationale adopta la Déclaration des droits de l’homme et du citoyen : « Les hommes naissent et demeurent libres et égaux en droits. »',
            'Am sechsundzwanzigsten August 1789 beschloss die Nationalversammlung die Erklärung der Menschen- und Bürgerrechte. Darin heißt es: Die Menschen sind frei und gleich an Rechten geboren.')
        ],
        points: [
          L3('17. Juni 1789: Nationalversammlung', '17 June 1789: National Assembly', '17 juin 1789 : Assemblée nationale'),
          L3('14. Juli 1789: Sturm auf die Bastille', '14 July 1789: storming of the Bastille', '14 juillet 1789 : prise de la Bastille'),
          L3('26. August 1789: Menschen- und Bürgerrechte', '26 August 1789: Rights of Man', '26 août 1789 : Droits de l’homme')
        ],
        quiz: [
          Q(L3('Wann wurde die Bastille gestürmt?', 'When was the Bastille stormed?', 'Quand la Bastille a-t-elle été prise ?'),
            [L3('Am 14. Juli 1789', 'On 14 July 1789', 'Le 14 juillet 1789'), L3('Am 1. Mai 1789', 'On 1 May 1789', 'Le 1er mai 1789'), L3('Am 14. Juli 1799', 'On 14 July 1799', 'Le 14 juillet 1799'), L3('Am 4. Juli 1776', 'On 4 July 1776', 'Le 4 juillet 1776')],
            L3('Der 4. Juli 1776 ist die Unabhängigkeitserklärung der USA.', '4 July 1776 is the US Declaration of Independence.', 'Le 4 juillet 1776 est la Déclaration d’indépendance des États-Unis.')),
          Q(L3('Was beschloss die Nationalversammlung im August 1789?', 'What did the National Assembly adopt in August 1789?', 'Qu’a adopté l’Assemblée nationale en août 1789 ?'),
            [L3('Die Erklärung der Menschen- und Bürgerrechte', 'The Declaration of the Rights of Man and of the Citizen', 'La Déclaration des droits de l’homme et du citoyen'),
              L3('Die Hinrichtung des Königs', 'The execution of the king', 'L’exécution du roi'),
              L3('Die Kaiserkrönung Napoleons', 'Napoleon’s coronation as emperor', 'Le sacre de Napoléon'),
              L3('Die Abschaffung der Republik', 'The abolition of the republic', 'L’abolition de la République')],
            L3('Die Hinrichtung des Königs folgte erst 1793.', 'The king was not executed until 1793.', 'Le roi ne fut exécuté qu’en 1793.')),
          Q(L3('Wer erklärte sich 1789 zur Nationalversammlung?', 'Who declared themselves the National Assembly in 1789?', 'Qui s’est proclamé Assemblée nationale en 1789 ?'),
            [L3('Die Vertreter des Dritten Standes', 'The representatives of the Third Estate', 'Les députés du tiers état'), L3('Der Adel', 'The nobility', 'La noblesse'),
              L3('Der König', 'The king', 'Le roi'), L3('Die Armee', 'The army', 'L’armée')],
            L3('Sie wollten für das ganze Volk sprechen.', 'They wanted to speak for the whole nation.', 'Ils voulaient parler au nom de toute la nation.'))
        ]
      },
      {
        title: L3('Republik, Terror und Napoleon', 'Republic, Terror and Napoleon', 'République, Terreur et Napoléon'),
        text: [
          L3('Im September 1792 wurde Frankreich Republik. Im Januar 1793 wurde Ludwig XVI. hingerichtet.',
            'In September 1792 France became a republic. In January 1793 Louis XVI was executed.',
            'En septembre 1792, la France devint une république. En janvier 1793, Louis XVI fut exécuté.',
            'Im September 1792 wurde Frankreich Republik. Im Januar 1793 wurde Ludwig der Sechzehnte hingerichtet.'),
          L3('Von 1793 bis 1794 herrschten die Jakobiner um Robespierre mit Terror. Tausende Menschen wurden mit der Guillotine hingerichtet.',
            'From 1793 to 1794 the Jacobins around Robespierre ruled by terror. Thousands of people were executed with the guillotine.',
            'De 1793 à 1794, les Jacobins autour de Robespierre gouvernèrent par la Terreur. Des milliers de personnes furent guillotinées.'),
          L3('1799 übernahm Napoleon Bonaparte die Macht, 1804 krönte er sich zum Kaiser. Die Ideen der Revolution – Freiheit, Gleichheit, Brüderlichkeit – wirken bis heute.',
            'In 1799 Napoleon Bonaparte seized power, and in 1804 he crowned himself emperor. The ideas of the Revolution – liberty, equality, fraternity – still have an effect today.',
            'En 1799, Napoléon Bonaparte prit le pouvoir et en 1804, il se couronna empereur. Les idées de la Révolution – liberté, égalité, fraternité – sont toujours présentes.')
        ],
        points: [
          L3('1792 Republik, 1793 Hinrichtung des Königs', '1792 republic, 1793 execution of the king', '1792 République, 1793 exécution du roi'),
          L3('1793–1794 Schreckensherrschaft (Robespierre)', '1793–1794 Reign of Terror (Robespierre)', '1793–1794 la Terreur (Robespierre)'),
          L3('1799 Napoleon an der Macht, 1804 Kaiser', '1799 Napoleon in power, 1804 emperor', '1799 Napoléon au pouvoir, 1804 empereur')
        ],
        quiz: [
          Q(L3('Wann wurde Ludwig XVI. hingerichtet?', 'When was Louis XVI executed?', 'Quand Louis XVI a-t-il été exécuté ?'),
            [L3('1793', '1793', '1793'), L3('1789', '1789', '1789'), L3('1804', '1804', '1804'), L3('1815', '1815', '1815')],
            L3('Im Januar 1793, nach der Ausrufung der Republik.', 'In January 1793, after the republic was proclaimed.', 'En janvier 1793, après la proclamation de la République.')),
          Q(L3('Wer führte die Schreckensherrschaft an?', 'Who led the Reign of Terror?', 'Qui dirigeait la Terreur ?'),
            [L3('Robespierre', 'Robespierre', 'Robespierre'), L3('Napoleon', 'Napoleon', 'Napoléon'), L3('Ludwig XVI.', 'Louis XVI', 'Louis XVI'), L3('Marie Antoinette', 'Marie Antoinette', 'Marie-Antoinette')],
            L3('Robespierre wurde 1794 selbst hingerichtet.', 'Robespierre himself was executed in 1794.', 'Robespierre fut lui-même guillotiné en 1794.')),
          Q(L3('Was wurde Napoleon im Jahr 1804?', 'What did Napoleon become in 1804?', 'Que devint Napoléon en 1804 ?'),
            [L3('Kaiser der Franzosen', 'Emperor of the French', 'Empereur des Français'), L3('König von Spanien', 'King of Spain', 'Roi d’Espagne'), L3('Papst', 'Pope', 'Pape'), L3('Präsident der USA', 'President of the USA', 'Président des États-Unis')],
            L3('Er setzte sich die Krone selbst auf.', 'He placed the crown on his own head.', 'Il posa lui-même la couronne sur sa tête.'))
        ]
      }
    ],
    final: [
      Q(L3('Wie lautet das Motto der Revolution?', 'What is the motto of the Revolution?', 'Quelle est la devise de la Révolution ?'),
        [L3('Freiheit, Gleichheit, Brüderlichkeit', 'Liberty, equality, fraternity', 'Liberté, égalité, fraternité'), L3('Einigkeit und Recht und Freiheit', 'Unity and justice and freedom', 'Unité, justice et liberté'),
          L3('Gott, König, Vaterland', 'God, king, fatherland', 'Dieu, roi, patrie'), L3('Ordnung und Fortschritt', 'Order and progress', 'Ordre et progrès')],
        L3('„Liberté, égalité, fraternité“ ist heute das Motto Frankreichs.', '“Liberté, égalité, fraternité” is France’s motto today.', '« Liberté, égalité, fraternité » est aujourd’hui la devise de la France.')),
      Q(L3('Woran erinnert der französische Nationalfeiertag am 14. Juli?', 'What does France’s national holiday on 14 July recall?', 'Que rappelle la fête nationale du 14 juillet ?'),
        [L3('An den Sturm auf die Bastille 1789', 'The storming of the Bastille in 1789', 'La prise de la Bastille en 1789'), L3('An Napoleons Geburtstag', 'Napoleon’s birthday', 'L’anniversaire de Napoléon'),
          L3('An das Ende des Ersten Weltkriegs', 'The end of the First World War', 'La fin de la Première Guerre mondiale'), L3('An die Krönung Ludwigs XVI.', 'The coronation of Louis XVI', 'Le sacre de Louis XVI')],
        L3('Der Sturm auf die Bastille gilt als Beginn der Revolution.', 'The storming of the Bastille is seen as the start of the Revolution.', 'La prise de la Bastille est considérée comme le début de la Révolution.')),
      Q(L3('Was war die Bastille?', 'What was the Bastille?', 'Qu’était la Bastille ?'),
        [L3('Ein Gefängnis in Paris', 'A prison in Paris', 'Une prison à Paris'), L3('Das Schloss in Versailles', 'The palace of Versailles', 'Le château de Versailles'),
          L3('Eine Kirche', 'A church', 'Une église'), L3('Das Parlament', 'The parliament', 'Le parlement')],
        L3('Sie war Festung und Staatsgefängnis.', 'It was a fortress and state prison.', 'C’était une forteresse et une prison d’État.')),
      Q(L3('Welche Staatsform hatte Frankreich vor 1789?', 'What form of government did France have before 1789?', 'Quel régime avait la France avant 1789 ?'),
        [L3('Absolute Monarchie', 'Absolute monarchy', 'La monarchie absolue'), L3('Republik', 'Republic', 'La république'), L3('Demokratie', 'Democracy', 'La démocratie'), L3('Kaiserreich', 'Empire', 'L’empire')],
        L3('Der König herrschte allein – ohne gewähltes Parlament.', 'The king ruled alone – without an elected parliament.', 'Le roi gouvernait seul – sans parlement élu.'))
    ]
  },
  {
    id: 'tektonik', nr: 9, icon: 'globe',
    fach: L3('Erdkunde', 'Geography', 'Géographie'),
    title: L3('Plattentektonik', 'Plate tectonics', 'La tectonique des plaques'),
    desc: L3('Aufbau der Erde, wandernde Platten, Erdbeben und Gebirge.',
      'The structure of the Earth, moving plates, earthquakes and mountains.',
      'La structure de la Terre, les plaques qui bougent, les séismes et les montagnes.'),
    lessons: [
      {
        title: L3('Der Aufbau der Erde', 'The structure of the Earth', 'La structure de la Terre'),
        text: [
          L3('Die Erde ist aus Schalen aufgebaut: außen die Erdkruste, darunter der Erdmantel und in der Mitte der Erdkern.',
            'The Earth is built in layers: the crust on the outside, the mantle below it and the core in the middle.',
            'La Terre est formée de couches : la croûte à l’extérieur, le manteau en dessous et le noyau au centre.'),
          L3('Die Erdkruste ist sehr dünn: unter den Ozeanen etwa 5 bis 10 km, unter den Kontinenten meist 30 bis 50 km.',
            'The crust is very thin: about 5 to 10 km under the oceans and usually 30 to 50 km under the continents.',
            'La croûte est très mince : environ 5 à 10 km sous les océans et en général 30 à 50 km sous les continents.',
            'Die Erdkruste ist sehr dünn: unter den Ozeanen etwa 5 bis 10 Kilometer, unter den Kontinenten meist 30 bis 50 Kilometer.'),
          L3('Der Erdkern besteht vor allem aus Eisen und Nickel. Im Inneren ist er etwa 5000 bis 6000 °C heiß.',
            'The core is made mainly of iron and nickel. At its centre it is about 5,000 to 6,000 °C hot.',
            'Le noyau est surtout composé de fer et de nickel. En son centre, il atteint environ 5 000 à 6 000 °C.',
            'Der Erdkern besteht vor allem aus Eisen und Nickel. Im Inneren ist er etwa 5000 bis 6000 Grad Celsius heiß.')
        ],
        points: [
          L3('Erdkruste – Erdmantel – Erdkern', 'Crust – mantle – core', 'Croûte – manteau – noyau'),
          L3('Kruste: 5–10 km (Ozean), 30–50 km (Kontinent)', 'Crust: 5–10 km (ocean), 30–50 km (continent)', 'Croûte : 5–10 km (océan), 30–50 km (continent)'),
          L3('Kern: Eisen und Nickel, sehr heiß', 'Core: iron and nickel, very hot', 'Noyau : fer et nickel, très chaud')
        ],
        quiz: [
          Q(L3('Wie heißt die äußerste Schicht des Erdkörpers?', 'What is the outermost layer of the solid Earth called?', 'Comment s’appelle la couche la plus externe de la Terre solide ?'),
            [L3('Erdkruste', 'Crust', 'La croûte'), L3('Erdmantel', 'Mantle', 'Le manteau'), L3('Erdkern', 'Core', 'Le noyau'), L3('Grundwasser', 'Groundwater', 'La nappe phréatique')],
            L3('Kruste außen, Mantel darunter, Kern in der Mitte.', 'Crust outside, mantle below, core in the middle.', 'Croûte dehors, manteau dessous, noyau au centre.')),
          Q(L3('Woraus besteht der Erdkern vor allem?', 'What is the core mainly made of?', 'De quoi est surtout composé le noyau ?'),
            [L3('Aus Eisen und Nickel', 'Iron and nickel', 'De fer et de nickel'), L3('Aus Granit', 'Granite', 'De granite'), L3('Aus Wasser', 'Water', 'D’eau'), L3('Aus Sand', 'Sand', 'De sable')],
            L3('Diese schweren Metalle sind in die Mitte gesunken.', 'These heavy metals sank to the centre.', 'Ces métaux lourds se sont accumulés au centre.')),
          Q(L3('Wo ist die Erdkruste dünner?', 'Where is the crust thinner?', 'Où la croûte est-elle plus mince ?'),
            [L3('Unter den Ozeanen', 'Under the oceans', 'Sous les océans'), L3('Unter den Kontinenten', 'Under the continents', 'Sous les continents'), L3('Unter hohen Gebirgen', 'Under high mountains', 'Sous les hautes montagnes'), L3('Sie ist überall gleich dick', 'It is the same everywhere', 'Elle a partout la même épaisseur')],
            L3('Ozeankruste: etwa 5–10 km.', 'Oceanic crust: about 5–10 km.', 'Croûte océanique : environ 5–10 km.'))
        ]
      },
      {
        title: L3('Die Platten bewegen sich', 'The plates move', 'Les plaques bougent'),
        text: [
          L3('Die Erdkruste und der oberste Teil des Erdmantels bilden zusammen die Lithosphäre. Sie ist in große Platten zerbrochen.',
            'The crust and the uppermost part of the mantle together form the lithosphere. It is broken into large plates.',
            'La croûte et la partie supérieure du manteau forment ensemble la lithosphère. Elle est découpée en grandes plaques.'),
          L3('Die Platten bewegen sich jedes Jahr um wenige Zentimeter – ungefähr so schnell, wie Fingernägel wachsen.',
            'The plates move a few centimetres every year – roughly as fast as fingernails grow.',
            'Les plaques se déplacent de quelques centimètres par an – à peu près à la vitesse de pousse des ongles.'),
          L3('Angetrieben werden sie vor allem durch Strömungen im heißen Erdmantel und durch das Gewicht absinkender Plattenränder. Alfred Wegener stellte 1912 die Idee der Kontinentalverschiebung vor.',
            'They are driven mainly by currents in the hot mantle and by the weight of sinking plate edges. Alfred Wegener presented the idea of continental drift in 1912.',
            'Elles sont mises en mouvement surtout par des courants dans le manteau chaud et par le poids des bords de plaques qui s’enfoncent. Alfred Wegener a présenté l’idée de la dérive des continents en 1912.')
        ],
        points: [
          L3('Lithosphäre = Kruste + oberster Mantel, in Platten zerbrochen', 'Lithosphere = crust + upper mantle, broken into plates', 'Lithosphère = croûte + haut du manteau, découpée en plaques'),
          L3('Bewegung: wenige Zentimeter pro Jahr', 'Movement: a few centimetres per year', 'Mouvement : quelques centimètres par an'),
          L3('Alfred Wegener 1912: Kontinentalverschiebung', 'Alfred Wegener 1912: continental drift', 'Alfred Wegener 1912 : dérive des continents')
        ],
        quiz: [
          Q(L3('Wie schnell bewegen sich die Platten?', 'How fast do the plates move?', 'À quelle vitesse les plaques se déplacent-elles ?'),
            [L3('Wenige Zentimeter pro Jahr', 'A few centimetres per year', 'Quelques centimètres par an'), L3('Mehrere Meter pro Tag', 'Several metres per day', 'Plusieurs mètres par jour'),
              L3('Gar nicht', 'Not at all', 'Pas du tout'), L3('Einen Kilometer pro Jahr', 'One kilometre per year', 'Un kilomètre par an')],
            L3('Etwa so schnell, wie Fingernägel wachsen.', 'About as fast as fingernails grow.', 'À peu près à la vitesse de pousse des ongles.')),
          Q(L3('Wer stellte 1912 die Idee der Kontinentalverschiebung vor?', 'Who presented the idea of continental drift in 1912?', 'Qui a présenté l’idée de la dérive des continents en 1912 ?'),
            [L3('Alfred Wegener', 'Alfred Wegener', 'Alfred Wegener'), L3('Albert Einstein', 'Albert Einstein', 'Albert Einstein'), L3('Charles Darwin', 'Charles Darwin', 'Charles Darwin'), L3('Isaac Newton', 'Isaac Newton', 'Isaac Newton')],
            L3('Wegener war ein deutscher Geowissenschaftler.', 'Wegener was a German geoscientist.', 'Wegener était un géoscientifique allemand.')),
          Q(L3('Was bildet die Lithosphäre?', 'What makes up the lithosphere?', 'Qu’est-ce qui forme la lithosphère ?'),
            [L3('Erdkruste und oberster Erdmantel', 'The crust and the uppermost mantle', 'La croûte et le haut du manteau'), L3('Nur der Erdkern', 'Only the core', 'Seulement le noyau'),
              L3('Die Luft', 'The air', 'L’air'), L3('Das Meerwasser', 'Sea water', 'L’eau de mer')],
            L3('Diese feste Schicht ist in Platten zerbrochen.', 'This rigid layer is broken into plates.', 'Cette couche rigide est découpée en plaques.'))
        ]
      },
      {
        title: L3('An den Plattengrenzen', 'At the plate boundaries', 'Aux limites des plaques'),
        text: [
          L3('Wo Platten auseinanderdriften, steigt Magma auf und es entsteht neue Kruste – zum Beispiel am Mittelatlantischen Rücken.',
            'Where plates move apart, magma rises and new crust forms – for example at the Mid-Atlantic Ridge.',
            'Là où les plaques s’écartent, du magma remonte et une nouvelle croûte se forme – par exemple à la dorsale médio-atlantique.'),
          L3('Wo Platten aufeinanderstoßen, taucht oft eine Platte unter die andere ab, oder es falten sich Gebirge auf. So ist der Himalaya entstanden.',
            'Where plates collide, one plate often sinks beneath the other, or mountains are folded up. That is how the Himalayas formed.',
            'Là où les plaques se rencontrent, l’une plonge souvent sous l’autre, ou des montagnes se plissent. C’est ainsi que l’Himalaya s’est formé.'),
          L3('Wo Platten aneinander vorbeigleiten, verhaken sie sich und lösen sich ruckartig. Dann gibt es Erdbeben, etwa an der San-Andreas-Verwerfung in Kalifornien.',
            'Where plates slide past each other, they get stuck and then jerk free. This causes earthquakes, for example along the San Andreas Fault in California.',
            'Là où les plaques coulissent l’une contre l’autre, elles se bloquent puis se libèrent brusquement. Cela provoque des séismes, par exemple le long de la faille de San Andreas en Californie.')
        ],
        points: [
          L3('Auseinander: neue Kruste (Mittelatlantischer Rücken)', 'Apart: new crust (Mid-Atlantic Ridge)', 'Écartement : nouvelle croûte (dorsale médio-atlantique)'),
          L3('Zusammen: Abtauchen oder Gebirge (Himalaya)', 'Together: subduction or mountains (Himalayas)', 'Rapprochement : subduction ou montagnes (Himalaya)'),
          L3('Aneinander vorbei: Erdbeben (San Andreas)', 'Sliding past: earthquakes (San Andreas)', 'Coulissement : séismes (San Andreas)')
        ],
        quiz: [
          Q(L3('Wie ist der Himalaya entstanden?', 'How did the Himalayas form?', 'Comment l’Himalaya s’est-il formé ?'),
            [L3('Zwei Platten stießen zusammen', 'Two plates collided', 'Deux plaques sont entrées en collision'), L3('Durch einen Meteoriten', 'Through a meteorite', 'À cause d’une météorite'),
              L3('Durch Regen', 'Through rain', 'À cause de la pluie'), L3('Durch einen einzigen Vulkan', 'Through a single volcano', 'À cause d’un seul volcan')],
            L3('Die Indische Platte drückt gegen die Eurasische Platte.', 'The Indian Plate pushes against the Eurasian Plate.', 'La plaque indienne pousse contre la plaque eurasienne.')),
          Q(L3('Was passiert, wo Platten auseinanderdriften?', 'What happens where plates move apart?', 'Que se passe-t-il là où les plaques s’écartent ?'),
            [L3('Magma steigt auf und neue Kruste entsteht', 'Magma rises and new crust forms', 'Du magma remonte et une nouvelle croûte se forme'), L3('Ein Gebirge faltet sich auf', 'Mountains fold up', 'Des montagnes se plissent'),
              L3('Gar nichts', 'Nothing at all', 'Rien du tout'), L3('Das Meer friert zu', 'The sea freezes over', 'La mer gèle')],
            L3('So wächst zum Beispiel der Atlantik.', 'This is how the Atlantic grows, for example.', 'C’est ainsi que l’Atlantique s’élargit, par exemple.')),
          Q(L3('Welche Art von Plattengrenze ist die San-Andreas-Verwerfung?', 'What kind of plate boundary is the San Andreas Fault?', 'Quel type de limite est la faille de San Andreas ?'),
            [L3('Platten gleiten aneinander vorbei', 'Plates slide past each other', 'Les plaques coulissent l’une contre l’autre'), L3('Platten driften auseinander', 'Plates move apart', 'Les plaques s’écartent'),
              L3('Platten stoßen frontal zusammen', 'Plates collide head-on', 'Les plaques se heurtent de face'), L3('Gar keine Plattengrenze', 'Not a plate boundary at all', 'Ce n’est pas une limite de plaques')],
            L3('Pazifische und Nordamerikanische Platte gleiten dort aneinander vorbei.', 'The Pacific and North American plates slide past each other there.', 'Les plaques pacifique et nord-américaine y coulissent.'))
        ]
      }
    ],
    final: [
      Q(L3('Wo gibt es besonders viele Vulkane und Erdbeben?', 'Where are there especially many volcanoes and earthquakes?', 'Où y a-t-il particulièrement beaucoup de volcans et de séismes ?'),
        [L3('An den Plattengrenzen', 'At plate boundaries', 'Aux limites des plaques'), L3('Genau in der Mitte der Platten', 'Right in the middle of the plates', 'Au milieu des plaques'),
          L3('Nur am Nordpol', 'Only at the North Pole', 'Seulement au pôle Nord'), L3('Nur in Wüsten', 'Only in deserts', 'Seulement dans les déserts')],
        L3('Zum Beispiel rund um den Pazifik („Pazifischer Feuerring“).', 'For example around the Pacific (the “Ring of Fire”).', 'Par exemple autour du Pacifique (la « ceinture de feu »).')),
      Q(L3('Welche Schicht liegt zwischen Erdkruste und Erdkern?', 'Which layer lies between the crust and the core?', 'Quelle couche se trouve entre la croûte et le noyau ?'),
        [L3('Der Erdmantel', 'The mantle', 'Le manteau'), L3('Der Ozean', 'The ocean', 'L’océan'), L3('Das Grundwasser', 'Groundwater', 'La nappe phréatique'), L3('Die Atmosphäre', 'The atmosphere', 'L’atmosphère')],
        L3('Der Mantel ist die dickste Schicht der Erde.', 'The mantle is the thickest layer of the Earth.', 'Le manteau est la couche la plus épaisse de la Terre.')),
      Q(L3('Woraus entsteht neue Ozeankruste?', 'What does new oceanic crust form from?', 'À partir de quoi se forme la nouvelle croûte océanique ?'),
        [L3('Aus aufsteigendem Magma', 'Rising magma', 'Du magma qui remonte'), L3('Aus Sand von Flüssen', 'Sand from rivers', 'Du sable des rivières'), L3('Aus Korallen', 'Corals', 'Des coraux'), L3('Aus Eis', 'Ice', 'De la glace')],
        L3('Das Magma erstarrt am Meeresboden zu Gestein.', 'The magma cools into rock on the sea floor.', 'Le magma se solidifie en roche au fond de l’océan.')),
      Q(L3('Warum passen die Küsten von Südamerika und Afrika so gut zusammen?', 'Why do the coasts of South America and Africa fit together so well?', 'Pourquoi les côtes de l’Amérique du Sud et de l’Afrique s’emboîtent-elles si bien ?'),
        [L3('Die Kontinente hingen früher zusammen', 'The continents used to be joined', 'Les continents étaient autrefois réunis'), L3('Reiner Zufall', 'Pure coincidence', 'Un pur hasard'),
          L3('Das Meer hat sie so geschliffen', 'The sea ground them into shape', 'La mer les a façonnées ainsi'), L3('Die Karten wurden so gezeichnet', 'The maps were drawn that way', 'Les cartes ont été dessinées ainsi')],
        L3('Das war einer von Wegeners wichtigsten Hinweisen.', 'This was one of Wegener’s most important clues.', 'C’était l’un des indices les plus importants de Wegener.'))
    ]
  },
  {
    id: 'tenses', nr: 10, icon: 'speech',
    fach: L3('Englisch', 'English', 'Anglais'),
    title: L3('Simple Past und Present Perfect', 'Simple past and present perfect', 'Le prétérit et le present perfect'),
    desc: L3('Zwei Zeitformen der Vergangenheit – wann man welche benutzt.',
      'Two past tenses – when to use which.',
      'Deux temps du passé – quand utiliser lequel.'),
    lessons: [
      {
        title: L3('Das Simple Past', 'The simple past', 'Le prétérit (simple past)'),
        text: [
          L3('Das Simple Past benutzt man für Handlungen, die zu einem bestimmten Zeitpunkt in der Vergangenheit abgeschlossen sind. Typische Signalwörter sind yesterday, last week, ago und in 2020.',
            'You use the simple past for actions that were completed at a specific time in the past. Typical signal words are yesterday, last week, ago and in 2020.',
            'On utilise le prétérit pour des actions terminées à un moment précis du passé. Les mots typiques sont yesterday, last week, ago et in 2020.',
            'Das Simple Past benutzt man für Handlungen, die zu einem bestimmten Zeitpunkt in der Vergangenheit abgeschlossen sind. Typische Signalwörter sind [en:yesterday, last week, ago,] und [en:in 2020.]'),
          L3('Regelmäßige Verben bekommen die Endung -ed: play wird zu played, visit zu visited. Unregelmäßige Verben muss man lernen: go wird zu went, see zu saw.',
            'Regular verbs add -ed: play becomes played, visit becomes visited. Irregular verbs have to be learned: go becomes went, see becomes saw.',
            'Les verbes réguliers prennent -ed : play devient played, visit devient visited. Les verbes irréguliers s’apprennent par cœur : go devient went, see devient saw.',
            'Regelmäßige Verben bekommen die Endung e d: [en:play] wird zu [en:played,] [en:visit] zu [en:visited.] Unregelmäßige Verben muss man lernen: [en:go] wird zu [en:went,] [en:see] zu [en:saw.]'),
          L3('Verneinung und Fragen bildet man mit did, das Hauptverb steht dann in der Grundform: I didn’t go. Did you see it?',
            'Negatives and questions use did, and the main verb is then in the base form: I didn’t go. Did you see it?',
            'La négation et les questions se forment avec did, et le verbe principal reste à la base verbale : I didn’t go. Did you see it?',
            'Verneinung und Fragen bildet man mit [en:did,] das Hauptverb steht dann in der Grundform: [en:I didn’t go. Did you see it?]')
        ],
        points: [
          L3('Abgeschlossen, bestimmter Zeitpunkt (yesterday, ago …)', 'Completed, specific time (yesterday, ago …)', 'Terminé, moment précis (yesterday, ago …)'),
          L3('Regelmäßig: -ed, unregelmäßig: lernen (went, saw)', 'Regular: -ed, irregular: learn them (went, saw)', 'Réguliers : -ed, irréguliers : à apprendre (went, saw)'),
          L3('didn’t + Grundform, Did …?', 'didn’t + base form, Did …?', 'didn’t + base verbale, Did …?')
        ],
        quiz: [
          Q(L3('Ergänze: „I ___ to London last year.“', 'Complete: “I ___ to London last year.”', 'Complète : « I ___ to London last year. »'),
            [L3('went', 'went', 'went'), L3('have gone', 'have gone', 'have gone'), L3('go', 'go', 'go'), L3('goes', 'goes', 'goes')],
            L3('„last year“ ist ein bestimmter Zeitpunkt → Simple Past.', '“last year” is a specific time → simple past.', '« last year » est un moment précis → prétérit.')),
          Q(L3('Welches Wort ist ein Signalwort für das Simple Past?', 'Which word signals the simple past?', 'Quel mot signale le prétérit ?'),
            [L3('yesterday', 'yesterday', 'yesterday'), L3('already', 'already', 'already'), L3('ever', 'ever', 'ever'), L3('since', 'since', 'since')],
            L3('already, ever und since gehören zum Present Perfect.', 'already, ever and since go with the present perfect.', 'already, ever et since vont avec le present perfect.')),
          Q(L3('Welche Verneinung ist richtig?', 'Which negative is correct?', 'Quelle négation est correcte ?'),
            [L3('She didn’t watch TV.', 'She didn’t watch TV.', 'She didn’t watch TV.'), L3('She didn’t watched TV.', 'She didn’t watched TV.', 'She didn’t watched TV.'),
              L3('She not watched TV.', 'She not watched TV.', 'She not watched TV.'), L3('She don’t watched TV.', 'She don’t watched TV.', 'She don’t watched TV.')],
            L3('Nach didn’t steht die Grundform: watch.', 'After didn’t comes the base form: watch.', 'Après didn’t, on met la base verbale : watch.'))
        ]
      },
      {
        title: L3('Das Present Perfect', 'The present perfect', 'Le present perfect'),
        text: [
          L3('Das Present Perfect verbindet Vergangenheit und Gegenwart: Etwas ist passiert, und das Ergebnis ist jetzt wichtig. Wann genau es passiert ist, spielt keine Rolle.',
            'The present perfect links the past and the present: something has happened and the result matters now. Exactly when it happened is not important.',
            'Le present perfect relie le passé et le présent : quelque chose s’est passé et le résultat compte maintenant. Le moment exact n’a pas d’importance.'),
          L3('Man bildet es mit have oder has und der 3. Form des Verbs: I have finished. She has seen the film.',
            'It is formed with have or has plus the past participle: I have finished. She has seen the film.',
            'Il se forme avec have ou has et le participe passé : I have finished. She has seen the film.',
            'Man bildet es mit [en:have] oder [en:has] und der dritten Form des Verbs: [en:I have finished. She has seen the film.]'),
          L3('Typische Signalwörter sind already, just, ever, never, yet, since und for.',
            'Typical signal words are already, just, ever, never, yet, since and for.',
            'Les mots typiques sont already, just, ever, never, yet, since et for.',
            'Typische Signalwörter sind [en:already, just, ever, never, yet, since] und [en:for.]')
        ],
        points: [
          L3('Vergangenheit mit Bezug zur Gegenwart', 'Past with a link to the present', 'Passé lié au présent'),
          L3('have/has + 3. Form', 'have/has + past participle', 'have/has + participe passé'),
          L3('already, just, ever, never, yet, since, for', 'already, just, ever, never, yet, since, for', 'already, just, ever, never, yet, since, for')
        ],
        quiz: [
          Q(L3('Ergänze: „She ___ her homework already.“', 'Complete: “She ___ her homework already.”', 'Complète : « She ___ her homework already. »'),
            [L3('has finished', 'has finished', 'has finished'), L3('finished', 'finished', 'finished'), L3('have finished', 'have finished', 'have finished'), L3('finish', 'finish', 'finish')],
            L3('already → Present Perfect, bei she: has.', 'already → present perfect, with she: has.', 'already → present perfect, avec she : has.')),
          Q(L3('Wie bildet man das Present Perfect?', 'How is the present perfect formed?', 'Comment se forme le present perfect ?'),
            [L3('have/has + 3. Form', 'have/has + past participle', 'have/has + participe passé'), L3('did + Grundform', 'did + base form', 'did + base verbale'),
              L3('was/were + -ing', 'was/were + -ing', 'was/were + -ing'), L3('will + Grundform', 'will + base form', 'will + base verbale')],
            L3('Zum Beispiel: I have seen.', 'For example: I have seen.', 'Par exemple : I have seen.')),
          Q(L3('Welches Wort ist ein Signalwort für das Present Perfect?', 'Which word signals the present perfect?', 'Quel mot signale le present perfect ?'),
            [L3('never', 'never', 'never'), L3('yesterday', 'yesterday', 'yesterday'), L3('last week', 'last week', 'last week'), L3('ago', 'ago', 'ago')],
            L3('yesterday, last week und ago nennen einen Zeitpunkt → Simple Past.', 'yesterday, last week and ago name a time → simple past.', 'yesterday, last week et ago indiquent un moment → prétérit.'))
        ]
      },
      {
        title: L3('Welche Zeitform passt?', 'Which tense fits?', 'Quel temps choisir ?'),
        text: [
          L3('Wird ein bestimmter Zeitpunkt in der Vergangenheit genannt, nimmt man das Simple Past: I saw him yesterday.',
            'If a specific time in the past is mentioned, use the simple past: I saw him yesterday.',
            'Si un moment précis du passé est indiqué, on utilise le prétérit : I saw him yesterday.',
            'Wird ein bestimmter Zeitpunkt in der Vergangenheit genannt, nimmt man das Simple Past: [en:I saw him yesterday.]'),
          L3('Wird kein Zeitpunkt genannt und zählt das Ergebnis, nimmt man das Present Perfect: I have seen this film – ich kenne ihn also.',
            'If no time is mentioned and the result matters, use the present perfect: I have seen this film – so I know it.',
            'Si aucun moment n’est indiqué et que le résultat compte, on utilise le present perfect : I have seen this film – je le connais donc.',
            'Wird kein Zeitpunkt genannt und zählt das Ergebnis, nimmt man das Present Perfect: [en:I have seen this film.] Ich kenne ihn also.'),
          L3('Achtung bei since und for: I have lived here since 2015 oder for ten years. Im Deutschen sagt man dafür meist die Gegenwart: Ich wohne hier seit 2015.',
            'Watch out with since and for: I have lived here since 2015, or for ten years. German usually uses the present tense here: Ich wohne hier seit 2015.',
            'Attention avec since et for : I have lived here since 2015, ou for ten years. En français, on utilise ici le présent : J’habite ici depuis 2015.',
            'Achtung bei [en:since] und [en:for:] [en:I have lived here since 2015,] oder [en:for ten years.] Im Deutschen sagt man dafür meist die Gegenwart: Ich wohne hier seit 2015.')
        ],
        points: [
          L3('Zeitpunkt genannt → Simple Past', 'Specific time → simple past', 'Moment précis → prétérit'),
          L3('Kein Zeitpunkt, Ergebnis zählt → Present Perfect', 'No time, result matters → present perfect', 'Pas de moment, résultat important → present perfect'),
          L3('since (Zeitpunkt) / for (Zeitraum) → Present Perfect', 'since (point in time) / for (period) → present perfect', 'since (moment) / for (durée) → present perfect')
        ],
        quiz: [
          Q(L3('Ergänze: „We ___ the museum last Sunday.“', 'Complete: “We ___ the museum last Sunday.”', 'Complète : « We ___ the museum last Sunday. »'),
            [L3('visited', 'visited', 'visited'), L3('have visited', 'have visited', 'have visited'), L3('has visited', 'has visited', 'has visited'), L3('visit', 'visit', 'visit')],
            L3('„last Sunday“ ist ein bestimmter Zeitpunkt.', '“last Sunday” is a specific time.', '« last Sunday » est un moment précis.')),
          Q(L3('Ergänze: „I ___ in Berlin since 2019.“', 'Complete: “I ___ in Berlin since 2019.”', 'Complète : « I ___ in Berlin since 2019. »'),
            [L3('have lived', 'have lived', 'have lived'), L3('lived', 'lived', 'lived'), L3('live', 'live', 'live'), L3('did live', 'did live', 'did live')],
            L3('since → Present Perfect (es dauert bis heute an).', 'since → present perfect (it continues until now).', 'since → present perfect (cela dure jusqu’à maintenant).')),
          Q(L3('Ergänze: „Have you ever ___ sushi?“', 'Complete: “Have you ever ___ sushi?”', 'Complète : « Have you ever ___ sushi? »'),
            [L3('eaten', 'eaten', 'eaten'), L3('ate', 'ate', 'ate'), L3('eat', 'eat', 'eat'), L3('eating', 'eating', 'eating')],
            L3('Nach have kommt die 3. Form: eat – ate – eaten.', 'After have comes the past participle: eat – ate – eaten.', 'Après have, on met le participe passé : eat – ate – eaten.'))
        ]
      }
    ],
    final: [
      Q(L3('Wie lautet das Simple Past von „buy“?', 'What is the simple past of “buy”?', 'Quel est le prétérit de « buy » ?'),
        [L3('bought', 'bought', 'bought'), L3('buyed', 'buyed', 'buyed'), L3('brought', 'brought', 'brought'), L3('boughted', 'boughted', 'boughted')],
        L3('buy – bought – bought. (brought kommt von bring.)', 'buy – bought – bought. (brought comes from bring.)', 'buy – bought – bought. (brought vient de bring.)')),
      Q(L3('Ergänze: „He ___ just ___ the bus.“', 'Complete: “He ___ just ___ the bus.”', 'Complète : « He ___ just ___ the bus. »'),
        [L3('has … missed', 'has … missed', 'has … missed'), L3('did … miss', 'did … miss', 'did … miss'), L3('have … missed', 'have … missed', 'have … missed'), L3('was … missing', 'was … missing', 'was … missing')],
        L3('just → Present Perfect, bei he: has.', 'just → present perfect, with he: has.', 'just → present perfect, avec he : has.')),
      Q(L3('Ergänze: „Two days ago, I ___ my phone.“', 'Complete: “Two days ago, I ___ my phone.”', 'Complète : « Two days ago, I ___ my phone. »'),
        [L3('lost', 'lost', 'lost'), L3('have lost', 'have lost', 'have lost'), L3('has lost', 'has lost', 'has lost'), L3('lose', 'lose', 'lose')],
        L3('ago nennt einen Zeitpunkt → Simple Past.', 'ago names a point in time → simple past.', 'ago indique un moment → prétérit.')),
      Q(L3('Was ist der Unterschied zwischen since und for?', 'What is the difference between since and for?', 'Quelle est la différence entre since et for ?'),
        [L3('since: Zeitpunkt, for: Zeitraum', 'since: point in time, for: period of time', 'since : moment, for : durée'), L3('since: Zeitraum, for: Zeitpunkt', 'since: period of time, for: point in time', 'since : durée, for : moment'),
          L3('Es gibt keinen Unterschied', 'There is no difference', 'Il n’y a pas de différence'), L3('for steht nur in Fragen', 'for is only used in questions', 'for ne s’emploie que dans les questions')],
        L3('since 2015 (Zeitpunkt), for ten years (Zeitraum).', 'since 2015 (point in time), for ten years (period).', 'since 2015 (moment), for ten years (durée).'))
    ]
  },
  {
    id: 'komma', nr: 11, icon: 'comma',
    fach: L3('Deutsch', 'German', 'Allemand'),
    title: L3('Kommasetzung', 'Commas in German', 'La virgule en allemand'),
    desc: L3('Die wichtigsten Kommaregeln: Aufzählung, Nebensatz, Relativsatz, Einschub.',
      'The most important German comma rules: lists, subordinate clauses, relative clauses, insertions.',
      'Les règles essentielles de la virgule en allemand : énumération, subordonnée, relative, incise.'),
    lessons: [
      {
        title: L3('Komma bei Aufzählungen', 'Commas in lists', 'La virgule dans les énumérations'),
        text: [
          L3('Gleichrangige Wörter oder Wortgruppen in einer Aufzählung trennt man durch Kommas: Ich kaufe Äpfel, Birnen, Bananen.',
            'Words or word groups of equal rank in a list are separated by commas: Ich kaufe Äpfel, Birnen, Bananen.',
            'Les mots ou groupes de mots de même niveau dans une énumération sont séparés par des virgules : Ich kaufe Äpfel, Birnen, Bananen.'),
          L3('Werden sie durch und, oder oder sowie verbunden, steht dort kein Komma: Ich kaufe Äpfel, Birnen und Bananen.',
            'If they are joined by und, oder or sowie (and, or, as well as), there is no comma there: Ich kaufe Äpfel, Birnen und Bananen.',
            'S’ils sont reliés par und, oder ou sowie (et, ou, ainsi que), on ne met pas de virgule : Ich kaufe Äpfel, Birnen und Bananen.'),
          L3('Auch gleichrangige Adjektive trennt man: ein langer, spannender Film. Ein Test hilft: Passt „und“ dazwischen, setzt man ein Komma.',
            'Adjectives of equal rank are also separated: ein langer, spannender Film. A test helps: if “und” fits between them, use a comma.',
            'On sépare aussi les adjectifs de même niveau : ein langer, spannender Film. Un test aide : si « und » peut s’insérer entre eux, on met une virgule.')
        ],
        points: [
          L3('Aufzählung → Komma', 'List → comma', 'Énumération → virgule'),
          L3('Vor und, oder, sowie: kein Komma', 'Before und, oder, sowie: no comma', 'Devant und, oder, sowie : pas de virgule'),
          L3('Und-Probe bei Adjektiven', 'The “und” test for adjectives', 'Le test du « und » pour les adjectifs')
        ],
        quiz: [
          Q(L3('Welcher Satz ist richtig?', 'Which sentence is correct?', 'Quelle phrase est correcte ?'),
            [L3('Wir brauchen Mehl, Zucker und Eier.', 'Wir brauchen Mehl, Zucker und Eier.', 'Wir brauchen Mehl, Zucker und Eier.'), L3('Wir brauchen Mehl Zucker, und Eier.', 'Wir brauchen Mehl Zucker, und Eier.', 'Wir brauchen Mehl Zucker, und Eier.'),
              L3('Wir brauchen, Mehl, Zucker und Eier.', 'Wir brauchen, Mehl, Zucker und Eier.', 'Wir brauchen, Mehl, Zucker und Eier.'), L3('Wir brauchen Mehl, Zucker, und, Eier.', 'Wir brauchen Mehl, Zucker, und, Eier.', 'Wir brauchen Mehl, Zucker, und, Eier.')],
            L3('Komma zwischen den Gliedern, aber nicht vor „und“.', 'Comma between the items, but not before “und”.', 'Virgule entre les éléments, mais pas devant « und ».')),
          Q(L3('Steht in einer einfachen Aufzählung ein Komma vor „und“?', 'In a simple list, is there a comma before “und”?', 'Dans une énumération simple, met-on une virgule devant « und » ?'),
            [L3('Nein', 'No', 'Non'), L3('Ja, immer', 'Yes, always', 'Oui, toujours'), L3('Nur bei genau drei Wörtern', 'Only with exactly three words', 'Seulement avec exactement trois mots'), L3('Nur am Satzende', 'Only at the end of the sentence', 'Seulement en fin de phrase')],
            L3('„und“ ersetzt das Komma.', '“und” replaces the comma.', '« und » remplace la virgule.')),
          Q(L3('Wo fehlt das Komma? „ein kalter windiger Tag“', 'Where is the comma missing? “ein kalter windiger Tag”', 'Où manque la virgule ? « ein kalter windiger Tag »'),
            [L3('Zwischen kalter und windiger', 'Between kalter and windiger', 'Entre kalter et windiger'), L3('Nach ein', 'After ein', 'Après ein'), L3('Nach Tag', 'After Tag', 'Après Tag'), L3('Es fehlt keines', 'None is missing', 'Il n’en manque aucune')],
            L3('„ein kalter und windiger Tag“ passt – also: ein kalter, windiger Tag.', '“ein kalter und windiger Tag” works – so: ein kalter, windiger Tag.', '« ein kalter und windiger Tag » fonctionne – donc : ein kalter, windiger Tag.'))
        ]
      },
      {
        title: L3('Hauptsatz und Nebensatz', 'Main and subordinate clauses', 'Principale et subordonnée'),
        text: [
          L3('Ein Nebensatz wird immer durch ein Komma vom Hauptsatz getrennt. Nebensätze beginnen oft mit weil, dass, wenn, obwohl, als oder ob.',
            'A subordinate clause is always separated from the main clause by a comma. Subordinate clauses often begin with weil, dass, wenn, obwohl, als or ob.',
            'Une subordonnée est toujours séparée de la principale par une virgule. Les subordonnées commencent souvent par weil, dass, wenn, obwohl, als ou ob.'),
          L3('Im Nebensatz steht das gebeugte Verb am Ende: Ich bleibe zu Hause, weil ich krank bin.',
            'In the subordinate clause the conjugated verb goes at the end: Ich bleibe zu Hause, weil ich krank bin.',
            'Dans la subordonnée, le verbe conjugué se place à la fin : Ich bleibe zu Hause, weil ich krank bin.'),
          L3('Steht der Nebensatz vorne, kommt das Komma hinter ihn: Weil ich krank bin, bleibe ich zu Hause.',
            'If the subordinate clause comes first, the comma goes after it: Weil ich krank bin, bleibe ich zu Hause.',
            'Si la subordonnée est en tête, la virgule se place après elle : Weil ich krank bin, bleibe ich zu Hause.')
        ],
        points: [
          L3('Zwischen Haupt- und Nebensatz: immer Komma', 'Between main and subordinate clause: always a comma', 'Entre principale et subordonnée : toujours une virgule'),
          L3('Im Nebensatz: gebeugtes Verb am Ende', 'In the subordinate clause: verb at the end', 'Dans la subordonnée : verbe conjugué à la fin'),
          L3('Typische Einleitewörter: weil, dass, wenn, obwohl', 'Typical conjunctions: weil, dass, wenn, obwohl', 'Conjonctions typiques : weil, dass, wenn, obwohl')
        ],
        quiz: [
          Q(L3('Welcher Satz ist richtig?', 'Which sentence is correct?', 'Quelle phrase est correcte ?'),
            [L3('Ich weiß, dass du recht hast.', 'Ich weiß, dass du recht hast.', 'Ich weiß, dass du recht hast.'), L3('Ich weiß dass, du recht hast.', 'Ich weiß dass, du recht hast.', 'Ich weiß dass, du recht hast.'),
              L3('Ich weiß dass du recht hast.', 'Ich weiß dass du recht hast.', 'Ich weiß dass du recht hast.'), L3('Ich, weiß dass du recht hast.', 'Ich, weiß dass du recht hast.', 'Ich, weiß dass du recht hast.')],
            L3('Das Komma steht vor dem Einleitewort „dass“.', 'The comma goes before the conjunction “dass”.', 'La virgule se place devant la conjonction « dass ».')),
          Q(L3('Woran erkennt man einen Nebensatz oft?', 'How can you often recognise a subordinate clause?', 'À quoi reconnaît-on souvent une subordonnée ?'),
            [L3('Das gebeugte Verb steht am Ende', 'The conjugated verb is at the end', 'Le verbe conjugué est à la fin'), L3('Er hat gar kein Verb', 'It has no verb at all', 'Elle n’a pas de verbe'),
              L3('Er beginnt immer mit „und“', 'It always starts with “und”', 'Elle commence toujours par « und »'), L3('Er steht immer in Klammern', 'It is always in brackets', 'Elle est toujours entre parenthèses')],
            L3('Zum Beispiel: …, weil ich krank bin.', 'For example: …, weil ich krank bin.', 'Par exemple : …, weil ich krank bin.')),
          Q(L3('„Wenn es regnet ___ nehme ich den Bus.“ Was gehört in die Lücke?', '“Wenn es regnet ___ nehme ich den Bus.” What goes in the gap?', '« Wenn es regnet ___ nehme ich den Bus. » Que faut-il mettre ?'),
            [L3('Ein Komma', 'A comma', 'Une virgule'), L3('Ein Punkt', 'A full stop', 'Un point'), L3('Nichts', 'Nothing', 'Rien'), L3('Ein Doppelpunkt', 'A colon', 'Deux-points')],
            L3('Der Nebensatz steht vorne, danach kommt das Komma.', 'The subordinate clause comes first, followed by the comma.', 'La subordonnée est en tête, suivie de la virgule.'))
        ]
      },
      {
        title: L3('Relativsätze und Einschübe', 'Relative clauses and insertions', 'Relatives et incises'),
        text: [
          L3('Relativsätze beginnen mit der, die, das, welcher oder welche. Man trennt sie durch Kommas ab: Das Buch, das ich lese, ist spannend.',
            'Relative clauses begin with der, die, das, welcher or welche. They are set off by commas: Das Buch, das ich lese, ist spannend.',
            'Les relatives commencent par der, die, das, welcher ou welche. On les isole par des virgules : Das Buch, das ich lese, ist spannend.'),
          L3('Wird ein Satz in der Mitte unterbrochen, steht vor und nach dem Einschub ein Komma – wie eine Klammer.',
            'If a sentence is interrupted in the middle, there is a comma before and after the insertion – like brackets.',
            'Si une phrase est interrompue au milieu, on met une virgule avant et après l’incise – comme des parenthèses.'),
          L3('Auch Anreden und Ausrufe werden abgetrennt: Anna, kommst du mit? Ach, das wusste ich nicht.',
            'Forms of address and exclamations are also set off: Anna, kommst du mit? Ach, das wusste ich nicht.',
            'Les apostrophes et les interjections sont aussi isolées : Anna, kommst du mit? Ach, das wusste ich nicht.')
        ],
        points: [
          L3('Relativsatz: Komma davor und danach, wenn der Satz weitergeht', 'Relative clause: comma before, and after if the sentence goes on', 'Relative : virgule avant, et après si la phrase continue'),
          L3('Einschub: Komma vorne und hinten', 'Insertion: comma before and after', 'Incise : virgule avant et après'),
          L3('Anrede und Ausruf: Komma', 'Address and exclamation: comma', 'Apostrophe et interjection : virgule')
        ],
        quiz: [
          Q(L3('Welcher Satz ist richtig?', 'Which sentence is correct?', 'Quelle phrase est correcte ?'),
            [L3('Der Junge, der dort steht, ist mein Bruder.', 'Der Junge, der dort steht, ist mein Bruder.', 'Der Junge, der dort steht, ist mein Bruder.'), L3('Der Junge der dort steht, ist mein Bruder.', 'Der Junge der dort steht, ist mein Bruder.', 'Der Junge der dort steht, ist mein Bruder.'),
              L3('Der Junge, der dort steht ist mein Bruder.', 'Der Junge, der dort steht ist mein Bruder.', 'Der Junge, der dort steht ist mein Bruder.'), L3('Der Junge der, dort steht ist mein Bruder.', 'Der Junge der, dort steht ist mein Bruder.', 'Der Junge der, dort steht ist mein Bruder.')],
            L3('Der Relativsatz steht mitten im Satz – also Komma davor und danach.', 'The relative clause is in the middle – so a comma before and after.', 'La relative est au milieu – donc virgule avant et après.')),
          Q(L3('„Tim ___ hilfst du mir?“ Was ist richtig?', '“Tim ___ hilfst du mir?” What is correct?', '« Tim ___ hilfst du mir? » Qu’est-ce qui est correct ?'),
            [L3('Ein Komma nach Tim', 'A comma after Tim', 'Une virgule après Tim'), L3('Gar kein Zeichen', 'No punctuation at all', 'Aucun signe'), L3('Ein Punkt nach Tim', 'A full stop after Tim', 'Un point après Tim'), L3('Ein Komma nach du', 'A comma after du', 'Une virgule après du')],
            L3('Eine Anrede wird mit Komma abgetrennt.', 'A form of address is set off with a comma.', 'Une apostrophe est isolée par une virgule.')),
          Q(L3('Wie viele Kommas braucht ein Einschub mitten im Satz?', 'How many commas does an insertion in the middle of a sentence need?', 'Combien de virgules faut-il pour une incise au milieu d’une phrase ?'),
            [L3('Zwei', 'Two', 'Deux'), L3('Eins', 'One', 'Une'), L3('Keins', 'None', 'Aucune'), L3('Drei', 'Three', 'Trois')],
            L3('Eins davor, eins danach – wie eine Klammer.', 'One before, one after – like brackets.', 'Une avant, une après – comme des parenthèses.'))
        ]
      }
    ],
    final: [
      Q(L3('Welcher Satz ist richtig?', 'Which sentence is correct?', 'Quelle phrase est correcte ?'),
        [L3('Ich hoffe, dass morgen die Sonne scheint.', 'Ich hoffe, dass morgen die Sonne scheint.', 'Ich hoffe, dass morgen die Sonne scheint.'), L3('Ich hoffe dass, morgen die Sonne scheint.', 'Ich hoffe dass, morgen die Sonne scheint.', 'Ich hoffe dass, morgen die Sonne scheint.'),
          L3('Ich hoffe dass morgen, die Sonne scheint.', 'Ich hoffe dass morgen, die Sonne scheint.', 'Ich hoffe dass morgen, die Sonne scheint.'), L3('Ich, hoffe dass morgen die Sonne scheint.', 'Ich, hoffe dass morgen die Sonne scheint.', 'Ich, hoffe dass morgen die Sonne scheint.')],
        L3('Komma vor „dass“.', 'Comma before “dass”.', 'Virgule devant « dass ».')),
      Q(L3('„Obwohl er müde war ___ spielte er weiter.“ Was gehört in die Lücke?', '“Obwohl er müde war ___ spielte er weiter.” What goes in the gap?', '« Obwohl er müde war ___ spielte er weiter. » Que faut-il mettre ?'),
        [L3('Ein Komma', 'A comma', 'Une virgule'), L3('Nichts', 'Nothing', 'Rien'), L3('Ein Fragezeichen', 'A question mark', 'Un point d’interrogation'), L3('Ein Bindestrich', 'A hyphen', 'Un trait d’union')],
        L3('Nebensatz vorne → Komma danach.', 'Subordinate clause first → comma after it.', 'Subordonnée en tête → virgule après.')),
      Q(L3('Welche Aufzählung ist richtig?', 'Which list is correct?', 'Quelle énumération est correcte ?'),
        [L3('Rot, Gelb und Grün sind Ampelfarben.', 'Rot, Gelb und Grün sind Ampelfarben.', 'Rot, Gelb und Grün sind Ampelfarben.'), L3('Rot Gelb, und Grün sind Ampelfarben.', 'Rot Gelb, und Grün sind Ampelfarben.', 'Rot Gelb, und Grün sind Ampelfarben.'),
          L3('Rot, Gelb, und Grün, sind Ampelfarben.', 'Rot, Gelb, und Grün, sind Ampelfarben.', 'Rot, Gelb, und Grün, sind Ampelfarben.'), L3('Rot, Gelb und, Grün sind Ampelfarben.', 'Rot, Gelb und, Grün sind Ampelfarben.', 'Rot, Gelb und, Grün sind Ampelfarben.')],
        L3('Komma zwischen Rot und Gelb, „und“ vor Grün.', 'Comma between Rot and Gelb, “und” before Grün.', 'Virgule entre Rot et Gelb, « und » devant Grün.')),
      Q(L3('„Die Stadt ___ in der ich wohne ___ ist klein.“ Wo stehen Kommas?', '“Die Stadt ___ in der ich wohne ___ ist klein.” Where do the commas go?', '« Die Stadt ___ in der ich wohne ___ ist klein. » Où vont les virgules ?'),
        [L3('In beiden Lücken', 'In both gaps', 'Dans les deux espaces'), L3('Nur in der ersten Lücke', 'Only in the first gap', 'Seulement dans le premier'),
          L3('Nur in der zweiten Lücke', 'Only in the second gap', 'Seulement dans le second'), L3('In keiner Lücke', 'In neither gap', 'Dans aucun')],
        L3('„in der ich wohne“ ist ein eingeschobener Relativsatz.', '“in der ich wohne” is an inserted relative clause.', '« in der ich wohne » est une relative insérée.'))
    ]
  },
  {
    id: 'binaer', nr: 12, icon: 'binary',
    fach: L3('Informatik', 'Computer science', 'Informatique'),
    title: L3('Das Binärsystem', 'The binary system', 'Le système binaire'),
    desc: L3('Bits und Bytes – und wie man zwischen Binär- und Dezimalzahlen umrechnet.',
      'Bits and bytes – and how to convert between binary and decimal numbers.',
      'Bits et octets – et comment passer du binaire au décimal.'),
    lessons: [
      {
        title: L3('Zahlen mit zwei Ziffern', 'Numbers with two digits', 'Des nombres avec deux chiffres'),
        text: [
          L3('Computer speichern alles mit nur zwei Zuständen, zum Beispiel Strom an oder aus. Man schreibt dafür 1 und 0.',
            'Computers store everything using just two states, for example current on or off. These are written as 1 and 0.',
            'Les ordinateurs enregistrent tout avec seulement deux états, par exemple courant ou pas de courant. On les note 1 et 0.'),
          L3('Eine einzelne 0 oder 1 heißt Bit. 8 Bit ergeben ein Byte.',
            'A single 0 or 1 is called a bit. 8 bits make one byte.',
            'Un seul 0 ou 1 s’appelle un bit. 8 bits forment un octet.'),
          L3('Mit einem Byte kann man 2⁸ = 256 verschiedene Werte darstellen, zum Beispiel die Zahlen von 0 bis 255.',
            'With one byte you can represent 2⁸ = 256 different values, for example the numbers from 0 to 255.',
            'Avec un octet, on peut représenter 2⁸ = 256 valeurs différentes, par exemple les nombres de 0 à 255.',
            'Mit einem Byte kann man 2 hoch 8, also 256 verschiedene Werte darstellen, zum Beispiel die Zahlen von 0 bis 255.')
        ],
        points: [
          L3('Bit = eine 0 oder 1', 'Bit = one 0 or 1', 'Bit = un 0 ou un 1'),
          L3('8 Bit = 1 Byte', '8 bits = 1 byte', '8 bits = 1 octet'),
          L3('1 Byte: 256 Werte (0 bis 255)', '1 byte: 256 values (0 to 255)', '1 octet : 256 valeurs (0 à 255)')
        ],
        quiz: [
          Q(L3('Wie viele Bit hat ein Byte?', 'How many bits are in a byte?', 'Combien de bits dans un octet ?'),
            [L3('8', '8', '8'), L3('2', '2', '2'), L3('10', '10', '10'), L3('16', '16', '16')],
            L3('1 Byte = 8 Bit.', '1 byte = 8 bits.', '1 octet = 8 bits.')),
          Q(L3('Wie viele verschiedene Werte passen in ein Byte?', 'How many different values fit in one byte?', 'Combien de valeurs différentes tiennent dans un octet ?'),
            [L3('256', '256', '256'), L3('255', '255', '255'), L3('8', '8', '8'), L3('1000', '1000', '1000')],
            L3('2⁸ = 256 Werte – von 0 bis 255.', '2⁸ = 256 values – from 0 to 255.', '2⁸ = 256 valeurs – de 0 à 255.')),
          Q(L3('Was ist ein Bit?', 'What is a bit?', 'Qu’est-ce qu’un bit ?'),
            [L3('Eine einzelne 0 oder 1', 'A single 0 or 1', 'Un seul 0 ou 1'), L3('Acht Zeichen', 'Eight characters', 'Huit caractères'), L3('Ein Buchstabe', 'A letter', 'Une lettre'), L3('Tausend Byte', 'A thousand bytes', 'Mille octets')],
            L3('Bit ist die kleinste Informationseinheit.', 'A bit is the smallest unit of information.', 'Le bit est la plus petite unité d’information.'))
        ]
      },
      {
        title: L3('Von binär nach dezimal', 'From binary to decimal', 'Du binaire au décimal'),
        text: [
          L3('Im Dezimalsystem ist jede Stelle zehnmal so viel wert wie die Stelle rechts davon: 1, 10, 100 … Im Binärsystem ist jede Stelle doppelt so viel wert: 1, 2, 4, 8, 16 …',
            'In the decimal system each place is worth ten times the place to its right: 1, 10, 100 … In the binary system each place is worth twice as much: 1, 2, 4, 8, 16 …',
            'Dans le système décimal, chaque position vaut dix fois celle de droite : 1, 10, 100 … Dans le système binaire, chaque position vaut le double : 1, 2, 4, 8, 16 …'),
          L3('Man liest die Stellen von rechts nach links und addiert die Stellenwerte, an denen eine 1 steht.',
            'Read the places from right to left and add up the place values that have a 1.',
            'On lit les positions de droite à gauche et on additionne les valeurs des positions où se trouve un 1.'),
          L3('Beispiel: 1011 im Binärsystem ist 1 · 8 + 0 · 4 + 1 · 2 + 1 · 1 = 11.',
            'Example: 1011 in binary is 1 · 8 + 0 · 4 + 1 · 2 + 1 · 1 = 11.',
            'Exemple : 1011 en binaire vaut 1 · 8 + 0 · 4 + 1 · 2 + 1 · 1 = 11.',
            'Ein Beispiel: Die Binärzahl eins null eins eins ist eins mal 8 plus null mal 4 plus eins mal 2 plus eins mal 1, zusammen also 11.')
        ],
        points: [
          L3('Stellenwerte: 1, 2, 4, 8, 16, 32, 64, 128', 'Place values: 1, 2, 4, 8, 16, 32, 64, 128', 'Valeurs des positions : 1, 2, 4, 8, 16, 32, 64, 128'),
          L3('Werte mit einer 1 addieren', 'Add the values that have a 1', 'Additionner les valeurs où il y a un 1'),
          L3('1011₂ = 11', '1011₂ = 11', '1011₂ = 11')
        ],
        quiz: [
          Q(L3('Welche Dezimalzahl ist 101 (binär)?', 'Which decimal number is binary 101?', 'Quel nombre décimal correspond à 101 en binaire ?'),
            [L3('5', '5', '5'), L3('3', '3', '3'), L3('6', '6', '6'), L3('101', '101', '101')],
            L3('4 + 0 + 1 = 5.', '4 + 0 + 1 = 5.', '4 + 0 + 1 = 5.')),
          Q(L3('Welchen Wert hat die 4. Stelle von rechts im Binärsystem?', 'What is the value of the 4th place from the right in binary?', 'Quelle est la valeur de la 4e position en partant de la droite ?'),
            [L3('8', '8', '8'), L3('4', '4', '4'), L3('16', '16', '16'), L3('3', '3', '3')],
            L3('1, 2, 4, 8 – die vierte ist 8.', '1, 2, 4, 8 – the fourth is 8.', '1, 2, 4, 8 – la quatrième vaut 8.')),
          Q(L3('Welche Dezimalzahl ist 1111 (binär)?', 'Which decimal number is binary 1111?', 'Quel nombre décimal correspond à 1111 en binaire ?'),
            [L3('15', '15', '15'), L3('4', '4', '4'), L3('16', '16', '16'), L3('1111', '1111', '1111')],
            L3('8 + 4 + 2 + 1 = 15.', '8 + 4 + 2 + 1 = 15.', '8 + 4 + 2 + 1 = 15.'))
        ]
      },
      {
        title: L3('Von dezimal nach binär', 'From decimal to binary', 'Du décimal au binaire'),
        text: [
          L3('Man teilt die Zahl immer wieder durch 2 und schreibt jeweils den Rest auf. Die Reste von unten nach oben gelesen ergeben die Binärzahl.',
            'Divide the number by 2 again and again and write down the remainder each time. Read from bottom to top, the remainders give the binary number.',
            'On divise le nombre par 2 encore et encore en notant chaque reste. Lus de bas en haut, les restes donnent le nombre binaire.'),
          L3('Beispiel 13: 13 : 2 = 6 Rest 1, 6 : 2 = 3 Rest 0, 3 : 2 = 1 Rest 1, 1 : 2 = 0 Rest 1. Von unten nach oben gelesen: 1101.',
            'Example 13: 13 ÷ 2 = 6 remainder 1, 6 ÷ 2 = 3 r 0, 3 ÷ 2 = 1 r 1, 1 ÷ 2 = 0 r 1. Read from bottom to top: 1101.',
            'Exemple 13 : 13 : 2 = 6 reste 1, 6 : 2 = 3 reste 0, 3 : 2 = 1 reste 1, 1 : 2 = 0 reste 1. Lu de bas en haut : 1101.',
            'Ein Beispiel mit 13: 13 geteilt durch 2 ist 6, Rest 1. 6 geteilt durch 2 ist 3, Rest 0. 3 geteilt durch 2 ist 1, Rest 1. 1 geteilt durch 2 ist 0, Rest 1. Von unten nach oben gelesen ergibt das: eins eins null eins.'),
          L3('Zur Probe: 8 + 4 + 0 + 1 = 13. Auch Buchstaben werden als Zahlen gespeichert: Im ASCII-Code ist das große A die 65, binär 01000001.',
            'Check: 8 + 4 + 0 + 1 = 13. Letters are stored as numbers too: in ASCII, capital A is 65, in binary 01000001.',
            'Vérification : 8 + 4 + 0 + 1 = 13. Les lettres sont aussi enregistrées comme des nombres : en ASCII, le A majuscule vaut 65, en binaire 01000001.',
            'Zur Probe: 8 plus 4 plus 0 plus 1 ergibt 13. Auch Buchstaben werden als Zahlen gespeichert: Im Ascii Code ist das große A die Zahl 65, binär null eins null null null null null eins.')
        ],
        points: [
          L3('Immer durch 2 teilen, Rest notieren', 'Keep dividing by 2, note the remainder', 'Diviser par 2, noter le reste'),
          L3('Reste von unten nach oben lesen', 'Read the remainders from bottom to top', 'Lire les restes de bas en haut'),
          L3('13 = 1101₂', '13 = 1101₂', '13 = 1101₂')
        ],
        quiz: [
          Q(L3('Wie schreibt man 6 im Binärsystem?', 'How do you write 6 in binary?', 'Comment écrit-on 6 en binaire ?'),
            [L3('110', '110', '110'), L3('101', '101', '101'), L3('111', '111', '111'), L3('100', '100', '100')],
            L3('4 + 2 = 6 → 110.', '4 + 2 = 6 → 110.', '4 + 2 = 6 → 110.')),
          Q(L3('In welcher Reihenfolge liest man die Reste?', 'In which order do you read the remainders?', 'Dans quel ordre lit-on les restes ?'),
            [L3('Von unten nach oben', 'From bottom to top', 'De bas en haut'), L3('Von oben nach unten', 'From top to bottom', 'De haut en bas'),
              L3('Nur den ersten Rest', 'Only the first remainder', 'Seulement le premier reste'), L3('Gar nicht – man addiert sie', 'Not at all – you add them up', 'On ne les lit pas – on les additionne')],
            L3('Der letzte Rest ist die vorderste Stelle.', 'The last remainder is the leftmost digit.', 'Le dernier reste est le chiffre le plus à gauche.')),
          Q(L3('Wie schreibt man 10 im Binärsystem?', 'How do you write 10 in binary?', 'Comment écrit-on 10 en binaire ?'),
            [L3('1010', '1010', '1010'), L3('1001', '1001', '1001'), L3('1100', '1100', '1100'), L3('0110', '0110', '0110')],
            L3('8 + 2 = 10 → 1010.', '8 + 2 = 10 → 1010.', '8 + 2 = 10 → 1010.'))
        ]
      }
    ],
    final: [
      Q(L3('Welche Dezimalzahl ist 100 (binär)?', 'Which decimal number is binary 100?', 'Quel nombre décimal correspond à 100 en binaire ?'),
        [L3('4', '4', '4'), L3('100', '100', '100'), L3('2', '2', '2'), L3('8', '8', '8')],
        L3('Die 1 steht an der Stelle mit dem Wert 4.', 'The 1 is in the place worth 4.', 'Le 1 est à la position qui vaut 4.')),
      Q(L3('Welche ist die größte Zahl, die man mit 4 Bit schreiben kann?', 'What is the largest number you can write with 4 bits?', 'Quel est le plus grand nombre qu’on peut écrire avec 4 bits ?'),
        [L3('15', '15', '15'), L3('16', '16', '16'), L3('8', '8', '8'), L3('4', '4', '4')],
        L3('1111 = 8 + 4 + 2 + 1 = 15.', '1111 = 8 + 4 + 2 + 1 = 15.', '1111 = 8 + 4 + 2 + 1 = 15.')),
      Q(L3('Wie schreibt man 9 im Binärsystem?', 'How do you write 9 in binary?', 'Comment écrit-on 9 en binaire ?'),
        [L3('1001', '1001', '1001'), L3('1010', '1010', '1010'), L3('1100', '1100', '1100'), L3('0111', '0111', '0111')],
        L3('8 + 1 = 9 → 1001.', '8 + 1 = 9 → 1001.', '8 + 1 = 9 → 1001.')),
      Q(L3('Warum benutzen Computer das Binärsystem?', 'Why do computers use the binary system?', 'Pourquoi les ordinateurs utilisent-ils le binaire ?'),
        [L3('Zwei Zustände wie an und aus lassen sich technisch leicht unterscheiden', 'Two states like on and off are easy to tell apart technically', 'Deux états comme allumé et éteint sont faciles à distinguer techniquement'),
          L3('Binärzahlen sind immer kürzer als Dezimalzahlen', 'Binary numbers are always shorter than decimal ones', 'Les nombres binaires sont toujours plus courts'),
          L3('Computer können nicht weiter als bis 1 zählen', 'Computers cannot count past 1', 'Les ordinateurs ne savent pas compter au-delà de 1'),
          L3('Es gibt dafür keinen Grund', 'There is no reason', 'Il n’y a aucune raison')],
        L3('Binärzahlen sind sogar länger – aber technisch einfach und zuverlässig.', 'Binary numbers are actually longer – but technically simple and reliable.', 'Les nombres binaires sont même plus longs – mais simples et fiables techniquement.'))
    ],
    rechnen: [
      E(L3('Schreibe die Binärzahl 1011 als Dezimalzahl.', 'Write the binary number 1011 as a decimal number.', 'Écris le nombre binaire 1011 en décimal.'), ['11'],
        L3('8 + 0 + 2 + 1 = 11.', '8 + 0 + 2 + 1 = 11.', '8 + 0 + 2 + 1 = 11.')),
      E(L3('Schreibe die Dezimalzahl 6 als Binärzahl.', 'Write the decimal number 6 in binary.', 'Écris le nombre 6 en binaire.'), ['110'],
        L3('6 = 4 + 2 → 110.', '6 = 4 + 2 → 110.', '6 = 4 + 2 → 110.'))
    ]
  },
  {
    id: 'gleichungen', nr: 13, icon: 'eq',
    fach: L3('Mathematik', 'Maths', 'Mathématiques'),
    title: L3('Lineare Gleichungen', 'Linear equations', 'Les équations du premier degré'),
    desc: L3('Gleichungen Schritt für Schritt lösen – mit Klammern, x auf beiden Seiten und Textaufgaben.',
      'Solve equations step by step – with brackets, x on both sides and word problems.',
      'Résoudre des équations pas à pas – avec parenthèses, x des deux côtés et problèmes.'),
    lessons: [
      {
        title: L3('Das Waage-Prinzip', 'The balance principle', 'Le principe de la balance'),
        text: [
          L3('Eine Gleichung besteht aus zwei Seiten, die gleich viel wert sind – wie eine Waage im Gleichgewicht. Die gesuchte Zahl heißt meist x.',
            'An equation has two sides that are worth the same – like a balance that is level. The unknown number is usually called x.',
            'Une équation a deux membres qui valent autant l’un que l’autre – comme une balance en équilibre. Le nombre cherché s’appelle souvent x.'),
          L3('Man darf auf beiden Seiten dasselbe tun: dieselbe Zahl addieren oder subtrahieren, mit derselben Zahl multiplizieren oder durch dieselbe Zahl (nicht 0) teilen. Dann bleibt die Waage im Gleichgewicht.',
            'You may do the same thing to both sides: add or subtract the same number, multiply by the same number or divide by the same number (not 0). Then the balance stays level.',
            'On peut faire la même chose des deux côtés : ajouter ou soustraire le même nombre, multiplier ou diviser par le même nombre (pas 0). La balance reste alors en équilibre.'),
          L3('Beispiel: x + 5 = 12. Auf beiden Seiten 5 abziehen: x = 7. Probe: 7 + 5 = 12 – stimmt.',
            'Example: x + 5 = 12. Subtract 5 from both sides: x = 7. Check: 7 + 5 = 12 – correct.',
            'Exemple : x + 5 = 12. On soustrait 5 des deux côtés : x = 7. Vérification : 7 + 5 = 12 – c’est juste.',
            'Ein Beispiel: x plus 5 ist gleich 12. Auf beiden Seiten 5 abziehen, dann ist x gleich 7. Probe: 7 plus 5 ist 12. Stimmt.')
        ],
        points: [
          L3('Auf beiden Seiten immer dasselbe tun', 'Always do the same to both sides', 'Toujours faire la même chose des deux côtés'),
          L3('Ziel: x allein auf einer Seite', 'Goal: x on its own on one side', 'But : x seul d’un côté'),
          L3('Probe: Lösung einsetzen', 'Check: put the solution back in', 'Vérification : remplacer x par la solution')
        ],
        quiz: [
          Q(L3('Löse: x + 5 = 12', 'Solve: x + 5 = 12', 'Résous : x + 5 = 12'),
            [L3('x = 7', 'x = 7', 'x = 7'), L3('x = 17', 'x = 17', 'x = 17'), L3('x = 5', 'x = 5', 'x = 5'), L3('x = 60', 'x = 60', 'x = 60')],
            L3('Auf beiden Seiten 5 abziehen: x = 12 − 5 = 7.', 'Subtract 5 from both sides: x = 12 − 5 = 7.', 'On soustrait 5 des deux côtés : x = 12 − 5 = 7.')),
          Q(L3('Was darf man bei einer Gleichung tun?', 'What may you do with an equation?', 'Que peut-on faire avec une équation ?'),
            [L3('Auf beiden Seiten dasselbe rechnen', 'Do the same calculation on both sides', 'Faire le même calcul des deux côtés'),
              L3('Nur auf der linken Seite rechnen', 'Calculate on the left side only', 'Calculer seulement à gauche'),
              L3('Durch 0 teilen', 'Divide by 0', 'Diviser par 0'),
              L3('Die Seiten beliebig ändern', 'Change the sides as you like', 'Changer les membres comme on veut')],
            L3('Nur so bleibt die Waage im Gleichgewicht.', 'Only then does the balance stay level.', 'C’est la seule façon de garder l’équilibre.')),
          Q(L3('Wie macht man die Probe?', 'How do you check the answer?', 'Comment vérifier la solution ?'),
            [L3('Die Lösung für x einsetzen und nachrechnen', 'Put the solution in for x and calculate', 'Remplacer x par la solution et recalculer'),
              L3('Die Aufgabe noch einmal abschreiben', 'Copy the problem again', 'Recopier l’exercice'),
              L3('Das Ergebnis verdoppeln', 'Double the result', 'Doubler le résultat'),
              L3('Eine Probe ist nicht möglich', 'A check is not possible', 'On ne peut pas vérifier')],
            L3('Stimmen beide Seiten überein, ist die Lösung richtig.', 'If both sides match, the solution is correct.', 'Si les deux membres sont égaux, la solution est juste.'))
        ]
      },
      {
        title: L3('Umformen in zwei Schritten', 'Rearranging in two steps', 'Transformer en deux étapes'),
        text: [
          L3('Bei 3x − 4 = 11 stehen zwei Rechnungen um das x herum: mal 3 und minus 4. Man macht sie rückwärts rückgängig.',
            'In 3x − 4 = 11 there are two operations around x: times 3 and minus 4. You undo them in reverse order.',
            'Dans 3x − 4 = 11, il y a deux opérations autour de x : fois 3 et moins 4. On les annule dans l’ordre inverse.',
            'Bei 3 x minus 4 gleich 11 stehen zwei Rechnungen um das x herum: mal 3 und minus 4. Man macht sie rückwärts rückgängig.'),
          L3('Erst plus und minus, dann mal und geteilt: + 4 auf beiden Seiten ergibt 3x = 15. Dann : 3 ergibt x = 5.',
            'First plus and minus, then times and divide: + 4 on both sides gives 3x = 15. Then ÷ 3 gives x = 5.',
            'D’abord plus et moins, puis fois et divisé : + 4 des deux côtés donne 3x = 15. Puis : 3 donne x = 5.',
            'Erst plus und minus, dann mal und geteilt: Plus 4 auf beiden Seiten ergibt 3 x gleich 15. Dann geteilt durch 3 ergibt x gleich 5.'),
          L3('Man schreibt die Umformung oft rechts neben die Gleichung, zum Beispiel „| + 4“ oder „| : 3“. So sieht man jeden Schritt.',
            'People often write the step to the right of the equation, for example “| + 4” or “| ÷ 3”. That way every step is visible.',
            'On note souvent l’opération à droite de l’équation, par exemple « | + 4 » ou « | : 3 ». Ainsi, chaque étape est visible.',
            'Man schreibt die Umformung oft mit einem senkrechten Strich rechts neben die Gleichung, zum Beispiel plus 4 oder geteilt durch 3. So sieht man jeden Schritt.')
        ],
        points: [
          L3('Erst + und −, dann · und :', 'First + and −, then × and ÷', 'D’abord + et −, puis · et :'),
          L3('Umformung notieren: | + 4', 'Write down the step: | + 4', 'Noter l’opération : | + 4'),
          L3('3x − 4 = 11 → 3x = 15 → x = 5', '3x − 4 = 11 → 3x = 15 → x = 5', '3x − 4 = 11 → 3x = 15 → x = 5')
        ],
        quiz: [
          Q(L3('Löse: 2x = 18', 'Solve: 2x = 18', 'Résous : 2x = 18'),
            [L3('x = 9', 'x = 9', 'x = 9'), L3('x = 16', 'x = 16', 'x = 16'), L3('x = 36', 'x = 36', 'x = 36'), L3('x = 20', 'x = 20', 'x = 20')],
            L3('Beide Seiten durch 2 teilen: x = 9.', 'Divide both sides by 2: x = 9.', 'On divise les deux membres par 2 : x = 9.')),
          Q(L3('Löse: 4x + 2 = 22', 'Solve: 4x + 2 = 22', 'Résous : 4x + 2 = 22'),
            [L3('x = 5', 'x = 5', 'x = 5'), L3('x = 6', 'x = 6', 'x = 6'), L3('x = 4', 'x = 4', 'x = 4'), L3('x = 20', 'x = 20', 'x = 20')],
            L3('− 2 ergibt 4x = 20, dann : 4 ergibt x = 5.', '− 2 gives 4x = 20, then ÷ 4 gives x = 5.', '− 2 donne 4x = 20, puis : 4 donne x = 5.')),
          Q(L3('Was ist bei 5x − 3 = 12 der erste Schritt?', 'What is the first step for 5x − 3 = 12?', 'Quelle est la première étape pour 5x − 3 = 12 ?'),
            [L3('Auf beiden Seiten 3 addieren', 'Add 3 to both sides', 'Ajouter 3 des deux côtés'),
              L3('Auf beiden Seiten 3 abziehen', 'Subtract 3 from both sides', 'Soustraire 3 des deux côtés'),
              L3('Nur links durch 5 teilen', 'Divide only the left side by 5', 'Diviser seulement à gauche par 5'),
              L3('Mit 5 multiplizieren', 'Multiply by 5', 'Multiplier par 5')],
            L3('Das „− 3“ wird mit „+ 3“ rückgängig gemacht: 5x = 15, also x = 3.', 'The “− 3” is undone with “+ 3”: 5x = 15, so x = 3.', 'Le « − 3 » s’annule avec « + 3 » : 5x = 15, donc x = 3.'))
        ]
      },
      {
        title: L3('x auf beiden Seiten und Textaufgaben', 'x on both sides and word problems', 'x des deux côtés et problèmes'),
        text: [
          L3('Steht x auf beiden Seiten, bringt man zuerst alle x auf eine Seite. Bei 5x + 2 = 3x + 10 zieht man 3x ab: 2x + 2 = 10. Dann − 2 und : 2 ergibt x = 4.',
            'If x is on both sides, first bring all x terms to one side. For 5x + 2 = 3x + 10 subtract 3x: 2x + 2 = 10. Then − 2 and ÷ 2 gives x = 4.',
            'Si x est des deux côtés, on rassemble d’abord les x d’un côté. Pour 5x + 2 = 3x + 10, on soustrait 3x : 2x + 2 = 10. Puis − 2 et : 2 donnent x = 4.',
            'Steht x auf beiden Seiten, bringt man zuerst alle x auf eine Seite. Bei 5 x plus 2 gleich 3 x plus 10 zieht man 3 x ab und erhält 2 x plus 2 gleich 10. Dann minus 2 und geteilt durch 2, also x gleich 4.'),
          L3('Klammern löst man zuerst auf: 2(x + 3) = 14 wird zu 2x + 6 = 14. Daraus folgt 2x = 8 und x = 4.',
            'Expand brackets first: 2(x + 3) = 14 becomes 2x + 6 = 14. That gives 2x = 8 and x = 4.',
            'On développe d’abord les parenthèses : 2(x + 3) = 14 devient 2x + 6 = 14. On obtient 2x = 8 et x = 4.',
            'Klammern löst man zuerst auf: 2 mal, Klammer auf, x plus 3, Klammer zu, gleich 14 wird zu 2 x plus 6 gleich 14. Daraus folgt 2 x gleich 8 und x gleich 4.'),
          L3('Bei Textaufgaben übersetzt man den Text in eine Gleichung. Beispiel: Ein Handytarif kostet 10 € im Monat plus 2 € pro Gigabyte. Lisa zahlt 18 €. Gleichung: 10 + 2x = 18, also x = 4 Gigabyte.',
            'In word problems you translate the text into an equation. Example: A phone plan costs €10 a month plus €2 per gigabyte. Lisa pays €18. Equation: 10 + 2x = 18, so x = 4 gigabytes.',
            'Dans un problème, on traduit le texte en équation. Exemple : un forfait coûte 10 € par mois plus 2 € par gigaoctet. Lisa paie 18 €. Équation : 10 + 2x = 18, donc x = 4 gigaoctets.',
            'Bei Textaufgaben übersetzt man den Text in eine Gleichung. Ein Beispiel: Ein Handytarif kostet 10 Euro im Monat plus 2 Euro pro Gigabyte. Lisa zahlt 18 Euro. Die Gleichung lautet 10 plus 2 x gleich 18, also x gleich 4 Gigabyte.')
        ],
        points: [
          L3('Alle x auf eine Seite bringen', 'Bring all x to one side', 'Rassembler les x d’un côté'),
          L3('Klammern zuerst auflösen', 'Expand brackets first', 'Développer d’abord les parenthèses'),
          L3('Text → Gleichung → Lösung → Antwortsatz', 'Text → equation → solution → answer sentence', 'Texte → équation → solution → phrase réponse')
        ],
        quiz: [
          Q(L3('Löse: 7x − 4 = 3x + 8', 'Solve: 7x − 4 = 3x + 8', 'Résous : 7x − 4 = 3x + 8'),
            [L3('x = 3', 'x = 3', 'x = 3'), L3('x = 1', 'x = 1', 'x = 1'), L3('x = 12', 'x = 12', 'x = 12'), L3('x = 4', 'x = 4', 'x = 4')],
            L3('− 3x ergibt 4x − 4 = 8, dann + 4: 4x = 12, also x = 3.', '− 3x gives 4x − 4 = 8, then + 4: 4x = 12, so x = 3.', '− 3x donne 4x − 4 = 8, puis + 4 : 4x = 12, donc x = 3.')),
          Q(L3('Löse: 3(x − 2) = 12', 'Solve: 3(x − 2) = 12', 'Résous : 3(x − 2) = 12'),
            [L3('x = 6', 'x = 6', 'x = 6'), L3('x = 2', 'x = 2', 'x = 2'), L3('x = 4', 'x = 4', 'x = 4'), L3('x = 14', 'x = 14', 'x = 14')],
            L3('3x − 6 = 12, also 3x = 18 und x = 6.', '3x − 6 = 12, so 3x = 18 and x = 6.', '3x − 6 = 12, donc 3x = 18 et x = 6.')),
          Q(L3('Das Doppelte einer Zahl plus 6 ergibt 20. Welche Zahl ist es?', 'Twice a number plus 6 is 20. What is the number?', 'Le double d’un nombre plus 6 donne 20. Quel est ce nombre ?'),
            [L3('7', '7', '7'), L3('13', '13', '13'), L3('10', '10', '10'), L3('14', '14', '14')],
            L3('2x + 6 = 20 → 2x = 14 → x = 7.', '2x + 6 = 20 → 2x = 14 → x = 7.', '2x + 6 = 20 → 2x = 14 → x = 7.'))
        ]
      }
    ],
    final: [
      Q(L3('Löse: x : 4 = 3', 'Solve: x ÷ 4 = 3', 'Résous : x : 4 = 3'),
        [L3('x = 12', 'x = 12', 'x = 12'), L3('x = 7', 'x = 7', 'x = 7'), L3('x = 0,75', 'x = 0.75', 'x = 0,75'), L3('x = 1', 'x = 1', 'x = 1')],
        L3('Beide Seiten mal 4: x = 12.', 'Multiply both sides by 4: x = 12.', 'On multiplie les deux membres par 4 : x = 12.')),
      Q(L3('Löse: 6 − x = 2', 'Solve: 6 − x = 2', 'Résous : 6 − x = 2'),
        [L3('x = 4', 'x = 4', 'x = 4'), L3('x = 8', 'x = 8', 'x = 8'), L3('x = −4', 'x = −4', 'x = −4'), L3('x = 3', 'x = 3', 'x = 3')],
        L3('Probe: 6 − 4 = 2.', 'Check: 6 − 4 = 2.', 'Vérification : 6 − 4 = 2.')),
      Q(L3('Was passiert bei 2x + 3 = 2x + 5?', 'What happens with 2x + 3 = 2x + 5?', 'Que se passe-t-il avec 2x + 3 = 2x + 5 ?'),
        [L3('Es gibt keine Lösung', 'There is no solution', 'Il n’y a pas de solution'), L3('x = 1', 'x = 1', 'x = 1'), L3('x = 2', 'x = 2', 'x = 2'), L3('Jede Zahl ist eine Lösung', 'Every number is a solution', 'Tout nombre est solution')],
        L3('Nach − 2x bleibt 3 = 5 – das ist falsch, also gibt es keine Lösung.', 'After − 2x you are left with 3 = 5 – which is false, so there is no solution.', 'Après − 2x, il reste 3 = 5 – c’est faux, donc pas de solution.')),
      Q(L3('Ein Kinoticket kostet x €. Drei Tickets und ein Popcorn für 5 € kosten 32 €. Wie teuer ist ein Ticket?', 'A cinema ticket costs €x. Three tickets and popcorn for €5 cost €32. How much is one ticket?', 'Un billet de cinéma coûte x €. Trois billets et un pop-corn à 5 € coûtent 32 €. Combien coûte un billet ?'),
        [L3('9 €', '€9', '9 €'), L3('11 €', '€11', '11 €'), L3('8 €', '€8', '8 €'), L3('27 €', '€27', '27 €')],
        L3('3x + 5 = 32 → 3x = 27 → x = 9.', '3x + 5 = 32 → 3x = 27 → x = 9.', '3x + 5 = 32 → 3x = 27 → x = 9.'))
    ],
    rechnen: [
      E(L3('Löse: 4x − 7 = 21. x = ?', 'Solve: 4x − 7 = 21. x = ?', 'Résous : 4x − 7 = 21. x = ?'), ['7'],
        L3('4x = 28, x = 7.', '4x = 28, x = 7.', '4x = 28, x = 7.')),
      E(L3('Löse: 3(x + 2) = 24. x = ?', 'Solve: 3(x + 2) = 24. x = ?', 'Résous : 3(x + 2) = 24. x = ?'), ['6'],
        L3('3x + 6 = 24, 3x = 18, x = 6.', '3x + 6 = 24, 3x = 18, x = 6.', '3x + 6 = 24, 3x = 18, x = 6.')),
      E(L3('Löse: 7x + 1 = 2x + 21. x = ?', 'Solve: 7x + 1 = 2x + 21. x = ?', 'Résous : 7x + 1 = 2x + 21. x = ?'), ['4'],
        L3('5x = 20, x = 4.', '5x = 20, x = 4.', '5x = 20, x = 4.'))
    ]
  },
  {
    id: 'genetik', nr: 14, icon: 'dna',
    fach: L3('Biologie', 'Biology', 'Biologie'),
    title: L3('Genetik und Vererbung', 'Genetics and heredity', 'Génétique et hérédité'),
    desc: L3('DNA, Chromosomen, Zellteilung – und warum Kinder ihren Eltern ähneln.',
      'DNA, chromosomes, cell division – and why children look like their parents.',
      'ADN, chromosomes, division cellulaire – et pourquoi les enfants ressemblent à leurs parents.'),
    lessons: [
      {
        title: L3('DNA, Gene und Chromosomen', 'DNA, genes and chromosomes', 'ADN, gènes et chromosomes'),
        text: [
          L3('Die Erbinformation steckt in der DNA. Sie liegt vor allem im Zellkern und hat die Form einer verdrehten Strickleiter, der Doppelhelix.',
            'Genetic information is stored in DNA. It is found mainly in the cell nucleus and has the shape of a twisted rope ladder, the double helix.',
            'L’information génétique se trouve dans l’ADN. Il est surtout dans le noyau de la cellule et a la forme d’une échelle de corde torsadée : la double hélice.'),
          L3('Die Sprossen der Leiter bestehen aus vier Basen: Adenin (A), Thymin (T), Guanin (G) und Cytosin (C). Dabei passt A immer zu T und G immer zu C.',
            'The rungs of the ladder are made of four bases: adenine (A), thymine (T), guanine (G) and cytosine (C). A always pairs with T, and G always pairs with C.',
            'Les barreaux de l’échelle sont formés de quatre bases : adénine (A), thymine (T), guanine (G) et cytosine (C). A s’associe toujours à T, et G toujours à C.'),
          L3('Ein Gen ist ein Abschnitt der DNA mit der Bauanleitung für ein Eiweiß (Protein). Die DNA ist zu Chromosomen aufgewickelt. Körperzellen des Menschen haben 46 Chromosomen, also 23 Paare.',
            'A gene is a section of DNA with the instructions for building a protein. DNA is coiled into chromosomes. Human body cells have 46 chromosomes, that is 23 pairs.',
            'Un gène est une portion d’ADN qui contient le plan d’une protéine. L’ADN est enroulé en chromosomes. Les cellules du corps humain ont 46 chromosomes, soit 23 paires.')
        ],
        points: [
          L3('DNA = Doppelhelix im Zellkern', 'DNA = double helix in the nucleus', 'ADN = double hélice dans le noyau'),
          L3('Basenpaare: A–T und G–C', 'Base pairs: A–T and G–C', 'Paires de bases : A–T et G–C'),
          L3('Mensch: 46 Chromosomen (23 Paare)', 'Humans: 46 chromosomes (23 pairs)', 'Être humain : 46 chromosomes (23 paires)')
        ],
        quiz: [
          Q(L3('Welche Base passt zu Adenin (A)?', 'Which base pairs with adenine (A)?', 'Quelle base s’associe à l’adénine (A) ?'),
            [L3('Thymin (T)', 'Thymine (T)', 'Thymine (T)'), L3('Guanin (G)', 'Guanine (G)', 'Guanine (G)'), L3('Cytosin (C)', 'Cytosine (C)', 'Cytosine (C)'), L3('Adenin (A)', 'Adenine (A)', 'Adénine (A)')],
            L3('A–T und G–C gehören zusammen.', 'A–T and G–C belong together.', 'A–T et G–C vont ensemble.')),
          Q(L3('Wie viele Chromosomen hat eine Körperzelle des Menschen?', 'How many chromosomes does a human body cell have?', 'Combien de chromosomes a une cellule du corps humain ?'),
            [L3('46', '46', '46'), L3('23', '23', '23'), L3('48', '48', '48'), L3('92', '92', '92')],
            L3('46 Chromosomen in 23 Paaren.', '46 chromosomes in 23 pairs.', '46 chromosomes en 23 paires.')),
          Q(L3('Was ist ein Gen?', 'What is a gene?', 'Qu’est-ce qu’un gène ?'),
            [L3('Ein Abschnitt der DNA mit einer Bauanleitung', 'A section of DNA with building instructions', 'Une portion d’ADN avec un plan de construction'),
              L3('Ein ganzes Chromosom', 'A whole chromosome', 'Un chromosome entier'),
              L3('Eine Zelle ohne Kern', 'A cell without a nucleus', 'Une cellule sans noyau'),
              L3('Ein anderes Wort für Protein', 'Another word for protein', 'Un autre mot pour protéine')],
            L3('Gene enthalten die Anleitung für Proteine.', 'Genes contain the instructions for proteins.', 'Les gènes contiennent le plan des protéines.'))
        ]
      },
      {
        title: L3('Mitose und Meiose', 'Mitosis and meiosis', 'Mitose et méiose'),
        text: [
          L3('Bei der Mitose teilt sich eine Körperzelle in zwei Tochterzellen. Vorher wird die DNA verdoppelt, deshalb haben beide Tochterzellen genau dieselbe Erbinformation – je 46 Chromosomen.',
            'In mitosis a body cell divides into two daughter cells. The DNA is copied first, so both daughter cells have exactly the same genetic information – 46 chromosomes each.',
            'Lors de la mitose, une cellule du corps se divise en deux cellules filles. L’ADN est d’abord copié, donc les deux cellules filles ont exactement la même information génétique – 46 chromosomes chacune.'),
          L3('Mitose braucht der Körper zum Wachsen und um Zellen zu ersetzen, zum Beispiel bei einer Wunde.',
            'The body needs mitosis to grow and to replace cells, for example when a wound heals.',
            'Le corps a besoin de la mitose pour grandir et remplacer des cellules, par exemple quand une plaie guérit.'),
          L3('Bei der Meiose entstehen Keimzellen: Eizellen und Spermien. Sie haben nur 23 Chromosomen, also von jedem Paar eines. Bei der Befruchtung verschmelzen Ei und Spermium – die befruchtete Eizelle hat wieder 46 Chromosomen.',
            'Meiosis produces sex cells: egg cells and sperm. They have only 23 chromosomes, one from each pair. At fertilisation the egg and sperm fuse – the fertilised egg has 46 chromosomes again.',
            'La méiose produit les cellules sexuelles : ovules et spermatozoïdes. Elles n’ont que 23 chromosomes, un de chaque paire. À la fécondation, l’ovule et le spermatozoïde fusionnent – l’œuf fécondé a de nouveau 46 chromosomes.')
        ],
        points: [
          L3('Mitose: 2 gleiche Körperzellen (46)', 'Mitosis: 2 identical body cells (46)', 'Mitose : 2 cellules identiques (46)'),
          L3('Meiose: Keimzellen mit 23', 'Meiosis: sex cells with 23', 'Méiose : cellules sexuelles à 23'),
          L3('Befruchtung: 23 + 23 = 46', 'Fertilisation: 23 + 23 = 46', 'Fécondation : 23 + 23 = 46')
        ],
        quiz: [
          Q(L3('Wie viele Chromosomen hat eine Eizelle des Menschen?', 'How many chromosomes does a human egg cell have?', 'Combien de chromosomes a un ovule humain ?'),
            [L3('23', '23', '23'), L3('46', '46', '46'), L3('12', '12', '12'), L3('92', '92', '92')],
            L3('Keimzellen haben einen halben Satz: 23.', 'Sex cells have half a set: 23.', 'Les cellules sexuelles ont un demi-lot : 23.')),
          Q(L3('Was entsteht bei der Mitose?', 'What does mitosis produce?', 'Que produit la mitose ?'),
            [L3('Zwei Zellen mit gleicher Erbinformation', 'Two cells with the same genetic information', 'Deux cellules avec la même information génétique'),
              L3('Vier Keimzellen', 'Four sex cells', 'Quatre cellules sexuelles'),
              L3('Eine Zelle ohne DNA', 'A cell without DNA', 'Une cellule sans ADN'),
              L3('Zwei Zellen mit je 23 Chromosomen', 'Two cells with 23 chromosomes each', 'Deux cellules à 23 chromosomes')],
            L3('Mitose = Wachstum und Ersatz, gleiche Information.', 'Mitosis = growth and repair, same information.', 'Mitose = croissance et remplacement, même information.')),
          Q(L3('Warum braucht man die Meiose?', 'Why is meiosis needed?', 'Pourquoi la méiose est-elle nécessaire ?'),
            [L3('Damit nach der Befruchtung wieder 46 Chromosomen vorhanden sind', 'So that there are 46 chromosomes again after fertilisation', 'Pour qu’il y ait de nouveau 46 chromosomes après la fécondation'),
              L3('Damit Wunden heilen', 'So that wounds heal', 'Pour que les plaies guérissent'),
              L3('Damit Zellen größer werden', 'So that cells get bigger', 'Pour que les cellules grandissent'),
              L3('Damit die DNA verschwindet', 'So that DNA disappears', 'Pour que l’ADN disparaisse')],
            L3('Ohne Halbierung würde sich die Zahl in jeder Generation verdoppeln.', 'Without halving, the number would double in every generation.', 'Sans division par deux, le nombre doublerait à chaque génération.'))
        ]
      },
      {
        title: L3('Die Regeln von Mendel', 'Mendel’s rules', 'Les lois de Mendel'),
        text: [
          L3('Der Mönch Gregor Mendel kreuzte im 19. Jahrhundert Erbsen und fand Regeln der Vererbung. Er gilt als Begründer der Genetik.',
            'In the 19th century the monk Gregor Mendel crossed pea plants and discovered rules of heredity. He is seen as the founder of genetics.',
            'Au XIXe siècle, le moine Gregor Mendel a croisé des petits pois et découvert des règles de l’hérédité. Il est considéré comme le fondateur de la génétique.',
            'Der Mönch Gregor Mendel kreuzte im 19. Jahrhundert Erbsen und fand Regeln der Vererbung. Er gilt als Begründer der Genetik.'),
          L3('Von jedem Gen gibt es zwei Varianten (Allele), eine von jedem Elternteil. Ein dominantes Allel (großer Buchstabe, A) setzt sich durch. Ein rezessives Allel (kleiner Buchstabe, a) zeigt sich nur, wenn es doppelt vorhanden ist (aa).',
            'Each gene comes in two versions (alleles), one from each parent. A dominant allele (capital letter, A) wins. A recessive allele (small letter, a) only shows when there are two of them (aa).',
            'Chaque gène existe en deux versions (allèles), une de chaque parent. Un allèle dominant (majuscule, A) s’impose. Un allèle récessif (minuscule, a) n’apparaît que s’il est en double (aa).',
            'Von jedem Gen gibt es zwei Varianten, die Allele, eine von jedem Elternteil. Ein dominantes Allel, geschrieben mit großem A, setzt sich durch. Ein rezessives Allel, geschrieben mit kleinem a, zeigt sich nur, wenn es doppelt vorhanden ist.'),
          L3('Kreuzt man reinerbig rot blühende (AA) mit reinerbig weiß blühenden Erbsen (aa), sind alle Kinder Aa und blühen rot (Uniformitätsregel). Kreuzt man diese untereinander, blühen drei Viertel rot und ein Viertel weiß – Verhältnis 3 : 1 (Spaltungsregel).',
            'If you cross pure-bred red-flowered (AA) with pure-bred white-flowered peas (aa), all offspring are Aa and flower red (law of uniformity). If you cross these with each other, three quarters flower red and one quarter white – a 3 : 1 ratio (law of segregation).',
            'Si l’on croise des pois purs à fleurs rouges (AA) avec des pois purs à fleurs blanches (aa), tous les descendants sont Aa et rouges (loi d’uniformité). Si on les croise entre eux, trois quarts sont rouges et un quart blancs – rapport 3 : 1 (loi de ségrégation).',
            'Kreuzt man reinerbig rot blühende Erbsen, groß A groß A, mit reinerbig weiß blühenden, klein a klein a, sind alle Kinder groß A klein a und blühen rot. Das ist die Uniformitätsregel. Kreuzt man diese untereinander, blühen drei Viertel rot und ein Viertel weiß, im Verhältnis 3 zu 1. Das ist die Spaltungsregel.')
        ],
        points: [
          L3('Dominant (A) setzt sich durch', 'Dominant (A) wins', 'Dominant (A) s’impose'),
          L3('Rezessiv (a) zeigt sich nur bei aa', 'Recessive (a) only shows in aa', 'Récessif (a) n’apparaît que chez aa'),
          L3('Aa × Aa → 3 : 1', 'Aa × Aa → 3 : 1', 'Aa × Aa → 3 : 1')
        ],
        quiz: [
          Q(L3('AA wird mit aa gekreuzt. Welche Erbanlagen haben alle Kinder?', 'AA is crossed with aa. Which alleles do all offspring have?', 'On croise AA avec aa. Quels allèles ont tous les descendants ?'),
            [L3('Aa', 'Aa', 'Aa'), L3('AA', 'AA', 'AA'), L3('aa', 'aa', 'aa'), L3('Die Hälfte AA, die Hälfte aa', 'Half AA, half aa', 'Moitié AA, moitié aa')],
            L3('Jedes Kind bekommt ein A und ein a.', 'Every offspring gets one A and one a.', 'Chaque descendant reçoit un A et un a.')),
          Q(L3('Welches Verhältnis zeigt sich bei Aa × Aa (dominant-rezessiv)?', 'Which ratio appears with Aa × Aa (dominant-recessive)?', 'Quel rapport obtient-on avec Aa × Aa (dominant-récessif) ?'),
            [L3('3 : 1', '3 : 1', '3 : 1'), L3('1 : 1', '1 : 1', '1 : 1'), L3('2 : 1', '2 : 1', '2 : 1'), L3('Alle gleich', 'All the same', 'Tous pareils')],
            L3('AA, Aa, Aa zeigen das dominante Merkmal, nur aa das rezessive.', 'AA, Aa, Aa show the dominant trait; only aa shows the recessive one.', 'AA, Aa, Aa montrent le caractère dominant ; seul aa montre le récessif.')),
          Q(L3('Wann zeigt sich ein rezessives Merkmal?', 'When does a recessive trait show?', 'Quand un caractère récessif apparaît-il ?'),
            [L3('Nur wenn beide Allele rezessiv sind (aa)', 'Only when both alleles are recessive (aa)', 'Seulement si les deux allèles sont récessifs (aa)'),
              L3('Immer', 'Always', 'Toujours'), L3('Bei Aa', 'With Aa', 'Chez Aa'), L3('Nie', 'Never', 'Jamais')],
            L3('Ein dominantes A überdeckt das a.', 'A dominant A masks the a.', 'Un A dominant masque le a.'))
        ]
      }
    ],
    final: [
      Q(L3('Wer gilt als Begründer der Genetik?', 'Who is seen as the founder of genetics?', 'Qui est considéré comme le fondateur de la génétique ?'),
        [L3('Gregor Mendel', 'Gregor Mendel', 'Gregor Mendel'), L3('Charles Darwin', 'Charles Darwin', 'Charles Darwin'), L3('Robert Koch', 'Robert Koch', 'Robert Koch'), L3('Marie Curie', 'Marie Curie', 'Marie Curie')],
        L3('Mendel fand die Regeln mit Erbsen.', 'Mendel found the rules using peas.', 'Mendel a trouvé les lois grâce aux petits pois.')),
      Q(L3('Wo liegt die DNA in einer Tierzelle hauptsächlich?', 'Where is most of the DNA in an animal cell?', 'Où se trouve surtout l’ADN dans une cellule animale ?'),
        [L3('Im Zellkern', 'In the nucleus', 'Dans le noyau'), L3('In der Zellmembran', 'In the cell membrane', 'Dans la membrane'), L3('Im Zellplasma, frei verteilt', 'Spread freely in the cytoplasm', 'Libre dans le cytoplasme'), L3('In der Vakuole', 'In the vacuole', 'Dans la vacuole')],
        L3('Der Zellkern ist die „Steuerzentrale“.', 'The nucleus is the “control centre”.', 'Le noyau est le « centre de commande ».')),
      Q(L3('Aa × Aa: Wie wahrscheinlich ist ein Kind mit aa?', 'Aa × Aa: how likely is an offspring with aa?', 'Aa × Aa : quelle est la probabilité d’un descendant aa ?'),
        [L3('25 %', '25 %', '25 %'), L3('50 %', '50 %', '50 %'), L3('75 %', '75 %', '75 %'), L3('0 %', '0 %', '0 %')],
        L3('Möglich sind AA, Aa, aA, aa – eine von vier Möglichkeiten.', 'Possible are AA, Aa, aA, aa – one in four.', 'Possibles : AA, Aa, aA, aa – une chance sur quatre.')),
      Q(L3('Was ist eine Mutation?', 'What is a mutation?', 'Qu’est-ce qu’une mutation ?'),
        [L3('Eine Veränderung der Erbinformation', 'A change in the genetic information', 'Une modification de l’information génétique'),
          L3('Eine besonders schnelle Zellteilung', 'A particularly fast cell division', 'Une division cellulaire très rapide'),
          L3('Eine Krankheit durch Bakterien', 'A disease caused by bacteria', 'Une maladie due à des bactéries'),
          L3('Das Verdoppeln der DNA vor der Mitose', 'Copying DNA before mitosis', 'La copie de l’ADN avant la mitose')],
        L3('Mutationen können harmlos, schädlich oder selten auch nützlich sein.', 'Mutations can be harmless, harmful or, rarely, useful.', 'Les mutations peuvent être sans effet, nuisibles ou, rarement, utiles.'))
    ]
  },
  {
    id: 'saeuren', nr: 15, icon: 'drop',
    fach: L3('Chemie', 'Chemistry', 'Chimie'),
    title: L3('Säuren, Laugen und pH-Wert', 'Acids, alkalis and pH', 'Acides, bases et pH'),
    desc: L3('Was „sauer“ und „basisch“ bedeutet, wie man es misst und was bei der Neutralisation passiert.',
      'What “acidic” and “alkaline” mean, how to measure them and what happens in neutralisation.',
      'Ce que veulent dire « acide » et « basique », comment les mesurer et ce qui se passe lors de la neutralisation.'),
    lessons: [
      {
        title: L3('Die pH-Skala', 'The pH scale', 'L’échelle de pH'),
        text: [
          L3('Der pH-Wert zeigt, wie sauer oder basisch eine Lösung ist. Die Skala reicht meist von 0 bis 14.',
            'The pH value shows how acidic or alkaline a solution is. The scale usually runs from 0 to 14.',
            'Le pH indique si une solution est acide ou basique. L’échelle va en général de 0 à 14.',
            'Der p H Wert zeigt, wie sauer oder basisch eine Lösung ist. Die Skala reicht meist von 0 bis 14.'),
          L3('pH 7 ist neutral, wie reines Wasser. Unter 7 ist eine Lösung sauer, über 7 basisch (alkalisch). Basische Lösungen heißen auch Laugen.',
            'pH 7 is neutral, like pure water. Below 7 a solution is acidic, above 7 it is alkaline (basic). Alkaline solutions are also called alkalis.',
            'Un pH de 7 est neutre, comme l’eau pure. En dessous de 7, la solution est acide ; au-dessus de 7, elle est basique.',
            'p H 7 ist neutral, wie reines Wasser. Unter 7 ist eine Lösung sauer, über 7 basisch, also alkalisch. Basische Lösungen heißen auch Laugen.'),
          L3('Beispiele: Magensäure hat etwa pH 1 bis 2, Zitronensaft etwa pH 2, Seifenlauge etwa pH 10. Ein Schritt auf der Skala bedeutet zehnmal so sauer: pH 3 ist zehnmal saurer als pH 4.',
            'Examples: stomach acid is about pH 1 to 2, lemon juice about pH 2, soapy water about pH 10. One step on the scale means ten times as acidic: pH 3 is ten times more acidic than pH 4.',
            'Exemples : le suc gastrique a un pH d’environ 1 à 2, le jus de citron environ 2, l’eau savonneuse environ 10. Un cran sur l’échelle signifie dix fois plus acide : pH 3 est dix fois plus acide que pH 4.',
            'Beispiele: Magensäure hat etwa p H 1 bis 2, Zitronensaft etwa p H 2, Seifenlauge etwa p H 10. Ein Schritt auf der Skala bedeutet zehnmal so sauer: p H 3 ist zehnmal saurer als p H 4.')
        ],
        points: [
          L3('pH 7 = neutral', 'pH 7 = neutral', 'pH 7 = neutre'),
          L3('unter 7 sauer, über 7 basisch', 'below 7 acidic, above 7 alkaline', 'sous 7 acide, au-dessus de 7 basique'),
          L3('1 pH-Stufe = Faktor 10', '1 pH step = factor of 10', '1 unité de pH = facteur 10')
        ],
        quiz: [
          Q(L3('Welchen pH-Wert hat reines Wasser?', 'What pH does pure water have?', 'Quel est le pH de l’eau pure ?'),
            [L3('7', '7', '7'), L3('0', '0', '0'), L3('1', '1', '1'), L3('14', '14', '14')],
            L3('Reines Wasser ist neutral: pH 7.', 'Pure water is neutral: pH 7.', 'L’eau pure est neutre : pH 7.')),
          Q(L3('Eine Lösung hat pH 12. Sie ist …', 'A solution has pH 12. It is …', 'Une solution a un pH de 12. Elle est …'),
            [L3('basisch', 'alkaline', 'basique'), L3('sauer', 'acidic', 'acide'), L3('neutral', 'neutral', 'neutre'), L3('nicht messbar', 'impossible to measure', 'impossible à mesurer')],
            L3('Über 7 ist basisch.', 'Above 7 is alkaline.', 'Au-dessus de 7, c’est basique.')),
          Q(L3('Was ist am sauersten?', 'Which is the most acidic?', 'Lequel est le plus acide ?'),
            [L3('Magensäure', 'Stomach acid', 'Le suc gastrique'), L3('Reines Wasser', 'Pure water', 'L’eau pure'), L3('Seifenlauge', 'Soapy water', 'L’eau savonneuse'), L3('Milch', 'Milk', 'Le lait')],
            L3('Magensäure hat mit etwa pH 1–2 den kleinsten Wert.', 'Stomach acid has the lowest value, about pH 1–2.', 'Le suc gastrique a la valeur la plus basse, environ 1–2.'))
        ]
      },
      {
        title: L3('Säuren, Laugen und Indikatoren', 'Acids, alkalis and indicators', 'Acides, bases et indicateurs'),
        text: [
          L3('Säuren geben in Wasser Wasserstoff-Ionen (H⁺) ab. Dabei entstehen Oxonium-Ionen (H₃O⁺). Sie machen eine Lösung sauer. Beispiele: Salzsäure (HCl), Schwefelsäure (H₂SO₄) und Essigsäure im Essig.',
            'Acids release hydrogen ions (H⁺) in water. This forms hydronium ions (H₃O⁺), which make a solution acidic. Examples: hydrochloric acid (HCl), sulfuric acid (H₂SO₄) and acetic acid in vinegar.',
            'Les acides libèrent des ions hydrogène (H⁺) dans l’eau. Il se forme des ions oxonium (H₃O⁺), qui rendent la solution acide. Exemples : acide chlorhydrique (HCl), acide sulfurique (H₂SO₄) et acide acétique dans le vinaigre.',
            'Säuren geben in Wasser Wasserstoff Ionen ab. Dabei entstehen Oxonium Ionen. Sie machen eine Lösung sauer. Beispiele sind Salzsäure, Schwefelsäure und Essigsäure im Essig.'),
          L3('Laugen enthalten Hydroxid-Ionen (OH⁻). Sie machen eine Lösung basisch. Ein Beispiel ist Natronlauge, eine Lösung von Natriumhydroxid (NaOH) in Wasser. Laugen fühlen sich seifig an und sind ätzend.',
            'Alkalis contain hydroxide ions (OH⁻), which make a solution alkaline. One example is sodium hydroxide solution, NaOH dissolved in water. Alkalis feel soapy and are corrosive.',
            'Les bases contiennent des ions hydroxyde (OH⁻), qui rendent la solution basique. Un exemple est la soude, une solution d’hydroxyde de sodium (NaOH) dans l’eau. Les bases sont savonneuses au toucher et corrosives.',
            'Laugen enthalten Hydroxid Ionen. Sie machen eine Lösung basisch. Ein Beispiel ist Natronlauge, eine Lösung von Natriumhydroxid in Wasser. Laugen fühlen sich seifig an und sind ätzend.'),
          L3('Indikatoren zeigen den pH-Wert durch ihre Farbe. Universalindikator wird in sauren Lösungen rot, in neutralen grün und in basischen blau bis violett. Auch Rotkohlsaft ändert seine Farbe.',
            'Indicators show the pH by their colour. Universal indicator turns red in acidic solutions, green in neutral ones and blue to purple in alkaline ones. Red cabbage juice changes colour too.',
            'Les indicateurs montrent le pH par leur couleur. L’indicateur universel devient rouge en milieu acide, vert en milieu neutre et bleu à violet en milieu basique. Le jus de chou rouge change aussi de couleur.',
            'Indikatoren zeigen den p H Wert durch ihre Farbe. Universalindikator wird in sauren Lösungen rot, in neutralen grün und in basischen blau bis violett. Auch Rotkohlsaft ändert seine Farbe.')
        ],
        points: [
          L3('Säure: H₃O⁺-Ionen in Wasser', 'Acid: H₃O⁺ ions in water', 'Acide : ions H₃O⁺ dans l’eau'),
          L3('Lauge: OH⁻-Ionen', 'Alkali: OH⁻ ions', 'Base : ions OH⁻'),
          L3('Universalindikator: rot – grün – blau', 'Universal indicator: red – green – blue', 'Indicateur universel : rouge – vert – bleu')
        ],
        quiz: [
          Q(L3('Welche Ionen machen eine Lösung sauer?', 'Which ions make a solution acidic?', 'Quels ions rendent une solution acide ?'),
            [L3('Oxonium-Ionen (H₃O⁺)', 'Hydronium ions (H₃O⁺)', 'Ions oxonium (H₃O⁺)'), L3('Hydroxid-Ionen (OH⁻)', 'Hydroxide ions (OH⁻)', 'Ions hydroxyde (OH⁻)'),
              L3('Natrium-Ionen (Na⁺)', 'Sodium ions (Na⁺)', 'Ions sodium (Na⁺)'), L3('Chlorid-Ionen (Cl⁻)', 'Chloride ions (Cl⁻)', 'Ions chlorure (Cl⁻)')],
            L3('Säuren geben H⁺ ab, es entsteht H₃O⁺.', 'Acids release H⁺, forming H₃O⁺.', 'Les acides libèrent H⁺, il se forme H₃O⁺.')),
          Q(L3('Welche Farbe zeigt Universalindikator in einer sauren Lösung?', 'What colour does universal indicator show in an acidic solution?', 'Quelle couleur prend l’indicateur universel en milieu acide ?'),
            [L3('Rot', 'Red', 'Rouge'), L3('Grün', 'Green', 'Vert'), L3('Blau', 'Blue', 'Bleu'), L3('Farblos', 'Colourless', 'Incolore')],
            L3('Sauer = rot, neutral = grün, basisch = blau.', 'Acidic = red, neutral = green, alkaline = blue.', 'Acide = rouge, neutre = vert, basique = bleu.')),
          Q(L3('Was ist Natronlauge?', 'What is sodium hydroxide solution?', 'Qu’est-ce que la soude ?'),
            [L3('Natriumhydroxid in Wasser gelöst', 'Sodium hydroxide dissolved in water', 'De l’hydroxyde de sodium dissous dans l’eau'),
              L3('Kochsalz in Wasser', 'Table salt in water', 'Du sel de cuisine dans l’eau'),
              L3('Eine starke Säure', 'A strong acid', 'Un acide fort'),
              L3('Reines Wasser', 'Pure water', 'De l’eau pure')],
            L3('NaOH in Wasser ergibt Natronlauge – eine starke Lauge.', 'NaOH in water gives sodium hydroxide solution – a strong alkali.', 'NaOH dans l’eau donne la soude – une base forte.'))
        ]
      },
      {
        title: L3('Neutralisation und Sicherheit', 'Neutralisation and safety', 'Neutralisation et sécurité'),
        text: [
          L3('Gibt man eine Säure und eine Lauge zusammen, heben sie sich auf: Es entstehen ein Salz und Wasser. Das heißt Neutralisation.',
            'When an acid and an alkali are mixed, they cancel each other out: a salt and water are formed. This is called neutralisation.',
            'Quand on mélange un acide et une base, ils s’annulent : il se forme un sel et de l’eau. C’est la neutralisation.'),
          L3('Beispiel: Salzsäure + Natronlauge → Kochsalz + Wasser (HCl + NaOH → NaCl + H₂O). Im Kern reagieren die Ionen: H₃O⁺ + OH⁻ → 2 H₂O.',
            'Example: hydrochloric acid + sodium hydroxide → table salt + water (HCl + NaOH → NaCl + H₂O). At the core, the ions react: H₃O⁺ + OH⁻ → 2 H₂O.',
            'Exemple : acide chlorhydrique + soude → sel de cuisine + eau (HCl + NaOH → NaCl + H₂O). Au fond, ce sont les ions qui réagissent : H₃O⁺ + OH⁻ → 2 H₂O.',
            'Ein Beispiel: Salzsäure und Natronlauge ergeben Kochsalz und Wasser. Im Kern reagieren die Ionen: Ein Oxonium Ion und ein Hydroxid Ion werden zu zwei Wassermolekülen.'),
          L3('Mit Säuren und Laugen arbeitet man immer mit Schutzbrille. Beim Verdünnen gibt man die Säure ins Wasser, nicht umgekehrt: „Erst das Wasser, dann die Säure, sonst geschieht das Ungeheure.“',
            'Always wear safety goggles when working with acids and alkalis. When diluting, add the acid to the water, not the other way round – otherwise it can spit violently.',
            'On travaille toujours avec des lunettes de protection. Pour diluer, on verse l’acide dans l’eau, jamais l’inverse – sinon ça peut gicler violemment.')
        ],
        points: [
          L3('Säure + Lauge → Salz + Wasser', 'Acid + alkali → salt + water', 'Acide + base → sel + eau'),
          L3('H₃O⁺ + OH⁻ → 2 H₂O', 'H₃O⁺ + OH⁻ → 2 H₂O', 'H₃O⁺ + OH⁻ → 2 H₂O'),
          L3('Erst das Wasser, dann die Säure', 'Water first, then the acid', 'D’abord l’eau, puis l’acide')
        ],
        quiz: [
          Q(L3('Was entsteht bei einer Neutralisation?', 'What is formed in a neutralisation?', 'Que se forme-t-il lors d’une neutralisation ?'),
            [L3('Ein Salz und Wasser', 'A salt and water', 'Un sel et de l’eau'), L3('Nur Gas', 'Only gas', 'Seulement du gaz'),
              L3('Eine stärkere Säure', 'A stronger acid', 'Un acide plus fort'), L3('Metall', 'Metal', 'Du métal')],
            L3('Säure + Lauge → Salz + Wasser.', 'Acid + alkali → salt + water.', 'Acide + base → sel + eau.')),
          Q(L3('Welches Salz entsteht aus Salzsäure und Natronlauge?', 'Which salt forms from hydrochloric acid and sodium hydroxide?', 'Quel sel se forme avec l’acide chlorhydrique et la soude ?'),
            [L3('Natriumchlorid (Kochsalz)', 'Sodium chloride (table salt)', 'Chlorure de sodium (sel de cuisine)'), L3('Kalk', 'Limestone', 'Calcaire'),
              L3('Natriumsulfat', 'Sodium sulfate', 'Sulfate de sodium'), L3('Zucker', 'Sugar', 'Sucre')],
            L3('Na aus der Lauge, Cl aus der Säure: NaCl.', 'Na from the alkali, Cl from the acid: NaCl.', 'Na vient de la base, Cl de l’acide : NaCl.')),
          Q(L3('Wie verdünnt man eine Säure richtig?', 'How do you dilute an acid correctly?', 'Comment dilue-t-on correctement un acide ?'),
            [L3('Säure langsam ins Wasser geben', 'Slowly add the acid to the water', 'Verser lentement l’acide dans l’eau'),
              L3('Wasser schnell in die Säure kippen', 'Pour water quickly into the acid', 'Verser vite l’eau dans l’acide'),
              L3('Beides gleichzeitig erhitzen', 'Heat both at the same time', 'Chauffer les deux en même temps'),
              L3('Ohne Schutzbrille arbeiten', 'Work without goggles', 'Travailler sans lunettes')],
            L3('Erst das Wasser, dann die Säure – und immer mit Schutzbrille.', 'Water first, then the acid – and always with goggles.', 'D’abord l’eau, puis l’acide – et toujours avec des lunettes.'))
        ]
      }
    ],
    final: [
      Q(L3('pH 3 ist im Vergleich zu pH 4 …', 'Compared with pH 4, pH 3 is …', 'Par rapport à un pH de 4, un pH de 3 est …'),
        [L3('zehnmal saurer', 'ten times more acidic', 'dix fois plus acide'), L3('etwas weniger sauer', 'slightly less acidic', 'un peu moins acide'),
          L3('genauso sauer', 'just as acidic', 'aussi acide'), L3('basisch', 'alkaline', 'basique')],
        L3('Jede pH-Stufe ist ein Faktor 10.', 'Each pH step is a factor of 10.', 'Chaque unité de pH est un facteur 10.')),
      Q(L3('Welche Säure ist in der Magensäure enthalten?', 'Which acid is in stomach acid?', 'Quel acide contient le suc gastrique ?'),
        [L3('Salzsäure', 'Hydrochloric acid', 'L’acide chlorhydrique'), L3('Essigsäure', 'Acetic acid', 'L’acide acétique'), L3('Zitronensäure', 'Citric acid', 'L’acide citrique'), L3('Schwefelsäure', 'Sulfuric acid', 'L’acide sulfurique')],
        L3('Der Magen bildet verdünnte Salzsäure.', 'The stomach produces dilute hydrochloric acid.', 'L’estomac produit de l’acide chlorhydrique dilué.')),
      Q(L3('Welcher Stoff kann als Indikator dienen?', 'Which substance can be used as an indicator?', 'Quelle substance peut servir d’indicateur ?'),
        [L3('Rotkohlsaft', 'Red cabbage juice', 'Le jus de chou rouge'), L3('Leitungswasser', 'Tap water', 'L’eau du robinet'), L3('Speiseöl', 'Cooking oil', 'L’huile de cuisine'), L3('Kochsalz', 'Table salt', 'Le sel de cuisine')],
        L3('Rotkohlsaft wechselt die Farbe je nach pH-Wert.', 'Red cabbage juice changes colour depending on the pH.', 'Le jus de chou rouge change de couleur selon le pH.')),
      Q(L3('Welche Ionen enthält eine Lauge?', 'Which ions does an alkali contain?', 'Quels ions contient une base ?'),
        [L3('Hydroxid-Ionen (OH⁻)', 'Hydroxide ions (OH⁻)', 'Ions hydroxyde (OH⁻)'), L3('Oxonium-Ionen (H₃O⁺)', 'Hydronium ions (H₃O⁺)', 'Ions oxonium (H₃O⁺)'),
          L3('Nur Elektronen', 'Only electrons', 'Seulement des électrons'), L3('Gar keine', 'None at all', 'Aucun')],
        L3('OH⁻ macht eine Lösung basisch.', 'OH⁻ makes a solution alkaline.', 'OH⁻ rend une solution basique.'))
    ]
  },
  {
    id: 'industrie', nr: 16, icon: 'factory',
    fach: L3('Geschichte', 'History', 'Histoire'),
    title: L3('Die Industrialisierung', 'The Industrial Revolution', 'L’industrialisation'),
    desc: L3('Dampfmaschine, Eisenbahn und Fabriken – und die soziale Frage.',
      'Steam engine, railways and factories – and the social question.',
      'Machine à vapeur, chemin de fer et usines – et la question sociale.'),
    lessons: [
      {
        title: L3('Der Anfang in England', 'The beginning in England', 'Les débuts en Angleterre'),
        text: [
          L3('Die Industrialisierung begann in der zweiten Hälfte des 18. Jahrhunderts in England. Statt mit der Hand wurde nun immer mehr mit Maschinen in Fabriken produziert.',
            'Industrialisation began in England in the second half of the 18th century. More and more goods were now made by machines in factories instead of by hand.',
            'L’industrialisation a commencé en Angleterre dans la seconde moitié du XVIIIe siècle. On produisait de plus en plus avec des machines dans des usines au lieu de le faire à la main.',
            'Die Industrialisierung begann in der zweiten Hälfte des 18. Jahrhunderts in England. Statt mit der Hand wurde nun immer mehr mit Maschinen in Fabriken produziert.'),
          L3('England hatte gute Voraussetzungen: viel Kohle und Eisenerz, Geld von Händlern, einen großen Markt durch Handel und Kolonien und eine wachsende Bevölkerung, die Arbeit suchte.',
            'England had good conditions: plenty of coal and iron ore, money from merchants, a large market through trade and colonies, and a growing population looking for work.',
            'L’Angleterre avait de bons atouts : beaucoup de charbon et de minerai de fer, de l’argent des marchands, un grand marché grâce au commerce et aux colonies, et une population croissante qui cherchait du travail.'),
          L3('Wichtige Erfindungen waren Spinnmaschinen wie die „Spinning Jenny“ (um 1764) für die Textilherstellung und die Dampfmaschine, die James Watt ab 1769 entscheidend verbesserte. Sie trieb Maschinen, Pumpen und später Lokomotiven an.',
            'Key inventions were spinning machines such as the “Spinning Jenny” (around 1764) for making textiles, and the steam engine, which James Watt greatly improved from 1769. It powered machines, pumps and later locomotives.',
            'Parmi les inventions clés : des machines à filer comme la « Spinning Jenny » (vers 1764) pour le textile, et la machine à vapeur, nettement améliorée par James Watt à partir de 1769. Elle actionnait machines, pompes et plus tard locomotives.',
            'Wichtige Erfindungen waren Spinnmaschinen wie die Spinning Jenny, um 1764, für die Textilherstellung, und die Dampfmaschine, die James Watt ab 1769 entscheidend verbesserte. Sie trieb Maschinen, Pumpen und später Lokomotiven an.')
        ],
        points: [
          L3('Beginn: England, 2. Hälfte 18. Jh.', 'Start: England, 2nd half of the 18th century', 'Début : Angleterre, 2e moitié du XVIIIe siècle'),
          L3('Kohle + Eisen + Kapital + Arbeitskräfte', 'Coal + iron + capital + workers', 'Charbon + fer + capitaux + main-d’œuvre'),
          L3('James Watt verbessert die Dampfmaschine (ab 1769)', 'James Watt improves the steam engine (from 1769)', 'James Watt améliore la machine à vapeur (dès 1769)')
        ],
        quiz: [
          Q(L3('Wo begann die Industrialisierung?', 'Where did industrialisation begin?', 'Où l’industrialisation a-t-elle commencé ?'),
            [L3('In England', 'In England', 'En Angleterre'), L3('In Frankreich', 'In France', 'En France'), L3('In Preußen', 'In Prussia', 'En Prusse'), L3('In den USA', 'In the USA', 'Aux États-Unis')],
            L3('England war Vorreiter.', 'England led the way.', 'L’Angleterre a été pionnière.')),
          Q(L3('Wer verbesserte die Dampfmaschine entscheidend?', 'Who greatly improved the steam engine?', 'Qui a nettement amélioré la machine à vapeur ?'),
            [L3('James Watt', 'James Watt', 'James Watt'), L3('Thomas Edison', 'Thomas Edison', 'Thomas Edison'), L3('Isaac Newton', 'Isaac Newton', 'Isaac Newton'), L3('Carl Benz', 'Carl Benz', 'Carl Benz')],
            L3('Watt machte sie ab 1769 viel sparsamer.', 'From 1769 Watt made it far more efficient.', 'Dès 1769, Watt l’a rendue beaucoup plus efficace.')),
          Q(L3('Welche Rohstoffe waren besonders wichtig?', 'Which raw materials were especially important?', 'Quelles matières premières étaient les plus importantes ?'),
            [L3('Kohle und Eisen', 'Coal and iron', 'Le charbon et le fer'), L3('Gold und Silber', 'Gold and silver', 'L’or et l’argent'), L3('Erdöl und Gas', 'Oil and gas', 'Le pétrole et le gaz'), L3('Holz und Stein', 'Wood and stone', 'Le bois et la pierre')],
            L3('Kohle lieferte Energie, Eisen das Material für Maschinen.', 'Coal provided energy, iron the material for machines.', 'Le charbon fournissait l’énergie, le fer le matériau des machines.'))
        ]
      },
      {
        title: L3('Industrialisierung in Deutschland', 'Industrialisation in Germany', 'L’industrialisation en Allemagne'),
        text: [
          L3('In Deutschland begann die Industrialisierung später, ab etwa 1830/1840. Deutschland bestand damals aus vielen Einzelstaaten mit eigenen Zöllen.',
            'In Germany industrialisation started later, from about 1830/1840. At that time Germany consisted of many separate states with their own customs duties.',
            'En Allemagne, l’industrialisation a commencé plus tard, vers 1830/1840. L’Allemagne était alors composée de nombreux États avec leurs propres droits de douane.',
            'In Deutschland begann die Industrialisierung später, ab etwa 1830 bis 1840. Deutschland bestand damals aus vielen Einzelstaaten mit eigenen Zöllen.'),
          L3('Der Deutsche Zollverein von 1834 schaffte viele Zölle zwischen den Staaten ab und erleichterte den Handel. 1835 fuhr die erste deutsche Eisenbahn von Nürnberg nach Fürth.',
            'The German Customs Union of 1834 removed many duties between the states and made trade easier. In 1835 the first German railway ran from Nuremberg to Fürth.',
            'L’Union douanière allemande (Zollverein) de 1834 supprima de nombreux droits de douane entre les États et facilita le commerce. En 1835, le premier train allemand relia Nuremberg à Fürth.'),
          L3('Die Eisenbahn wurde zum Motor: Sie brauchte Kohle, Eisen und Stahl und transportierte Waren schnell und billig. Im Ruhrgebiet entstanden große Zechen und Stahlwerke.',
            'The railway became the driving force: it needed coal, iron and steel, and it moved goods quickly and cheaply. Large coal mines and steelworks grew up in the Ruhr area.',
            'Le chemin de fer est devenu le moteur : il avait besoin de charbon, de fer et d’acier, et transportait les marchandises vite et à bas prix. Dans la Ruhr apparurent de grandes mines et aciéries.')
        ],
        points: [
          L3('Deutschland: ab ca. 1830/1840', 'Germany: from about 1830/1840', 'Allemagne : vers 1830/1840'),
          L3('1834 Zollverein, 1835 erste Eisenbahn', '1834 Customs Union, 1835 first railway', '1834 Zollverein, 1835 premier train'),
          L3('Ruhrgebiet: Kohle und Stahl', 'Ruhr area: coal and steel', 'Ruhr : charbon et acier')
        ],
        quiz: [
          Q(L3('Wann fuhr die erste deutsche Eisenbahn?', 'When did the first German railway run?', 'Quand le premier train allemand a-t-il circulé ?'),
            [L3('1835', '1835', '1835'), L3('1871', '1871', '1871'), L3('1789', '1789', '1789'), L3('1914', '1914', '1914')],
            L3('1835 von Nürnberg nach Fürth.', '1835 from Nuremberg to Fürth.', 'En 1835, de Nuremberg à Fürth.')),
          Q(L3('Was bewirkte der Deutsche Zollverein?', 'What did the German Customs Union do?', 'Qu’a permis le Zollverein ?'),
            [L3('Er erleichterte den Handel zwischen den Staaten', 'It made trade between the states easier', 'Il a facilité le commerce entre les États'),
              L3('Er verbot Fabriken', 'It banned factories', 'Il a interdit les usines'),
              L3('Er führte neue Zölle ein', 'It introduced new duties', 'Il a créé de nouveaux droits de douane'),
              L3('Er gründete die Eisenbahn', 'It founded the railway', 'Il a fondé le chemin de fer')],
            L3('Weniger Zölle = billigerer Handel.', 'Fewer duties = cheaper trade.', 'Moins de douanes = commerce moins cher.')),
          Q(L3('Welche Region wurde zum Zentrum von Kohle und Stahl?', 'Which region became the centre of coal and steel?', 'Quelle région est devenue le centre du charbon et de l’acier ?'),
            [L3('Das Ruhrgebiet', 'The Ruhr area', 'La Ruhr'), L3('Die Alpen', 'The Alps', 'Les Alpes'), L3('Die Nordseeinseln', 'The North Sea islands', 'Les îles de la mer du Nord'), L3('Der Schwarzwald', 'The Black Forest', 'La Forêt-Noire')],
            L3('Dort gab es viel Steinkohle.', 'There was a lot of hard coal there.', 'Il y avait beaucoup de houille.'))
        ]
      },
      {
        title: L3('Die soziale Frage', 'The social question', 'La question sociale'),
        text: [
          L3('Viele Menschen zogen vom Land in die Städte, um in Fabriken zu arbeiten. Die Städte wuchsen schnell (Urbanisierung). Es gab zu wenige Wohnungen, viele lebten in engen, ungesunden Mietskasernen.',
            'Many people moved from the countryside to the cities to work in factories. Cities grew quickly (urbanisation). There was too little housing, and many people lived in cramped, unhealthy tenements.',
            'Beaucoup de gens quittèrent la campagne pour travailler dans les usines des villes. Les villes grandirent vite (urbanisation). Les logements manquaient, beaucoup vivaient dans des immeubles surpeuplés et insalubres.'),
          L3('Die Arbeit war hart: oft 12 bis 16 Stunden am Tag, niedrige Löhne, keine Absicherung bei Krankheit oder Unfall. Auch Kinder arbeiteten in Fabriken. Diese Not der Arbeiter nennt man die soziale Frage.',
            'The work was hard: often 12 to 16 hours a day, low wages and no protection in case of illness or accident. Children worked in factories too. This hardship of the workers is called the social question.',
            'Le travail était dur : souvent 12 à 16 heures par jour, des salaires bas et aucune protection en cas de maladie ou d’accident. Des enfants travaillaient aussi en usine. Cette misère des ouvriers s’appelle la question sociale.'),
          L3('Antworten darauf waren Gewerkschaften und Arbeiterparteien, Hilfe von Kirchen und Unternehmern und Gesetze: Preußen verbot 1839 die Fabrikarbeit von Kindern unter 9 Jahren. Unter Bismarck entstanden die Krankenversicherung (1883), die Unfallversicherung (1884) und die Alters- und Invalidenversicherung (1889).',
            'Responses included trade unions and workers’ parties, help from churches and employers, and laws: in 1839 Prussia banned factory work for children under 9. Under Bismarck, health insurance (1883), accident insurance (1884) and old-age and disability insurance (1889) were introduced.',
            'Les réponses furent les syndicats et les partis ouvriers, l’aide des Églises et de certains patrons, et des lois : en 1839, la Prusse interdit le travail en usine des enfants de moins de 9 ans. Sous Bismarck furent créées l’assurance maladie (1883), l’assurance accidents (1884) et l’assurance vieillesse et invalidité (1889).')
        ],
        points: [
          L3('Urbanisierung: Städte wachsen', 'Urbanisation: cities grow', 'Urbanisation : les villes grandissent'),
          L3('Soziale Frage = Not der Arbeiter', 'Social question = hardship of the workers', 'Question sociale = misère des ouvriers'),
          L3('Bismarck: Krankenversicherung 1883', 'Bismarck: health insurance 1883', 'Bismarck : assurance maladie 1883')
        ],
        quiz: [
          Q(L3('Was meint man mit der „sozialen Frage“?', 'What is meant by the “social question”?', 'Que désigne la « question sociale » ?'),
            [L3('Die Not der Arbeiter in der Industrialisierung', 'The hardship of workers during industrialisation', 'La misère des ouvriers pendant l’industrialisation'),
              L3('Eine Umfrage in Fabriken', 'A survey in factories', 'Un sondage dans les usines'),
              L3('Die Frage nach dem besten Erfinder', 'The question of the best inventor', 'La question du meilleur inventeur'),
              L3('Ein Gesetz über Eisenbahnen', 'A law about railways', 'Une loi sur les chemins de fer')],
            L3('Lange Arbeitszeiten, Armut, Kinderarbeit, Wohnungsnot.', 'Long hours, poverty, child labour, housing shortage.', 'Longues journées, pauvreté, travail des enfants, manque de logements.')),
          Q(L3('Wann wurde unter Bismarck die Krankenversicherung eingeführt?', 'When was health insurance introduced under Bismarck?', 'Quand l’assurance maladie a-t-elle été créée sous Bismarck ?'),
            [L3('1883', '1883', '1883'), L3('1835', '1835', '1835'), L3('1918', '1918', '1918'), L3('1949', '1949', '1949')],
            L3('1883 Kranken-, 1884 Unfall-, 1889 Altersversicherung.', '1883 health, 1884 accident, 1889 old-age insurance.', '1883 maladie, 1884 accidents, 1889 vieillesse.')),
          Q(L3('Was bedeutet Urbanisierung?', 'What does urbanisation mean?', 'Que signifie urbanisation ?'),
            [L3('Das schnelle Wachsen der Städte', 'The rapid growth of cities', 'La croissance rapide des villes'),
              L3('Der Bau von Burgen', 'The building of castles', 'La construction de châteaux'),
              L3('Die Flucht aus den Städten aufs Land', 'Leaving the cities for the countryside', 'L’exode des villes vers la campagne'),
              L3('Der Bau von Kanälen', 'The building of canals', 'La construction de canaux')],
            L3('Lateinisch „urbs“ = Stadt.', 'Latin “urbs” = city.', 'Latin « urbs » = ville.'))
        ]
      }
    ],
    final: [
      Q(L3('Wofür wurde die „Spinning Jenny“ benutzt?', 'What was the “Spinning Jenny” used for?', 'À quoi servait la « Spinning Jenny » ?'),
        [L3('Zum Spinnen von Garn', 'To spin yarn', 'À filer le fil'), L3('Zum Fördern von Kohle', 'To mine coal', 'À extraire du charbon'),
          L3('Als Lokomotive', 'As a locomotive', 'Comme locomotive'), L3('Zum Drucken von Büchern', 'To print books', 'À imprimer des livres')],
        L3('Sie stand am Anfang der Textilindustrie.', 'It stood at the start of the textile industry.', 'Elle est à l’origine de l’industrie textile.')),
      Q(L3('Was verbot Preußen 1839?', 'What did Prussia ban in 1839?', 'Qu’a interdit la Prusse en 1839 ?'),
        [L3('Fabrikarbeit von Kindern unter 9 Jahren', 'Factory work for children under 9', 'Le travail en usine des enfants de moins de 9 ans'),
          L3('Die Eisenbahn', 'The railway', 'Le chemin de fer'),
          L3('Gewerkschaften', 'Trade unions', 'Les syndicats'),
          L3('Die Dampfmaschine', 'The steam engine', 'La machine à vapeur')],
        L3('Das Preußische Regulativ war ein erster Schritt gegen Kinderarbeit.', 'The Prussian regulation was a first step against child labour.', 'Ce règlement prussien fut un premier pas contre le travail des enfants.')),
      Q(L3('Warum war die Eisenbahn so wichtig für die Industrialisierung?', 'Why was the railway so important for industrialisation?', 'Pourquoi le chemin de fer était-il si important pour l’industrialisation ?'),
        [L3('Sie brauchte Kohle und Stahl und transportierte Waren schnell', 'It needed coal and steel and moved goods quickly', 'Il avait besoin de charbon et d’acier et transportait vite les marchandises'),
          L3('Sie war das erste Auto', 'It was the first car', 'C’était la première voiture'),
          L3('Sie ersetzte alle Fabriken', 'It replaced all factories', 'Il a remplacé toutes les usines'),
          L3('Sie fuhr nur für Könige', 'It only ran for kings', 'Il ne roulait que pour les rois')],
        L3('Nachfrage nach Kohle und Stahl plus schneller Transport.', 'Demand for coal and steel plus fast transport.', 'Demande en charbon et acier plus transport rapide.')),
      Q(L3('Wie lang war ein Arbeitstag in vielen Fabriken?', 'How long was a working day in many factories?', 'Combien durait une journée de travail dans beaucoup d’usines ?'),
        [L3('12 bis 16 Stunden', '12 to 16 hours', '12 à 16 heures'), L3('4 Stunden', '4 hours', '4 heures'), L3('6 Stunden', '6 hours', '6 heures'), L3('8 Stunden mit Wochenende', '8 hours with weekends off', '8 heures avec week-end')],
        L3('Den Achtstundentag gab es in Deutschland erst ab 1918.', 'Germany only got the eight-hour day in 1918.', 'La journée de huit heures n’arriva en Allemagne qu’en 1918.'))
    ]
  },
  {
    id: 'brueche', nr: 17, icon: 'frac',
    fach: L3('Mathematik', 'Maths', 'Mathématiques'),
    title: L3('Bruchrechnung', 'Fractions', 'Les fractions'),
    desc: L3('Brüche verstehen, kürzen, addieren, multiplizieren und dividieren.',
      'Understand, simplify, add, multiply and divide fractions.',
      'Comprendre, simplifier, additionner, multiplier et diviser des fractions.'),
    lessons: [
      {
        title: L3('Was ist ein Bruch?', 'What is a fraction?', 'Qu’est-ce qu’une fraction ?'),
        text: [
          L3('Ein Bruch beschreibt einen Teil eines Ganzen. Bei 3/4 ist das Ganze in 4 gleiche Teile geteilt, und 3 davon sind gemeint. Die untere Zahl heißt Nenner, die obere Zähler.',
            'A fraction describes a part of a whole. In 3/4 the whole is divided into 4 equal parts, and 3 of them are meant. The bottom number is the denominator, the top number the numerator.',
            'Une fraction décrit une partie d’un tout. Dans 3/4, le tout est partagé en 4 parts égales, et on en prend 3. Le nombre du bas s’appelle le dénominateur, celui du haut le numérateur.',
            'Ein Bruch beschreibt einen Teil eines Ganzen. Bei drei Vierteln ist das Ganze in 4 gleiche Teile geteilt, und 3 davon sind gemeint. Die untere Zahl heißt Nenner, die obere Zähler.'),
          L3('Beim Erweitern multipliziert man Zähler und Nenner mit derselben Zahl, beim Kürzen teilt man beide durch dieselbe Zahl. Der Wert bleibt gleich: 2/4 = 1/2 = 4/8.',
            'To expand, you multiply numerator and denominator by the same number; to simplify, you divide both by the same number. The value stays the same: 2/4 = 1/2 = 4/8.',
            'Pour amplifier, on multiplie le numérateur et le dénominateur par le même nombre ; pour simplifier, on les divise tous les deux par le même nombre. La valeur ne change pas : 2/4 = 1/2 = 4/8.',
            'Beim Erweitern multipliziert man Zähler und Nenner mit derselben Zahl, beim Kürzen teilt man beide durch dieselbe Zahl. Der Wert bleibt gleich: zwei Viertel sind ein Halb und vier Achtel.'),
          L3('Brüche kann man auch als Dezimalzahl oder Prozent schreiben: 1/2 = 0,5 = 50 %, 1/4 = 0,25 = 25 %. Man teilt dazu den Zähler durch den Nenner.',
            'Fractions can also be written as decimals or percentages: 1/2 = 0.5 = 50%, 1/4 = 0.25 = 25%. To do this, divide the numerator by the denominator.',
            'On peut aussi écrire une fraction en nombre décimal ou en pourcentage : 1/2 = 0,5 = 50 %, 1/4 = 0,25 = 25 %. Pour cela, on divise le numérateur par le dénominateur.',
            'Brüche kann man auch als Dezimalzahl oder Prozent schreiben: ein Halb ist 0,5, also 50 Prozent. Ein Viertel ist 0,25, also 25 Prozent. Man teilt dazu den Zähler durch den Nenner.')
        ],
        points: [
          L3('Zähler oben, Nenner unten', 'Numerator on top, denominator below', 'Numérateur en haut, dénominateur en bas'),
          L3('Kürzen und Erweitern ändern den Wert nicht', 'Simplifying and expanding do not change the value', 'Simplifier et amplifier ne changent pas la valeur'),
          L3('1/2 = 0,5 = 50 %', '1/2 = 0.5 = 50%', '1/2 = 0,5 = 50 %', 'Ein Halb ist 0,5 oder 50 Prozent.')
        ],
        quiz: [
          Q(L3('Wie heißt die untere Zahl eines Bruchs?', 'What is the bottom number of a fraction called?', 'Comment s’appelle le nombre du bas d’une fraction ?'),
            [L3('Nenner', 'Denominator', 'Dénominateur'), L3('Zähler', 'Numerator', 'Numérateur'), L3('Faktor', 'Factor', 'Facteur'), L3('Summand', 'Addend', 'Terme')],
            L3('Der Nenner nennt, in wie viele Teile geteilt wird.', 'The denominator names how many parts there are.', 'Le dénominateur indique en combien de parts on partage.')),
          Q(L3('Kürze 6/8 so weit wie möglich.', 'Simplify 6/8 as far as possible.', 'Simplifie 6/8 au maximum.'),
            [L3('3/4', '3/4', '3/4'), L3('2/3', '2/3', '2/3'), L3('6/4', '6/4', '6/4'), L3('1/2', '1/2', '1/2')],
            L3('Zähler und Nenner durch 2 teilen: 6/8 = 3/4.', 'Divide numerator and denominator by 2: 6/8 = 3/4.', 'On divise par 2 : 6/8 = 3/4.')),
          Q(L3('Welche Dezimalzahl ist 3/4?', 'Which decimal is 3/4?', 'Quel nombre décimal vaut 3/4 ?'),
            [L3('0,75', '0.75', '0,75'), L3('0,34', '0.34', '0,34'), L3('0,25', '0.25', '0,25'), L3('3,4', '3.4', '3,4')],
            L3('3 : 4 = 0,75.', '3 ÷ 4 = 0.75.', '3 : 4 = 0,75.'))
        ]
      },
      {
        title: L3('Addieren und Subtrahieren', 'Adding and subtracting', 'Additionner et soustraire'),
        text: [
          L3('Haben Brüche denselben Nenner, addiert man nur die Zähler, der Nenner bleibt: 2/7 + 3/7 = 5/7. Genauso beim Subtrahieren: 5/9 − 2/9 = 3/9 = 1/3.',
            'If fractions have the same denominator, you only add the numerators and the denominator stays: 2/7 + 3/7 = 5/7. The same for subtracting: 5/9 − 2/9 = 3/9 = 1/3.',
            'Si les fractions ont le même dénominateur, on additionne seulement les numérateurs, le dénominateur reste : 2/7 + 3/7 = 5/7. De même pour soustraire : 5/9 − 2/9 = 3/9 = 1/3.',
            'Haben Brüche denselben Nenner, addiert man nur die Zähler, der Nenner bleibt: zwei Siebtel plus drei Siebtel sind fünf Siebtel. Genauso beim Subtrahieren: fünf Neuntel minus zwei Neuntel sind drei Neuntel, also ein Drittel.'),
          L3('Sind die Nenner verschieden, macht man sie zuerst gleichnamig: Man erweitert beide Brüche auf einen gemeinsamen Nenner, am besten das kleinste gemeinsame Vielfache.',
            'If the denominators are different, you first give them a common denominator: you expand both fractions to a common denominator, ideally the lowest common multiple.',
            'Si les dénominateurs sont différents, on les met d’abord au même dénominateur : on amplifie les deux fractions jusqu’à un dénominateur commun, de préférence le plus petit multiple commun.'),
          L3('Beispiel: 1/3 + 1/4. Gemeinsamer Nenner ist 12. 1/3 = 4/12 und 1/4 = 3/12. Also 4/12 + 3/12 = 7/12.',
            'Example: 1/3 + 1/4. The common denominator is 12. 1/3 = 4/12 and 1/4 = 3/12. So 4/12 + 3/12 = 7/12.',
            'Exemple : 1/3 + 1/4. Le dénominateur commun est 12. 1/3 = 4/12 et 1/4 = 3/12. Donc 4/12 + 3/12 = 7/12.',
            'Beispiel: ein Drittel plus ein Viertel. Gemeinsamer Nenner ist 12. Ein Drittel sind vier Zwölftel, ein Viertel sind drei Zwölftel. Zusammen sind das sieben Zwölftel.')
        ],
        points: [
          L3('Gleiche Nenner: Zähler addieren', 'Same denominators: add the numerators', 'Mêmes dénominateurs : additionner les numérateurs'),
          L3('Verschiedene Nenner: erst gleichnamig machen', 'Different denominators: find a common one first', 'Dénominateurs différents : d’abord les rendre égaux'),
          L3('Nenner nie addieren!', 'Never add the denominators!', 'Ne jamais additionner les dénominateurs !')
        ],
        quiz: [
          Q(L3('2/9 + 5/9 = ?', '2/9 + 5/9 = ?', '2/9 + 5/9 = ?'),
            [L3('7/9', '7/9', '7/9'), L3('7/18', '7/18', '7/18'), L3('10/9', '10/9', '10/9'), L3('3/9', '3/9', '3/9')],
            L3('Nur die Zähler addieren: 2 + 5 = 7.', 'Only add the numerators: 2 + 5 = 7.', 'On additionne seulement les numérateurs : 2 + 5 = 7.')),
          Q(L3('1/2 + 1/3 = ?', '1/2 + 1/3 = ?', '1/2 + 1/3 = ?'),
            [L3('5/6', '5/6', '5/6'), L3('2/5', '2/5', '2/5'), L3('1/5', '1/5', '1/5'), L3('2/6', '2/6', '2/6')],
            L3('3/6 + 2/6 = 5/6.', '3/6 + 2/6 = 5/6.', '3/6 + 2/6 = 5/6.')),
          Q(L3('Welcher Nenner passt für 1/4 und 1/6?', 'Which denominator works for 1/4 and 1/6?', 'Quel dénominateur convient pour 1/4 et 1/6 ?'),
            [L3('12', '12', '12'), L3('10', '10', '10'), L3('8', '8', '8'), L3('6', '6', '6')],
            L3('12 ist das kleinste gemeinsame Vielfache von 4 und 6.', '12 is the lowest common multiple of 4 and 6.', '12 est le plus petit multiple commun de 4 et 6.'))
        ]
      },
      {
        title: L3('Multiplizieren und Dividieren', 'Multiplying and dividing', 'Multiplier et diviser'),
        text: [
          L3('Beim Multiplizieren rechnet man Zähler mal Zähler und Nenner mal Nenner: 2/3 · 4/5 = 8/15. Gleichnamig machen ist hier nicht nötig.',
            'To multiply, you do numerator times numerator and denominator times denominator: 2/3 × 4/5 = 8/15. A common denominator is not needed here.',
            'Pour multiplier, on fait numérateur fois numérateur et dénominateur fois dénominateur : 2/3 × 4/5 = 8/15. Pas besoin de dénominateur commun.',
            'Beim Multiplizieren rechnet man Zähler mal Zähler und Nenner mal Nenner: zwei Drittel mal vier Fünftel sind acht Fünfzehntel. Gleichnamig machen ist hier nicht nötig.'),
          L3('Beim Dividieren multipliziert man mit dem Kehrwert. Den Kehrwert erhält man, indem man Zähler und Nenner vertauscht: 2/3 : 4/5 = 2/3 · 5/4 = 10/12 = 5/6.',
            'To divide, you multiply by the reciprocal. You get the reciprocal by swapping numerator and denominator: 2/3 ÷ 4/5 = 2/3 × 5/4 = 10/12 = 5/6.',
            'Pour diviser, on multiplie par l’inverse. On obtient l’inverse en échangeant numérateur et dénominateur : 2/3 : 4/5 = 2/3 × 5/4 = 10/12 = 5/6.',
            'Beim Dividieren multipliziert man mit dem Kehrwert. Den Kehrwert erhält man, indem man Zähler und Nenner vertauscht. Zwei Drittel geteilt durch vier Fünftel ist zwei Drittel mal fünf Viertel, also zehn Zwölftel, gekürzt fünf Sechstel.'),
          L3('Ein Bruch von einer Größe ist ebenfalls eine Multiplikation: 3/4 von 20 € = 3/4 · 20 € = 15 €. Tipp: Vor dem Ausrechnen kürzen spart Arbeit.',
            'A fraction of an amount is also a multiplication: 3/4 of €20 = 3/4 × €20 = €15. Tip: simplifying before calculating saves work.',
            'Une fraction d’une quantité est aussi une multiplication : 3/4 de 20 € = 3/4 × 20 € = 15 €. Astuce : simplifier avant de calculer fait gagner du temps.',
            'Ein Bruch von einer Größe ist ebenfalls eine Multiplikation: drei Viertel von 20 Euro sind 15 Euro. Tipp: Vor dem Ausrechnen kürzen spart Arbeit.')
        ],
        points: [
          L3('Mal: Zähler · Zähler, Nenner · Nenner', 'Times: numerator × numerator, denominator × denominator', 'Fois : numérateur × numérateur, dénominateur × dénominateur'),
          L3('Geteilt: mit dem Kehrwert malnehmen', 'Divide: multiply by the reciprocal', 'Diviser : multiplier par l’inverse'),
          L3('„von“ bedeutet „mal“', '“of” means “times”', '« de » signifie « fois »')
        ],
        quiz: [
          Q(L3('3/5 · 2/7 = ?', '3/5 × 2/7 = ?', '3/5 × 2/7 = ?'),
            [L3('6/35', '6/35', '6/35'), L3('5/12', '5/12', '5/12'), L3('6/12', '6/12', '6/12'), L3('21/10', '21/10', '21/10')],
            L3('3 · 2 = 6 und 5 · 7 = 35.', '3 × 2 = 6 and 5 × 7 = 35.', '3 × 2 = 6 et 5 × 7 = 35.')),
          Q(L3('Was ist der Kehrwert von 3/8?', 'What is the reciprocal of 3/8?', 'Quel est l’inverse de 3/8 ?'),
            [L3('8/3', '8/3', '8/3'), L3('3/8', '3/8', '3/8'), L3('−3/8', '−3/8', '−3/8'), L3('1/8', '1/8', '1/8')],
            L3('Zähler und Nenner tauschen.', 'Swap numerator and denominator.', 'On échange numérateur et dénominateur.')),
          Q(L3('Wie viel sind 2/5 von 30?', 'What is 2/5 of 30?', 'Combien font 2/5 de 30 ?'),
            [L3('12', '12', '12'), L3('6', '6', '6'), L3('15', '15', '15'), L3('75', '75', '75')],
            L3('30 : 5 = 6, 6 · 2 = 12.', '30 ÷ 5 = 6, 6 × 2 = 12.', '30 : 5 = 6, 6 × 2 = 12.'))
        ]
      }
    ],
    final: [
      Q(L3('1/2 : 1/4 = ?', '1/2 ÷ 1/4 = ?', '1/2 : 1/4 = ?'),
        [L3('2', '2', '2'), L3('1/8', '1/8', '1/8'), L3('1/2', '1/2', '1/2'), L3('4', '4', '4')],
        L3('1/2 · 4/1 = 4/2 = 2.', '1/2 × 4/1 = 4/2 = 2.', '1/2 × 4/1 = 4/2 = 2.')),
      Q(L3('Welcher Bruch ist am größten?', 'Which fraction is the largest?', 'Quelle fraction est la plus grande ?'),
        [L3('3/4', '3/4', '3/4'), L3('2/3', '2/3', '2/3'), L3('5/8', '5/8', '5/8'), L3('7/12', '7/12', '7/12')],
        L3('Auf 24 erweitert: 18, 16, 15 und 14 Vierundzwanzigstel.', 'Expanded to 24ths: 18, 16, 15 and 14.', 'En 24es : 18, 16, 15 et 14.')),
      Q(L3('Wie viel Prozent sind 1/5?', 'What percentage is 1/5?', 'Quel pourcentage représente 1/5 ?'),
        [L3('20 %', '20%', '20 %'), L3('15 %', '15%', '15 %'), L3('5 %', '5%', '5 %'), L3('50 %', '50%', '50 %')],
        L3('1 : 5 = 0,2 = 20 %.', '1 ÷ 5 = 0.2 = 20%.', '1 : 5 = 0,2 = 20 %.')),
      Q(L3('Was ist bei 1/3 + 1/3 falsch: „= 2/6“?', 'What is wrong with 1/3 + 1/3 = 2/6?', 'Qu’est-ce qui est faux dans 1/3 + 1/3 = 2/6 ?'),
        [L3('Die Nenner wurden addiert – richtig ist 2/3', 'The denominators were added – correct is 2/3', 'Les dénominateurs ont été additionnés – juste : 2/3'),
          L3('Nichts, es stimmt', 'Nothing, it is correct', 'Rien, c’est juste'),
          L3('Man hätte multiplizieren müssen', 'You should have multiplied', 'Il fallait multiplier'),
          L3('Das Ergebnis muss 1 sein', 'The result must be 1', 'Le résultat doit être 1')],
        L3('Bei gleichem Nenner bleibt der Nenner stehen.', 'With equal denominators the denominator stays.', 'Avec le même dénominateur, il reste inchangé.'))
    ],
    rechnen: [
      E(L3('Berechne 3/4 von 40.', 'Work out 3/4 of 40.', 'Calcule 3/4 de 40.'), ['30'],
        L3('40 : 4 = 10, 10 · 3 = 30.', '40 ÷ 4 = 10, 10 × 3 = 30.', '40 : 4 = 10, 10 × 3 = 30.')),
      E(L3('Schreibe 3/8 als Dezimalzahl.', 'Write 3/8 as a decimal.', 'Écris 3/8 en nombre décimal.'), ['0,375', '.375'],
        L3('3 : 8 = 0,375.', '3 ÷ 8 = 0.375.', '3 : 8 = 0,375.')),
      E(L3('1/4 + 1/6 = ?/12. Welche Zahl gehört in den Zähler?', '1/4 + 1/6 = ?/12. Which number is the numerator?', '1/4 + 1/6 = ?/12. Quel est le numérateur ?'), ['5'],
        L3('3/12 + 2/12 = 5/12.', '3/12 + 2/12 = 5/12.', '3/12 + 2/12 = 5/12.'))
    ]
  },
  {
    id: 'mittelalter', nr: 18, icon: 'castle',
    fach: L3('Geschichte', 'History', 'Histoire'),
    title: L3('Leben im Mittelalter', 'Life in the Middle Ages', 'La vie au Moyen Âge'),
    desc: L3('Ständegesellschaft, Lehnswesen, Leben auf dem Land und in der Stadt.',
      'Society of estates, feudalism, life in the country and in towns.',
      'Société d’ordres, féodalité, vie à la campagne et en ville.'),
    lessons: [
      {
        title: L3('Die Ständegesellschaft', 'The society of estates', 'La société d’ordres'),
        text: [
          L3('Das Mittelalter dauerte etwa von 500 bis 1500 nach Christus. Es liegt zwischen der Antike und der Neuzeit.',
            'The Middle Ages lasted from about AD 500 to 1500. They lie between antiquity and the modern era.',
            'Le Moyen Âge a duré environ de 500 à 1500 après J.-C. Il se situe entre l’Antiquité et les Temps modernes.',
            'Das Mittelalter dauerte etwa von 500 bis 1500 nach Christus. Es liegt zwischen der Antike und der Neuzeit.'),
          L3('Die Menschen glaubten, Gott habe jedem seinen festen Platz gegeben. Die Gesellschaft war in drei Stände geteilt: Geistliche, die beten, Adlige, die kämpfen und schützen, und Bauern, die arbeiten.',
            'People believed that God had given everyone a fixed place. Society was divided into three estates: clergy who pray, nobles who fight and protect, and peasants who work.',
            'Les gens croyaient que Dieu avait donné à chacun une place fixe. La société était divisée en trois ordres : le clergé qui prie, la noblesse qui combat et protège, et les paysans qui travaillent.'),
          L3('In welchen Stand man geboren wurde, darin blieb man meist sein Leben lang. Über 90 Prozent der Menschen waren Bauern.',
            'You usually stayed in the estate you were born into for your whole life. Over 90 percent of people were peasants.',
            'On restait généralement toute sa vie dans l’ordre où l’on était né. Plus de 90 pour cent des gens étaient paysans.')
        ],
        points: [
          L3('Mittelalter: ca. 500 bis 1500', 'Middle Ages: about 500 to 1500', 'Moyen Âge : environ 500 à 1500', 'Das Mittelalter dauerte etwa von 500 bis 1500.'),
          L3('Drei Stände: Klerus, Adel, Bauern', 'Three estates: clergy, nobility, peasants', 'Trois ordres : clergé, noblesse, paysans'),
          L3('Der Stand wurde vererbt', 'Your estate was inherited', 'L’ordre était héréditaire')
        ],
        quiz: [
          Q(L3('Wann war ungefähr das Mittelalter?', 'Roughly when were the Middle Ages?', 'Quand se situe à peu près le Moyen Âge ?'),
            [L3('500 bis 1500', '500 to 1500', '500 à 1500'), L3('1500 bis 1800', '1500 to 1800', '1500 à 1800'), L3('100 bis 500', '100 to 500', '100 à 500'), L3('1800 bis 1900', '1800 to 1900', '1800 à 1900')],
            L3('Zwischen Antike und Neuzeit.', 'Between antiquity and the modern era.', 'Entre l’Antiquité et les Temps modernes.')),
          Q(L3('Welcher Stand sollte „beten“?', 'Which estate was supposed to “pray”?', 'Quel ordre devait « prier » ?'),
            [L3('Die Geistlichen', 'The clergy', 'Le clergé'), L3('Die Bauern', 'The peasants', 'Les paysans'), L3('Die Ritter', 'The knights', 'Les chevaliers'), L3('Die Händler', 'The merchants', 'Les marchands')],
            L3('Klerus = Geistliche wie Priester, Mönche, Bischöfe.', 'Clergy = priests, monks, bishops.', 'Clergé = prêtres, moines, évêques.')),
          Q(L3('Welcher Anteil der Menschen waren Bauern?', 'What share of people were peasants?', 'Quelle part de la population était paysanne ?'),
            [L3('über 90 %', 'over 90%', 'plus de 90 %'), L3('etwa 10 %', 'about 10%', 'environ 10 %'), L3('etwa 50 %', 'about 50%', 'environ 50 %'), L3('etwa 25 %', 'about 25%', 'environ 25 %')],
            L3('Fast alle lebten von der Landwirtschaft.', 'Almost everyone lived from farming.', 'Presque tout le monde vivait de l’agriculture.'))
        ]
      },
      {
        title: L3('Lehnswesen und Leben auf dem Land', 'Feudalism and rural life', 'La féodalité et la vie à la campagne'),
        text: [
          L3('Der König konnte sein Reich nicht allein regieren. Er gab Land als Lehen an Fürsten. Diese Vasallen schworen ihm Treue und schickten Ritter in den Krieg. Das nennt man Lehnswesen.',
            'The king could not rule his kingdom alone. He gave land as a fief to princes. These vassals swore loyalty to him and sent knights to war. This is called feudalism.',
            'Le roi ne pouvait pas gouverner seul son royaume. Il donnait des terres en fief à des princes. Ces vassaux lui juraient fidélité et envoyaient des chevaliers à la guerre. C’est la féodalité.'),
          L3('Die Fürsten gaben Land weiter an kleinere Adlige. Ganz unten standen die Bauern. Viele waren Hörige oder Leibeigene: Sie durften ihren Grundherrn nicht verlassen und mussten Abgaben zahlen und Frondienste leisten.',
            'The princes passed land on to lesser nobles. At the very bottom were the peasants. Many were serfs: they were not allowed to leave their lord and had to pay dues and do labour service.',
            'Les princes transmettaient des terres à de plus petits nobles. Tout en bas se trouvaient les paysans. Beaucoup étaient des serfs : ils ne pouvaient pas quitter leur seigneur et devaient payer des redevances et faire des corvées.'),
          L3('Die Bauern arbeiteten von früh bis spät. Mit der Dreifelderwirtschaft wechselten Wintergetreide, Sommergetreide und Brache. So erholte sich der Boden, und die Ernten wurden größer.',
            'Peasants worked from dawn to dusk. With the three-field system, winter grain, summer grain and fallow alternated. The soil recovered, and harvests grew.',
            'Les paysans travaillaient du matin au soir. Avec l’assolement triennal, on alternait céréales d’hiver, céréales d’été et jachère. Le sol se reposait, et les récoltes augmentaient.')
        ],
        points: [
          L3('Lehen gegen Treue und Kriegsdienst', 'Fief in return for loyalty and military service', 'Fief contre fidélité et service armé'),
          L3('Leibeigene: Abgaben und Frondienst', 'Serfs: dues and labour service', 'Serfs : redevances et corvées'),
          L3('Dreifelderwirtschaft: Winter – Sommer – Brache', 'Three-field system: winter – summer – fallow', 'Assolement triennal : hiver – été – jachère')
        ],
        quiz: [
          Q(L3('Was bekam ein Vasall vom König?', 'What did a vassal receive from the king?', 'Que recevait un vassal du roi ?'),
            [L3('Land als Lehen', 'Land as a fief', 'Des terres en fief'), L3('Einen Lohn in Euro', 'A wage in euros', 'Un salaire en euros'), L3('Eine Krone', 'A crown', 'Une couronne'), L3('Nichts', 'Nothing', 'Rien')],
            L3('Im Gegenzug versprach er Treue und Hilfe im Krieg.', 'In return he promised loyalty and help in war.', 'En échange, il promettait fidélité et aide à la guerre.')),
          Q(L3('Was ist ein Frondienst?', 'What is labour service?', 'Qu’est-ce qu’une corvée ?'),
            [L3('Arbeit für den Grundherrn ohne Lohn', 'Unpaid work for the lord', 'Un travail gratuit pour le seigneur'), L3('Ein Gottesdienst', 'A church service', 'Une messe'), L3('Ein Ritterturnier', 'A knights’ tournament', 'Un tournoi'), L3('Eine Steuer an den König', 'A tax to the king', 'Un impôt pour le roi')],
            L3('Fron kommt von „Herr“ – Dienst für den Herrn.', 'Labour service was work owed to the lord.', 'La corvée était un travail dû au seigneur.')),
          Q(L3('Wozu diente die Brache?', 'What was the fallow field for?', 'À quoi servait la jachère ?'),
            [L3('Der Boden konnte sich erholen', 'The soil could recover', 'Le sol pouvait se reposer'), L3('Dort stand die Burg', 'The castle stood there', 'Le château s’y trouvait'), L3('Für Turniere', 'For tournaments', 'Pour les tournois'), L3('Für den Markt', 'For the market', 'Pour le marché')],
            L3('Ein Feld blieb ein Jahr unbebaut.', 'One field was left unplanted for a year.', 'Un champ restait un an sans culture.'))
        ]
      },
      {
        title: L3('Burgen, Klöster und Städte', 'Castles, monasteries and towns', 'Châteaux, monastères et villes'),
        text: [
          L3('Ritter lebten auf Burgen. Sie wurden als Pagen und Knappen ausgebildet und mit etwa 21 Jahren zum Ritter geschlagen. Burgen boten Schutz, waren aber kalt und eng.',
            'Knights lived in castles. They were trained as pages and squires and dubbed knights at about 21. Castles offered protection but were cold and cramped.',
            'Les chevaliers vivaient dans des châteaux. Ils étaient formés comme pages et écuyers, puis adoubés vers 21 ans. Les châteaux protégeaient, mais étaient froids et étroits.'),
          L3('In Klöstern lebten Mönche und Nonnen nach der Regel „Bete und arbeite“. Klöster waren Zentren der Bildung: Hier wurden Bücher von Hand abgeschrieben, und es gab Schulen und Krankenpflege.',
            'Monks and nuns lived in monasteries by the rule “pray and work”. Monasteries were centres of learning: books were copied by hand, and there were schools and care for the sick.',
            'Dans les monastères, moines et religieuses vivaient selon la règle « prie et travaille ». Les monastères étaient des centres du savoir : on y copiait les livres à la main, et il y avait des écoles et des soins aux malades.'),
          L3('Ab etwa 1100 wuchsen die Städte. Bürger wie Händler und Handwerker lebten dort frei; es hieß: „Stadtluft macht frei nach Jahr und Tag.“ Handwerker schlossen sich in Zünften zusammen, Kaufleute im Städtebund der Hanse.',
            'From about 1100 towns grew. Citizens such as merchants and craftsmen lived there freely; people said: “Town air makes you free after a year and a day.” Craftsmen joined together in guilds, merchants in the Hanseatic League.',
            'À partir de 1100 environ, les villes se développèrent. Les bourgeois, marchands et artisans, y vivaient libres ; on disait : « L’air de la ville rend libre après un an et un jour. » Les artisans s’unissaient en corporations, les marchands dans la Hanse.')
        ],
        points: [
          L3('Ritter: Page → Knappe → Ritterschlag', 'Knight: page → squire → dubbing', 'Chevalier : page → écuyer → adoubement'),
          L3('Kloster: „Bete und arbeite“', 'Monastery: “pray and work”', 'Monastère : « prie et travaille »'),
          L3('„Stadtluft macht frei“', '“Town air makes you free”', '« L’air de la ville rend libre »')
        ],
        quiz: [
          Q(L3('Wie war die Reihenfolge der Ausbildung eines Ritters?', 'What was the order of a knight’s training?', 'Quel était l’ordre de la formation d’un chevalier ?'),
            [L3('Page – Knappe – Ritter', 'Page – squire – knight', 'Page – écuyer – chevalier'), L3('Knappe – Page – Ritter', 'Squire – page – knight', 'Écuyer – page – chevalier'), L3('Mönch – Knappe – Ritter', 'Monk – squire – knight', 'Moine – écuyer – chevalier'), L3('Bauer – Page – König', 'Peasant – page – king', 'Paysan – page – roi')],
            L3('Mit 7 Page, mit 14 Knappe, mit etwa 21 Ritter.', 'Page at 7, squire at 14, knight at about 21.', 'Page à 7 ans, écuyer à 14, chevalier vers 21.')),
          Q(L3('Was bedeutete „Stadtluft macht frei“?', 'What did “town air makes you free” mean?', 'Que signifiait « l’air de la ville rend libre » ?'),
            [L3('Leibeigene wurden nach einem Jahr in der Stadt frei', 'Serfs became free after a year in town', 'Les serfs devenaient libres après un an en ville'), L3('In Städten war die Luft sauber', 'The air in towns was clean', 'L’air des villes était propre'), L3('Städte hatten keine Mauern', 'Towns had no walls', 'Les villes n’avaient pas de murs'), L3('Man zahlte keine Steuern', 'You paid no taxes', 'On ne payait pas d’impôts')],
            L3('Wer Jahr und Tag in der Stadt lebte, war kein Leibeigener mehr.', 'After a year and a day in town you were no longer a serf.', 'Après un an et un jour en ville, on n’était plus serf.')),
          Q(L3('Was war die Hanse?', 'What was the Hanseatic League?', 'Qu’était la Hanse ?'),
            [L3('Ein Bund von Kaufleuten und Städten', 'A league of merchants and towns', 'Une ligue de marchands et de villes'), L3('Ein Ritterorden', 'An order of knights', 'Un ordre de chevaliers'), L3('Ein Kloster', 'A monastery', 'Un monastère'), L3('Eine Burg', 'A castle', 'Un château')],
            L3('Hansestädte wie Lübeck handelten an Nord- und Ostsee.', 'Hanseatic towns like Lübeck traded on the North and Baltic Seas.', 'Des villes comme Lübeck commerçaient sur la mer du Nord et la Baltique.'))
        ]
      }
    ],
    final: [
      Q(L3('Welcher Stand stand in der Ständepyramide ganz unten?', 'Which estate was at the very bottom?', 'Quel ordre était tout en bas ?'),
        [L3('Die Bauern', 'The peasants', 'Les paysans'), L3('Der Adel', 'The nobility', 'La noblesse'), L3('Der Klerus', 'The clergy', 'Le clergé'), L3('Der König', 'The king', 'Le roi')],
        L3('Sie ernährten alle anderen.', 'They fed everyone else.', 'Ils nourrissaient tous les autres.')),
      Q(L3('Was ist ein Vasall?', 'What is a vassal?', 'Qu’est-ce qu’un vassal ?'),
        [L3('Jemand, der ein Lehen erhält und Treue schwört', 'Someone who receives a fief and swears loyalty', 'Quelqu’un qui reçoit un fief et jure fidélité'), L3('Ein Händler', 'A merchant', 'Un marchand'), L3('Ein Mönch', 'A monk', 'Un moine'), L3('Ein Bauer ohne Land', 'A peasant without land', 'Un paysan sans terre')],
        L3('Lehnsherr und Vasall waren durch einen Treueeid verbunden.', 'Lord and vassal were bound by an oath of loyalty.', 'Seigneur et vassal étaient liés par un serment.')),
      Q(L3('Wo wurden Bücher im Mittelalter vor allem abgeschrieben?', 'Where were books mainly copied in the Middle Ages?', 'Où copiait-on surtout les livres au Moyen Âge ?'),
        [L3('In Klöstern', 'In monasteries', 'Dans les monastères'), L3('Auf Burgen', 'In castles', 'Dans les châteaux'), L3('Auf dem Markt', 'At the market', 'Au marché'), L3('In Druckereien', 'In printing works', 'Dans des imprimeries')],
        L3('Den Buchdruck erfand Gutenberg erst um 1450.', 'Gutenberg only invented printing around 1450.', 'Gutenberg n’inventa l’imprimerie que vers 1450.')),
      Q(L3('Was war eine Zunft?', 'What was a guild?', 'Qu’était une corporation ?'),
        [L3('Ein Zusammenschluss von Handwerkern', 'An association of craftsmen', 'Une association d’artisans'), L3('Eine Burg', 'A castle', 'Un château'), L3('Eine Steuer', 'A tax', 'Un impôt'), L3('Ein Feld', 'A field', 'Un champ')],
        L3('Zünfte regelten Preise, Ausbildung und Qualität.', 'Guilds regulated prices, training and quality.', 'Les corporations fixaient prix, formation et qualité.'))
    ]
  },
  {
    id: 'oekosysteme', nr: 19, icon: 'tree',
    fach: L3('Biologie', 'Biology', 'Biologie'),
    title: L3('Ökosysteme', 'Ecosystems', 'Les écosystèmes'),
    desc: L3('Nahrungsketten, Kreisläufe und wie der Mensch die Natur verändert.',
      'Food chains, cycles and how humans change nature.',
      'Chaînes alimentaires, cycles et comment l’être humain transforme la nature.'),
    lessons: [
      {
        title: L3('Was ist ein Ökosystem?', 'What is an ecosystem?', 'Qu’est-ce qu’un écosystème ?'),
        text: [
          L3('Ein Ökosystem besteht aus einem Lebensraum, dem Biotop, und allen Lebewesen darin, der Biozönose. Beispiele sind ein Wald, ein See oder eine Wiese.',
            'An ecosystem consists of a habitat, the biotope, and all the living things in it, the biocoenosis. Examples are a forest, a lake or a meadow.',
            'Un écosystème se compose d’un milieu de vie, le biotope, et de tous les êtres vivants qui y vivent, la biocénose. Exemples : une forêt, un lac ou une prairie.'),
          L3('Abiotische Faktoren sind unbelebte Einflüsse wie Licht, Temperatur, Wasser und Boden. Biotische Faktoren sind Einflüsse durch Lebewesen, zum Beispiel Fressfeinde, Konkurrenten oder Parasiten.',
            'Abiotic factors are non-living influences such as light, temperature, water and soil. Biotic factors are influences from living things, for example predators, competitors or parasites.',
            'Les facteurs abiotiques sont des influences non vivantes comme la lumière, la température, l’eau et le sol. Les facteurs biotiques viennent des êtres vivants, par exemple prédateurs, concurrents ou parasites.'),
          L3('Jede Art ist an bestimmte Bedingungen angepasst. Die Spanne, in der sie gut leben kann, heißt Toleranzbereich. Am besten geht es ihr im Optimum.',
            'Each species is adapted to certain conditions. The range in which it can live well is called its tolerance range. It does best at its optimum.',
            'Chaque espèce est adaptée à certaines conditions. L’intervalle dans lequel elle vit bien s’appelle sa zone de tolérance. Elle se porte le mieux à son optimum.')
        ],
        points: [
          L3('Ökosystem = Biotop + Biozönose', 'Ecosystem = biotope + biocoenosis', 'Écosystème = biotope + biocénose'),
          L3('abiotisch: unbelebt, biotisch: belebt', 'abiotic: non-living, biotic: living', 'abiotique : non vivant, biotique : vivant'),
          L3('Toleranzbereich und Optimum', 'Tolerance range and optimum', 'Zone de tolérance et optimum')
        ],
        quiz: [
          Q(L3('Was ist ein abiotischer Faktor?', 'What is an abiotic factor?', 'Qu’est-ce qu’un facteur abiotique ?'),
            [L3('Temperatur', 'Temperature', 'La température'), L3('Ein Fuchs', 'A fox', 'Un renard'), L3('Ein Parasit', 'A parasite', 'Un parasite'), L3('Konkurrenz', 'Competition', 'La concurrence')],
            L3('Abiotisch = unbelebt.', 'Abiotic = non-living.', 'Abiotique = non vivant.')),
          Q(L3('Wie heißt die Gemeinschaft aller Lebewesen eines Ökosystems?', 'What is the community of all living things in an ecosystem called?', 'Comment s’appelle l’ensemble des êtres vivants d’un écosystème ?'),
            [L3('Biozönose', 'Biocoenosis', 'Biocénose'), L3('Biotop', 'Biotope', 'Biotope'), L3('Optimum', 'Optimum', 'Optimum'), L3('Atmosphäre', 'Atmosphere', 'Atmosphère')],
            L3('Biotop ist der Lebensraum, Biozönose die Lebensgemeinschaft.', 'The biotope is the habitat, the biocoenosis the community.', 'Le biotope est le milieu, la biocénose la communauté.')),
          Q(L3('Was ist das Optimum?', 'What is the optimum?', 'Qu’est-ce que l’optimum ?'),
            [L3('Der Bereich, in dem eine Art am besten lebt', 'The range where a species lives best', 'La zone où une espèce vit le mieux'), L3('Die höchste Temperatur', 'The highest temperature', 'La température la plus haute'), L3('Ein Fressfeind', 'A predator', 'Un prédateur'), L3('Das Ende des Lebens', 'The end of life', 'La fin de la vie')],
            L3('Außerhalb des Toleranzbereichs kann die Art nicht überleben.', 'Outside the tolerance range the species cannot survive.', 'Hors de la zone de tolérance, l’espèce ne survit pas.'))
        ]
      },
      {
        title: L3('Nahrungsketten und Nahrungsnetze', 'Food chains and food webs', 'Chaînes et réseaux alimentaires'),
        text: [
          L3('Pflanzen sind Produzenten: Mit Fotosynthese stellen sie aus Licht, Wasser und Kohlenstoffdioxid Zucker her. Tiere sind Konsumenten: Sie fressen Pflanzen oder andere Tiere.',
            'Plants are producers: by photosynthesis they make sugar from light, water and carbon dioxide. Animals are consumers: they eat plants or other animals.',
            'Les plantes sont des producteurs : par la photosynthèse, elles fabriquent du sucre à partir de lumière, d’eau et de dioxyde de carbone. Les animaux sont des consommateurs : ils mangent des plantes ou d’autres animaux.'),
          L3('Eine Nahrungskette zeigt, wer wen frisst: Gras → Hase → Fuchs. Da die meisten Tiere mehrere Nahrungsquellen haben, sind viele Ketten zu einem Nahrungsnetz verbunden.',
            'A food chain shows who eats whom: grass → hare → fox. As most animals have several food sources, many chains are linked into a food web.',
            'Une chaîne alimentaire montre qui mange qui : herbe → lièvre → renard. Comme la plupart des animaux ont plusieurs sources de nourriture, beaucoup de chaînes forment un réseau alimentaire.',
            'Eine Nahrungskette zeigt, wer wen frisst: Gras, dann Hase, dann Fuchs. Da die meisten Tiere mehrere Nahrungsquellen haben, sind viele Ketten zu einem Nahrungsnetz verbunden.'),
          L3('Destruenten wie Bakterien, Pilze und Regenwürmer zersetzen tote Lebewesen zu Mineralstoffen. Diese nehmen Pflanzen wieder auf – ein Kreislauf. Auf jeder Stufe der Kette gehen etwa 90 % der Energie verloren.',
            'Decomposers such as bacteria, fungi and earthworms break down dead organisms into minerals. Plants take these up again – a cycle. At each level of the chain about 90% of the energy is lost.',
            'Les décomposeurs comme les bactéries, les champignons et les vers de terre transforment les êtres morts en sels minéraux. Les plantes les absorbent à nouveau – un cycle. À chaque niveau de la chaîne, environ 90 % de l’énergie est perdue.')
        ],
        points: [
          L3('Produzenten → Konsumenten → Destruenten', 'Producers → consumers → decomposers', 'Producteurs → consommateurs → décomposeurs', 'Produzenten, Konsumenten und Destruenten.'),
          L3('Viele Ketten = Nahrungsnetz', 'Many chains = food web', 'Plusieurs chaînes = réseau alimentaire'),
          L3('Pro Stufe ca. 90 % Energieverlust', 'About 90% energy loss per level', 'Environ 90 % d’énergie perdue par niveau')
        ],
        quiz: [
          Q(L3('Was sind Pflanzen in einem Ökosystem?', 'What are plants in an ecosystem?', 'Que sont les plantes dans un écosystème ?'),
            [L3('Produzenten', 'Producers', 'Des producteurs'), L3('Konsumenten', 'Consumers', 'Des consommateurs'), L3('Destruenten', 'Decomposers', 'Des décomposeurs'), L3('Parasiten', 'Parasites', 'Des parasites')],
            L3('Sie stellen ihre Nahrung selbst her.', 'They make their own food.', 'Elles fabriquent leur propre nourriture.')),
          Q(L3('Welche Lebewesen sind Destruenten?', 'Which organisms are decomposers?', 'Quels êtres vivants sont des décomposeurs ?'),
            [L3('Pilze und Bakterien', 'Fungi and bacteria', 'Champignons et bactéries'), L3('Füchse und Eulen', 'Foxes and owls', 'Renards et chouettes'), L3('Gras und Klee', 'Grass and clover', 'Herbe et trèfle'), L3('Hasen und Rehe', 'Hares and deer', 'Lièvres et chevreuils')],
            L3('Sie zersetzen totes Material.', 'They break down dead material.', 'Ils décomposent la matière morte.')),
          Q(L3('Warum sind Nahrungsketten meist kurz?', 'Why are food chains usually short?', 'Pourquoi les chaînes alimentaires sont-elles souvent courtes ?'),
            [L3('Auf jeder Stufe geht viel Energie verloren', 'A lot of energy is lost at each level', 'Beaucoup d’énergie est perdue à chaque niveau'), L3('Tiere fressen nicht gern', 'Animals do not like eating', 'Les animaux n’aiment pas manger'), L3('Pflanzen sind giftig', 'Plants are poisonous', 'Les plantes sont toxiques'), L3('Es gibt zu viele Füchse', 'There are too many foxes', 'Il y a trop de renards')],
            L3('Nur etwa 10 % kommen auf der nächsten Stufe an.', 'Only about 10% reaches the next level.', 'Seuls 10 % environ arrivent au niveau suivant.'))
        ]
      },
      {
        title: L3('Gleichgewicht und Eingriffe des Menschen', 'Balance and human impact', 'Équilibre et action de l’être humain'),
        text: [
          L3('Räuber und Beute beeinflussen sich gegenseitig: Gibt es viele Hasen, finden Füchse viel Nahrung und vermehren sich. Dann werden die Hasen weniger, später auch die Füchse. Die Zahlen schwanken um einen Mittelwert.',
            'Predators and prey influence each other: if there are many hares, foxes find plenty of food and multiply. Then hares decrease, and later foxes too. The numbers fluctuate around an average.',
            'Prédateurs et proies s’influencent : s’il y a beaucoup de lièvres, les renards trouvent beaucoup de nourriture et se multiplient. Ensuite, les lièvres diminuent, puis les renards aussi. Les effectifs oscillent autour d’une moyenne.'),
          L3('Der Mensch greift stark in Ökosysteme ein: durch Abholzung, Versiegelung von Flächen, Dünger und Pestizide, Plastikmüll und den Klimawandel. Viele Arten verlieren so ihren Lebensraum.',
            'Humans strongly affect ecosystems: through deforestation, sealing land, fertilisers and pesticides, plastic waste and climate change. Many species lose their habitat as a result.',
            'L’être humain agit fortement sur les écosystèmes : déforestation, bétonnage des sols, engrais et pesticides, déchets plastiques et changement climatique. Beaucoup d’espèces perdent ainsi leur habitat.'),
          L3('Neue Arten, die eingeschleppt werden, heißen Neobiota. Sie können heimische Arten verdrängen. Naturschutzgebiete, Blühstreifen und weniger Verbrauch helfen, die Artenvielfalt (Biodiversität) zu schützen.',
            'New species that are introduced are called invasive or alien species. They can push out native species. Nature reserves, flower strips and consuming less help protect species diversity (biodiversity).',
            'Les espèces introduites sont appelées espèces exotiques. Elles peuvent supplanter les espèces locales. Les réserves naturelles, les bandes fleuries et une consommation plus sobre aident à protéger la biodiversité.')
        ],
        points: [
          L3('Räuber-Beute-Zahlen schwanken', 'Predator and prey numbers fluctuate', 'Les effectifs prédateurs-proies oscillent'),
          L3('Mensch: Abholzung, Dünger, Plastik, Klima', 'Humans: deforestation, fertiliser, plastic, climate', 'Homme : déforestation, engrais, plastique, climat'),
          L3('Biodiversität schützen', 'Protect biodiversity', 'Protéger la biodiversité')
        ],
        quiz: [
          Q(L3('Was passiert meist, wenn es sehr viele Hasen gibt?', 'What usually happens when there are very many hares?', 'Que se passe-t-il en général quand il y a beaucoup de lièvres ?'),
            [L3('Die Zahl der Füchse steigt', 'The number of foxes rises', 'Le nombre de renards augmente'), L3('Die Füchse sterben aus', 'The foxes die out', 'Les renards disparaissent'), L3('Das Gras wächst schneller', 'The grass grows faster', 'L’herbe pousse plus vite'), L3('Nichts', 'Nothing', 'Rien')],
            L3('Mehr Beute bedeutet mehr Nahrung für die Räuber.', 'More prey means more food for predators.', 'Plus de proies = plus de nourriture pour les prédateurs.')),
          Q(L3('Was bedeutet Biodiversität?', 'What does biodiversity mean?', 'Que signifie biodiversité ?'),
            [L3('Artenvielfalt', 'Variety of species', 'La diversité des espèces'), L3('Biologischer Anbau', 'Organic farming', 'L’agriculture bio'), L3('Ein Gift', 'A poison', 'Un poison'), L3('Ein Kreislauf', 'A cycle', 'Un cycle')],
            L3('Vielfalt von Arten, Genen und Lebensräumen.', 'Variety of species, genes and habitats.', 'Diversité des espèces, des gènes et des milieux.')),
          Q(L3('Was sind Neobiota?', 'What are alien species?', 'Que sont les espèces exotiques ?'),
            [L3('Vom Menschen eingeschleppte Arten', 'Species brought in by humans', 'Des espèces introduites par l’homme'), L3('Neu geborene Tiere', 'Newborn animals', 'Des animaux nouveau-nés'), L3('Ausgestorbene Arten', 'Extinct species', 'Des espèces disparues'), L3('Bakterien im Boden', 'Bacteria in the soil', 'Des bactéries du sol')],
            L3('Zum Beispiel der Waschbär in Deutschland.', 'For example the raccoon in Germany.', 'Par exemple le raton laveur en Allemagne.'))
        ]
      }
    ],
    final: [
      Q(L3('Was steht am Anfang jeder Nahrungskette?', 'What is at the start of every food chain?', 'Qu’y a-t-il au début de chaque chaîne alimentaire ?'),
        [L3('Ein Produzent, meist eine Pflanze', 'A producer, usually a plant', 'Un producteur, en général une plante'), L3('Ein Raubtier', 'A predator', 'Un prédateur'), L3('Ein Pilz', 'A fungus', 'Un champignon'), L3('Der Mensch', 'Humans', 'L’être humain')],
        L3('Die Energie kommt ursprünglich von der Sonne.', 'The energy originally comes from the sun.', 'L’énergie vient à l’origine du soleil.')),
      Q(L3('Welcher Faktor ist biotisch?', 'Which factor is biotic?', 'Quel facteur est biotique ?'),
        [L3('Ein Fressfeind', 'A predator', 'Un prédateur'), L3('Regen', 'Rain', 'La pluie'), L3('Licht', 'Light', 'La lumière'), L3('Der Boden', 'The soil', 'Le sol')],
        L3('Biotisch = durch Lebewesen.', 'Biotic = from living things.', 'Biotique = dû aux êtres vivants.')),
      Q(L3('Was würde ohne Destruenten passieren?', 'What would happen without decomposers?', 'Que se passerait-il sans décomposeurs ?'),
        [L3('Tote Reste blieben liegen, Pflanzen fehlten Mineralstoffe', 'Dead remains would pile up and plants would lack minerals', 'Les restes s’accumuleraient et les plantes manqueraient de minéraux'), L3('Nichts', 'Nothing', 'Rien'), L3('Es gäbe mehr Sauerstoff', 'There would be more oxygen', 'Il y aurait plus d’oxygène'), L3('Tiere würden größer', 'Animals would get bigger', 'Les animaux grandiraient')],
        L3('Der Stoffkreislauf wäre unterbrochen.', 'The nutrient cycle would be broken.', 'Le cycle de la matière serait interrompu.')),
      Q(L3('Was hilft der Artenvielfalt?', 'What helps biodiversity?', 'Qu’est-ce qui aide la biodiversité ?'),
        [L3('Blühstreifen und Schutzgebiete', 'Flower strips and nature reserves', 'Bandes fleuries et réserves'), L3('Mehr Beton', 'More concrete', 'Plus de béton'), L3('Mehr Pestizide', 'More pesticides', 'Plus de pesticides'), L3('Wälder abholzen', 'Cutting down forests', 'Couper les forêts')],
        L3('Lebensräume erhalten ist der wichtigste Schutz.', 'Keeping habitats is the most important protection.', 'Préserver les habitats est la meilleure protection.'))
    ],
    rechnen: [
      E(L3('Gras speichert 10 000 kJ Energie. Etwa wie viel kJ kommen beim Hasen an (10 %-Regel)?', 'Grass stores 10,000 kJ. About how many kJ reach the hare (10% rule)?', 'L’herbe stocke 10 000 kJ. Combien de kJ arrivent environ au lièvre (règle des 10 %) ?'), ['1000', '1.000'],
        L3('10 % von 10 000 kJ = 1000 kJ.', '10% of 10,000 kJ = 1,000 kJ.', '10 % de 10 000 kJ = 1 000 kJ.'))
    ]
  },
  {
    id: 'optik', nr: 20, icon: 'lens',
    fach: L3('Physik', 'Physics', 'Physique'),
    title: L3('Licht und Linsen', 'Light and lenses', 'La lumière et les lentilles'),
    desc: L3('Wie Licht sich ausbreitet, gespiegelt und gebrochen wird – und wie Linsen Bilder machen.',
      'How light travels, is reflected and refracted – and how lenses form images.',
      'Comment la lumière se propage, se réfléchit et se réfracte – et comment les lentilles forment des images.'),
    lessons: [
      {
        title: L3('Ausbreitung und Reflexion', 'Propagation and reflection', 'Propagation et réflexion'),
        text: [
          L3('Licht breitet sich geradlinig aus, sehr schnell: im Vakuum mit etwa 300 000 km pro Sekunde. Man zeichnet es als Lichtstrahlen. Hinter undurchsichtigen Körpern entsteht ein Schatten.',
            'Light travels in straight lines, very fast: about 300,000 km per second in a vacuum. It is drawn as light rays. Behind opaque objects a shadow forms.',
            'La lumière se propage en ligne droite, très vite : environ 300 000 km par seconde dans le vide. On la représente par des rayons lumineux. Derrière les objets opaques se forme une ombre.',
            'Licht breitet sich geradlinig aus, sehr schnell: im Vakuum mit etwa 300 000 Kilometern pro Sekunde. Man zeichnet es als Lichtstrahlen. Hinter undurchsichtigen Körpern entsteht ein Schatten.'),
          L3('Wir sehen Gegenstände, weil Licht von ihnen in unser Auge fällt. Lichtquellen wie die Sonne leuchten selbst, andere Körper werfen nur Licht zurück.',
            'We see objects because light from them enters our eye. Light sources like the sun shine by themselves; other objects only reflect light.',
            'Nous voyons les objets parce que leur lumière entre dans notre œil. Les sources de lumière comme le Soleil brillent d’elles-mêmes ; les autres objets renvoient seulement la lumière.'),
          L3('Am Spiegel gilt das Reflexionsgesetz: Einfallswinkel = Reflexionswinkel. Beide Winkel misst man zum Lot, einer Linie senkrecht zum Spiegel.',
            'At a mirror the law of reflection applies: angle of incidence = angle of reflection. Both angles are measured from the normal, a line perpendicular to the mirror.',
            'Sur un miroir, la loi de la réflexion s’applique : angle d’incidence = angle de réflexion. Les deux angles se mesurent par rapport à la normale, perpendiculaire au miroir.')
        ],
        points: [
          L3('Licht breitet sich geradlinig aus', 'Light travels in straight lines', 'La lumière se propage en ligne droite'),
          L3('c ≈ 300 000 km/s', 'c ≈ 300,000 km/s', 'c ≈ 300 000 km/s', 'Die Lichtgeschwindigkeit beträgt etwa 300 000 Kilometer pro Sekunde.'),
          L3('Einfallswinkel = Reflexionswinkel', 'Angle of incidence = angle of reflection', 'Angle d’incidence = angle de réflexion')
        ],
        quiz: [
          Q(L3('Wie breitet sich Licht aus?', 'How does light travel?', 'Comment la lumière se propage-t-elle ?'),
            [L3('Geradlinig', 'In straight lines', 'En ligne droite'), L3('In Kurven', 'In curves', 'En courbes'), L3('Im Kreis', 'In circles', 'En cercle'), L3('Gar nicht', 'Not at all', 'Pas du tout')],
            L3('Deshalb haben Schatten scharfe Umrisse.', 'That is why shadows have sharp outlines.', 'C’est pourquoi les ombres ont des contours nets.')),
          Q(L3('Ein Strahl trifft unter 30° zum Lot auf einen Spiegel. Wie groß ist der Reflexionswinkel?', 'A ray hits a mirror at 30° to the normal. What is the angle of reflection?', 'Un rayon arrive sur un miroir à 30° de la normale. Quel est l’angle de réflexion ?'),
            [L3('30°', '30°', '30°'), L3('60°', '60°', '60°'), L3('90°', '90°', '90°'), L3('15°', '15°', '15°')],
            L3('Einfallswinkel = Reflexionswinkel.', 'Angle of incidence = angle of reflection.', 'Angle d’incidence = angle de réflexion.')),
          Q(L3('Warum sehen wir den Mond?', 'Why can we see the moon?', 'Pourquoi voyons-nous la Lune ?'),
            [L3('Er wirft Sonnenlicht zurück', 'It reflects sunlight', 'Elle renvoie la lumière du Soleil'), L3('Er leuchtet selbst', 'It shines by itself', 'Elle brille d’elle-même'), L3('Er ist heiß', 'It is hot', 'Elle est chaude'), L3('Wegen der Sterne', 'Because of the stars', 'À cause des étoiles')],
            L3('Der Mond ist keine Lichtquelle.', 'The moon is not a light source.', 'La Lune n’est pas une source de lumière.'))
        ]
      },
      {
        title: L3('Brechung', 'Refraction', 'La réfraction'),
        text: [
          L3('Geht Licht schräg von einem Stoff in einen anderen, etwa von Luft in Wasser, ändert es an der Grenzfläche seine Richtung. Das nennt man Brechung. Ein Stab im Wasser wirkt deshalb geknickt.',
            'When light passes at an angle from one material into another, for example from air into water, it changes direction at the boundary. This is called refraction. That is why a stick in water looks bent.',
            'Quand la lumière passe en oblique d’un milieu à un autre, par exemple de l’air à l’eau, elle change de direction à la surface. C’est la réfraction. C’est pourquoi un bâton dans l’eau semble cassé.'),
          L3('Von Luft in Wasser oder Glas wird Licht zum Lot hin gebrochen, in umgekehrter Richtung vom Lot weg. Der Grund: In Wasser und Glas ist Licht langsamer als in Luft.',
            'From air into water or glass, light is bent towards the normal; in the opposite direction it is bent away from the normal. The reason: light is slower in water and glass than in air.',
            'De l’air vers l’eau ou le verre, la lumière se rapproche de la normale ; dans l’autre sens, elle s’en éloigne. La raison : la lumière est plus lente dans l’eau et le verre que dans l’air.'),
          L3('Ist der Winkel beim Übergang von Wasser in Luft zu groß, tritt das Licht gar nicht mehr aus: Totalreflexion. Darauf beruhen Glasfaserkabel. Ein Prisma zerlegt weißes Licht in die Regenbogenfarben.',
            'If the angle when going from water into air is too large, the light does not come out at all: total internal reflection. Optical fibres rely on this. A prism splits white light into the colours of the rainbow.',
            'Si l’angle est trop grand lors du passage de l’eau à l’air, la lumière ne sort plus : c’est la réflexion totale. Les fibres optiques reposent sur ce principe. Un prisme décompose la lumière blanche en couleurs de l’arc-en-ciel.')
        ],
        points: [
          L3('Brechung = Richtungsänderung an Grenzflächen', 'Refraction = change of direction at boundaries', 'Réfraction = changement de direction à la surface'),
          L3('Luft → Glas: zum Lot hin', 'Air → glass: towards the normal', 'Air → verre : vers la normale', 'Von Luft in Glas wird Licht zum Lot hin gebrochen.'),
          L3('Totalreflexion: Glasfaser', 'Total internal reflection: optical fibre', 'Réflexion totale : fibre optique')
        ],
        quiz: [
          Q(L3('Warum sieht ein Stab im Wasser geknickt aus?', 'Why does a stick in water look bent?', 'Pourquoi un bâton dans l’eau semble-t-il cassé ?'),
            [L3('Wegen der Brechung des Lichts', 'Because light is refracted', 'À cause de la réfraction'), L3('Weil er wirklich knickt', 'Because it really bends', 'Parce qu’il se plie vraiment'), L3('Wegen der Reflexion am Spiegel', 'Because of mirror reflection', 'À cause d’un miroir'), L3('Weil Wasser leuchtet', 'Because water glows', 'Parce que l’eau brille')],
            L3('Das Licht ändert an der Wasseroberfläche die Richtung.', 'Light changes direction at the water surface.', 'La lumière change de direction à la surface.')),
          Q(L3('Wie wird Licht von Luft in Glas gebrochen?', 'How is light refracted from air into glass?', 'Comment la lumière est-elle réfractée de l’air au verre ?'),
            [L3('Zum Lot hin', 'Towards the normal', 'Vers la normale'), L3('Vom Lot weg', 'Away from the normal', 'En s’éloignant de la normale'), L3('Gar nicht', 'Not at all', 'Pas du tout'), L3('Immer um 90°', 'Always by 90°', 'Toujours de 90°')],
            L3('Im Glas ist Licht langsamer.', 'Light is slower in glass.', 'La lumière est plus lente dans le verre.')),
          Q(L3('Was zerlegt weißes Licht in Farben?', 'What splits white light into colours?', 'Qu’est-ce qui décompose la lumière blanche ?'),
            [L3('Ein Prisma', 'A prism', 'Un prisme'), L3('Ein Spiegel', 'A mirror', 'Un miroir'), L3('Eine Glühbirne', 'A light bulb', 'Une ampoule'), L3('Ein Schatten', 'A shadow', 'Une ombre')],
            L3('Jede Farbe wird etwas anders gebrochen.', 'Each colour is refracted slightly differently.', 'Chaque couleur est réfractée un peu différemment.'))
        ]
      },
      {
        title: L3('Linsen und Auge', 'Lenses and the eye', 'Les lentilles et l’œil'),
        text: [
          L3('Eine Sammellinse ist in der Mitte dicker. Parallele Strahlen treffen sich hinter ihr im Brennpunkt. Der Abstand von der Linse zum Brennpunkt heißt Brennweite f.',
            'A converging lens is thicker in the middle. Parallel rays meet behind it at the focal point. The distance from the lens to the focal point is called the focal length f.',
            'Une lentille convergente est plus épaisse au centre. Les rayons parallèles se rejoignent derrière elle au foyer. La distance entre la lentille et le foyer s’appelle la distance focale f.'),
          L3('Eine Zerstreuungslinse ist in der Mitte dünner und lässt die Strahlen auseinanderlaufen. Eine Sammellinse kann als Lupe dienen oder auf einem Schirm ein Bild erzeugen, das auf dem Kopf steht.',
            'A diverging lens is thinner in the middle and spreads the rays apart. A converging lens can be used as a magnifying glass or form an upside-down image on a screen.',
            'Une lentille divergente est plus mince au centre et écarte les rayons. Une lentille convergente peut servir de loupe ou former sur un écran une image renversée.'),
          L3('Auch das Auge hat eine Sammellinse. Sie erzeugt auf der Netzhaut ein verkleinertes, umgekehrtes Bild; das Gehirn dreht es um. Bei Kurzsichtigkeit hilft eine Zerstreuungslinse, bei Weitsichtigkeit eine Sammellinse.',
            'The eye also has a converging lens. It forms a smaller, upside-down image on the retina; the brain turns it round. For short-sightedness a diverging lens helps, for long-sightedness a converging lens.',
            'L’œil possède aussi une lentille convergente. Elle forme sur la rétine une image réduite et renversée ; le cerveau la remet à l’endroit. Pour la myopie, une lentille divergente aide ; pour l’hypermétropie, une lentille convergente.')
        ],
        points: [
          L3('Sammellinse: Strahlen treffen sich im Brennpunkt', 'Converging lens: rays meet at the focal point', 'Lentille convergente : les rayons se rejoignent au foyer'),
          L3('Bild auf der Netzhaut: umgekehrt', 'Image on the retina: upside down', 'Image sur la rétine : renversée'),
          L3('Kurzsichtig: Zerstreuungslinse', 'Short-sighted: diverging lens', 'Myope : lentille divergente')
        ],
        quiz: [
          Q(L3('Woran erkennt man eine Sammellinse?', 'How do you recognise a converging lens?', 'Comment reconnaît-on une lentille convergente ?'),
            [L3('Sie ist in der Mitte dicker', 'It is thicker in the middle', 'Elle est plus épaisse au centre'), L3('Sie ist in der Mitte dünner', 'It is thinner in the middle', 'Elle est plus mince au centre'), L3('Sie ist ganz flach', 'It is completely flat', 'Elle est plate'), L3('Sie ist farbig', 'It is coloured', 'Elle est colorée')],
            L3('Konvex = nach außen gewölbt.', 'Convex = bulging outwards.', 'Convexe = bombée vers l’extérieur.')),
          Q(L3('Was ist die Brennweite?', 'What is the focal length?', 'Qu’est-ce que la distance focale ?'),
            [L3('Abstand Linse – Brennpunkt', 'Distance from lens to focal point', 'Distance lentille – foyer'), L3('Dicke der Linse', 'Thickness of the lens', 'Épaisseur de la lentille'), L3('Größe des Bildes', 'Size of the image', 'Taille de l’image'), L3('Temperatur im Brennpunkt', 'Temperature at the focal point', 'Température au foyer')],
            L3('Kurze Brennweite = stark brechende Linse.', 'Short focal length = strong lens.', 'Courte focale = lentille puissante.')),
          Q(L3('Welche Brille braucht ein kurzsichtiger Mensch?', 'Which glasses does a short-sighted person need?', 'Quelles lunettes faut-il à une personne myope ?'),
            [L3('Mit Zerstreuungslinsen', 'With diverging lenses', 'Avec des lentilles divergentes'), L3('Mit Sammellinsen', 'With converging lenses', 'Avec des lentilles convergentes'), L3('Mit Spiegeln', 'With mirrors', 'Avec des miroirs'), L3('Mit Prismen', 'With prisms', 'Avec des prismes')],
            L3('Das Bild entsteht sonst vor der Netzhaut.', 'Otherwise the image forms in front of the retina.', 'Sinon, l’image se forme devant la rétine.'))
        ]
      }
    ],
    final: [
      Q(L3('Welches Bild erzeugt die Augenlinse auf der Netzhaut?', 'What image does the eye lens form on the retina?', 'Quelle image le cristallin forme-t-il sur la rétine ?'),
        [L3('Verkleinert und umgekehrt', 'Smaller and upside down', 'Réduite et renversée'), L3('Vergrößert und aufrecht', 'Larger and upright', 'Agrandie et droite'), L3('Gar keins', 'None at all', 'Aucune'), L3('Nur Farben', 'Only colours', 'Seulement des couleurs')],
        L3('Das Gehirn dreht das Bild um.', 'The brain turns the image round.', 'Le cerveau remet l’image à l’endroit.')),
      Q(L3('Worauf beruhen Glasfaserkabel?', 'What are optical fibres based on?', 'Sur quoi reposent les fibres optiques ?'),
        [L3('Totalreflexion', 'Total internal reflection', 'La réflexion totale'), L3('Schatten', 'Shadows', 'Les ombres'), L3('Magnetismus', 'Magnetism', 'Le magnétisme'), L3('Schall', 'Sound', 'Le son')],
        L3('Das Licht wird innen immer wieder reflektiert.', 'Light is reflected again and again inside.', 'La lumière est réfléchie sans cesse à l’intérieur.')),
      Q(L3('Warum ist Licht in Glas langsamer als in Luft – was folgt daraus?', 'Light is slower in glass than in air – what follows?', 'La lumière est plus lente dans le verre – qu’en résulte-t-il ?'),
        [L3('Es wird an der Grenzfläche gebrochen', 'It is refracted at the boundary', 'Elle est réfractée à la surface'), L3('Es wird dunkel', 'It gets dark', 'Il fait noir'), L3('Es wird heißer', 'It gets hotter', 'Elle chauffe'), L3('Nichts', 'Nothing', 'Rien')],
        L3('Geschwindigkeitswechsel bedeutet Richtungswechsel bei schrägem Einfall.', 'A change of speed means a change of direction at an angle.', 'Un changement de vitesse entraîne un changement de direction.')),
      Q(L3('Was ist ein Lot?', 'What is the normal?', 'Qu’est-ce que la normale ?'),
        [L3('Eine Linie senkrecht zur Fläche', 'A line perpendicular to the surface', 'Une droite perpendiculaire à la surface'), L3('Ein Gewicht', 'A weight', 'Un poids'), L3('Ein Lichtstrahl', 'A light ray', 'Un rayon lumineux'), L3('Eine Linse', 'A lens', 'Une lentille')],
        L3('Winkel werden immer zum Lot gemessen.', 'Angles are always measured from the normal.', 'Les angles se mesurent toujours par rapport à la normale.'))
    ],
    rechnen: [
      E(L3('Ein Lichtstrahl trifft unter 35° zum Lot auf einen Spiegel. Wie groß ist der Reflexionswinkel in Grad?', 'A ray hits a mirror at 35° to the normal. What is the angle of reflection in degrees?', 'Un rayon arrive à 35° de la normale sur un miroir. Quel est l’angle de réflexion en degrés ?'), ['35'],
        L3('Einfallswinkel = Reflexionswinkel = 35°.', 'Angle of incidence = angle of reflection = 35°.', 'Angle d’incidence = angle de réflexion = 35°.')),
      E(L3('Licht braucht etwa 8 Minuten von der Sonne zur Erde. Wie viele Sekunden sind das?', 'Light takes about 8 minutes from the sun to the earth. How many seconds is that?', 'La lumière met environ 8 minutes du Soleil à la Terre. Combien de secondes cela fait-il ?'), ['480'],
        L3('8 · 60 s = 480 s.', '8 × 60 s = 480 s.', '8 × 60 s = 480 s.'))
    ]
  },
  {
    id: 'ifclauses', nr: 21, icon: 'branch',
    fach: L3('Englisch', 'English', 'Anglais'),
    title: L3('If-Sätze (Conditional Clauses)', 'If-clauses (conditionals)', 'Les phrases en « if » (conditionnel)'),
    desc: L3('Typ 1, 2 und 3: Bedingungen, Wünsche und verpasste Chancen auf Englisch.',
      'Types 1, 2 and 3: conditions, wishes and missed chances in English.',
      'Types 1, 2 et 3 : conditions, souhaits et occasions manquées en anglais.'),
    lessons: [
      {
        title: L3('Typ 1: Was wahrscheinlich passiert', 'Type 1: what will probably happen', 'Type 1 : ce qui va probablement arriver'),
        text: [
          L3('Ein if-Satz besteht aus zwei Teilen: dem if-Satz (Bedingung) und dem Hauptsatz (Folge). Steht der if-Satz vorne, setzt man ein Komma.',
            'An if-sentence has two parts: the if-clause (condition) and the main clause (result). If the if-clause comes first, you use a comma.',
            'Une phrase en if a deux parties : la proposition avec if (condition) et la principale (conséquence). Si la proposition avec if est en tête, on met une virgule.'),
          L3('Typ 1 benutzt man für Dinge, die gut möglich sind: if + simple present, Hauptsatz mit will + Grundform. Beispiel: If it rains, we will stay at home.',
            'Type 1 is used for things that are quite possible: if + simple present, main clause with will + base form. Example: If it rains, we will stay at home.',
            'Le type 1 s’emploie pour des choses tout à fait possibles : if + présent simple, principale avec will + base verbale. Exemple : If it rains, we will stay at home.',
            'Typ 1 benutzt man für Dinge, die gut möglich sind: if plus simple present, im Hauptsatz will plus Grundform. Beispiel: [en:If it rains, we will stay at home.]'),
          L3('Achtung: Im if-Satz steht nie will. Falsch ist „If it will rain …“. Statt will kann im Hauptsatz auch can, may oder ein Imperativ stehen: If you are tired, go to bed.',
            'Careful: never use will in the if-clause. “If it will rain …” is wrong. Instead of will, the main clause can also have can, may or an imperative: If you are tired, go to bed.',
            'Attention : jamais de will dans la proposition avec if. « If it will rain … » est faux. Au lieu de will, la principale peut aussi avoir can, may ou un impératif : If you are tired, go to bed.',
            'Achtung: Im if-Satz steht nie will. Statt will kann im Hauptsatz auch can, may oder ein Imperativ stehen: [en:If you are tired, go to bed.]')
        ],
        points: [
          L3('Typ 1: if + simple present, will + Grundform', 'Type 1: if + simple present, will + base form', 'Type 1 : if + présent simple, will + base verbale'),
          L3('Kein will im if-Satz', 'No will in the if-clause', 'Pas de will après if'),
          L3('Komma, wenn der if-Satz vorne steht', 'Comma when the if-clause comes first', 'Virgule si la proposition avec if est en tête')
        ],
        quiz: [
          Q(L3('If you ___ hard, you will pass the test.', 'If you ___ hard, you will pass the test.', 'If you ___ hard, you will pass the test.'),
            [L3('study', 'study', 'study'), L3('will study', 'will study', 'will study'), L3('studied', 'studied', 'studied'), L3('would study', 'would study', 'would study')],
            L3('Typ 1: im if-Satz simple present.', 'Type 1: simple present in the if-clause.', 'Type 1 : présent simple après if.')),
          Q(L3('If she misses the bus, she ___ late.', 'If she misses the bus, she ___ late.', 'If she misses the bus, she ___ late.'),
            [L3('will be', 'will be', 'will be'), L3('is being', 'is being', 'is being'), L3('would have been', 'would have been', 'would have been'), L3('was', 'was', 'was')],
            L3('Hauptsatz Typ 1: will + Grundform.', 'Type 1 main clause: will + base form.', 'Principale type 1 : will + base verbale.')),
          Q(L3('Welcher Satz ist richtig?', 'Which sentence is correct?', 'Quelle phrase est correcte ?'),
            [L3('If it is sunny, we will go swimming.', 'If it is sunny, we will go swimming.', 'If it is sunny, we will go swimming.'), L3('If it will be sunny, we go swimming.', 'If it will be sunny, we go swimming.', 'If it will be sunny, we go swimming.'), L3('If it will be sunny, we will go swimming.', 'If it will be sunny, we will go swimming.', 'If it will be sunny, we will go swimming.'), L3('If it sunny, we will going swimming.', 'If it sunny, we will going swimming.', 'If it sunny, we will going swimming.')],
            L3('Nie will nach if.', 'Never will after if.', 'Jamais will après if.'))
        ]
      },
      {
        title: L3('Typ 2: Was unwahrscheinlich oder nur gedacht ist', 'Type 2: unlikely or imaginary', 'Type 2 : peu probable ou imaginaire'),
        text: [
          L3('Typ 2 benutzt man für Dinge, die unwahrscheinlich oder nur vorgestellt sind: if + simple past, Hauptsatz mit would + Grundform. Beispiel: If I had a lot of money, I would travel around the world.',
            'Type 2 is used for things that are unlikely or only imagined: if + simple past, main clause with would + base form. Example: If I had a lot of money, I would travel around the world.',
            'Le type 2 s’emploie pour des choses peu probables ou imaginées : if + prétérit, principale avec would + base verbale. Exemple : If I had a lot of money, I would travel around the world.',
            'Typ 2 benutzt man für Dinge, die unwahrscheinlich oder nur vorgestellt sind: if plus simple past, im Hauptsatz would plus Grundform. Beispiel: [en:If I had a lot of money, I would travel around the world.]'),
          L3('Obwohl die Vergangenheitsform steht, geht es um die Gegenwart oder Zukunft. Bei be benutzt man oft were für alle Personen: If I were you, I would ask the teacher.',
            'Although the past form is used, it is about the present or future. With be, were is often used for all persons: If I were you, I would ask the teacher.',
            'Bien qu’on utilise le prétérit, il s’agit du présent ou du futur. Avec be, on emploie souvent were à toutes les personnes : If I were you, I would ask the teacher.',
            'Obwohl die Vergangenheitsform steht, geht es um die Gegenwart oder Zukunft. Bei be benutzt man oft were für alle Personen: [en:If I were you, I would ask the teacher.]'),
          L3('Statt would kann auch could oder might stehen. Kurzformen: I would = I’d. Auch hier gilt: Kein would im if-Satz.',
            'Instead of would you can also use could or might. Short forms: I would = I’d. Here too: no would in the if-clause.',
            'Au lieu de would, on peut aussi employer could ou might. Forme courte : I would = I’d. Ici aussi : pas de would après if.')
        ],
        points: [
          L3('Typ 2: if + simple past, would + Grundform', 'Type 2: if + simple past, would + base form', 'Type 2 : if + prétérit, would + base verbale'),
          L3('If I were you …', 'If I were you …', 'If I were you …'),
          L3('Kein would im if-Satz', 'No would in the if-clause', 'Pas de would après if')
        ],
        quiz: [
          Q(L3('If I ___ a dog, I would walk it every day.', 'If I ___ a dog, I would walk it every day.', 'If I ___ a dog, I would walk it every day.'),
            [L3('had', 'had', 'had'), L3('have', 'have', 'have'), L3('would have', 'would have', 'would have'), L3('will have', 'will have', 'will have')],
            L3('Typ 2: simple past im if-Satz.', 'Type 2: simple past in the if-clause.', 'Type 2 : prétérit après if.')),
          Q(L3('If I were you, I ___ that.', 'If I were you, I ___ that.', 'If I were you, I ___ that.'),
            [L3('wouldn’t do', 'wouldn’t do', 'wouldn’t do'), L3('won’t do', 'won’t do', 'won’t do'), L3('didn’t do', 'didn’t do', 'didn’t do'), L3('don’t do', 'don’t do', 'don’t do')],
            L3('Hauptsatz Typ 2: would + Grundform.', 'Type 2 main clause: would + base form.', 'Principale type 2 : would + base verbale.')),
          Q(L3('Wann benutzt man Typ 2?', 'When do you use type 2?', 'Quand emploie-t-on le type 2 ?'),
            [L3('Wenn etwas unwahrscheinlich oder nur gedacht ist', 'When something is unlikely or imaginary', 'Quand c’est peu probable ou imaginaire'), L3('Für feste Pläne', 'For fixed plans', 'Pour des projets fixes'), L3('Für Dinge, die gestern passiert sind', 'For things that happened yesterday', 'Pour des choses arrivées hier'), L3('Nur in Fragen', 'Only in questions', 'Seulement dans les questions')],
            L3('Typ 2 = Gedankenspiel.', 'Type 2 = imagining.', 'Type 2 = hypothèse.'))
        ]
      },
      {
        title: L3('Typ 3: Was hätte sein können', 'Type 3: what could have been', 'Type 3 : ce qui aurait pu être'),
        text: [
          L3('Typ 3 benutzt man für die Vergangenheit, die man nicht mehr ändern kann: if + past perfect, Hauptsatz mit would have + Partizip (3. Form). Beispiel: If I had left earlier, I would have caught the train.',
            'Type 3 is used for the past, which can no longer be changed: if + past perfect, main clause with would have + past participle. Example: If I had left earlier, I would have caught the train.',
            'Le type 3 s’emploie pour le passé, qu’on ne peut plus changer : if + plus-que-parfait, principale avec would have + participe passé. Exemple : If I had left earlier, I would have caught the train.',
            'Typ 3 benutzt man für die Vergangenheit, die man nicht mehr ändern kann: if plus past perfect, im Hauptsatz would have plus dritte Form. Beispiel: [en:If I had left earlier, I would have caught the train.]'),
          L3('Der Satz bedeutet: Ich bin nicht früher losgegangen, deshalb habe ich den Zug verpasst. Typ 3 drückt also Bedauern oder Kritik aus.',
            'The sentence means: I did not leave earlier, so I missed the train. Type 3 therefore expresses regret or criticism.',
            'La phrase signifie : je ne suis pas parti plus tôt, donc j’ai raté le train. Le type 3 exprime donc un regret ou une critique.'),
          L3('Übersicht: Typ 1 – möglich (present / will). Typ 2 – unwahrscheinlich (past / would). Typ 3 – zu spät (past perfect / would have + 3. Form).',
            'Overview: type 1 – possible (present / will). Type 2 – unlikely (past / would). Type 3 – too late (past perfect / would have + past participle).',
            'Résumé : type 1 – possible (présent / will). Type 2 – peu probable (prétérit / would). Type 3 – trop tard (plus-que-parfait / would have + participe).')
        ],
        points: [
          L3('Typ 3: if + past perfect, would have + 3. Form', 'Type 3: if + past perfect, would have + past participle', 'Type 3 : if + plus-que-parfait, would have + participe'),
          L3('Typ 3 = Vergangenheit, nicht mehr änderbar', 'Type 3 = past, cannot be changed', 'Type 3 = passé, irréversible'),
          L3('1 möglich – 2 unwahrscheinlich – 3 zu spät', '1 possible – 2 unlikely – 3 too late', '1 possible – 2 peu probable – 3 trop tard')
        ],
        quiz: [
          Q(L3('If we had played better, we ___ the match.', 'If we had played better, we ___ the match.', 'If we had played better, we ___ the match.'),
            [L3('would have won', 'would have won', 'would have won'), L3('will win', 'will win', 'will win'), L3('would win', 'would win', 'would win'), L3('won', 'won', 'won')],
            L3('Typ 3: would have + 3. Form.', 'Type 3: would have + past participle.', 'Type 3 : would have + participe passé.')),
          Q(L3('If she ___ the alarm, she wouldn’t have overslept.', 'If she ___ the alarm, she wouldn’t have overslept.', 'If she ___ the alarm, she wouldn’t have overslept.'),
            [L3('had set', 'had set', 'had set'), L3('set', 'set', 'set'), L3('would set', 'would set', 'would set'), L3('has set', 'has set', 'has set')],
            L3('Typ 3: past perfect im if-Satz.', 'Type 3: past perfect in the if-clause.', 'Type 3 : plus-que-parfait après if.')),
          Q(L3('Was bedeutet „If I had known, I would have helped“?', 'What does “If I had known, I would have helped” mean?', 'Que signifie « If I had known, I would have helped » ?'),
            [L3('Ich wusste es nicht und habe nicht geholfen', 'I did not know and did not help', 'Je ne savais pas et je n’ai pas aidé'), L3('Ich werde morgen helfen', 'I will help tomorrow', 'J’aiderai demain'), L3('Ich helfe gerade', 'I am helping now', 'J’aide en ce moment'), L3('Ich wusste es und habe geholfen', 'I knew and helped', 'Je savais et j’ai aidé')],
            L3('Typ 3 beschreibt das Gegenteil dessen, was passiert ist.', 'Type 3 describes the opposite of what happened.', 'Le type 3 décrit le contraire de ce qui s’est passé.'))
        ]
      }
    ],
    final: [
      Q(L3('If it ___ tomorrow, we will cancel the trip.', 'If it ___ tomorrow, we will cancel the trip.', 'If it ___ tomorrow, we will cancel the trip.'),
        [L3('snows', 'snows', 'snows'), L3('will snow', 'will snow', 'will snow'), L3('snowed', 'snowed', 'snowed'), L3('had snowed', 'had snowed', 'had snowed')],
        L3('Typ 1, kein will im if-Satz.', 'Type 1, no will in the if-clause.', 'Type 1, pas de will après if.')),
      Q(L3('If I ___ the answer, I would tell you.', 'If I ___ the answer, I would tell you.', 'If I ___ the answer, I would tell you.'),
        [L3('knew', 'knew', 'knew'), L3('know', 'know', 'know'), L3('had known', 'had known', 'had known'), L3('would know', 'would know', 'would know')],
        L3('Typ 2: simple past.', 'Type 2: simple past.', 'Type 2 : prétérit.')),
      Q(L3('Welcher Typ ist: „If you had asked me, I would have said yes.“?', 'Which type is: “If you had asked me, I would have said yes.”?', 'Quel type : « If you had asked me, I would have said yes. » ?'),
        [L3('Typ 3', 'Type 3', 'Type 3'), L3('Typ 1', 'Type 1', 'Type 1'), L3('Typ 2', 'Type 2', 'Type 2'), L3('Kein if-Satz', 'Not an if-clause', 'Pas une phrase en if')],
        L3('past perfect + would have + 3. Form.', 'past perfect + would have + past participle.', 'plus-que-parfait + would have + participe.')),
      Q(L3('Wo steht das Komma?', 'Where does the comma go?', 'Où met-on la virgule ?'),
        [L3('Nach dem if-Satz, wenn er vorne steht', 'After the if-clause when it comes first', 'Après la proposition avec if quand elle est en tête'), L3('Immer vor if', 'Always before if', 'Toujours avant if'), L3('Nie', 'Never', 'Jamais'), L3('Nach will', 'After will', 'Après will')],
        L3('If it rains, … – aber: We will stay at home if it rains.', 'If it rains, … – but: We will stay at home if it rains.', 'If it rains, … – mais : We will stay at home if it rains.'))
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
   Aufbau (49 Bit): 1 Bit Art | 15 Bit Tage | 7 Bit Prozent | 6 Bit Kurs | 20 Bit Prüfsumme
   Art: 0 = selbstständig abgelegt (auch alle älteren Zertifikate), 1 = Prüfung unter Aufsicht einer Lehrkraft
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
function certSum(name, nr, days, pct, auf = 0) { return fnv(`${certName(name)}|${nr}|${days}|${pct}${auf ? '|A' : ''}`) & 0xFFFFF; }

function certCode(name, nr, iso, pct, aufsicht = false) {
  const days = certDays(iso), auf = aufsicht ? 1 : 0;
  if (!(days >= 0 && days < 32768) || !(pct >= 0 && pct <= 100) || !(nr > 0 && nr < 64)) return '';
  // 49 Bit passen in eine normale JavaScript-Zahl (bis 2^53) – darum Multiplikation statt Bit-Verschiebung
  let v = (((auf * 32768 + days) * 128 + pct) * 64 + nr) * 1048576 + certSum(name, nr, days, pct, auf);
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
  const pct = v % 128; v = Math.floor(v / 128);
  const days = v % 32768, auf = Math.floor(v / 32768);
  if (pct > 100 || nr === 0 || auf > 1 || certSum(name, nr, days, pct, auf) !== sum) return { ok: false };
  return { ok: true, nr, iso: certIso(days), pct, aufsicht: auf === 1 };
}

/* ----- Prüfung -----
   Zwei Wege zum Zertifikat:
   – Selbsttest: allein, ohne Lehrkraft (Zertifikat „selbstständig abgelegt“)
   – Prüfung unter Aufsicht: Start und Abgabe nur mit dem Aufsichtscode der Lehrkraft
   Es gibt zwei Aufsichtscodes, beide wechseln alle 10 Minuten und gelten nur für einen Kurs:
   der Startcode (darf an die Tafel / den Beamer) und der Abgabecode (nur die Lehrkraft tippt ihn
   selbst am Gerät des Prüflings ein). Beide stehen auf der Seite „Material für Lehrkräfte“.
   Wie die Prüfnummer sind sie kein Schutz gegen Leute, die den Quelltext lesen – sie sorgen
   dafür, dass die Prüfung im Unterricht unter Aufsicht stattfindet. */
const EXAM = {
  self: { n: 10, sec: 40, warn: 1, tries: 2 },   // Selbsttest
  auf: { n: 12, sec: 30, warn: 0, tries: 1 }      // unter Aufsicht: keine Verwarnung, ein Versuch pro Tag
};
const AUF_SLOT = 600000; // 10 Minuten
function aufSlot(ms = Date.now()) { return Math.floor(ms / AUF_SLOT); }
function aufsichtCode(nr, slot = aufSlot(), art = 'start') {
  let v = fnv(`aufsicht|${nr}|${slot}${art === 'abgabe' ? '|abgabe' : ''}`), c = '';
  for (let i = 0; i < 6; i++) { c += B32[v % 32]; v = (Math.floor(v / 32) ^ fnv(c + slot)) >>> 0; }
  return c;
}
// gilt der eingegebene Code jetzt (aktueller oder vorheriger Zeitabschnitt)?
function aufsichtOk(nr, code, ms = Date.now(), art = 'start') {
  const c = String(code || '').trim().toUpperCase().replace(/O/g, '0').replace(/[IL]/g, '1');
  return c.length === 6 && [aufSlot(ms), aufSlot(ms) - 1].some(sl => aufsichtCode(nr, sl, art) === c);
}
// Prüfungsfragen: Auswahlfragen aus allen Lektionen und den Zusatzfragen; unter Aufsicht zusätzlich
// „Stimmt das?“-Aussagen, die aus anderen Fragen gebildet werden (richtige oder falsche Antwort).
// Jede Frage merkt sich ihre Lektion (li, -1 = Zusatzfrage), damit man am Ende weiß, was zu wiederholen ist.
function kursExamQs(kurs, art = 'self', rnd = Math.random) {
  const pool = [...kurs.lessons.flatMap((l, li) => l.quiz.map(q => ({ ...q, li }))), ...kurs.final.map(q => ({ ...q, li: -1 }))];
  const order = kursOrder(pool.length, rnd);
  const n = Math.min(EXAM[art].n, pool.length);
  const nTf = art === 'auf' ? Math.min(4, Math.max(0, pool.length - 8)) : 0;
  // Eingabe-Aufgaben (falls der Kurs welche hat): höchstens 2, sie ersetzen Auswahlfragen
  const rech = kurs.rechnen || [], nIn = Math.min(2, rech.length, Math.max(0, n - nTf));
  const mc = order.slice(0, n - nTf - nIn).map(i => ({ ...pool[i], kind: 'mc', ord: kursOrder(pool[i].o.length, rnd) }));
  const tf = order.slice(n - nTf - nIn, n - nIn).map(i => {
    const q = pool[i], wahr = rnd() < 0.5;
    return { ...q, kind: 'tf', claim: wahr ? 0 : 1 + Math.floor(rnd() * (q.o.length - 1)), ord: [0, 1] };
  });
  const ein = kursOrder(rech.length, rnd).slice(0, nIn).map(i => ({ ...rech[i], li: -1, kind: 'in' }));
  const alle = [...mc, ...tf, ...ein];
  return kursOrder(alle.length, rnd).map(i => alle[i]);
}
// richtig beantwortet? mc: gewählte Position zeigt auf Antwort 0; tf: 0 = „stimmt“, 1 = „stimmt nicht“
// Eingabe vergleichen: Leerzeichen und Groß/klein egal, Komma oder Punkt als Dezimalzeichen,
// Tausenderpunkte (1.000) und Einheiten (€, °, s …) am Ende werden ignoriert
function eingabeNorm(s) { return String(s || '').toLowerCase().replace(/[\s\u00a0\u202f]+/g, ' ').trim(); }
function eingabeZahl(s) {
  let x = eingabeNorm(s).replace(/\s/g, '').replace(/[a-zäöü€°%]+\.?$/, '');
  if (/^-?[1-9]\d{0,2}(\.\d{3})+$/.test(x)) x = x.replace(/\./g, '');
  x = x.replace(',', '.');
  return /^-?(\d+\.?\d*|\.\d+)$/.test(x) ? Number(x) : NaN;
}
function eingabeOk(q, text) {
  const s = eingabeNorm(text);
  if (!s) return false;
  return (q.a || []).some(a => {
    if (eingabeNorm(a) === s) return true;
    const x = eingabeZahl(a), y = eingabeZahl(s);
    return !isNaN(x) && !isNaN(y) && Math.abs(x - y) < 1e-9;
  });
}
function examRight(q, pick) {
  if (pick === null || pick === undefined) return false;
  if (q.kind === 'in') return eingabeOk(q, pick);
  return q.kind === 'tf' ? (pick === 0) === (q.claim === 0) : q.ord[pick] === 0;
}
// Lektionen, die man wiederholen sollte (aus den falsch beantworteten Fragen)
function examRepeat(qs, picks) {
  return [...new Set(qs.filter((q, i) => !examRight(q, picks[i]) && q.li >= 0).map(q => q.li))].sort((a, b) => a - b);
}
// Prüfungsnummer für die Niederschrift, z. B. LW-2026-05-4821
function examNr(nr, iso, rnd = Math.random) { return `LW-${iso.slice(0, 4)}-${String(nr).padStart(2, '0')}-${1000 + Math.floor(rnd() * 9000)}`; }
/* ----- Prüfungsergebnis für die Lehrkraft (QR-Code) -----
   Nach der Prüfung zeigt der Kurs einen QR-Code. Die Lehrkraft scannt ihn, die Seite /lehrer/ sammelt
   die Ergebnisse auf ihrem Gerät (Klassenübersicht). Kein Server: alles steckt im Link nach „#pruefung=“.
   Kurs, Datum, Prozent und Art stecken im Prüfcode (certCode) – so fällt ein von Hand geänderter Link auf.
   Daten aus Links sind nicht vertrauenswürdig → examUnpack prüft alles. */
function examPack(d) {
  return { v: 1, n: String(d.name || '').slice(0, 60), c: String(d.klasse || '').slice(0, 12),
    z: certCode(d.name, d.nr, d.iso, d.pct, d.auf), x: d.auf ? String(d.enr || '').slice(0, 20) : '',
    s: d.score, q: d.total, l: (d.rep || []).slice(0, 8) };
}
function examUnpack(o) {
  if (!o || typeof o !== 'object' || o.v !== 1 || typeof o.n !== 'string') return null;
  const name = o.n.replace(/[\u0000-\u001f]/g, '').trim().slice(0, 60);
  const c = certCheck(name, o.z);
  const k = c.ok && KURSE.find(x => x.nr === c.nr);
  if (!k) return null;
  const q = Math.floor(Number(o.q)), s = Math.floor(Number(o.s));
  const ok = q >= 1 && q <= 50 && s >= 0 && s <= q && kursPct(s, q) === c.pct;
  return { name, klasse: String(o.c || '').replace(/[\u0000-\u001f]/g, '').trim().slice(0, 12), kurs: k.id, nr: k.nr, iso: c.iso, pct: c.pct,
    auf: c.aufsicht, enr: c.aufsicht && /^LW-\d{4}-\d{2}-\d{4}$/.test(o.x) ? o.x : '', code: String(o.z).toUpperCase().trim(),
    s: ok ? s : null, q: ok ? q : null,
    l: Array.isArray(o.l) ? [...new Set(o.l.filter(i => Number.isInteger(i) && i >= 0 && i < k.lessons.length))].slice(0, 8) : [] };
}
// Doppelt gescannt → nur einmal (gleiche Person, gleicher Code)
function examKey(r) { return r.name.toLowerCase() + '|' + r.code; }
// Versuche pro Tag: { kursId: { d: 'JJJJ-MM-TT', self: n, auf: n } } – nur Werte von heute zählen
function examTries(x, id, art, iso) {
  const e = x && typeof x === 'object' && x[id];
  return e && e.d === iso && Number.isInteger(e[art]) ? e[art] : 0;
}

if (typeof module !== 'undefined') {
  module.exports = { KURSE, KURS_PASS, KURS_FINAL_N, kt, kursById, kursProgress, kursPct, kursPassed, kursOrder, eingabeOk,
    kursFinalQs, kursLessonQs, kursCards, certCode, certCheck, certName, fnv,
    EXAM, aufSlot, aufsichtCode, aufsichtOk, kursExamQs, examRight, examRepeat, examNr, examTries, examPack, examUnpack, examKey };
}
