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
  correct_3: "أَحْسَنْتُم ! C'est la bonne réponse !",
  correct_4: "Excellente réponse ! Vous avez bien réfléchi.",
  correct_5: "Oui, c'est ça ! Continuez comme ça, les enfants.",
  correct_6: "Très bien ! On voit que vous avez bien appris.",
  correct_7: "/taˈbaːraka lˤˈlˤaːh/ ! Quelle belle réponse !",
  correct_8: "Bien joué ! Vous m'impressionnez.",
  correct_9: "C'est juste ! Je suis fier de vous.",
  correct_10: "Parfait ! جَزَاكُمُ اللهُ خَيْرًا !",
  // Mauvaise réponse ou temps écoulé : ces phrases doivent convenir aux deux cas,
  // que l'autre équipe puisse encore essayer ou non.
  wrong_1: "Dommage ! Mais ce n'est pas grave.",
  wrong_2: "Pas cette fois ! Gardez courage, les enfants.",
  wrong_3: "Ah, elle était difficile, celle-là !",
  wrong_4: "Ne vous découragez pas. Vous ferez mieux à la prochaine question.",
  wrong_5: "On a le droit de se tromper. C'est comme ça qu'on apprend.",
  wrong_6: "Patience, mes enfants. La prochaine sera la bonne, إِنْ شَاءَ الله !",
  wrong_7: "Pas de chance ! Restez bien concentrés.",
  wrong_8: "Même les grands savants ont commencé par apprendre.",
  wrong_9: "Pas tout à fait ! Mais on garde le sourire.",
  missed: "Presque ! La main passe à l'autre équipe.",
  learn: "Ce n'est pas grave, mes enfants. On apprend ensemble.",
  timeup: "Le temps est écoulé !",
  end: "الحَمْدُ لله, le quiz est terminé ! Bravo à tous, vous avez bien appris aujourd'hui."
};

// Du plus long au plus court : l'ordre compte.
const MOTS = [
  // « l' » collé au mot arabe était mal prononcé : on garde l'article arabe (sauf icha, dit sans « al »)
  ["l'Aïd al-Fitr", 'عِيدُ الفِطْر'],
  ["l'Aïd", 'العِيد'],
  ["L'i'tikaf", 'الاِعْتِكَاف'],
  ["l'iftar", 'الإِفْطَار'],
  ["l'Icha", 'عِشَاء'],
  ['Ramadan Moubarak', 'رَمَضَان مُبَارَك'],
  ['Laylat al-Qadr', 'لَيْلَةُ القَدْر'],
  ['sourate Al-Qadr', 'sourate القَدْر'],
  ["sourate 'Abasa", 'sourate عَبَسَ'],
  // dit sans « la » devant
  ['La zakat al-fitr', 'زَكَاةُ الفِطْر'],
  ['la zakat al-fitr', 'زَكَاةُ الفِطْر'],
  ['zakat al-fitr', 'زَكَاةُ الفِطْر'],
  ["Aïd al-Fitr", 'عِيدُ الفِطْر'],
  ['Aïd', 'عِيد'],
  ['hadith qudsi', 'حَدِيث قُدْسِي'],
  // en phonétique : écrite en arabe, la formule était dite avec l'accent français
  ['Prophète ﷺ', 'Prophète /sˤalˤˈlˤaː lˤˈlˤaːhu ʕaˈlajhi wa ˈsallam/'],
  ["i'tikaf", 'اِعْتِكَاف'],
  ['Ar-Rayyan', 'الرَّيَّان'],
  ["Cha'ban", 'شَعْبَان'],
  ['Chawwal', 'شَوَّال'],
  ['iftar', 'إِفْطَار'],
  ['suhour', 'سُحُور'],
  ["l'adhan de l'aube", "الأَذَان, à l'aube,"],
  ['adhan', 'أَذَان'],
  ['Icha', 'عِشَاء'],
  ['Badr', 'بَدْر'],
  ['Aïcha', 'عَائِشَة'],
  ['Allah', 'الله']
];
const NOMBRES = [[' […]', ''], ['9e mois', 'neuvième mois'], ["l'an 2 ", "l'an deux "], ["l'an 8 ", "l'an huit "],
  ['30 jours', 'trente jours'], ['23 ans', 'vingt-trois ans'], ['114 sourates', 'cent quatorze sourates'],
  ['313 face', 'trois cent treize face'], ['un 17 ', 'un dix-sept ']];

// Mots du niveau difficile seulement (les voix du niveau normal ont été faites sans ces règles).
const MOTS_DUR = [
  ["l'Aïd al-Adha", 'عِيدُ الأَضْحَى'],
  ["la nuit d'Al-Qadr", 'لَيْلَةُ القَدْر'],
  ['À part Al-Qadr', 'À part سُورَةُ القَدْر'],
  ["d'Al-Baqara", 'de la sourate البَقَرَة'],
  ['Al-Baqara', 'البَقَرَة'],
  ['Al-Bayyina', 'البَيِّنَة'],
  ["d'Arafat", 'de عَرَفَة'],
  ["d'Achoura", 'de عَاشُورَاء'],
  ["l'i'tikaf", 'الاِعْتِكَاف'],
  ["'Abdallah ibn 'Amr", 'عَبْدَ اللهِ بْنَ عَمْرو'],
  ["l'adhan", 'الأَذَان'],
  ['Abou Bakr', 'أَبُو بَكْر'],
  ['Omar', 'عُمَر'],
  ['Anas', 'أَنَس'],
  ['Moussa', 'مُوسَى'],
  ['Jibril', 'جِبْرِيل'],
  ['Kaaba', 'كَعْبَة'],
  ['omra', 'عُمْرَة'],
  ['hajj', 'حَجّ'],
  ['Rajab', 'رَجَب'],
  ['Tachriq', 'التَّشْرِيق'],
  ['moudd', 'مُدّ'],
  ['verset 186', 'verset cent quatre-vingt-six'], ['verset 185', 'verset cent quatre-vingt-cinq'], ['verset 184', 'verset cent quatre-vingt-quatre'],
  ['19 versets', 'dix-neuf versets'], ['la 25e, la 27e et la 29e nuit', 'la vingt-cinquième, la vingt-septième et la vingt-neuvième nuit']
];

const out = { ...PHRASES };
for (const [texte, id] of Object.entries(INDEX)) {
  let t = texte;
  for (const [a, b] of [...(id.startsWith('ramadan_dur') ? MOTS_DUR : []), ...MOTS, ...NOMBRES]) t = t.split(a).join(b);
  out[id] = t;
}
// Écrit en arabe ou en phonétique, « Icha » se confondait avec « Richard » ou « Aïcha ».
out.ramadan_qsj_8_2 = "On me prie la nuit, après la prière de l'Icha.";
module.exports = { out, MOTS };
if (require.main === module) console.log(JSON.stringify(out, null, 1));
