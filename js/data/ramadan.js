// Thème « Ramadan » : le mois du jeûne, le Coran et la Nuit du Destin.
//
// Règles suivies pour ces questions :
// - uniquement le Coran et des hadiths authentiques et connus (Boukhari,
//   Mouslim, et quelques hadiths jugés bons d'Abou Dawoud et Tirmidhi) ;
// - rien sur les points où les savants divergent (nombre de rak'at des
//   Tarawih, calcul ou observation de la lune, montant exact de la zakat
//   al-fitr en argent…), pour que chacun s'y retrouve ;
// - deux niveaux : petits (7-10 ans) et grands (11-15 ans) ;
// - dans « Qui suis-je ? », jamais un prophète ne parle à la première personne.
//
// Les versets sont cités d'après la traduction de Muhammad Hamidullah.
// Même format que js/data/questions.js (le jeu mélange l'ordre des réponses).

QUESTION_BANKS.ramadan_petits = [
  { question: "Le Ramadan est le combientième mois du calendrier musulman ?", choices: ["Le 9e", "Le 1er", "Le 12e", "Le 5e"], answer: 0, explain: "Il vient après Cha'ban (le 8e) et avant Chawwal (le 10e)." },
  { question: "Pendant le Ramadan, de quand à quand jeûne-t-on ?", choices: ["De l'aube jusqu'au coucher du soleil", "Du lever jusqu'à midi", "Du coucher du soleil jusqu'à minuit", "Jour et nuit sans s'arrêter"], answer: 0, explain: "On arrête de manger à l'aube (Fajr) et on rompt le jeûne au coucher du soleil (Maghrib)." },
  { question: "Comment s'appelle le repas que l'on prend avant l'aube ?", choices: ["Le suhour", "L'iftar", "Le dîner", "Le goûter"], answer: 0, explain: "Le Prophète ﷺ a dit : « Prenez le suhour, car il y a une bénédiction dans le suhour. » (Boukhari, Mouslim)" },
  { question: "Comment s'appelle le repas qui rompt le jeûne ?", choices: ["L'iftar", "Le suhour", "Le petit-déjeuner", "Le goûter"], answer: 0, explain: "On le prend dès le coucher du soleil, à l'heure du Maghrib." },
  { question: "Avec quoi le Prophète ﷺ aimait-il rompre son jeûne ?", choices: ["Des dattes", "Du pain", "Du chocolat", "Du riz"], answer: 0, explain: "Avec des dattes fraîches, sinon des dattes sèches, sinon quelques gorgées d'eau. (Abou Dawoud, Tirmidhi)" },
  { question: "S'il n'y a pas de dattes, avec quoi le Prophète ﷺ rompait-il son jeûne ?", choices: ["Quelques gorgées d'eau", "Du lait sucré", "Un gâteau", "Une soupe"], answer: 0, explain: "Une datte ou un peu d'eau suffisent pour rompre le jeûne. (Abou Dawoud, Tirmidhi)" },
  { question: "Quelle fête célèbre la fin du Ramadan ?", choices: ["L'Aïd al-Fitr", "L'Aïd al-Adha", "Achoura", "Le Nouvel An"], answer: 0, explain: "Elle a lieu le premier jour du mois de Chawwal." },
  { question: "Quel livre a commencé à être révélé pendant le Ramadan ?", choices: ["Le Coran", "La Torah", "L'Évangile", "Les Psaumes"], answer: 0, explain: "« Le mois de Ramadan au cours duquel le Coran a été descendu comme guide pour les gens. » (Al-Baqara, verset 185)" },
  { question: "Le jeûne du Ramadan, c'est…", choices: ["Un des cinq piliers de l'islam", "Une simple tradition", "Un jeu", "Un voyage"], answer: 0, explain: "Les cinq piliers : la chahada, la prière, la zakat, le jeûne du Ramadan et le Hajj." },
  { question: "Que regarde-t-on dans le ciel pour savoir que le Ramadan commence ?", choices: ["Le croissant de lune", "Une étoile filante", "Un arc-en-ciel", "Le soleil"], answer: 0, explain: "Les mois musulmans suivent la lune : un nouveau mois commence avec le croissant (le hilal)." },
  { question: "Si on mange ou boit par oubli pendant qu'on jeûne, que fait-on ?", choices: ["On continue son jeûne", "On arrête de jeûner pour la journée", "On recommence tout le mois", "On jeûne deux jours de plus"], answer: 0, explain: "Le Prophète ﷺ a dit : « Qu'il complète son jeûne, car c'est Allah qui l'a nourri et abreuvé. » (Boukhari, Mouslim)" },
  { question: "Qu'est-ce qui annule le jeûne ?", choices: ["Manger ou boire exprès", "Dormir", "Se laver les mains", "Marcher"], answer: 0, explain: "Manger ou boire par oubli, en revanche, n'annule pas le jeûne." },
  { question: "Quand on jeûne, à quoi doit-on faire attention en plus de la nourriture ?", choices: ["À ses paroles et à son comportement", "À sa coiffure", "À la couleur de ses habits", "À rien d'autre"], answer: 0, explain: "On évite les mensonges, les gros mots et les disputes." },
  { question: "Si quelqu'un nous insulte pendant qu'on jeûne, que dit-on ?", choices: ["« Je jeûne »", "On l'insulte aussi", "On part en courant", "« Bon appétit »"], answer: 0, explain: "Le Prophète ﷺ a appris à dire : « Je suis quelqu'un qui jeûne. » (Boukhari, Mouslim)" },
  { question: "Comment s'appelle la prière de la nuit qu'on fait à la mosquée pendant le Ramadan ?", choices: ["Les Tarawih", "La prière de l'Aïd", "La prière du vendredi", "Le Fajr"], answer: 0, explain: "On la prie après la prière de l'Icha." },
  { question: "Quelle nuit du Ramadan est meilleure que mille mois ?", choices: ["Laylat al-Qadr", "La première nuit", "La nuit de l'Aïd", "La nuit du vendredi"], answer: 0, explain: "« La Nuit d'Al-Qadr est meilleure que mille mois. » (sourate Al-Qadr, verset 3)" },
  { question: "Combien de jours dure le mois de Ramadan ?", choices: ["29 ou 30 jours", "20 jours", "40 jours", "7 jours"], answer: 0, explain: "Comme tous les mois qui suivent la lune, il dure 29 ou 30 jours." },
  { question: "Que dit-on juste avant de manger l'iftar ?", choices: ["Bismillah", "Bonne nuit", "Au revoir", "Merci beaucoup"], answer: 0, explain: "Comme pour chaque repas, on commence au nom d'Allah." },
  { question: "Pendant le Ramadan, comment se comporte-t-on avec ceux qui ont peu ?", choices: ["On les aide et on partage", "On les ignore", "On se moque d'eux", "On attend qu'ils demandent"], answer: 0, explain: "Pendant le Ramadan, le Prophète ﷺ était encore plus généreux que d'habitude. (Boukhari)" },
  { question: "Comment s'appelle l'aumône qu'on donne avant la prière de l'Aïd ?", choices: ["La zakat al-fitr", "Le hajj", "La omra", "Le woudou"], answer: 0, explain: "Elle permet aux pauvres de fêter l'Aïd eux aussi." },
  { question: "Une personne malade qui ne peut pas jeûner, que fait-elle ?", choices: ["Elle rattrape les jours plus tard", "Elle jeûne quand même", "Elle ne rattrape jamais", "Elle jeûne le double"], answer: 0, explain: "« Allah veut pour vous la facilité, Il ne veut pas la difficulté pour vous. » (Al-Baqara, verset 185)" },
  { question: "Qu'est-ce qu'on essaie de lire beaucoup pendant le Ramadan ?", choices: ["Le Coran", "Des bandes dessinées", "Le journal", "Des magazines"], answer: 0, explain: "Chaque Ramadan, l'ange Jibril révisait le Coran avec le Prophète ﷺ. (Boukhari)" },
  { question: "Que veut dire « Ramadan Moubarak » ?", choices: ["Ramadan béni", "Bon appétit", "Bonne nuit", "À demain"], answer: 0, explain: "C'est une belle façon de se souhaiter un bon Ramadan." },
  { question: "Quel appel à la prière annonce la rupture du jeûne ?", choices: ["L'adhan du Maghrib", "L'adhan du Fajr", "L'adhan du Dhohr", "L'adhan de l'Asr"], answer: 0, explain: "Le Maghrib arrive au coucher du soleil : c'est l'heure de l'iftar." },
  { question: "Quel appel à la prière annonce qu'il faut arrêter de manger ?", choices: ["L'adhan du Fajr", "L'adhan du Maghrib", "L'adhan de l'Icha", "L'adhan de l'Asr"], answer: 0, explain: "Le jeûne commence à l'aube, au moment du Fajr." },
  { question: "Quand le soleil s'est couché, quand vaut-il mieux rompre le jeûne ?", choices: ["Tout de suite", "Une heure plus tard", "À minuit", "Le lendemain matin"], answer: 0, explain: "Le Prophète ﷺ a dit : « Les gens resteront dans le bien tant qu'ils se dépêcheront de rompre le jeûne. » (Boukhari, Mouslim)" },
  { question: "Que fait-on le jour de l'Aïd al-Fitr ?", choices: ["On prie la prière de l'Aïd et on rend visite à sa famille", "On jeûne", "On dort toute la journée", "On reste tout seul"], answer: 0, explain: "Il est interdit de jeûner le jour de l'Aïd : c'est un jour de fête. (Boukhari, Mouslim)" },
  { question: "Quel mois vient juste après le Ramadan ?", choices: ["Chawwal", "Cha'ban", "Rajab", "Mouharram"], answer: 0, explain: "Le premier jour de Chawwal, c'est l'Aïd al-Fitr." },
  { question: "Pourquoi les musulmans jeûnent-ils ?", choices: ["Pour obéir à Allah et devenir plus pieux", "Pour maigrir", "Parce qu'ils n'ont pas faim", "Pour gagner un concours"], answer: 0, explain: "« On vous a prescrit le jeûne […] ainsi atteindrez-vous la piété. » (Al-Baqara, verset 183)" },
  { question: "Pendant le Ramadan, les portes de quel endroit sont ouvertes ?", choices: ["Du Paradis", "Des écoles", "Des magasins", "Des stades"], answer: 0, explain: "« Quand arrive le Ramadan, les portes du Paradis sont ouvertes et les portes de l'Enfer sont fermées. » (Boukhari, Mouslim)" },
  { question: "Dans quelle ville le Prophète ﷺ a-t-il jeûné le Ramadan pour la première fois ?", choices: ["Médine", "La Mecque", "Jérusalem", "Le Caire"], answer: 0, explain: "Le jeûne est devenu obligatoire en l'an 2 de l'Hégire, après l'arrivée à Médine." },
  { question: "Quel ange est descendu avec le Coran ?", choices: ["Jibril", "Mikaïl", "Israfil", "Malik"], answer: 0, explain: "En français, on l'appelle aussi Gabriel." }
];

QUESTION_BANKS.ramadan_grands = [
  { question: "Dans quelle sourate Allah prescrit-il le jeûne du Ramadan ?", choices: ["Al-Baqara", "Al-Qadr", "Al-Fatiha", "Maryam"], answer: 0, explain: "« Ô les croyants ! On vous a prescrit le jeûne comme on l'a prescrit à ceux d'avant vous, ainsi atteindrez-vous la piété. » (verset 183)" },
  { question: "Quel est le seul mois cité par son nom dans le Coran ?", choices: ["Ramadan", "Mouharram", "Rajab", "Chawwal"], answer: 0, explain: "Il est cité au verset 185 de la sourate Al-Baqara." },
  { question: "Pendant quelle nuit le Coran est-il descendu ?", choices: ["Laylat al-Qadr", "La nuit de l'Isra", "La nuit de l'Aïd", "La nuit de l'Hégire"], answer: 0, explain: "« Nous l'avons certes fait descendre pendant la nuit d'Al-Qadr. » (sourate Al-Qadr, verset 1)" },
  { question: "Laylat al-Qadr est meilleure que…", choices: ["Mille mois", "Cent jours", "Dix ans", "Une semaine"], answer: 0, explain: "Mille mois, c'est plus de 83 ans ! (sourate Al-Qadr, verset 3)" },
  { question: "D'après le Prophète ﷺ, quand faut-il chercher Laylat al-Qadr ?", choices: ["Dans les nuits impaires des dix dernières nuits", "La première nuit du Ramadan", "Au milieu du mois", "Pendant le mois de Cha'ban"], answer: 0, explain: "« Cherchez-la dans les nuits impaires des dix dernières nuits du Ramadan. » (Boukhari)" },
  { question: "Quelle invocation le Prophète ﷺ a-t-il enseignée à Aïcha pour Laylat al-Qadr ?", choices: ["« Ô Allah, Tu pardonnes et Tu aimes le pardon, alors pardonne-moi »", "« Ô Allah, donne-moi beaucoup d'argent »", "« Ô Allah, fais que l'Aïd arrive vite »", "« Ô Allah, fais que je gagne le quiz »"], answer: 0, explain: "En arabe : « Allahoumma innaka 'afouwwoun touhibbou l-'afwa fa'fou 'anni. » (Tirmidhi)" },
  { question: "D'après la sourate Al-Qadr, qui descend pendant cette nuit ?", choices: ["Les anges et l'Esprit (Jibril)", "Les djinns", "Les oiseaux", "Les étoiles"], answer: 0, explain: "« Durant celle-ci descendent les Anges ainsi que l'Esprit, par permission de leur Seigneur. » (verset 4)" },
  { question: "Comment se termine la sourate Al-Qadr ?", choices: ["« Elle est paix jusqu'à l'apparition de l'aube »", "« Elle dure tout un mois »", "« Elle n'arrive qu'une fois par siècle »", "« Elle commence à midi »"], answer: 0, explain: "C'est le verset 5, le dernier de cette courte sourate." },
  { question: "Quel ange révisait le Coran avec le Prophète ﷺ chaque Ramadan ?", choices: ["Jibril", "Mikaïl", "Israfil", "Malik"], answer: 0, explain: "La dernière année de sa vie, ils l'ont révisé deux fois. (Boukhari)" },
  { question: "Quelle grande bataille a eu lieu pendant le Ramadan de l'an 2 de l'Hégire ?", choices: ["Badr", "Ouhoud", "Le Fossé (Khandaq)", "Hounayn"], answer: 0, explain: "Les musulmans, bien moins nombreux, ont été victorieux le 17 Ramadan." },
  { question: "Pendant quel mois le Prophète ﷺ est-il entré à La Mecque en l'an 8 de l'Hégire ?", choices: ["Ramadan", "Dhou al-Hijja", "Mouharram", "Rajab"], answer: 0, explain: "Il est entré presque sans combat et a pardonné aux habitants de La Mecque." },
  { question: "En quelle année de l'Hégire le jeûne du Ramadan est-il devenu obligatoire ?", choices: ["L'an 2", "L'an 5", "L'an 8", "L'an 10"], answer: 0, explain: "Le Prophète ﷺ a donc jeûné neuf Ramadans au cours de sa vie." },
  { question: "Comment s'appelle la porte du Paradis réservée à ceux qui jeûnent ?", choices: ["Ar-Rayyan", "As-Salam", "Al-Kawthar", "As-Sirat"], answer: 0, explain: "Le Prophète ﷺ a dit que seuls ceux qui jeûnent y entreront. (Boukhari, Mouslim)" },
  { question: "Comment s'appelle la retraite à la mosquée pendant les dix derniers jours du Ramadan ?", choices: ["L'i'tikaf", "Le tawaf", "La hijra", "Le hajj"], answer: 0, explain: "Le Prophète ﷺ la faisait chaque année pendant les dix derniers jours du Ramadan. (Boukhari, Mouslim)" },
  { question: "Quel compagnon aveugle faisait l'adhan de l'aube pendant le Ramadan ?", choices: ["Abdallah ibn Oumm Maktoum", "Bilal", "Abou Bakr", "Omar"], answer: 0, explain: "« Mangez et buvez jusqu'à ce qu'Ibn Oumm Maktoum fasse l'appel. » Bilal, lui, appelait pendant la nuit. (Boukhari)" },
  { question: "Une personne âgée qui ne peut plus du tout jeûner, que fait-elle ?", choices: ["Elle nourrit un pauvre pour chaque jour", "Elle jeûne quand même", "Elle ne fait rien du tout", "Elle jeûne l'année suivante"], answer: 0, explain: "C'est la fidya, citée dans la sourate Al-Baqara, verset 184." },
  { question: "Que peut faire un voyageur pendant le Ramadan ?", choices: ["Ne pas jeûner et rattraper ses jours plus tard", "Il doit toujours jeûner", "Il ne rattrape jamais", "Il jeûne deux fois plus"], answer: 0, explain: "« Quiconque est malade ou en voyage, alors qu'il jeûne un nombre égal d'autres jours. » (Al-Baqara, verset 185)" },
  { question: "Jusqu'à quand doit-on donner la zakat al-fitr ?", choices: ["Avant la prière de l'Aïd", "Un an après le Ramadan", "Seulement le premier jour du Ramadan", "Le jour d'Achoura"], answer: 0, explain: "Elle purifie celui qui a jeûné et nourrit les pauvres. (Abou Dawoud)" },
  { question: "À l'époque du Prophète ﷺ, sous quelle forme donnait-on la zakat al-fitr ?", choices: ["De la nourriture (dattes, orge…)", "De l'or", "Des vêtements", "Des chameaux"], answer: 0, explain: "Une mesure (un sa') pour chaque personne de la famille, petite ou grande. (Boukhari)" },
  { question: "Dans un hadith qudsi, que dit Allah à propos du jeûne ?", choices: ["« Il est pour Moi, et c'est Moi qui en donne la récompense »", "« Il ne compte pas »", "« Il est fait pour maigrir »", "« Il ne sert que pendant l'hiver »"], answer: 0, explain: "Toutes les bonnes actions sont récompensées, mais le jeûne a une récompense spéciale. (Boukhari, Mouslim)" },
  { question: "D'après le Prophète ﷺ, quelles sont les deux joies de celui qui jeûne ?", choices: ["Quand il rompt son jeûne et quand il rencontrera son Seigneur", "Quand il dort et quand il se réveille", "Quand il gagne et quand il voyage", "Quand il mange et quand il joue"], answer: 0, explain: "(Boukhari, Mouslim)" },
  { question: "Que gagne celui qui jeûne le Ramadan avec foi, en espérant la récompense d'Allah ?", choices: ["Ses péchés passés lui sont pardonnés", "Il devient riche", "Il n'a plus besoin de prier", "Il est dispensé du Hajj"], answer: 0, explain: "(Boukhari, Mouslim)" },
  { question: "Que recommande le Prophète ﷺ juste après le Ramadan ?", choices: ["Jeûner six jours du mois de Chawwal", "Jeûner tout le mois de Chawwal", "Ne plus jeûner de l'année", "Jeûner le jour de l'Aïd"], answer: 0, explain: "« C'est comme s'il avait jeûné toute l'année. » (Mouslim)" },
  { question: "Le verset « Mangez et buvez jusqu'à ce que se distingue le fil blanc du fil noir » parle…", choices: ["Du début du jeûne, à l'aube", "De l'heure de l'iftar", "Du pèlerinage", "De la prière du vendredi"], answer: 0, explain: "Le fil blanc, c'est la lumière de l'aube qui sépare la nuit du jour. (Al-Baqara, verset 187)" },
  { question: "D'après le Coran, jusqu'à quand jeûne-t-on ?", choices: ["Jusqu'à la nuit, au coucher du soleil", "Jusqu'à midi", "Jusqu'à l'Asr", "Jusqu'à minuit"], answer: 0, explain: "« Puis accomplissez le jeûne jusqu'à la nuit. » (Al-Baqara, verset 187)" },
  { question: "Quel mois vient juste avant le Ramadan ?", choices: ["Cha'ban", "Chawwal", "Rajab", "Safar"], answer: 0, explain: "Le Prophète ﷺ jeûnait beaucoup pendant le mois de Cha'ban. (Boukhari, Mouslim)" },
  { question: "D'une année à l'autre, le Ramadan commence environ…", choices: ["11 jours plus tôt", "Un mois plus tard", "2 jours plus tard", "À la même date"], answer: 0, explain: "L'année lunaire compte environ 354 jours, soit à peu près 11 de moins que l'année solaire." },
  { question: "Que dit le Prophète ﷺ de celui qui jeûne mais continue à mentir ?", choices: ["« Allah n'a pas besoin qu'il délaisse sa nourriture et sa boisson »", "« Son jeûne compte double »", "« Son jeûne est parfait »", "« Il doit jeûner deux jours »"], answer: 0, explain: "Le jeûne, c'est aussi retenir sa langue. (Boukhari)" },
  { question: "Comment dit-on « le jeûne » en arabe ?", choices: ["As-siyam (ou as-sawm)", "As-salat", "Az-zakat", "Al-hajj"], answer: 0, explain: "C'est le mot utilisé dans le verset 183 de la sourate Al-Baqara." },
  { question: "Quand est-il recommandé de prendre le suhour ?", choices: ["Peu de temps avant l'aube", "À minuit", "Juste après l'iftar", "À midi"], answer: 0, explain: "Le Prophète ﷺ prenait le suhour peu de temps avant la prière du Fajr. (Boukhari, Mouslim)" },
  { question: "Pendant le Ramadan, le Prophète ﷺ était plus généreux que…", choices: ["Le vent qui apporte la pluie", "Un roi", "Un marchand", "Une montagne"], answer: 0, explain: "Ibn Abbas a raconté qu'il donnait sans compter, surtout quand Jibril venait le voir. (Boukhari)" },
  { question: "Que proclame-t-on la nuit et le matin de l'Aïd ?", choices: ["Le takbir : « Allahou akbar »", "« Bonne année »", "Le nom de son équipe", "Rien du tout"], answer: 0, explain: "« Et que vous proclamiez la grandeur d'Allah pour vous avoir guidés. » (Al-Baqara, verset 185)" }
];

QUESTION_BANKS.ramadan_vf = [
  { question: "Le Ramadan est le 9e mois du calendrier musulman.", answer: true, explain: "Il vient entre Cha'ban et Chawwal." },
  { question: "Le Ramadan commence à la même date chaque année.", answer: false, explain: "Il arrive environ 11 jours plus tôt chaque année, car il suit la lune." },
  { question: "Si on boit par oubli, le jeûne est annulé.", answer: false, explain: "On continue son jeûne : « C'est Allah qui l'a nourri et abreuvé. » (Boukhari, Mouslim)" },
  { question: "Le Coran a commencé à être révélé pendant le Ramadan.", answer: true, explain: "Al-Baqara, verset 185." },
  { question: "Il faut attendre la nuit noire pour rompre le jeûne.", answer: false, explain: "On rompt le jeûne dès le coucher du soleil, sans tarder." },
  { question: "On peut jeûner le jour de l'Aïd al-Fitr.", answer: false, explain: "C'est interdit : le jour de l'Aïd est un jour de fête. (Boukhari, Mouslim)" },
  { question: "Laylat al-Qadr est meilleure que mille mois.", answer: true, explain: "Sourate Al-Qadr, verset 3." },
  { question: "Un malade peut ne pas jeûner et rattraper ses jours plus tard.", answer: true, explain: "Al-Baqara, verset 184 : Allah veut la facilité pour nous." },
  { question: "La bataille de Badr a eu lieu pendant le Ramadan.", answer: true, explain: "Le 17 Ramadan de l'an 2 de l'Hégire." },
  { question: "Pendant le jeûne, les mensonges et les gros mots, ça ne compte pas.", answer: false, explain: "Le jeûne, c'est aussi surveiller sa langue et son comportement. (Boukhari)" },
  { question: "Ar-Rayyan est une porte du Paradis pour ceux qui jeûnent.", answer: true, explain: "(Boukhari, Mouslim)" },
  { question: "Le jeûne n'a jamais été prescrit aux peuples d'avant.", answer: false, explain: "« On vous a prescrit le jeûne comme on l'a prescrit à ceux d'avant vous. » (Al-Baqara, verset 183)" },
  { question: "La zakat al-fitr se donne après la prière de l'Aïd.", answer: false, explain: "Elle se donne avant la prière de l'Aïd." },
  { question: "Le Ramadan dure toujours 30 jours.", answer: false, explain: "Il dure 29 ou 30 jours, selon la lune." },
  { question: "Le Prophète ﷺ aimait rompre son jeûne avec des dattes.", answer: true, explain: "Sinon, il prenait quelques gorgées d'eau. (Abou Dawoud, Tirmidhi)" },
  { question: "Le mois de Ramadan est cité par son nom dans le Coran.", answer: true, explain: "C'est même le seul mois cité par son nom (Al-Baqara, verset 185)." },
  { question: "L'i'tikaf est une retraite à la mosquée pour adorer Allah.", answer: true, explain: "Le Prophète ﷺ la faisait pendant les dix derniers jours du Ramadan." },
  { question: "Pendant le Ramadan, il n'y a pas de prière la nuit.", answer: false, explain: "On prie les Tarawih : « Celui qui prie les nuits du Ramadan avec foi… ses péchés passés lui sont pardonnés. » (Boukhari, Mouslim)" },
  { question: "Le mois qui vient après le Ramadan s'appelle Cha'ban.", answer: false, explain: "C'est Chawwal. Cha'ban vient juste avant le Ramadan." },
  { question: "Il est recommandé de jeûner six jours du mois de Chawwal.", answer: true, explain: "« C'est comme s'il avait jeûné toute l'année. » (Mouslim)" },
  { question: "Auprès d'Allah, l'odeur de la bouche de celui qui jeûne est meilleure que le musc.", answer: true, explain: "(Boukhari, Mouslim)" },
  { question: "Le suhour est un repas inutile : mieux vaut ne pas le prendre.", answer: false, explain: "« Prenez le suhour, car il y a une bénédiction dans le suhour. » (Boukhari, Mouslim)" },
  { question: "Pendant le Ramadan, les portes de l'Enfer sont fermées.", answer: true, explain: "Et les portes du Paradis sont ouvertes. (Boukhari, Mouslim)" },
  { question: "Laylat al-Qadr se cherche surtout pendant les dix premières nuits du Ramadan.", answer: false, explain: "On la cherche pendant les dix dernières nuits, surtout les nuits impaires. (Boukhari)" }
];

QUESTION_BANKS.ramadan_qsj = [
  { clues: ["Mon arbre est cité plusieurs fois dans le Coran.", "Je suis un fruit très sucré qu'on peut garder longtemps.", "Le Prophète ﷺ rompait souvent son jeûne avec moi."],
    choices: ["La datte", "L'olive", "La figue", "Le raisin"], answer: 0, explain: "On peut la manger fraîche ou sèche." },
  { clues: ["Je suis un repas.", "Le Prophète ﷺ a dit qu'il y a une bénédiction en moi.", "On me prend avant l'aube, avant de commencer à jeûner."],
    choices: ["Le suhour", "L'iftar", "Le déjeuner", "Le goûter"], answer: 0, explain: "(Boukhari, Mouslim)" },
  { clues: ["Je suis cachée parmi les dix dernières nuits du Ramadan.", "Les anges descendent sur terre pendant moi.", "Je suis meilleure que mille mois."],
    choices: ["Laylat al-Qadr", "La nuit de l'Aïd", "La nuit de l'Isra", "La première nuit du Ramadan"], answer: 0, explain: "Une sourate entière porte mon nom : Al-Qadr." },
  { clues: ["On me cherche dans le ciel à la fin du mois de Cha'ban.", "Je suis très fin et je n'apparais que peu de temps après le coucher du soleil.", "Quand on me voit, le mois de Ramadan commence."],
    choices: ["Le croissant de lune", "Le soleil", "L'étoile polaire", "La pleine lune"], answer: 0, explain: "En arabe, on l'appelle le hilal." },
  { clues: ["Je suis une aumône obligatoire.", "On me donne pour chaque personne de la famille, même pour les bébés.", "On doit me donner avant la prière de l'Aïd."],
    choices: ["La zakat al-fitr", "La fidya", "Le waqf", "La zakat sur l'or"], answer: 0, explain: "Grâce à moi, les pauvres peuvent fêter l'Aïd eux aussi." },
  { clues: ["J'ai été révélé petit à petit, pendant 23 ans.", "J'ai commencé à descendre pendant le mois de Ramadan.", "Je contiens 114 sourates."],
    choices: ["Le Coran", "La Torah", "L'Évangile", "Les Psaumes"], answer: 0, explain: "Al-Baqara, verset 185." },
  { clues: ["Je suis un lieu, entre La Mecque et Médine, où il y avait des puits.", "Les musulmans n'étaient qu'environ 313 face à une armée bien plus grande.", "Je suis la première grande bataille de l'islam, un 17 Ramadan."],
    choices: ["Badr", "Ouhoud", "Le Fossé (Khandaq)", "Hounayn"], answer: 0, explain: "C'était en l'an 2 de l'Hégire." },
  { clues: ["Ce jour-là, il est interdit de jeûner.", "On me célèbre le premier jour du mois de Chawwal.", "Je suis la fête de la fin du Ramadan."],
    choices: ["L'Aïd al-Fitr", "L'Aïd al-Adha", "Achoura", "Le vendredi"], answer: 0, explain: "On commence la journée par la prière de l'Aïd." },
  { clues: ["Je suis une prière qui n'est pas obligatoire, mais très recommandée.", "On me prie la nuit, après la prière de l'Icha.", "Pendant le Ramadan, les mosquées se remplissent pour moi."],
    choices: ["Les Tarawih", "Le Fajr", "La prière de l'Aïd", "Le Dhohr"], answer: 0, explain: "« Celui qui prie les nuits du Ramadan avec foi… » (Boukhari, Mouslim)" },
  { clues: ["Je suis une porte.", "Je me trouve au Paradis.", "Seuls ceux qui jeûnent passeront par moi."],
    choices: ["Ar-Rayyan", "As-Salam", "Al-Kawthar", "As-Sirat"], answer: 0, explain: "(Boukhari, Mouslim)" },
  { clues: ["On aime me partager avec sa famille et ses voisins.", "Il ne faut pas me retarder quand le soleil est couché.", "Je suis le repas qui rompt le jeûne."],
    choices: ["L'iftar", "Le suhour", "Le petit-déjeuner", "Le goûter"], answer: 0, explain: "Celui qui offre l'iftar à quelqu'un qui jeûne reçoit la même récompense que lui. (Tirmidhi)" },
  { clues: ["Je suis un mois de l'année musulmane.", "Il est recommandé de jeûner six jours pendant moi.", "Je viens juste après le Ramadan et je commence par l'Aïd."],
    choices: ["Chawwal", "Cha'ban", "Rajab", "Mouharram"], answer: 0, explain: "Je suis le 10e mois du calendrier musulman." },
  { clues: ["J'étais un compagnon du Prophète ﷺ, et j'étais aveugle.", "La sourate 'Abasa (« Il s'est renfrogné ») parle de moi.", "Pendant le Ramadan, mon appel à la prière annonçait l'aube."],
    choices: ["Abdallah ibn Oumm Maktoum", "Bilal", "Abou Hourayra", "Anas"], answer: 0, explain: "« Mangez et buvez jusqu'à ce qu'Ibn Oumm Maktoum fasse l'appel. » (Boukhari)" },
  { clues: ["Je dure souvent dix jours.", "Le Prophète ﷺ me faisait chaque année à la fin du Ramadan.", "Je suis une retraite à la mosquée pour adorer Allah."],
    choices: ["L'i'tikaf", "Le hajj", "La hijra", "Le tawaf"], answer: 0, explain: "(Boukhari, Mouslim)" }
];
