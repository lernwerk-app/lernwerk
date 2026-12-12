/* =====================================================================
   LernWerk – wissen.js
   Nachschlage-Daten: Formelsammlung (Klasse 9) und Periodensystem.
   Reine Daten + kleine Rechenfunktionen, kein Zugriff auf die Seite.
   Läuft im Browser (normales <script>) und in Node (für die Tests).
   ===================================================================== */

/* ---------- Formelsammlung ----------
   f: Fach (m = Mathe, p = Physik, c = Chemie)
   n: Name [de, en, fr]
   x: Formel(n) – Zeilen getrennt durch "\n"
   v: Größen [Zeichen, de, en, fr]
   e: Beispiel (Dezimalkomma; im Englischen wird daraus ein Punkt), optional [de, en, fr] */
const FORMELN = [
  // ----- Mathe -----
  { id: 'prozent', f: 'm', n: ['Prozentrechnung', 'Percentages', 'Pourcentages'],
    x: 'W = G · p / 100\np = W / G · 100',
    v: [['W', 'Prozentwert', 'percentage value', 'valeur du pourcentage'], ['G', 'Grundwert', 'base value', 'valeur de base'], ['p', 'Prozentsatz (in %)', 'percentage rate (in %)', 'taux (en %)']],
    e: 'G = 80 €, p = 25 → W = 80 · 25 / 100 = 20 €' },
  { id: 'zins', f: 'm', n: ['Zinsen (ein Jahr)', 'Interest (one year)', 'Intérêts (un an)'],
    x: 'Z = K · p / 100',
    v: [['Z', 'Zinsen', 'interest', 'intérêts'], ['K', 'Kapital', 'capital', 'capital'], ['p', 'Zinssatz (in %)', 'interest rate (in %)', 'taux d’intérêt (en %)']],
    e: 'K = 500 €, p = 2 → Z = 10 €' },
  { id: 'zinseszins', f: 'm', n: ['Zinseszins', 'Compound interest', 'Intérêts composés'],
    x: 'Kₙ = K₀ · (1 + p/100)ⁿ',
    v: [['K₀', 'Startkapital', 'starting capital', 'capital initial'], ['Kₙ', 'Kapital nach n Jahren', 'capital after n years', 'capital après n ans'], ['p', 'Zinssatz (in %)', 'interest rate (in %)', 'taux (en %)'], ['n', 'Anzahl Jahre', 'number of years', 'nombre d’années']],
    e: 'K₀ = 1000 €, p = 10, n = 2 → K₂ = 1000 · 1,1² = 1210 €' },
  { id: 'pyth', f: 'm', n: ['Satz des Pythagoras', 'Pythagorean theorem', 'Théorème de Pythagore'],
    x: 'a² + b² = c²\nc = √(a² + b²)',
    v: [['a, b', 'Katheten (am rechten Winkel)', 'legs (at the right angle)', 'côtés de l’angle droit'], ['c', 'Hypotenuse (gegenüber dem rechten Winkel)', 'hypotenuse (opposite the right angle)', 'hypoténuse (opposée à l’angle droit)']],
    e: 'a = 3 cm, b = 4 cm → c = √(9 + 16) = 5 cm' },
  { id: 'trig', f: 'm', n: ['Sinus, Kosinus, Tangens', 'Sine, cosine, tangent', 'Sinus, cosinus, tangente'],
    x: 'sin α = GK / H\ncos α = AK / H\ntan α = GK / AK',
    v: [['GK', 'Gegenkathete von α', 'opposite side of α', 'côté opposé à α'], ['AK', 'Ankathete von α', 'adjacent side of α', 'côté adjacent à α'], ['H', 'Hypotenuse', 'hypotenuse', 'hypoténuse']],
    e: 'H = 10 cm, α = 30° → GK = 10 · sin 30° = 5 cm' },
  { id: 'rechteck', f: 'm', n: ['Rechteck und Quadrat', 'Rectangle and square', 'Rectangle et carré'],
    x: 'A = a · b     u = 2a + 2b\nQuadrat: A = a²     u = 4a',
    v: [['A', 'Flächeninhalt', 'area', 'aire'], ['u', 'Umfang', 'perimeter', 'périmètre'], ['a, b', 'Seitenlängen', 'side lengths', 'longueurs des côtés']],
    e: 'a = 5 cm, b = 3 cm → A = 15 cm², u = 16 cm' },
  { id: 'dreieck', f: 'm', n: ['Dreieck', 'Triangle', 'Triangle'],
    x: 'A = ½ · g · h\nu = a + b + c',
    v: [['g', 'Grundseite', 'base', 'base'], ['h', 'Höhe auf g', 'height to g', 'hauteur relative à g']],
    e: 'g = 6 cm, h = 4 cm → A = 12 cm²' },
  { id: 'trapez', f: 'm', n: ['Trapez und Parallelogramm', 'Trapezoid and parallelogram', 'Trapèze et parallélogramme'],
    x: 'Trapez: A = ½ · (a + c) · h\nParallelogramm: A = g · h',
    v: [['a, c', 'parallele Seiten', 'parallel sides', 'côtés parallèles'], ['h', 'Höhe', 'height', 'hauteur']],
    e: 'a = 7 cm, c = 3 cm, h = 4 cm → A = 20 cm²' },
  { id: 'kreis', f: 'm', n: ['Kreis', 'Circle', 'Cercle'],
    x: 'A = π · r²\nu = 2 · π · r = π · d',
    v: [['r', 'Radius', 'radius', 'rayon'], ['d', 'Durchmesser (d = 2r)', 'diameter (d = 2r)', 'diamètre (d = 2r)'], ['π', '≈ 3,14159', '≈ 3,14159', '≈ 3,14159']],
    e: 'r = 2 cm → A ≈ 12,57 cm², u ≈ 12,57 cm' },
  { id: 'prisma', f: 'm', n: ['Prisma und Quader', 'Prism and cuboid', 'Prisme et pavé'],
    x: 'V = G · h\nQuader: V = a · b · c\nO = 2ab + 2ac + 2bc',
    v: [['V', 'Volumen', 'volume', 'volume'], ['G', 'Grundfläche', 'base area', 'aire de la base'], ['O', 'Oberfläche', 'surface area', 'aire totale']],
    e: 'a = 2 cm, b = 3 cm, c = 4 cm → V = 24 cm³, O = 52 cm²' },
  { id: 'zylinder', f: 'm', n: ['Zylinder', 'Cylinder', 'Cylindre'],
    x: 'V = π · r² · h\nO = 2 · π · r² + 2 · π · r · h',
    v: [['r', 'Radius', 'radius', 'rayon'], ['h', 'Höhe', 'height', 'hauteur']],
    e: 'r = 1 cm, h = 10 cm → V ≈ 31,4 cm³' },
  { id: 'pyramide', f: 'm', n: ['Pyramide und Kegel', 'Pyramid and cone', 'Pyramide et cône'],
    x: 'Pyramide: V = ⅓ · G · h\nKegel: V = ⅓ · π · r² · h',
    v: [['G', 'Grundfläche', 'base area', 'aire de la base'], ['h', 'Höhe', 'height', 'hauteur']],
    e: 'G = 9 cm², h = 5 cm → V = 15 cm³' },
  { id: 'kugel', f: 'm', n: ['Kugel', 'Sphere', 'Sphère'],
    x: 'V = 4/3 · π · r³\nO = 4 · π · r²',
    v: [['r', 'Radius', 'radius', 'rayon']],
    e: 'r = 3 cm → V ≈ 113,1 cm³, O ≈ 113,1 cm²' },
  { id: 'binom', f: 'm', n: ['Binomische Formeln', 'Binomial formulas', 'Identités remarquables'],
    x: '(a + b)² = a² + 2ab + b²\n(a − b)² = a² − 2ab + b²\n(a + b) · (a − b) = a² − b²',
    v: [],
    e: '(x + 3)² = x² + 6x + 9' },
  { id: 'potenz', f: 'm', n: ['Potenzgesetze', 'Laws of exponents', 'Règles des puissances'],
    x: 'aᵐ · aⁿ = aᵐ⁺ⁿ     aᵐ : aⁿ = aᵐ⁻ⁿ\n(aᵐ)ⁿ = aᵐ·ⁿ     a⁻ⁿ = 1 / aⁿ     a⁰ = 1',
    v: [],
    e: '2³ · 2⁴ = 2⁷ = 128' },
  { id: 'wurzel', f: 'm', n: ['Wurzelgesetze', 'Laws of square roots', 'Règles des racines'],
    x: '√(a · b) = √a · √b\n√(a / b) = √a / √b\n(√a)² = a  (a ≥ 0)',
    v: [],
    e: '√50 = √25 · √2 = 5√2' },
  { id: 'linear', f: 'm', n: ['Lineare Funktion', 'Linear function', 'Fonction affine'],
    x: 'y = m · x + b\nm = (y₂ − y₁) / (x₂ − x₁)',
    v: [['m', 'Steigung', 'slope', 'pente'], ['b', 'y-Achsenabschnitt', 'y-intercept', 'ordonnée à l’origine']],
    e: 'P(1 | 3), Q(3 | 7) → m = 4 / 2 = 2, b = 1' },
  { id: 'quadfkt', f: 'm', n: ['Quadratische Funktion', 'Quadratic function', 'Fonction du second degré'],
    x: 'y = a · x² + b · x + c\nScheitelform: y = a · (x − d)² + e   →   S(d | e)',
    v: [['a', 'Öffnung (a > 0 nach oben)', 'opening (a > 0 upwards)', 'ouverture (a > 0 vers le haut)'], ['S', 'Scheitelpunkt', 'vertex', 'sommet']],
    e: 'y = (x − 2)² + 1 → S(2 | 1)' },
  { id: 'pq', f: 'm', n: ['p-q-Formel', 'Quadratic formula (p-q form)', 'Formule p-q'],
    x: 'x² + p·x + q = 0\nx₁,₂ = −p/2 ± √((p/2)² − q)',
    v: [['p, q', 'Zahlen aus der Normalform', 'numbers from the normal form', 'nombres de la forme normale']],
    e: 'x² − 6x + 8 = 0 → x = 3 ± √(9 − 8) → x₁ = 4, x₂ = 2' },
  { id: 'strahl', f: 'm', n: ['Strahlensätze', 'Intercept theorems', 'Théorème de Thalès'],
    x: 'SA′ / SA = SB′ / SB\nA′B′ / AB = SA′ / SA',
    v: [['S', 'Scheitel (Schnittpunkt der Strahlen)', 'common point of the rays', 'point commun des demi-droites'], ['AB ∥ A′B′', 'parallele Strecken', 'parallel segments', 'segments parallèles']],
    e: 'SA = 2 cm, SA′ = 6 cm, AB = 3 cm → A′B′ = 9 cm' },
  { id: 'wahrsch', f: 'm', n: ['Wahrscheinlichkeit (Laplace)', 'Probability (Laplace)', 'Probabilité (Laplace)'],
    x: 'P(E) = günstige Ergebnisse / mögliche Ergebnisse',
    v: [['P(E)', 'Wahrscheinlichkeit von E (0 bis 1)', 'probability of E (0 to 1)', 'probabilité de E (0 à 1)']],
    e: ['Würfel, gerade Zahl → P = 3/6 = 0,5', 'Die, even number → P = 3/6 = 0,5', 'Dé, nombre pair → P = 3/6 = 0,5'] },

  // ----- Physik -----
  { id: 'v', f: 'p', n: ['Geschwindigkeit', 'Speed', 'Vitesse'],
    x: 'v = s / t\n1 m/s = 3,6 km/h',
    v: [['v', 'Geschwindigkeit in m/s', 'speed in m/s', 'vitesse en m/s'], ['s', 'Weg in m', 'distance in m', 'distance en m'], ['t', 'Zeit in s', 'time in s', 'temps en s']],
    e: 's = 100 m, t = 20 s → v = 5 m/s = 18 km/h' },
  { id: 'a', f: 'p', n: ['Beschleunigung', 'Acceleration', 'Accélération'],
    x: 'a = Δv / Δt',
    v: [['a', 'Beschleunigung in m/s²', 'acceleration in m/s²', 'accélération en m/s²'], ['Δv', 'Änderung der Geschwindigkeit', 'change in speed', 'variation de vitesse'], ['Δt', 'dafür benötigte Zeit', 'time taken', 'durée']],
    e: 'Δv = 20 m/s, Δt = 4 s → a = 5 m/s²' },
  { id: 'rho', f: 'p', n: ['Dichte', 'Density', 'Masse volumique'],
    x: 'ρ = m / V',
    v: [['ρ', 'Dichte in g/cm³', 'density in g/cm³', 'masse volumique en g/cm³'], ['m', 'Masse in g', 'mass in g', 'masse en g'], ['V', 'Volumen in cm³', 'volume in cm³', 'volume en cm³']],
    e: 'm = 540 g, V = 200 cm³ → ρ = 2,7 g/cm³ (Aluminium)' },
  { id: 'fg', f: 'p', n: ['Gewichtskraft', 'Weight', 'Poids'],
    x: 'F_G = m · g\ng ≈ 9,81 N/kg (Erde)',
    v: [['F_G', 'Gewichtskraft in N', 'weight in N', 'poids en N'], ['m', 'Masse in kg', 'mass in kg', 'masse en kg'], ['g', 'Ortsfaktor', 'gravitational field strength', 'intensité de la pesanteur']],
    e: 'm = 50 kg → F_G ≈ 490,5 N' },
  { id: 'newton', f: 'p', n: ['Grundgleichung der Mechanik', 'Newton’s second law', 'Principe fondamental de la dynamique'],
    x: 'F = m · a\n1 N = 1 kg · m/s²',
    v: [['F', 'Kraft in N', 'force in N', 'force en N'], ['m', 'Masse in kg', 'mass in kg', 'masse en kg'], ['a', 'Beschleunigung in m/s²', 'acceleration in m/s²', 'accélération en m/s²']],
    e: 'm = 1000 kg, a = 2 m/s² → F = 2000 N' },
  { id: 'druck', f: 'p', n: ['Druck', 'Pressure', 'Pression'],
    x: 'p = F / A\n1 Pa = 1 N/m²     1 bar = 100 000 Pa',
    v: [['p', 'Druck in Pa', 'pressure in Pa', 'pression en Pa'], ['F', 'Kraft in N', 'force in N', 'force en N'], ['A', 'Fläche in m²', 'area in m²', 'surface en m²']],
    e: 'F = 600 N, A = 0,03 m² → p = 20 000 Pa' },
  { id: 'hebel', f: 'p', n: ['Hebelgesetz', 'Law of the lever', 'Loi du levier'],
    x: 'F₁ · l₁ = F₂ · l₂',
    v: [['F', 'Kraft in N', 'force in N', 'force en N'], ['l', 'Hebelarm in m', 'lever arm in m', 'bras de levier en m']],
    e: 'F₁ = 100 N, l₁ = 0,5 m, l₂ = 2 m → F₂ = 25 N' },
  { id: 'arbeit', f: 'p', n: ['Mechanische Arbeit', 'Mechanical work', 'Travail mécanique'],
    x: 'W = F · s\n1 J = 1 N · m',
    v: [['W', 'Arbeit in J', 'work in J', 'travail en J'], ['F', 'Kraft in Wegrichtung in N', 'force along the path in N', 'force dans le sens du déplacement en N'], ['s', 'Weg in m', 'distance in m', 'distance en m']],
    e: 'F = 50 N, s = 4 m → W = 200 J' },
  { id: 'epot', f: 'p', n: ['Lageenergie', 'Potential energy', 'Énergie potentielle'],
    x: 'E_pot = m · g · h',
    v: [['m', 'Masse in kg', 'mass in kg', 'masse en kg'], ['g', '≈ 9,81 N/kg', '≈ 9,81 N/kg', '≈ 9,81 N/kg'], ['h', 'Höhe in m', 'height in m', 'hauteur en m']],
    e: 'm = 2 kg, h = 10 m → E_pot ≈ 196 J' },
  { id: 'ekin', f: 'p', n: ['Bewegungsenergie', 'Kinetic energy', 'Énergie cinétique'],
    x: 'E_kin = ½ · m · v²',
    v: [['m', 'Masse in kg', 'mass in kg', 'masse en kg'], ['v', 'Geschwindigkeit in m/s', 'speed in m/s', 'vitesse en m/s']],
    e: 'm = 1000 kg, v = 10 m/s → E_kin = 50 000 J' },
  { id: 'leistung', f: 'p', n: ['Leistung', 'Power', 'Puissance'],
    x: 'P = W / t = E / t\n1 W = 1 J/s',
    v: [['P', 'Leistung in W', 'power in W', 'puissance en W'], ['W, E', 'Arbeit bzw. Energie in J', 'work or energy in J', 'travail ou énergie en J'], ['t', 'Zeit in s', 'time in s', 'temps en s']],
    e: 'W = 1200 J, t = 60 s → P = 20 W' },
  { id: 'eta', f: 'p', n: ['Wirkungsgrad', 'Efficiency', 'Rendement'],
    x: 'η = E_nutz / E_zu',
    v: [['η', 'Wirkungsgrad (0 bis 1 bzw. in %)', 'efficiency (0 to 1 or in %)', 'rendement (0 à 1 ou en %)'], ['E_nutz', 'genutzte Energie', 'useful energy', 'énergie utile'], ['E_zu', 'zugeführte Energie', 'energy supplied', 'énergie fournie']],
    e: 'E_zu = 100 J, E_nutz = 35 J → η = 0,35 = 35 %' },
  { id: 'ohm', f: 'p', n: ['Ohmsches Gesetz', 'Ohm’s law', 'Loi d’Ohm'],
    x: 'U = R · I\nR = U / I     I = U / R',
    v: [['U', 'Spannung in V', 'voltage in V', 'tension en V'], ['R', 'Widerstand in Ω', 'resistance in Ω', 'résistance en Ω'], ['I', 'Stromstärke in A', 'current in A', 'intensité en A']],
    e: 'U = 12 V, R = 4 Ω → I = 3 A' },
  { id: 'pel', f: 'p', n: ['Elektrische Leistung und Energie', 'Electric power and energy', 'Puissance et énergie électriques'],
    x: 'P = U · I\nE = P · t   (1 kWh = 3 600 000 J)',
    v: [['P', 'Leistung in W', 'power in W', 'puissance en W'], ['E', 'Energie in J oder kWh', 'energy in J or kWh', 'énergie en J ou kWh'], ['t', 'Zeit', 'time', 'temps']],
    e: 'U = 230 V, I = 2 A → P = 460 W; 2 h → E = 0,92 kWh' },
  { id: 'reihe', f: 'p', n: ['Reihenschaltung', 'Series circuit', 'Montage en série'],
    x: 'R = R₁ + R₂\nI = I₁ = I₂     U = U₁ + U₂',
    v: [['R', 'Gesamtwiderstand', 'total resistance', 'résistance totale']],
    e: 'R₁ = 10 Ω, R₂ = 20 Ω → R = 30 Ω' },
  { id: 'parallel', f: 'p', n: ['Parallelschaltung', 'Parallel circuit', 'Montage en parallèle'],
    x: '1/R = 1/R₁ + 1/R₂\nU = U₁ = U₂     I = I₁ + I₂',
    v: [['R', 'Gesamtwiderstand', 'total resistance', 'résistance totale']],
    e: 'R₁ = R₂ = 10 Ω → R = 5 Ω' },
  { id: 'ladung', f: 'p', n: ['Elektrische Ladung', 'Electric charge', 'Charge électrique'],
    x: 'Q = I · t\n1 C = 1 A · s',
    v: [['Q', 'Ladung in C', 'charge in C', 'charge en C'], ['I', 'Stromstärke in A', 'current in A', 'intensité en A'], ['t', 'Zeit in s', 'time in s', 'temps en s']],
    e: 'I = 2 A, t = 10 s → Q = 20 C' },
  { id: 'waerme', f: 'p', n: ['Wärme', 'Heat', 'Chaleur'],
    x: 'Q = c · m · ΔT\nWasser: c ≈ 4,19 kJ/(kg · K)',
    v: [['Q', 'Wärme in kJ', 'heat in kJ', 'chaleur en kJ'], ['c', 'spezifische Wärmekapazität', 'specific heat capacity', 'capacité thermique massique'], ['m', 'Masse in kg', 'mass in kg', 'masse en kg'], ['ΔT', 'Temperaturänderung in K', 'temperature change in K', 'variation de température en K']],
    e: '1 kg Wasser, ΔT = 10 K → Q ≈ 41,9 kJ' },
  { id: 'welle', f: 'p', n: ['Wellen', 'Waves', 'Ondes'],
    x: 'c = λ · f',
    v: [['c', 'Ausbreitungsgeschwindigkeit in m/s', 'wave speed in m/s', 'célérité en m/s'], ['λ', 'Wellenlänge in m', 'wavelength in m', 'longueur d’onde en m'], ['f', 'Frequenz in Hz', 'frequency in Hz', 'fréquence en Hz']],
    e: 'Schall: c = 340 m/s, f = 170 Hz → λ = 2 m' },

  // ----- Chemie -----
  { id: 'atom', f: 'c', n: ['Atombau', 'Atomic structure', 'Structure de l’atome'],
    x: 'Protonen = Elektronen = Z\nNeutronen N = A − Z',
    v: [['Z', 'Ordnungszahl (Kernladungszahl)', 'atomic number', 'numéro atomique'], ['A', 'Massenzahl (Protonen + Neutronen)', 'mass number (protons + neutrons)', 'nombre de masse (protons + neutrons)']],
    e: '²³Na: Z = 11, A = 23 → 11 p⁺, 12 n, 11 e⁻' },
  { id: 'valenz', f: 'c', n: ['Valenzelektronen und Oktettregel', 'Valence electrons and octet rule', 'Électrons de valence et règle de l’octet'],
    x: 'Valenzelektronen = Hauptgruppennummer\nZiel: 8 Außenelektronen (Edelgaskonfiguration)',
    v: [],
    e: ['Cl (VII. Hauptgruppe) nimmt 1 e⁻ auf → Cl⁻', 'Cl (group 17) gains 1 e⁻ → Cl⁻', 'Cl (groupe 17) gagne 1 e⁻ → Cl⁻'] },
  { id: 'ionen', f: 'c', n: ['Ionenbildung', 'Forming ions', 'Formation des ions'],
    x: 'Metall → Kation + e⁻   (Na → Na⁺ + e⁻)\nNichtmetall + e⁻ → Anion   (Cl + e⁻ → Cl⁻)',
    v: [],
    e: 'Mg → Mg²⁺ + 2 e⁻' },
  { id: 'redox', f: 'c', n: ['Oxidation und Reduktion', 'Oxidation and reduction', 'Oxydation et réduction'],
    x: 'Oxidation = Elektronenabgabe\nReduktion = Elektronenaufnahme\nRedoxreaktion = beides zugleich',
    v: [],
    e: '2 Na + Cl₂ → 2 NaCl' },
  { id: 'masse', f: 'c', n: ['Massenerhaltung', 'Conservation of mass', 'Conservation de la masse'],
    x: 'm(Edukte) = m(Produkte)',
    v: [['Edukte', 'Ausgangsstoffe', 'reactants', 'réactifs'], ['Produkte', 'Endstoffe', 'products', 'produits']],
    e: '4 g H₂ + 32 g O₂ → 36 g H₂O' },
  { id: 'molmasse', f: 'c', n: ['Molare Masse', 'Molar mass', 'Masse molaire'],
    x: 'M = Summe der Atommassen (in g/mol)',
    v: [['M', 'molare Masse in g/mol', 'molar mass in g/mol', 'masse molaire en g/mol']],
    e: 'H₂O: 2 · 1 + 16 = 18 g/mol' },
  { id: 'stoffmenge', f: 'c', n: ['Stoffmenge', 'Amount of substance', 'Quantité de matière'],
    x: 'n = m / M',
    v: [['n', 'Stoffmenge in mol', 'amount in mol', 'quantité en mol'], ['m', 'Masse in g', 'mass in g', 'masse en g'], ['M', 'molare Masse in g/mol', 'molar mass in g/mol', 'masse molaire en g/mol']],
    e: '36 g H₂O, M = 18 g/mol → n = 2 mol' },
  { id: 'avogadro', f: 'c', n: ['Teilchenzahl', 'Number of particles', 'Nombre de particules'],
    x: 'N = n · N_A\nN_A ≈ 6,022 · 10²³ 1/mol',
    v: [['N', 'Anzahl der Teilchen', 'number of particles', 'nombre de particules'], ['N_A', 'Avogadro-Konstante', 'Avogadro constant', 'constante d’Avogadro']],
    e: 'n = 2 mol → N ≈ 1,2 · 10²⁴' },
  { id: 'molvol', f: 'c', n: ['Molares Volumen (Gase)', 'Molar volume (gases)', 'Volume molaire (gaz)'],
    x: 'V = n · V_m\nV_m ≈ 22,4 L/mol (0 °C)     ≈ 24 L/mol (20 °C)',
    v: [['V', 'Volumen des Gases in L', 'gas volume in L', 'volume du gaz en L'], ['V_m', 'molares Volumen', 'molar volume', 'volume molaire']],
    e: 'n = 0,5 mol bei 0 °C → V ≈ 11,2 L' },
  { id: 'konz', f: 'c', n: ['Konzentration', 'Concentration', 'Concentration'],
    x: 'c = n / V',
    v: [['c', 'Stoffmengenkonzentration in mol/L', 'molar concentration in mol/L', 'concentration molaire en mol/L'], ['V', 'Volumen der Lösung in L', 'volume of solution in L', 'volume de solution en L']],
    e: 'n = 0,2 mol, V = 0,5 L → c = 0,4 mol/L' },
  { id: 'anteil', f: 'c', n: ['Massenanteil', 'Mass fraction', 'Fraction massique'],
    x: 'w = m(Stoff) / m(Gemisch)',
    v: [['w', 'Massenanteil (0 bis 1 bzw. in %)', 'mass fraction (0 to 1 or in %)', 'fraction massique (0 à 1 ou en %)']],
    e: '10 g Salz in 200 g Lösung → w = 0,05 = 5 %' },
  { id: 'ph', f: 'c', n: ['pH-Wert', 'pH value', 'pH'],
    x: 'pH < 7 sauer     pH = 7 neutral     pH > 7 basisch\npH = −lg c(H₃O⁺)',
    v: [['c(H₃O⁺)', 'Konzentration der Oxonium-Ionen in mol/L', 'concentration of oxonium ions in mol/L', 'concentration des ions oxonium en mol/L']],
    e: 'c(H₃O⁺) = 0,001 mol/L → pH = 3' }
];

// Englisch: Dezimalpunkt statt Komma (nur zwischen zwei Ziffern, "a, b" bleibt)
function wissenNum(s, lang) {
  return lang === 'en' ? String(s).replace(/(\d),(\d)/g, '$1.$2') : String(s);
}
const LANG_I = { de: 0, en: 1, fr: 2 };
function formelText(f, lang) {
  const i = LANG_I[lang] || 0;
  return {
    name: f.n[i],
    x: wissenNum(f.x, lang),
    v: f.v.map(v => [v[0], wissenNum(v[1 + i], lang)]),
    e: wissenNum(Array.isArray(f.e) ? f.e[i] : f.e, lang)
  };
}
// Suche: Groß-/Kleinschreibung und Akzente egal
function wissenFold(s) {
  return String(s).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
}
function formelSuche(query, fach, lang) {
  const q = wissenFold(query.trim());
  return FORMELN.filter(f => {
    if (fach && fach !== 'all' && f.f !== fach) return false;
    if (!q) return true;
    const ft = formelText(f, lang);
    const hay = wissenFold([ft.name, f.n.join(' '), ft.x, ft.e, ft.v.map(v => v.join(' ')).join(' ')].join(' '));
    return q.split(/\s+/).every(w => hay.includes(w));
  });
}

/* ---------- Periodensystem ---------- */
const EL_SYM = 'H He Li Be B C N O F Ne Na Mg Al Si P S Cl Ar K Ca Sc Ti V Cr Mn Fe Co Ni Cu Zn Ga Ge As Se Br Kr Rb Sr Y Zr Nb Mo Tc Ru Rh Pd Ag Cd In Sn Sb Te I Xe Cs Ba La Ce Pr Nd Pm Sm Eu Gd Tb Dy Ho Er Tm Yb Lu Hf Ta W Re Os Ir Pt Au Hg Tl Pb Bi Po At Rn Fr Ra Ac Th Pa U Np Pu Am Cm Bk Cf Es Fm Md No Lr Rf Db Sg Bh Hs Mt Ds Rg Cn Nh Fl Mc Lv Ts Og'.split(' ');
const EL_NAME = {
  de: 'Wasserstoff|Helium|Lithium|Beryllium|Bor|Kohlenstoff|Stickstoff|Sauerstoff|Fluor|Neon|Natrium|Magnesium|Aluminium|Silicium|Phosphor|Schwefel|Chlor|Argon|Kalium|Calcium|Scandium|Titan|Vanadium|Chrom|Mangan|Eisen|Cobalt|Nickel|Kupfer|Zink|Gallium|Germanium|Arsen|Selen|Brom|Krypton|Rubidium|Strontium|Yttrium|Zirconium|Niob|Molybdän|Technetium|Ruthenium|Rhodium|Palladium|Silber|Cadmium|Indium|Zinn|Antimon|Tellur|Iod|Xenon|Caesium|Barium|Lanthan|Cer|Praseodym|Neodym|Promethium|Samarium|Europium|Gadolinium|Terbium|Dysprosium|Holmium|Erbium|Thulium|Ytterbium|Lutetium|Hafnium|Tantal|Wolfram|Rhenium|Osmium|Iridium|Platin|Gold|Quecksilber|Thallium|Blei|Bismut|Polonium|Astat|Radon|Francium|Radium|Actinium|Thorium|Protactinium|Uran|Neptunium|Plutonium|Americium|Curium|Berkelium|Californium|Einsteinium|Fermium|Mendelevium|Nobelium|Lawrencium|Rutherfordium|Dubnium|Seaborgium|Bohrium|Hassium|Meitnerium|Darmstadtium|Roentgenium|Copernicium|Nihonium|Flerovium|Moscovium|Livermorium|Tenness|Oganesson'.split('|'),
  en: 'Hydrogen|Helium|Lithium|Beryllium|Boron|Carbon|Nitrogen|Oxygen|Fluorine|Neon|Sodium|Magnesium|Aluminium|Silicon|Phosphorus|Sulfur|Chlorine|Argon|Potassium|Calcium|Scandium|Titanium|Vanadium|Chromium|Manganese|Iron|Cobalt|Nickel|Copper|Zinc|Gallium|Germanium|Arsenic|Selenium|Bromine|Krypton|Rubidium|Strontium|Yttrium|Zirconium|Niobium|Molybdenum|Technetium|Ruthenium|Rhodium|Palladium|Silver|Cadmium|Indium|Tin|Antimony|Tellurium|Iodine|Xenon|Caesium|Barium|Lanthanum|Cerium|Praseodymium|Neodymium|Promethium|Samarium|Europium|Gadolinium|Terbium|Dysprosium|Holmium|Erbium|Thulium|Ytterbium|Lutetium|Hafnium|Tantalum|Tungsten|Rhenium|Osmium|Iridium|Platinum|Gold|Mercury|Thallium|Lead|Bismuth|Polonium|Astatine|Radon|Francium|Radium|Actinium|Thorium|Protactinium|Uranium|Neptunium|Plutonium|Americium|Curium|Berkelium|Californium|Einsteinium|Fermium|Mendelevium|Nobelium|Lawrencium|Rutherfordium|Dubnium|Seaborgium|Bohrium|Hassium|Meitnerium|Darmstadtium|Roentgenium|Copernicium|Nihonium|Flerovium|Moscovium|Livermorium|Tennessine|Oganesson'.split('|'),
  fr: 'Hydrogène|Hélium|Lithium|Béryllium|Bore|Carbone|Azote|Oxygène|Fluor|Néon|Sodium|Magnésium|Aluminium|Silicium|Phosphore|Soufre|Chlore|Argon|Potassium|Calcium|Scandium|Titane|Vanadium|Chrome|Manganèse|Fer|Cobalt|Nickel|Cuivre|Zinc|Gallium|Germanium|Arsenic|Sélénium|Brome|Krypton|Rubidium|Strontium|Yttrium|Zirconium|Niobium|Molybdène|Technétium|Ruthénium|Rhodium|Palladium|Argent|Cadmium|Indium|Étain|Antimoine|Tellure|Iode|Xénon|Césium|Baryum|Lanthane|Cérium|Praséodyme|Néodyme|Prométhium|Samarium|Europium|Gadolinium|Terbium|Dysprosium|Holmium|Erbium|Thulium|Ytterbium|Lutécium|Hafnium|Tantale|Tungstène|Rhénium|Osmium|Iridium|Platine|Or|Mercure|Thallium|Plomb|Bismuth|Polonium|Astate|Radon|Francium|Radium|Actinium|Thorium|Protactinium|Uranium|Neptunium|Plutonium|Américium|Curium|Berkélium|Californium|Einsteinium|Fermium|Mendélévium|Nobélium|Lawrencium|Rutherfordium|Dubnium|Seaborgium|Bohrium|Hassium|Meitnérium|Darmstadtium|Roentgenium|Copernicium|Nihonium|Flérovium|Moscovium|Livermorium|Tennesse|Oganesson'.split('|')
};
// Atommasse in u (gerundet). Zahl in eckigen Klammern = Massenzahl des langlebigsten bekannten Isotops.
const EL_MASS = ('1.008 4.0026 6.94 9.0122 10.81 12.011 14.007 15.999 18.998 20.180 22.990 24.305 26.982 28.085 30.974 32.06 35.45 39.95 ' +
  '39.098 40.078 44.956 47.867 50.942 51.996 54.938 55.845 58.933 58.693 63.546 65.38 69.723 72.630 74.922 78.971 79.904 83.798 ' +
  '85.468 87.62 88.906 91.224 92.906 95.95 [98] 101.07 102.91 106.42 107.87 112.41 114.82 118.71 121.76 127.60 126.90 131.29 ' +
  '132.91 137.33 138.91 140.12 140.91 144.24 [145] 150.36 151.96 157.25 158.93 162.50 164.93 167.26 168.93 173.05 174.97 ' +
  '178.49 180.95 183.84 186.21 190.23 192.22 195.08 196.97 200.59 204.38 207.2 208.98 [209] [210] [222] ' +
  '[223] [226] [227] 232.04 231.04 238.03 [237] [244] [243] [247] [247] [251] [252] [257] [258] [259] [266] ' +
  '[267] [268] [269] [270] [269] [278] [281] [282] [285] [286] [289] [290] [293] [294] [294]').split(' ');
// Elektronegativität nach Pauling (0 = kein üblicher Wert)
const EL_EN = ('2.20 0 0.98 1.57 2.04 2.55 3.04 3.44 3.98 0 0.93 1.31 1.61 1.90 2.19 2.58 3.16 0 ' +
  '0.82 1.00 1.36 1.54 1.63 1.66 1.55 1.83 1.88 1.91 1.90 1.65 1.81 2.01 2.18 2.55 2.96 3.00 ' +
  '0.82 0.95 1.22 1.33 1.6 2.16 1.9 2.2 2.28 2.20 1.93 1.69 1.78 1.96 2.05 2.1 2.66 2.6 ' +
  '0.79 0.89 1.10 1.12 1.13 1.14 0 1.17 1.2 1.2 1.1 1.22 1.23 1.24 1.25 1.1 1.27 ' +
  '1.3 1.5 2.36 1.9 2.2 2.20 2.28 2.54 2.00 1.62 1.87 2.02 2.0 2.2 0 ' +
  '0 0.9 1.1 1.3 1.5 1.38').split(' ').map(Number);

const EL_CATS = ['alkali', 'earth', 'trans', 'post', 'metalloid', 'nonmetal', 'halogen', 'noble', 'lanth', 'actin'];
function elCategory(z) {
  if ([3, 11, 19, 37, 55, 87].includes(z)) return 'alkali';
  if ([4, 12, 20, 38, 56, 88].includes(z)) return 'earth';
  if ([2, 10, 18, 36, 54, 86, 118].includes(z)) return 'noble';
  if ([9, 17, 35, 53, 85, 117].includes(z)) return 'halogen';
  if ([5, 14, 32, 33, 51, 52].includes(z)) return 'metalloid';
  if ([1, 6, 7, 8, 15, 16, 34].includes(z)) return 'nonmetal';
  if (z >= 57 && z <= 71) return 'lanth';
  if (z >= 89 && z <= 103) return 'actin';
  if ([13, 31, 49, 50, 81, 82, 83, 84, 113, 114, 115, 116].includes(z)) return 'post';
  return 'trans';
}
// Aggregatzustand bei 20 °C (Superschwere: unbekannt)
function elState(z) {
  if ([1, 2, 7, 8, 9, 10, 17, 18, 36, 54, 86].includes(z)) return 'gas';
  if (z === 35 || z === 80) return 'liquid';
  return z >= 104 ? 'unknown' : 'solid';
}
// Periode, Gruppe (1–18, bei Lanthanoiden/Actinoiden null) und Platz im Raster (Zeile 1–7, darunter 9/10 für die f-Reihen)
function elPos(z) {
  const ends = [2, 10, 18, 36, 54, 86, 118];
  const period = ends.findIndex(e => z <= e) + 1;
  const start = period === 1 ? 1 : ends[period - 2] + 1;
  const i = z - start; // Platz in der Periode (0 = erstes Element)
  let group;
  if (period === 1) group = z === 1 ? 1 : 18;
  else if (period <= 3) group = i < 2 ? i + 1 : i + 11;
  else if (period <= 5) group = i + 1;
  else {
    if (i < 2) group = i + 1;
    else if (i <= 16) { // f-Block (La–Lu bzw. Ac–Lr): eigene Zeile unten
      return { period, group: null, row: period + 3, col: i + 1 };
    } else group = i - 13;
  }
  return { period, group, row: period, col: group };
}
// Schalenbesetzung (K, L, M, …) nach der Aufbau-Regel, mit den bekannten Ausnahmen
const EL_ORDER = ['1s', '2s', '2p', '3s', '3p', '4s', '3d', '4p', '5s', '4d', '5p', '6s', '4f', '5d', '6p', '7s', '5f', '6d', '7p'];
const EL_EXC = {
  24: { '4s': -1, '3d': 1 }, 29: { '4s': -1, '3d': 1 }, 41: { '5s': -1, '4d': 1 }, 42: { '5s': -1, '4d': 1 },
  44: { '5s': -1, '4d': 1 }, 45: { '5s': -1, '4d': 1 }, 46: { '5s': -2, '4d': 2 }, 47: { '5s': -1, '4d': 1 },
  57: { '4f': -1, '5d': 1 }, 58: { '4f': -1, '5d': 1 }, 64: { '4f': -1, '5d': 1 }, 78: { '6s': -1, '5d': 1 },
  79: { '6s': -1, '5d': 1 }, 89: { '5f': -1, '6d': 1 }, 90: { '5f': -2, '6d': 2 }, 91: { '5f': -1, '6d': 1 },
  92: { '5f': -1, '6d': 1 }, 93: { '5f': -1, '6d': 1 }, 96: { '5f': -1, '6d': 1 }, 103: { '6d': -1, '7p': 1 }
};
function elShells(z) {
  const cap = { s: 2, p: 6, d: 10, f: 14 };
  const sub = {};
  let left = z;
  for (const o of EL_ORDER) {
    if (left <= 0) break;
    const n = Math.min(cap[o[1]], left);
    sub[o] = n; left -= n;
  }
  const exc = EL_EXC[z];
  if (exc) for (const o in exc) sub[o] = (sub[o] || 0) + exc[o];
  const shells = [];
  for (const o in sub) { const n = Number(o[0]); shells[n - 1] = (shells[n - 1] || 0) + sub[o]; }
  const out = Array.from(shells, x => x || 0);
  while (out.length && !out[out.length - 1]) out.pop(); // leere äußere Schale weglassen (z. B. Palladium)
  return out;
}
function element(z, lang = 'de') {
  const m = EL_MASS[z - 1];
  const stable = m[0] !== '[';
  const mass = Number(stable ? m : m.slice(1, -1));
  return {
    z, sym: EL_SYM[z - 1], name: (EL_NAME[lang] || EL_NAME.de)[z - 1],
    mass, massText: wissenNum(stable ? m.replace('.', ',') : m, lang), stable,
    en: EL_EN[z - 1] || 0,
    cat: elCategory(z), state: elState(z), ...elPos(z),
    shells: elShells(z),
    neutrons: Math.round(mass) - z
  };
}
function elSuche(query, lang) {
  const q = wissenFold(query.trim());
  if (!q) return [];
  return EL_SYM.map((s, i) => i + 1).filter(z =>
    String(z) === q || wissenFold(EL_SYM[z - 1]) === q || wissenFold((EL_NAME[lang] || EL_NAME.de)[z - 1]).startsWith(q));
}

if (typeof module !== 'undefined') {
  module.exports = { FORMELN, formelText, formelSuche, wissenNum, wissenFold, EL_SYM, EL_NAME, EL_MASS, EL_EN, EL_CATS, elCategory, elState, elPos, elShells, element, elSuche };
}
