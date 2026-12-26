// Propositions de réponse lues par le présentateur (ElevenLabs, « Vieux sage - Quiz Quest »).
// Le jeu mélange l'ordre des réponses : chaque proposition a donc son propre fichier
// (assets/voix/choix_<n>.mp3), et « Réponse A » … « Réponse D » ont le leur (lettre_a…).
// Les mots arabes sont écrits en arabe avec le tachkil, les nombres en toutes lettres.
//
// `node outils/voix-choix.cjs` affiche { fichier: texte lu } en JSON.
// `node outils/voix-choix.cjs --index` réécrit js/data/voix-choix.js (texte affiché -> fichier).
// Les « Vrai / Faux » ne sont pas lus. Un fichier déjà fait garde son numéro : on ajoute à la fin.
const fs = require('fs');
const path = require('path');

global.QUESTION_BANKS = {};
for (const f of ['ramadan.js', 'ramadan-difficile.js']) {
  new Function('QUESTION_BANKS', fs.readFileSync(path.join(__dirname, '../js/data', f), 'utf8'))(QUESTION_BANKS);
}

// Proposition entière -> texte lu (prioritaire sur les remplacements plus bas).
const EXACT = {
  'Le 9e': 'Le neuvième', 'Le 1er': 'Le premier', 'Le 12e': 'Le douzième', 'Le 5e': 'Le cinquième',
  "L'iftar": 'الإِفْطَار',
  "L'Aïd al-Fitr": 'عِيدُ الفِطْر', "L'Aïd al-Adha": 'عِيدُ الأَضْحَى',
  'Achoura': 'عَاشُورَاء', "Le jour d'Achoura": 'Le jour de عَاشُورَاء',
  '29 ou 30 jours': 'Vingt-neuf ou trente jours', '20 jours': 'Vingt jours', '40 jours': 'Quarante jours', '7 jours': 'Sept jours',
  'Bismillah': 'بِسْمِ الله',
  'Le woudou': 'Le وُضُوء',
  "L'adhan du Maghrib": 'الأَذَان du مَغْرِب', "L'adhan du Fajr": 'الأَذَان du فَجْر', "L'adhan du Dhohr": 'الأَذَان du ظُهْر',
  "L'adhan de l'Asr": 'الأَذَان de العَصْر', "L'adhan de l'Icha": 'الأَذَان de عِشَاء',
  'Les Tarawih': 'Les تَرَاوِيح', 'Le Fajr': 'Le فَجْر', 'Le Dhohr': 'Le ظُهْر', "Jusqu'à l'Asr": "Jusqu'à العَصْر",
  'Mouharram': 'مُحَرَّم', 'Safar': 'صَفَر', 'Dhou al-Hijja': 'ذُو الحِجَّة',
  'Mikaïl': 'مِيكَائِيل', 'Israfil': 'إِسْرَافِيل', 'Malik': 'مَالِك',
  'Al-Qadr': 'القَدْر', 'Al-Fatiha': 'الفَاتِحَة', 'Maryam': 'مَرْيَم',
  "La nuit de l'Isra": 'La nuit de الإِسْرَاء',
  "Les anges et l'Esprit (Jibril)": "Les anges et l'Esprit, جِبْرِيل",
  'Ouhoud': 'أُحُد', 'Le Fossé (Khandaq)': 'Le Fossé, الخَنْدَق', 'Hounayn': 'حُنَيْن',
  "L'an 2": "L'an deux", "L'an 5": "L'an cinq", "L'an 8": "L'an huit", "L'an 10": "L'an dix",
  'As-Salam': 'السَّلَام', 'Al-Kawthar': 'الكَوْثَر', 'As-Sirat': 'الصِّرَاط',
  'Le tawaf': 'Le طَوَاف', 'La hijra': 'La هِجْرَة',
  'Abdallah ibn Oumm Maktoum': 'عَبْدُ اللهِ بْنُ أُمِّ مَكْتُوم', 'Bilal': 'بِلَال',
  'As-siyam (ou as-sawm)': 'الصِّيَام, ou الصَّوْم', 'As-salat': 'الصَّلَاة', 'Az-zakat': 'الزَّكَاة', 'Al-hajj': 'الحَجّ',
  'Le takbir : « Allahou akbar »': 'Le تَكْبِير : اللهُ أَكْبَر',
  'La fidya': 'La فِدْيَة', 'Le waqf': 'Le وَقْف',
  'Abou Hourayra': 'أَبُو هُرَيْرَة',
  '11 jours plus tôt': 'Onze jours plus tôt', '2 jours plus tard': 'Deux jours plus tard',
  'Les versets 183 à 187': 'Les versets cent quatre-vingt-trois à cent quatre-vingt-sept',
  'Les versets 1 à 5': 'Les versets un à cinq',
  'Les versets 255 à 257': 'Les versets deux cent cinquante-cinq à deux cent cinquante-sept',
  'Les versets 285 et 286': 'Les versets deux cent quatre-vingt-cinq et deux cent quatre-vingt-six',
  'Ad-Dukhan': 'الدُّخَان', 'Ya-Sin': 'يَاسِين', 'Al-Mulk': 'المُلْك', 'Al-Kahf': 'الكَهْف', "Al-'Alaq": 'العَلَق',
  'Az-Zalzala': 'الزَّلْزَلَة', "Al-'Asr": 'العَصْر',
  "« Lis » (Iqra')": '« Lis », اِقْرَأْ', '« Prie » (Salli)': '« Prie », صَلِّ', '« Dis » (Qoul)': '« Dis », قُلْ', '« Jeûne » (Soum)': '« Jeûne », صُمْ',
  '83 ans': 'Quatre-vingt-trois ans', '63 ans': 'Soixante-trois ans', '100 ans': 'Cent ans', '120 ans': 'Cent vingt ans',
  'Assia': 'آسِيَة', 'Hajar': 'هَاجَر', 'Balqis': 'بَلْقِيس',
  "'Adi ibn Hatim": 'عَدِيُّ بْنُ حَاتِم', 'Bilal ibn Rabah': 'بِلَالُ بْنُ رَبَاح',
  'Salman al-Farissi': 'سَلْمَانُ الفَارِسِيّ', 'Abou Dharr': 'أَبُو ذَرّ',
  'Al-wisal': 'الوِصَال', "Al-i'tikaf": 'الاِعْتِكَاف', 'At-tahajjoud': 'التَّهَجُّد', 'Al-ihram': 'الإِحْرَام',
  "« le repas est prêt, au nom d'Allah »": '« le repas est prêt, au nom de الله »',
  'Omar ibn al-Khattab': 'عُمَرُ بْنُ الخَطَّاب', "Othman ibn 'Affan": 'عُثْمَانُ بْنُ عَفَّان',
  'Ali ibn Abi Talib': 'عَلِيُّ بْنُ أَبِي طَالِب', "Oubayy ibn Ka'b": 'أُبَيُّ بْنُ كَعْب',
  'Khalid ibn al-Walid': 'خَالِدُ بْنُ الوَلِيد', "Mouss'ab ibn 'Oumayr": 'مُصْعَبُ بْنُ عُمَيْر',
  'Dawoud': 'دَاوُود', 'Nouh': 'نُوح', 'Youssouf': 'يُوسُف', 'Ibrahim': 'إِبْرَاهِيم',
  'Les 13e, 14e et 15e jours du mois lunaire': 'Les treizième, quatorzième et quinzième jours du mois lunaire',
  '360': 'Trois cent soixante', '7': 'Sept', '40': 'Quarante', '1000': 'Mille',
  'Zayd ibn Thabit': 'زَيْدُ بْنُ ثَابِت', 'Anas ibn Malik': 'أَنَسُ بْنُ مَالِك',
  "Abdallah ibn Mas'oud": 'عَبْدُ اللهِ بْنُ مَسْعُود', "Mou'adh ibn Jabal": 'مُعَاذُ بْنُ جَبَل',
  "Abdallah ibn 'Abbas": 'عَبْدُ اللهِ بْنُ عَبَّاس',
  'Al-Mouddaththir': 'المُدَّثِّر', 'La grotte de Hira': 'La grotte de حِرَاء', 'La grotte de Thawr': 'La grotte de ثَوْر',
  'Le mont Ouhoud': 'Le mont أُحُد', 'Le mont Arafat': 'Le mont عَرَفَة',
  "Le sa'": 'Le صَاع', 'Le dirham': 'Le دِرْهَم', 'Le dinar': 'Le دِينَار', 'Le qintar': 'Le قِنْطَار',
  'Al-Falaq': 'الفَلَق', 'Al-Fajr': 'الفَجْر', 'Ad-Douha': 'الضُّحَى'
};

// Remplacements dans le reste (du plus long au plus court), en plus de ceux des questions.
const { MOTS } = require('./voix-textes.cjs');
const PLUS = [
  ["L'adhan", 'الأَذَان'],
  ["d'Arafat", 'de عَرَفَة'],
  ['Al-Baqara', 'البَقَرَة'],
  ['Al-Bayyina', 'البَيِّنَة'],
  ['Laylat al-Qadr', 'لَيْلَةُ القَدْر'],
  ['Maghrib', 'مَغْرِب'],
  ['Abou Bakr', 'أَبُو بَكْر'],
  ['Omar', 'عُمَر'],
  ['Anas', 'أَنَس'],
  ['Jibril', 'جِبْرِيل'],
  ['Rajab', 'رَجَب'],
  ['hajj', 'حَجّ'],
  ['omra', 'عُمْرَة'],
  ['zakat', 'زَكَاة']
];

function spoken(text) {
  if (EXACT[text]) return EXACT[text];
  let t = text;
  for (const [a, b] of [...MOTS, ...PLUS]) t = t.split(a).join(b);
  return t;
}

// Ordre stable : les fichiers déjà enregistrés gardent leur numéro.
const indexFile = path.join(__dirname, '../js/data/voix-choix.js');
let known = {};
if (fs.existsSync(indexFile)) known = new Function(fs.readFileSync(indexFile, 'utf8') + '; return VOICE_CHOICES;')();
let n = Object.values(known).filter((id) => id.startsWith('choix_')).length;
const index = { ...known };
for (const [bank, list] of Object.entries(QUESTION_BANKS)) {
  if (/_vf$/.test(bank)) continue;
  for (const q of list) for (const c of q.choices) if (!index[c]) index[c] = 'choix_' + n++;
}

const LETTRES = { lettre_a: 'Réponse A.', lettre_b: 'Réponse B.', lettre_c: 'Réponse C.', lettre_d: 'Réponse D.' };
const out = { ...LETTRES };
for (const [c, id] of Object.entries(index)) out[id] = spoken(c);

module.exports = { out, index };
if (require.main === module) {
  if (process.argv.includes('--index')) {
    fs.writeFileSync(indexFile, '// Proposition de réponse affichée -> fichier de voix (assets/voix/<id>.mp3).\n'
      + '// Généré par outils/voix-choix.cjs : à refaire si on ajoute des questions.\n'
      + 'const VOICE_CHOICES = ' + JSON.stringify(index, null, 1) + ';\n');
    console.log(Object.keys(index).length + ' propositions dans js/data/voix-choix.js');
  } else console.log(JSON.stringify(out, null, 1));
}
