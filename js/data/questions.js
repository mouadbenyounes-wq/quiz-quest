// Banque de questions, organisée par matière.
// Pour ajouter une question : ajoute un objet { question, choices: [4 réponses], answer: index de la bonne réponse (0 à 3) }
// Pour ajouter une matière : crée une nouvelle clé ici, puis utilise-la comme "subject" d'un ennemi dans enemies.js

const SUBJECT_LABELS = {
  maths: 'Mathématiques',
  francais: 'Français',
  sciences: 'Sciences',
  histoire: 'Histoire',
  culture: 'Culture générale',
  prophetes: 'Histoire des prophètes'
};

const QUESTION_BANKS = {
  maths: [
    { question: "Combien font 7 x 8 ?", choices: ["54", "56", "58", "64"], answer: 1 },
    { question: "Quel est le résultat de 15 + 27 ?", choices: ["32", "42", "52", "37"], answer: 1 },
    { question: "Quelle est l'aire d'un carré de côté 5 cm ?", choices: ["10 cm²", "20 cm²", "25 cm²", "15 cm²"], answer: 2 },
    { question: "Combien y a-t-il de degrés dans un triangle ?", choices: ["90°", "180°", "270°", "360°"], answer: 1 },
    { question: "Quel est le résultat de 100 ÷ 4 ?", choices: ["20", "25", "30", "40"], answer: 1 },
    { question: "Quelle fraction est équivalente à 1/2 ?", choices: ["2/4", "3/5", "1/3", "2/3"], answer: 0 },
    { question: "Quel est le carré de 9 ?", choices: ["81", "72", "90", "99"], answer: 0 },
    { question: "Combien font -5 + 8 ?", choices: ["-13", "3", "13", "-3"], answer: 1 },
    { question: "Quel est le périmètre d'un rectangle de 4 cm sur 6 cm ?", choices: ["10 cm", "20 cm", "24 cm", "14 cm"], answer: 1 },
    { question: "Quel de ces nombres est premier ?", choices: ["15", "21", "17", "27"], answer: 2 }
  ],
  francais: [
    { question: "Quel est le pluriel de \"cheval\" ?", choices: ["chevals", "chevaux", "chevaus", "chevales"], answer: 1 },
    { question: "Quel est l'antonyme de \"rapide\" ?", choices: ["lent", "vif", "agile", "prompt"], answer: 0 },
    { question: "Dans la phrase \"Le chat dort\", quel est le verbe ?", choices: ["Le", "chat", "dort", "aucun"], answer: 2 },
    { question: "Quel est le féminin de \"acteur\" ?", choices: ["actrice", "acteure", "actoresse", "actrisse"], answer: 0 },
    { question: "Complète : \"Je ___ au marché.\"", choices: ["vais", "vas", "va", "allons"], answer: 0 },
    { question: "Quel mot est un adjectif ?", choices: ["rapidement", "beauté", "joli", "courir"], answer: 2 },
    { question: "Quel est le synonyme de \"content\" ?", choices: ["triste", "heureux", "fatigué", "énervé"], answer: 1 },
    { question: "\"Ils ___ mangé.\" Complète avec le bon auxiliaire.", choices: ["ont", "sont", "avons", "êtes"], answer: 0 },
    { question: "Quel signe termine une phrase interrogative ?", choices: [".", ",", "!", "?"], answer: 3 },
    { question: "Quel est le contraire de \"monter\" ?", choices: ["descendre", "grimper", "sauter", "tomber"], answer: 0 }
  ],
  sciences: [
    { question: "Quel gaz devons-nous respirer pour vivre ?", choices: ["Oxygène", "Azote", "CO2", "Hydrogène"], answer: 0 },
    { question: "Combien de planètes compte notre système solaire ?", choices: ["7", "8", "9", "10"], answer: 1 },
    { question: "Quel est l'état de l'eau à 0°C ?", choices: ["Liquide", "Solide", "Gazeux", "Plasma"], answer: 1 },
    { question: "Quel organe pompe le sang dans le corps ?", choices: ["Poumon", "Foie", "Cœur", "Rein"], answer: 2 },
    { question: "Quelle est la formule chimique de l'eau ?", choices: ["CO2", "H2O", "O2", "NaCl"], answer: 1 },
    { question: "Que produit la photosynthèse chez les plantes ?", choices: ["Eau", "Oxygène", "Azote", "Sel"], answer: 1 },
    { question: "Quelle force nous maintient au sol ?", choices: ["Le magnétisme", "La gravité", "L'électricité", "Le vent"], answer: 1 },
    { question: "Combien d'os compte environ le corps humain adulte ?", choices: ["106", "206", "306", "406"], answer: 1 },
    { question: "Quel est le plus grand organe du corps humain ?", choices: ["Le cœur", "Le foie", "La peau", "Le cerveau"], answer: 2 },
    { question: "Quelle planète est la plus proche du Soleil ?", choices: ["Vénus", "Mars", "Mercure", "Terre"], answer: 2 }
  ],
  histoire: [
    { question: "En quelle année a eu lieu la Révolution française ?", choices: ["1789", "1815", "1848", "1914"], answer: 0 },
    { question: "Qui était empereur des Français en 1804 ?", choices: ["Louis XIV", "Napoléon Bonaparte", "Charlemagne", "Robespierre"], answer: 1 },
    { question: "En quelle année s'est terminée la Seconde Guerre mondiale ?", choices: ["1918", "1939", "1945", "1950"], answer: 2 },
    { question: "Quel roi est célèbre pour le château de Versailles ?", choices: ["Louis XIV", "Louis XVI", "François Ier", "Henri IV"], answer: 0 },
    { question: "Qu'est-ce que la Préhistoire ?", choices: ["La période avant l'écriture", "La période romaine", "La période médiévale", "La période moderne"], answer: 0 },
    { question: "Qui a atteint l'Amérique en 1492 ?", choices: ["Vasco de Gama", "Christophe Colomb", "Magellan", "Marco Polo"], answer: 1 },
    { question: "Quel mur est tombé en 1989 ?", choices: ["Le mur de Chine", "Le mur de Berlin", "Le mur d'Hadrien", "Le mur des Lamentations"], answer: 1 },
    { question: "Quelle civilisation a construit les pyramides de Gizeh ?", choices: ["Les Romains", "Les Grecs", "Les Égyptiens", "Les Mayas"], answer: 2 },
    { question: "Quel événement a débuté en 1914 ?", choices: ["La Révolution française", "La Première Guerre mondiale", "La Seconde Guerre mondiale", "La guerre froide"], answer: 1 },
    { question: "Qui était Jeanne d'Arc ?", choices: ["Une reine", "Une héroïne française", "Une peintre", "Une scientifique"], answer: 1 }
  ],
  culture: [
    { question: "Quelle est la capitale de la France ?", choices: ["Lyon", "Marseille", "Paris", "Nice"], answer: 2 },
    { question: "Combien de continents y a-t-il sur Terre ?", choices: ["5", "6", "7", "8"], answer: 2 },
    { question: "Quelle langue a le plus de locuteurs natifs au monde ?", choices: ["Anglais", "Mandarin", "Espagnol", "Français"], answer: 1 },
    { question: "Quel est le plus long fleuve du monde ?", choices: ["L'Amazone", "Le Nil", "Le Mississippi", "Le Yangtsé"], answer: 1 },
    { question: "Combien de joueurs par équipe sur un terrain de football ?", choices: ["9", "10", "11", "12"], answer: 2 },
    { question: "Quel est le symbole chimique de l'or ?", choices: ["Ag", "Au", "Fe", "Pb"], answer: 1 },
    { question: "Quelle mer borde la ville de Marseille ?", choices: ["L'océan Atlantique", "La mer Méditerranée", "La mer du Nord", "La mer Noire"], answer: 1 },
    { question: "Combien de couleurs compte traditionnellement l'arc-en-ciel ?", choices: ["5", "6", "7", "8"], answer: 2 },
    { question: "Quel est le plus grand océan du monde ?", choices: ["Atlantique", "Indien", "Arctique", "Pacifique"], answer: 3 },
    { question: "Quelle monnaie est utilisée en France ?", choices: ["Le franc", "L'euro", "Le dollar", "La livre"], answer: 1 }
  ],
  prophetes: [
    { question: "Combien de prophètes sont cités nommément dans le Coran ?", choices: ["25", "15", "30", "40"], answer: 0 },
    { question: "Quel prophète a construit une grande arche pour échapper au déluge ?", choices: ["Ibrahim", "Nouh", "Moussa", "Youssouf"], answer: 1 },
    { question: "Quel prophète a été jeté dans un puits par ses frères ?", choices: ["Youssouf", "Ismaël", "Ayyoub", "Younous"], answer: 0 },
    { question: "Quel prophète a reçu la Torah (Tawrat) ?", choices: ["Moussa", "Aïssa", "Dawoud", "Mohammed ﷺ"], answer: 0 },
    { question: "Quel prophète a reçu l'Évangile (Injil) ?", choices: ["Moussa", "Aïssa", "Dawoud", "Souleiman"], answer: 1 },
    { question: "Quel prophète a reçu le Zabour (les Psaumes) ?", choices: ["Souleiman", "Dawoud", "Moussa", "Ibrahim"], answer: 1 },
    { question: "Quel est le dernier prophète en Islam, le \"sceau des prophètes\" ?", choices: ["Moussa", "Aïssa", "Mohammed ﷺ", "Ibrahim"], answer: 2 },
    { question: "Quel prophète est resté avalé par une grande baleine avant d'être sauvé ?", choices: ["Younous", "Ayyoub", "Ismaël", "Ishaq"], answer: 0 },
    { question: "Quel est le premier prophète et premier être humain selon l'Islam ?", choices: ["Nouh", "Adam", "Ibrahim", "Idriss"], answer: 1 },
    { question: "Avec quel fils le prophète Ibrahim a-t-il construit la Kaaba ?", choices: ["Ishaq", "Ismaël", "Yaqoub", "Youssouf"], answer: 1 }
  ]
};

// ---------- Questions sur la religion (mode équipe contre équipe) ----------
// Deux niveaux pour que tout le monde puisse participer :
// - religion_petits : 7-10 ans, notions de base
// - religion_grands : 11-15 ans, un peu plus d'histoire et de détails
// "explain" (facultatif) est affiché après la réponse pour apprendre ensemble.

SUBJECT_LABELS.religion_petits = 'Religion — Petits (7-10 ans)';
SUBJECT_LABELS.religion_grands = 'Religion — Grands (11-15 ans)';

QUESTION_BANKS.religion_petits = [
  { question: "Combien y a-t-il de piliers de l'islam ?", choices: ["3", "5", "7", "10"], answer: 1 },
  { question: "Combien de prières obligatoires fait-on chaque jour ?", choices: ["2", "3", "5", "7"], answer: 2 },
  { question: "Quel est le livre saint des musulmans ?", choices: ["Le Coran", "Le dictionnaire", "Un livre de contes", "Un atlas"], answer: 0 },
  { question: "Pendant quel mois les musulmans jeûnent-ils ?", choices: ["Chawwal", "Ramadan", "Rajab", "Mouharram"], answer: 1 },
  { question: "Que dit-on avant de commencer à manger ?", choices: ["Bismillah", "Au revoir", "Amine", "Bonne nuit"], answer: 0, explain: "Bismillah veut dire « Au nom d'Allah »." },
  { question: "Que dit-on pour remercier Allah ?", choices: ["Inchallah", "Alhamdoulillah", "Bismillah", "Salam"], answer: 1, explain: "Alhamdoulillah veut dire « Louange à Allah »." },
  { question: "Vers quelle ville se tourne-t-on pour prier ?", choices: ["Médine", "Le Caire", "La Mecque", "Jérusalem"], answer: 2 },
  { question: "Comment s'appelle la fête à la fin du Ramadan ?", choices: ["Aïd al-Fitr", "Aïd al-Adha", "Achoura", "Le Mawlid"], answer: 0 },
  { question: "Quel prophète a construit une grande arche ?", choices: ["Moussa", "Nouh", "Youssouf", "Issa"], answer: 1 },
  { question: "Qui est le premier être humain et le premier prophète ?", choices: ["Ibrahim", "Nouh", "Adam", "Idriss"], answer: 2 },
  { question: "Comment s'appelle l'endroit où les musulmans prient ensemble ?", choices: ["L'école", "La mosquée", "La bibliothèque", "Le marché"], answer: 1 },
  { question: "Comment s'appelle l'appel à la prière ?", choices: ["L'adhan", "La zakat", "Le hajj", "La sadaqa"], answer: 0 },
  { question: "Que fait-on avant la prière pour se purifier ?", choices: ["On mange", "Les ablutions (woudou)", "On court", "On dort"], answer: 1 },
  { question: "Quel prophète a été avalé par une baleine ?", choices: ["Younous", "Ayyoub", "Salih", "Houd"], answer: 0 },
  { question: "Comment s'appelle la première sourate du Coran ?", choices: ["An-Nas", "Al-Ikhlas", "Al-Fatiha", "Al-Baqara"], answer: 2 },
  { question: "Que dit-on quand on rencontre un musulman ?", choices: ["As-salamou alaykoum", "Bon appétit", "Bismillah", "Alhamdoulillah"], answer: 0 },
  { question: "Que répond-on à « As-salamou alaykoum » ?", choices: ["Merci", "Wa alaykoum as-salam", "Bismillah", "Au revoir"], answer: 1 },
  { question: "Qui est le dernier prophète ?", choices: ["Issa", "Moussa", "Ibrahim", "Mohammed ﷺ"], answer: 3 },
  { question: "Comment s'appelle la prière de l'aube ?", choices: ["Al-Fajr", "Al-Asr", "Al-Maghrib", "Al-Icha"], answer: 0 },
  { question: "Dans quelle ville est né le Prophète Mohammed ﷺ ?", choices: ["Médine", "La Mecque", "Damas", "Bagdad"], answer: 1 },
  { question: "Comment s'appelle le pèlerinage à La Mecque ?", choices: ["Le Hajj", "Le Ramadan", "L'Aïd", "La Zakat"], answer: 0 },
  { question: "Comment l'islam nous demande-t-il de traiter nos parents ?", choices: ["Les ignorer", "Être bon et respectueux avec eux", "Leur crier dessus", "Ne jamais les aider"], answer: 1 },
  { question: "Quel prophète a été jeté dans un puits par ses frères ?", choices: ["Youssouf", "Yaqoub", "Ismaïl", "Loût"], answer: 0 },
  { question: "Qui est la mère du prophète Issa (Jésus) ?", choices: ["Khadija", "Aïcha", "Maryam", "Fatima"], answer: 2, explain: "Une sourate entière du Coran porte son nom : la sourate Maryam." },
  { question: "Quel prophète a reçu la Torah ?", choices: ["Moussa", "Dawoud", "Issa", "Nouh"], answer: 0 },
  { question: "Quelle fête rappelle le sacrifice du prophète Ibrahim ?", choices: ["Aïd al-Fitr", "Aïd al-Adha", "Le Nouvel An", "Achoura"], answer: 1 },
  { question: "Combien de rak'at compte la prière du Fajr ?", choices: ["2", "3", "4", "5"], answer: 0 },
  { question: "Que dit-on quand on veut faire quelque chose plus tard ?", choices: ["Alhamdoulillah", "Inchallah", "Bismillah", "Salam"], answer: 1, explain: "Inchallah veut dire « Si Allah le veut »." },
  { question: "Quand on aide quelqu'un ou qu'on partage, c'est…", choices: ["Une bonne action", "Une bêtise", "Interdit", "Inutile"], answer: 0 },
  { question: "Avec quelle main mange-t-on selon la sunna ?", choices: ["La main gauche", "La main droite", "Les deux pieds", "Peu importe"], answer: 1 }
];

QUESTION_BANKS.religion_grands = [
  { question: "Combien de sourates contient le Coran ?", choices: ["99", "100", "114", "120"], answer: 2 },
  { question: "Quel ange a transmis le Coran au Prophète ﷺ ?", choices: ["Mikaïl", "Jibril", "Israfil", "Malik"], answer: 1 },
  { question: "Dans quelle grotte le Prophète ﷺ a-t-il reçu la première révélation ?", choices: ["La grotte de Thawr", "La grotte de Hira", "La grotte d'Ouhoud", "La grotte des Gens de la Caverne"], answer: 1 },
  { question: "Quel est le premier mot révélé du Coran ?", choices: ["Qoul (Dis)", "Iqra (Lis)", "Bismillah", "Alhamdoulillah"], answer: 1 },
  { question: "Quelle est la plus longue sourate du Coran ?", choices: ["Al-Fatiha", "Al-Baqara", "Al-Kahf", "Yasin"], answer: 1 },
  { question: "Comment s'appelle l'émigration du Prophète ﷺ de La Mecque à Médine ?", choices: ["L'Hégire", "Le Hajj", "L'Isra", "La Omra"], answer: 0, explain: "Le calendrier musulman commence avec l'Hégire." },
  { question: "Combien de rak'at compte la prière du Maghrib ?", choices: ["2", "3", "4", "5"], answer: 1 },
  { question: "Combien de rak'at compte la prière du Dhohr ?", choices: ["2", "3", "4", "6"], answer: 2 },
  { question: "Combien y a-t-il de piliers de la foi (arkan al-iman) ?", choices: ["4", "5", "6", "7"], answer: 2, explain: "Croire en Allah, Ses anges, Ses livres, Ses messagers, le Jour dernier et le destin." },
  { question: "Comment s'appelle l'aumône obligatoire, un des piliers de l'islam ?", choices: ["La sadaqa", "La zakat", "Le waqf", "La fidya"], answer: 1 },
  { question: "Quelle nuit est « meilleure que mille mois » ?", choices: ["La nuit du Destin (Laylat al-Qadr)", "La nuit de l'Aïd", "La nuit d'Achoura", "La première nuit de l'année"], answer: 0 },
  { question: "Quel prophète a reçu le Zabour (les Psaumes) ?", choices: ["Souleiman", "Dawoud", "Moussa", "Zakariya"], answer: 1 },
  { question: "Avec quel fils le prophète Ibrahim a-t-il construit la Kaaba ?", choices: ["Ishaq", "Ismaïl", "Yaqoub", "Youssouf"], answer: 1 },
  { question: "Qui est la première épouse du Prophète ﷺ ?", choices: ["Aïcha", "Khadija", "Hafsa", "Sawda"], answer: 1 },
  { question: "Qui est le premier calife après le Prophète ﷺ ?", choices: ["Omar", "Othman", "Ali", "Abou Bakr"], answer: 3 },
  { question: "Combien de prophètes sont cités par leur nom dans le Coran ?", choices: ["15", "25", "40", "100"], answer: 1 },
  { question: "Quelle sourate ne commence pas par « Bismillah » ?", choices: ["At-Tawba", "Al-Fatiha", "Yasin", "Al-Mulk"], answer: 0 },
  { question: "Quel prophète est connu pour sa grande patience face à la maladie ?", choices: ["Ayyoub", "Younous", "Loût", "Houd"], answer: 0 },
  { question: "Quel prophète comprenait le langage des animaux, comme celui des fourmis ?", choices: ["Dawoud", "Souleiman", "Salih", "Chouaïb"], answer: 1 },
  { question: "Quelle est la dernière sourate du Coran ?", choices: ["Al-Falaq", "An-Nas", "Al-Ikhlas", "Al-Kawthar"], answer: 1 },
  { question: "Quelle sourate équivaut au tiers du Coran ?", choices: ["Al-Ikhlas", "Al-Kawthar", "Al-Asr", "An-Nasr"], answer: 0 },
  { question: "Dans quelle ville le Prophète ﷺ est-il enterré ?", choices: ["La Mecque", "Médine", "Jérusalem", "Taïf"], answer: 1 },
  { question: "Quel compagnon appelait à la prière au temps du Prophète ﷺ ?", choices: ["Bilal", "Omar", "Khalid", "Salman"], answer: 0 },
  { question: "Pendant quel mois a lieu le Hajj ?", choices: ["Ramadan", "Mouharram", "Dhoul-Hijja", "Rajab"], answer: 2 },
  { question: "Combien de tours fait-on autour de la Kaaba pendant le tawaf ?", choices: ["3", "5", "7", "10"], answer: 2 },
  { question: "Quel prophète est surnommé « Khalil Allah » (l'ami intime d'Allah) ?", choices: ["Ibrahim", "Moussa", "Nouh", "Issa"], answer: 0 },
  { question: "Comment s'appelle le voyage nocturne du Prophète ﷺ de La Mecque à Jérusalem ?", choices: ["L'Hégire", "Al-Isra", "Le Hajj", "La Omra"], answer: 1 },
  { question: "Quelle mosquée de Jérusalem est le troisième lieu saint de l'islam ?", choices: ["Al-Aqsa", "Al-Azhar", "La mosquée de Qouba", "La mosquée des Omeyyades"], answer: 0 },
  { question: "Pendant combien d'années environ le Coran a-t-il été révélé ?", choices: ["3 ans", "10 ans", "23 ans", "40 ans"], answer: 2 },
  { question: "Quel est le premier pilier de l'islam ?", choices: ["La prière", "Le jeûne", "L'attestation de foi (chahada)", "Le pèlerinage"], answer: 2 }
];
