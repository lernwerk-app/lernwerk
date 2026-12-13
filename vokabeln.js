/* =====================================================================
   LernWerk – vokabeln.js
   Eigene Wortlisten (Grundwortschatz A1–A2, selbst zusammengestellt) für
   Englisch und Französisch, unregelmäßige Verben und Konjugationen.
   Eine Vokabel: [Deutsch, Fremdsprache]. Mehrere richtige Antworten mit „/“.
   ===================================================================== */

const VOK_TOPICS = [
  { id: 'schule', n: ['Schule', 'School', 'École'],
    en: [['die Schule', 'school'], ['der Lehrer / die Lehrerin', 'teacher'], ['das Klassenzimmer', 'classroom'], ['die Hausaufgaben', 'homework'],
      ['das Heft', 'exercise book / notebook'], ['der Stift', 'pen'], ['der Bleistift', 'pencil'], ['das Lineal', 'ruler'], ['die Tafel', 'board'],
      ['die Pause', 'break'], ['der Stundenplan', 'timetable'], ['das Fach', 'subject'], ['lernen', 'learn / to learn'], ['der Test', 'test'], ['die Note', 'mark / grade']],
    fr: [['die Schule', 'l’école'], ['der Lehrer', 'le professeur / le prof'], ['das Klassenzimmer', 'la salle de classe'], ['die Hausaufgaben', 'les devoirs'],
      ['das Heft', 'le cahier'], ['der Stift', 'le stylo'], ['der Bleistift', 'le crayon'], ['das Lineal', 'la règle'], ['die Tafel', 'le tableau'],
      ['die Pause', 'la récréation / la récré'], ['der Stundenplan', 'l’emploi du temps'], ['das Fach', 'la matière'], ['lernen', 'apprendre'], ['die Klassenarbeit', 'le contrôle'], ['die Note', 'la note']] },
  { id: 'familie', n: ['Familie', 'Family', 'Famille'],
    en: [['die Mutter', 'mother / mum'], ['der Vater', 'father / dad'], ['die Eltern', 'parents'], ['der Bruder', 'brother'], ['die Schwester', 'sister'],
      ['die Großmutter', 'grandmother / grandma'], ['der Großvater', 'grandfather / grandpa'], ['der Onkel', 'uncle'], ['die Tante', 'aunt'], ['der Cousin / die Cousine', 'cousin'],
      ['der Sohn', 'son'], ['die Tochter', 'daughter'], ['der Freund (Kumpel)', 'friend'], ['das Haustier', 'pet'], ['wohnen', 'live / to live']],
    fr: [['die Mutter', 'la mère'], ['der Vater', 'le père'], ['die Eltern', 'les parents'], ['der Bruder', 'le frère'], ['die Schwester', 'la sœur'],
      ['die Großmutter', 'la grand-mère'], ['der Großvater', 'le grand-père'], ['der Onkel', 'l’oncle'], ['die Tante', 'la tante'], ['der Cousin', 'le cousin'],
      ['der Sohn', 'le fils'], ['die Tochter', 'la fille'], ['der Freund', 'l’ami / le copain'], ['das Haustier', 'l’animal domestique'], ['wohnen', 'habiter']] },
  { id: 'essen', n: ['Essen und Trinken', 'Food and drink', 'Manger et boire'],
    en: [['das Brot', 'bread'], ['das Wasser', 'water'], ['die Milch', 'milk'], ['der Apfel', 'apple'], ['die Kartoffel', 'potato'],
      ['das Gemüse', 'vegetables'], ['das Obst', 'fruit'], ['das Fleisch', 'meat'], ['der Käse', 'cheese'], ['das Ei', 'egg'],
      ['das Frühstück', 'breakfast'], ['das Mittagessen', 'lunch'], ['das Abendessen', 'dinner'], ['hungrig', 'hungry'], ['durstig', 'thirsty']],
    fr: [['das Brot', 'le pain'], ['das Wasser', 'l’eau'], ['die Milch', 'le lait'], ['der Apfel', 'la pomme'], ['die Kartoffel', 'la pomme de terre'],
      ['das Gemüse', 'les légumes'], ['das Obst', 'les fruits'], ['das Fleisch', 'la viande'], ['der Käse', 'le fromage'], ['das Ei', 'l’œuf'],
      ['das Frühstück', 'le petit-déjeuner'], ['das Mittagessen', 'le déjeuner'], ['das Abendessen', 'le dîner'], ['Hunger haben', 'avoir faim'], ['Durst haben', 'avoir soif']] },
  { id: 'freizeit', n: ['Freizeit und Hobbys', 'Free time and hobbies', 'Loisirs'],
    en: [['Fußball spielen', 'play football'], ['schwimmen', 'swim / to swim'], ['lesen', 'read / to read'], ['tanzen', 'dance / to dance'], ['singen', 'sing / to sing'],
      ['malen', 'paint / to paint'], ['das Fahrrad', 'bike / bicycle'], ['das Kino', 'cinema'], ['die Musik', 'music'], ['das Spiel', 'game'],
      ['der Verein', 'club'], ['das Wochenende', 'weekend'], ['treffen', 'meet / to meet'], ['langweilig', 'boring'], ['spannend', 'exciting']],
    fr: [['Fußball spielen', 'jouer au foot / jouer au football'], ['schwimmen', 'nager'], ['lesen', 'lire'], ['tanzen', 'danser'], ['singen', 'chanter'],
      ['malen', 'peindre / dessiner'], ['das Fahrrad', 'le vélo'], ['das Kino', 'le cinéma'], ['die Musik', 'la musique'], ['das Spiel', 'le jeu'],
      ['der Verein', 'le club'], ['das Wochenende', 'le week-end'], ['treffen', 'rencontrer / retrouver'], ['langweilig', 'ennuyeux'], ['spannend', 'passionnant']] },
  { id: 'koerper', n: ['Körper und Gesundheit', 'Body and health', 'Corps et santé'],
    en: [['der Kopf', 'head'], ['das Auge', 'eye'], ['das Ohr', 'ear'], ['die Nase', 'nose'], ['der Mund', 'mouth'],
      ['die Hand', 'hand'], ['der Arm', 'arm'], ['das Bein', 'leg'], ['der Fuß', 'foot'], ['der Bauch', 'stomach / belly'],
      ['krank', 'ill / sick'], ['gesund', 'healthy'], ['der Arzt / die Ärztin', 'doctor'], ['Kopfschmerzen', 'headache'], ['müde', 'tired']],
    fr: [['der Kopf', 'la tête'], ['das Auge', 'l’œil'], ['das Ohr', 'l’oreille'], ['die Nase', 'le nez'], ['der Mund', 'la bouche'],
      ['die Hand', 'la main'], ['der Arm', 'le bras'], ['das Bein', 'la jambe'], ['der Fuß', 'le pied'], ['der Bauch', 'le ventre'],
      ['krank', 'malade'], ['gesund', 'en bonne santé'], ['der Arzt', 'le médecin'], ['Kopfschmerzen haben', 'avoir mal à la tête'], ['müde', 'fatigué']] },
  { id: 'stadt', n: ['Stadt und Verkehr', 'Town and transport', 'Ville et transports'],
    en: [['die Stadt', 'town / city'], ['die Straße', 'street / road'], ['der Bahnhof', 'station'], ['der Bus', 'bus'], ['der Zug', 'train'],
      ['das Auto', 'car'], ['die Brücke', 'bridge'], ['der Laden', 'shop'], ['der Markt', 'market'], ['die Kirche', 'church'],
      ['links', 'left'], ['rechts', 'right'], ['geradeaus', 'straight on'], ['in der Nähe', 'near / nearby'], ['weit', 'far']],
    fr: [['die Stadt', 'la ville'], ['die Straße', 'la rue'], ['der Bahnhof', 'la gare'], ['der Bus', 'le bus'], ['der Zug', 'le train'],
      ['das Auto', 'la voiture'], ['die Brücke', 'le pont'], ['der Laden', 'le magasin'], ['der Markt', 'le marché'], ['die Kirche', 'l’église'],
      ['links', 'à gauche'], ['rechts', 'à droite'], ['geradeaus', 'tout droit'], ['in der Nähe', 'près / à côté'], ['weit', 'loin']] },
  { id: 'natur', n: ['Wetter und Natur', 'Weather and nature', 'Temps et nature'],
    en: [['das Wetter', 'weather'], ['die Sonne', 'sun'], ['der Regen', 'rain'], ['der Schnee', 'snow'], ['der Wind', 'wind'],
      ['die Wolke', 'cloud'], ['warm', 'warm'], ['kalt', 'cold'], ['der Baum', 'tree'], ['die Blume', 'flower'],
      ['der Wald', 'forest / wood'], ['der Fluss', 'river'], ['der Berg', 'mountain'], ['das Meer', 'sea'], ['der Himmel', 'sky']],
    fr: [['das Wetter', 'le temps / la météo'], ['die Sonne', 'le soleil'], ['der Regen', 'la pluie'], ['der Schnee', 'la neige'], ['der Wind', 'le vent'],
      ['die Wolke', 'le nuage'], ['warm', 'chaud'], ['kalt', 'froid'], ['der Baum', 'l’arbre'], ['die Blume', 'la fleur'],
      ['der Wald', 'la forêt'], ['der Fluss', 'la rivière / le fleuve'], ['der Berg', 'la montagne'], ['das Meer', 'la mer'], ['der Himmel', 'le ciel']] },
  { id: 'zeit', n: ['Zeit und Kalender', 'Time and calendar', 'Le temps et le calendrier'],
    en: [['heute', 'today'], ['morgen', 'tomorrow'], ['gestern', 'yesterday'], ['die Woche', 'week'], ['der Monat', 'month'],
      ['das Jahr', 'year'], ['die Stunde', 'hour'], ['die Minute', 'minute'], ['der Montag', 'Monday'], ['der Freitag', 'Friday'],
      ['der Sommer', 'summer'], ['der Winter', 'winter'], ['früh', 'early'], ['spät', 'late'], ['immer', 'always']],
    fr: [['heute', 'aujourd’hui'], ['morgen', 'demain'], ['gestern', 'hier'], ['die Woche', 'la semaine'], ['der Monat', 'le mois'],
      ['das Jahr', 'l’an / l’année'], ['die Stunde', 'l’heure'], ['die Minute', 'la minute'], ['der Montag', 'lundi / le lundi'], ['der Freitag', 'vendredi / le vendredi'],
      ['der Sommer', 'l’été'], ['der Winter', 'l’hiver'], ['früh', 'tôt'], ['spät', 'tard'], ['immer', 'toujours']] }
];

// Englisch: unregelmäßige Verben [Grundform, simple past, past participle, Deutsch]
const EN_IRREGULAR = [
  ['be', 'was / were', 'been', 'sein'], ['have', 'had', 'had', 'haben'], ['do', 'did', 'done', 'tun, machen'], ['go', 'went', 'gone', 'gehen'],
  ['come', 'came', 'come', 'kommen'], ['see', 'saw', 'seen', 'sehen'], ['take', 'took', 'taken', 'nehmen'], ['get', 'got', 'got', 'bekommen'],
  ['give', 'gave', 'given', 'geben'], ['make', 'made', 'made', 'machen'], ['know', 'knew', 'known', 'wissen, kennen'], ['think', 'thought', 'thought', 'denken'],
  ['say', 'said', 'said', 'sagen'], ['tell', 'told', 'told', 'erzählen'], ['find', 'found', 'found', 'finden'], ['eat', 'ate', 'eaten', 'essen'],
  ['drink', 'drank', 'drunk', 'trinken'], ['write', 'wrote', 'written', 'schreiben'], ['read', 'read', 'read', 'lesen'], ['speak', 'spoke', 'spoken', 'sprechen'],
  ['run', 'ran', 'run', 'rennen'], ['swim', 'swam', 'swum', 'schwimmen'], ['sing', 'sang', 'sung', 'singen'], ['buy', 'bought', 'bought', 'kaufen'],
  ['bring', 'brought', 'brought', 'bringen'], ['catch', 'caught', 'caught', 'fangen'], ['teach', 'taught', 'taught', 'unterrichten'], ['leave', 'left', 'left', 'verlassen'],
  ['meet', 'met', 'met', 'treffen'], ['sleep', 'slept', 'slept', 'schlafen'], ['feel', 'felt', 'felt', 'fühlen'], ['keep', 'kept', 'kept', 'behalten'],
  ['begin', 'began', 'begun', 'beginnen'], ['break', 'broke', 'broken', 'brechen'], ['choose', 'chose', 'chosen', 'wählen'], ['fly', 'flew', 'flown', 'fliegen'],
  ['forget', 'forgot', 'forgotten', 'vergessen'], ['ride', 'rode', 'ridden', 'reiten, fahren'], ['win', 'won', 'won', 'gewinnen'], ['lose', 'lost', 'lost', 'verlieren']
];

// Französisch: Präsens. Personen: je, tu, il/elle, nous, vous, ils/elles
const FR_PERSONS = ['je', 'tu', 'il / elle', 'nous', 'vous', 'ils / elles'];
const FR_VERBS = [
  { inf: 'être', de: 'sein', f: ['suis', 'es', 'est', 'sommes', 'êtes', 'sont'] },
  { inf: 'avoir', de: 'haben', f: ['ai', 'as', 'a', 'avons', 'avez', 'ont'] },
  { inf: 'aller', de: 'gehen', f: ['vais', 'vas', 'va', 'allons', 'allez', 'vont'] },
  { inf: 'faire', de: 'machen', f: ['fais', 'fais', 'fait', 'faisons', 'faites', 'font'] },
  { inf: 'pouvoir', de: 'können', f: ['peux', 'peux', 'peut', 'pouvons', 'pouvez', 'peuvent'] },
  { inf: 'vouloir', de: 'wollen', f: ['veux', 'veux', 'veut', 'voulons', 'voulez', 'veulent'] },
  { inf: 'prendre', de: 'nehmen', f: ['prends', 'prends', 'prend', 'prenons', 'prenez', 'prennent'] },
  { inf: 'venir', de: 'kommen', f: ['viens', 'viens', 'vient', 'venons', 'venez', 'viennent'] }
];
// Regelmäßige Verben auf -er, -ir (wie finir) und -re (wie vendre)
const FR_REGULAR = [['parler', 'sprechen'], ['aimer', 'mögen, lieben'], ['jouer', 'spielen'], ['regarder', 'anschauen'], ['habiter', 'wohnen'],
  ['finir', 'beenden'], ['choisir', 'wählen'], ['vendre', 'verkaufen'], ['attendre', 'warten'], ['répondre', 'antworten']];
const FR_ENDINGS = { er: ['e', 'es', 'e', 'ons', 'ez', 'ent'], ir: ['is', 'is', 'it', 'issons', 'issez', 'issent'], re: ['s', 's', '', 'ons', 'ez', 'ent'] };
function frConjugate(inf) {
  const irr = FR_VERBS.find(v => v.inf === inf);
  if (irr) return irr.f.slice();
  const end = inf.slice(-2), stem = inf.slice(0, -2);
  return FR_ENDINGS[end] ? FR_ENDINGS[end].map(e => stem + e) : null;
}
// „je“ wird vor Vokal zu „j’“ (j’ai, j’aime, j’habite)
function frSubject(p, form) { return p === 0 && /^[aeiouéèêh]/i.test(form) ? 'j’' : FR_PERSONS[p] + ' '; }

// Wortliste als Karten (für Karteikarten, Arbeitsblätter, Probeprüfung)
function vokCards(topicId, lang, dir = 'de') {
  const tp = VOK_TOPICS.find(x => x.id === topicId);
  if (!tp || !tp[lang]) return [];
  return tp[lang].map(([de, fx], i) => ({ id: `vok-${lang}-${topicId}-${i}`, q: dir === 'de' ? de : fx.split(' / ')[0], a: dir === 'de' ? fx : de }));
}

if (typeof module !== 'undefined') {
  module.exports = { VOK_TOPICS, EN_IRREGULAR, FR_PERSONS, FR_VERBS, FR_REGULAR, FR_ENDINGS, frConjugate, frSubject, vokCards };
}
