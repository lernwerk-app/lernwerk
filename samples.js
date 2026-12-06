/* =====================================================================
   LernWerk – samples.js
   Fertige Beispiel-Stapel, damit man die App sofort ausprobieren kann.
   Jeder Stapel: name (wird zum Stapel-Namen) und cards: [Frage, Antwort].
   Eigene Stapel kann man hier einfach ergänzen.
   ===================================================================== */
const SAMPLE_DECKS = [
  {
    name: 'Englisch – Grundwortschatz',
    cards: [
      ['der Hund', 'the dog'], ['die Katze', 'the cat'], ['das Haus', 'the house'],
      ['der Baum', 'the tree'], ['die Schule', 'the school'], ['das Buch', 'the book'],
      ['der Freund', 'the friend'], ['das Wetter', 'the weather'], ['schnell', 'fast'],
      ['langsam', 'slow'], ['immer', 'always'], ['manchmal', 'sometimes'],
      ['verstehen', 'to understand'], ['vergessen', 'to forget'], ['lernen', 'to learn']
    ]
  },
  {
    name: 'Französisch – Basics',
    cards: [
      ['Hallo', 'bonjour'], ['Danke', 'merci'], ['bitte', 's’il te plaît'],
      ['ja', 'oui'], ['nein', 'non'], ['die Schule', 'l’école'],
      ['der Freund', 'l’ami'], ['das Wasser', 'l’eau'], ['heute', 'aujourd’hui'],
      ['morgen', 'demain'], ['Ich heiße …', 'Je m’appelle …'], ['Auf Wiedersehen', 'au revoir']
    ]
  },
  {
    name: 'Hauptstädte Europas',
    cards: [
      ['Deutschland', 'Berlin'], ['Frankreich', 'Paris'], ['Italien', 'Rom'],
      ['Spanien', 'Madrid'], ['Polen', 'Warschau'], ['Österreich', 'Wien'],
      ['Schweiz', 'Bern'], ['Niederlande', 'Amsterdam'], ['Schweden', 'Stockholm'],
      ['Norwegen', 'Oslo'], ['Portugal', 'Lissabon'], ['Griechenland', 'Athen']
    ]
  },
  {
    name: 'Chemie – Elemente',
    cards: [
      ['H', 'Wasserstoff'], ['He', 'Helium'], ['C', 'Kohlenstoff'], ['N', 'Stickstoff'],
      ['O', 'Sauerstoff'], ['Na', 'Natrium'], ['Mg', 'Magnesium'], ['Cl', 'Chlor'],
      ['Fe', 'Eisen'], ['Cu', 'Kupfer'], ['Ag', 'Silber'], ['Au', 'Gold']
    ]
  },
  {
    name: 'Mathe – Formeln',
    cards: [
      ['Satz des Pythagoras', 'a² + b² = c²'],
      ['Flächeninhalt Kreis', 'A = π · r²'],
      ['Umfang Kreis', 'U = 2 · π · r'],
      ['Flächeninhalt Dreieck', 'A = ½ · g · h'],
      ['Volumen Quader', 'V = a · b · c'],
      ['1. binomische Formel', '(a + b)² = a² + 2ab + b²'],
      ['2. binomische Formel', '(a − b)² = a² − 2ab + b²'],
      ['3. binomische Formel', '(a + b)(a − b) = a² − b²']
    ]
  }
];
