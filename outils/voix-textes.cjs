// Textes exacts lus par la voix du présentateur (ElevenLabs, « Vieux sage - Quiz Quest »).
// Les mots arabes sont écrits en arabe avec le tachkil pour être bien prononcés.
// `node outils/voix-textes.cjs` affiche la liste { fichier: texte } en JSON.
const fs = require('fs');
const path = require('path');
const src = fs.readFileSync(path.join(__dirname, '../js/data/voix.js'), 'utf8');
const INDEX = new Function(src + '; return VOICE_INDEX;')();

// Petites phrases du présentateur (pas affichées telles quelles à l'écran).
const PHRASES = {
  hello: "السَّلَامُ عَلَيْكُم, les enfants ! Bienvenue dans Quiz Quest. Aujourd'hui, nous parlons du Ramadan. Écoutez bien chaque question, réfléchissez ensemble, et répondez chacun à votre tour. بِسْمِ الله, on commence !",
  round_classique: "Place aux questions ! Chaque équipe répond à son tour.",
  round_vraifaux: "Vrai ou faux ? Je vous dis une phrase, et vous me dites si elle est vraie ou fausse.",
  round_quisuisje: "Qui suis-je ? Je vous donne des indices, un par un. Plus vous trouvez vite, plus vous gagnez de points.",
  round_buzzer: "Le buzzer ! Un joueur de chaque équipe s'avance. Le premier qui buzze répond.",
  round_finale: "Voici la question finale ! Les points comptent double. Prenez le temps de réfléchir.",
  correct_1: "مَا شَاءَ الله ! Bonne réponse !",
  correct_2: "Bravo, c'est exact ! بَارَكَ اللهُ فِيكُم !",
  missed: "Presque ! La main passe à l'autre équipe.",
  learn: "Ce n'est pas grave, mes enfants. On apprend ensemble.",
  timeup: "Le temps est écoulé !",
  end: "الحَمْدُ لله, le quiz est terminé ! Bravo à tous, vous avez bien appris aujourd'hui."
};

// Du plus long au plus court : l'ordre compte.
const MOTS = [
  ['Ramadan Moubarak', 'رَمَضَان مُبَارَك'],
  ['Laylat al-Qadr', 'لَيْلَةُ القَدْر'],
  ['sourate Al-Qadr', 'sourate القَدْر'],
  ["sourate 'Abasa", 'sourate عَبَسَ'],
  ['zakat al-fitr', 'زَكَاةُ الفِطْر'],
  ["Aïd al-Fitr", 'عِيدُ الفِطْر'],
  ['Aïd', 'عِيد'],
  ['hadith qudsi', 'حَدِيث قُدْسِي'],
  ['Prophète ﷺ', 'Prophète صَلَّى اللهُ عَلَيْهِ وَسَلَّم'],
  ["i'tikaf", 'اِعْتِكَاف'],
  ['Ar-Rayyan', 'الرَّيَّان'],
  ["Cha'ban", 'شَعْبَان'],
  ['Chawwal', 'شَوَّال'],
  ['iftar', 'إِفْطَار'],
  ['suhour', 'سُحُور'],
  ['adhan', 'أَذَان'],
  ['Icha', 'عِشَاء'],
  ['Badr', 'بَدْر'],
  ['Aïcha', 'عَائِشَة'],
  ['Allah', 'الله']
];
const NOMBRES = [['9e mois', 'neuvième mois'], ["l'an 2 ", "l'an deux "], ["l'an 8 ", "l'an huit "],
  ['30 jours', 'trente jours'], ['23 ans', 'vingt-trois ans'], ['114 sourates', 'cent quatorze sourates'],
  ['313 face', 'trois cent treize face'], ['un 17 ', 'un dix-sept ']];

const out = { ...PHRASES };
for (const [texte, id] of Object.entries(INDEX)) {
  let t = texte;
  for (const [a, b] of [...MOTS, ...NOMBRES]) t = t.split(a).join(b);
  out[id] = t;
}
module.exports = { out, MOTS };
if (require.main === module) console.log(JSON.stringify(out, null, 1));
