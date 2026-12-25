// Niveau « Ramadan difficile » : pour ceux qui connaissent déjà bien le Ramadan.
//
// Mêmes règles que js/data/ramadan.js : uniquement le Coran (traduction de
// Muhammad Hamidullah) et des hadiths authentiques ou jugés bons, rien sur les
// points où les savants divergent, et jamais un prophète à la première personne.
// Ces questions ne servent que dans ce niveau. Chaque hadith cité a été relu dans
// son recueil ; le numéro est en commentaire (B = Boukhari, M = Mouslim, T = Tirmidhi,
// AD = Abou Dawoud).

QUESTION_BANKS.ramadan_dur = [
  // --- Le Coran ---
  { question: "Quels versets de la sourate Al-Baqara parlent du jeûne du Ramadan ?", choices: ["Les versets 183 à 187", "Les versets 1 à 5", "Les versets 255 à 257", "Les versets 285 et 286"], answer: 0, explain: "Le verset 255 est Ayat al-Koursi, et les versets 285 et 286 terminent la sourate." },
  { question: "Au milieu des versets sur le jeûne, de quoi parle le verset 186 d'Al-Baqara ?", choices: ["De l'invocation", "De l'héritage", "Du pèlerinage", "Du commerce"], answer: 0, explain: "« Je suis tout proche : Je réponds à l'appel de celui qui Me prie quand il Me prie. » (Al-Baqara, verset 186)" },
  { lien: "discernement", question: "Complète le verset 185 d'Al-Baqara : « …comme guide pour les gens, et preuves claires de la bonne direction et… »", choices: ["« du discernement »", "« de la patience »", "« de la victoire »", "« du pardon »"], answer: 0, explain: "En arabe : al-Fourqan. C'est aussi un des noms du Coran." },
  { question: "À part Al-Qadr, quelle sourate dit que le Coran est descendu « en une nuit bénie » ?", choices: ["Ad-Dukhan", "Ya-Sin", "Al-Mulk", "Al-Kahf"], answer: 0, explain: "« Nous l'avons fait descendre en une nuit bénie. » (Ad-Dukhan, verset 3)" },
  { lien: "alaq", question: "Dans le Coran, quelle sourate vient juste avant la sourate Al-Qadr ?", choices: ["Al-'Alaq", "Al-Bayyina", "Az-Zalzala", "Al-'Asr"], answer: 0, explain: "Al-'Alaq est la 96e sourate, Al-Qadr la 97e. Les premiers versets révélés sont dans Al-'Alaq." },
  { lien: "alaq", question: "Quel est le tout premier mot du Coran révélé au Prophète ﷺ ?", choices: ["« Lis » (Iqra')", "« Prie » (Salli)", "« Dis » (Qoul)", "« Jeûne » (Soum)"], answer: 0, explain: "« Lis, au nom de ton Seigneur qui a créé. » (Al-'Alaq, verset 1)" }, // B 3
  { question: "Laylat al-Qadr est meilleure que mille mois. Mille mois, cela fait environ…", choices: ["83 ans", "63 ans", "100 ans", "120 ans"], answer: 0, explain: "1000 divisé par 12, cela fait 83 ans et 4 mois : plus qu'une longue vie !" },
  { question: "Dans le Coran, qui a fait le vœu de jeûner en ne parlant à personne ?", choices: ["Maryam", "Assia", "Hajar", "Balqis"], answer: 0, explain: "« J'ai voué un jeûne au Tout Miséricordieux : je ne parlerai donc aujourd'hui à aucun être humain. » (Maryam, verset 26)" },
  { lien: "discernement", question: "Comment le Coran appelle-t-il le jour de la bataille de Badr ?", choices: ["Le jour du Discernement", "Le jour de la Patience", "Le jour du Triomphe", "Le jour du Rassemblement"], answer: 0, explain: "« Le jour du Discernement : le jour où les deux groupes s'étaient rencontrés. » (Al-Anfal, verset 41)" },
  { question: "Quel compagnon a mis un fil blanc et un fil noir sous son oreiller pour savoir quand arrêter de manger ?", choices: ["'Adi ibn Hatim", "Bilal ibn Rabah", "Salman al-Farissi", "Abou Dharr"], answer: 0, explain: "Le Prophète ﷺ lui a expliqué que ces fils sont la noirceur de la nuit et la blancheur de l'aube. (Boukhari, Mouslim)" }, // B 1916

  // --- Le jeûne et ses mérites ---
  { question: "À quoi le Prophète ﷺ a-t-il comparé le jeûne ?", choices: ["À un bouclier", "À une épée", "À une échelle", "À une montagne"], answer: 0, explain: "« Le jeûne est un bouclier » : il protège des péchés. (Boukhari, Mouslim)" }, // B 1894
  { question: "D'après un hadith, qu'est-ce qui distingue notre jeûne de celui des gens du Livre ?", choices: ["Le repas du suhour", "Les dattes de l'iftar", "La prière du Maghrib", "Le nombre de jours"], answer: 0, explain: "Les gens du Livre sont les juifs et les chrétiens. (Mouslim)" }, // M 1096
  { lien: "zayd", question: "Entre la fin du suhour du Prophète ﷺ et la prière de l'aube, il y avait le temps de réciter…", choices: ["Une cinquantaine de versets", "Trois versets", "La moitié du Coran", "Toute la sourate Al-Baqara"], answer: 0, explain: "C'est le compagnon Zayd ibn Thabit qui l'a raconté. (Boukhari, Mouslim)" }, // B 1921
  { question: "Quand le Ramadan arrive, que deviennent les démons ?", choices: ["Ils sont enchaînés", "Ils sont pardonnés", "Ils se mettent à jeûner", "Ils s'endorment"], answer: 0, explain: "Les portes du Paradis sont ouvertes, celles de l'Enfer sont fermées et les démons sont enchaînés. (Boukhari, Mouslim)" }, // B 1899
  { lien: "omra", question: "D'après le Prophète ﷺ, une omra faite pendant le Ramadan équivaut, en récompense, à…", choices: ["Un hajj", "Dix prières", "Un mois de jeûne", "Une zakat"], answer: 0, explain: "Elle en a la récompense, mais elle ne remplace pas le hajj obligatoire. (Boukhari, Mouslim)" }, // B 1782
  { question: "Comment appelle-t-on le fait de jeûner plusieurs jours de suite sans rien manger la nuit ?", choices: ["Al-wisal", "Al-i'tikaf", "At-tahajjoud", "Al-ihram"], answer: 0, explain: "Le Prophète ﷺ l'a interdit à ses compagnons. (Boukhari, Mouslim)" }, // B 1965
  { question: "Complète l'invocation de l'iftar : « La soif est partie, les veines sont abreuvées et… »", choices: ["« la récompense est assurée, si Allah le veut »", "« la nuit est tombée, louange à Allah »", "« le repas est prêt, au nom d'Allah »", "« le mois est fini, si Allah le veut »"], answer: 0, explain: "Le Prophète ﷺ la disait quand il rompait son jeûne. (Abou Dawoud)" }, // AD 2357
  { question: "Que gagne celui qui offre l'iftar à une personne qui jeûne ?", choices: ["La même récompense que celui qui jeûne", "La moitié de sa récompense", "Un jour de jeûne en moins", "La récompense d'un hajj"], answer: 0, explain: "Et la récompense de celui qui jeûne n'est pas diminuée. (Tirmidhi)" }, // T 807
  { question: "En voyage pendant le Ramadan, comment se comportaient les compagnons entre eux ?", choices: ["Ceux qui jeûnaient et ceux qui ne jeûnaient pas ne se critiquaient pas", "Tous étaient obligés de jeûner", "Tous étaient obligés de manger", "Ceux qui jeûnaient voyageaient à part"], answer: 0, explain: "C'est Anas qui l'a raconté. (Boukhari, Mouslim)" }, // B 1947
  { lien: "chaban", question: "Quand Aïcha avait des jours de Ramadan à rattraper, dans quel mois le faisait-elle ?", choices: ["Cha'ban", "Mouharram", "Safar", "Dhou al-Hijja"], answer: 0, explain: "C'est le dernier mois avant le Ramadan suivant. (Boukhari, Mouslim)" }, // B 1950

  // --- Les nuits du Ramadan ---
  { question: "Pourquoi le Prophète ﷺ a-t-il cessé de sortir diriger la prière des nuits du Ramadan à la mosquée ?", choices: ["Il craignait qu'elle devienne obligatoire", "La mosquée était trop petite", "Personne ne venait", "Il partait en voyage"], answer: 0, explain: "Il y avait de plus en plus de monde, et il ne voulait pas que cela devienne trop lourd pour nous. (Boukhari, Mouslim)" }, // B 1129
  { lien: "omar", question: "Quel calife a rassemblé les gens derrière un seul imam pour prier les nuits du Ramadan ?", choices: ["Omar ibn al-Khattab", "Abou Bakr", "Othman ibn 'Affan", "Ali ibn Abi Talib"], answer: 0, explain: "Il avait vu les gens prier seuls ou par petits groupes dans la mosquée. (Boukhari)" }, // B 2010
  { lien: "omar", question: "Omar a choisi un récitateur pour diriger cette prière de la nuit. Lequel ?", choices: ["Oubayy ibn Ka'b", "Khalid ibn al-Walid", "Abou Hourayra", "Mouss'ab ibn 'Oumayr"], answer: 0, explain: "C'était un des compagnons qui connaissaient le mieux le Coran. (Boukhari)" }, // B 2010
  { question: "Que gagne celui qui prie la nuit avec l'imam jusqu'à ce que l'imam ait terminé ?", choices: ["La récompense d'une nuit entière de prière", "La récompense d'un an de jeûne", "La récompense d'une omra", "La récompense d'un mois de zakat"], answer: 0, explain: "Il vaut donc mieux ne pas partir avant la fin ! (Tirmidhi)" }, // T 806
  { question: "Que faisait le Prophète ﷺ avec sa famille pendant les dix dernières nuits du Ramadan ?", choices: ["Il la réveillait pour prier", "Il partait en voyage avec elle", "Il la laissait dormir", "Il préparait les habits de l'Aïd"], answer: 0, explain: "Il passait lui-même ces nuits en adoration. (Boukhari, Mouslim)" }, // B 2024
  { lien: "nuits", question: "Le Prophète ﷺ sortait annoncer la date de Laylat al-Qadr. Pourquoi cette connaissance a-t-elle été retirée ?", choices: ["Deux hommes se disputaient", "Il faisait trop sombre", "Personne n'écoutait", "La lune était cachée"], answer: 0, explain: "« C'est peut-être un bien pour vous » : on la cherche ainsi pendant plusieurs nuits. (Boukhari)" }, // B 2023
  { question: "D'après un hadith, comment est le soleil le matin qui suit Laylat al-Qadr ?", choices: ["Il se lève sans rayons", "Il se lève à l'ouest", "Il est caché par la lune", "Il se lève plus tôt"], answer: 0, explain: "C'est le signe rapporté par Oubayy ibn Ka'b. (Mouslim)" }, // M 762
  { question: "Combien de jours a duré l'i'tikaf du Prophète ﷺ l'année de sa mort ?", choices: ["Vingt jours", "Dix jours", "Trois jours", "Trente jours"], answer: 0, explain: "Les autres années, il durait dix jours. (Boukhari)" }, // B 2044

  // --- L'Aïd et la zakat al-fitr ---
  { question: "D'après un hadith, de quoi la zakat al-fitr purifie-t-elle celui qui a jeûné ?", choices: ["Des paroles inutiles et grossières", "De la fatigue", "De ses dettes", "De la maladie"], answer: 0, explain: "Elle sert aussi à nourrir les pauvres. (Abou Dawoud)" }, // AD 1609
  { question: "Que faisait le Prophète ﷺ avant de sortir prier l'Aïd al-Fitr ?", choices: ["Il mangeait des dattes en nombre impair", "Il jeûnait jusqu'à midi", "Il sacrifiait un mouton", "Il faisait un long discours"], answer: 0, explain: "Le nombre impair, c'est par exemple 3, 5 ou 7. (Boukhari)" }, // B 953
  { question: "Le jour de l'Aïd, comment le Prophète ﷺ rentrait-il de la prière ?", choices: ["Par un autre chemin qu'à l'aller", "Par le même chemin, en courant", "Seulement à la tombée de la nuit", "Toujours à dos de chameau"], answer: 0, explain: "C'est Jabir qui l'a raconté. (Boukhari)" }, // B 986

  // --- Les autres jeûnes et l'histoire ---
  { lien: "achoura", question: "Avant que le Ramadan soit obligatoire, quel jour le Prophète ﷺ avait-il ordonné de jeûner ?", choices: ["Le jour d'Achoura", "Le jour d'Arafat", "Le premier jour de Rajab", "Le vendredi"], answer: 0, explain: "Quand le Ramadan est devenu obligatoire, ce jeûne est devenu facultatif. (Boukhari, Mouslim)" }, // B 2001
  { lien: "enfants", question: "Comment les compagnons aidaient-ils leurs enfants à patienter pendant le jeûne d'Achoura ?", choices: ["Ils leur donnaient des jouets en laine", "Ils leur donnaient du miel", "Ils les laissaient dormir", "Ils leur donnaient des pièces d'or"], answer: 0, explain: "Quand un enfant pleurait de faim, on lui donnait un jouet jusqu'à l'heure de l'iftar. (Boukhari, Mouslim)" }, // B 1960
  { question: "Quel prophète jeûnait un jour sur deux ?", choices: ["Dawoud", "Nouh", "Youssouf", "Ibrahim"], answer: 0, explain: "Le Prophète ﷺ l'a présenté comme le meilleur des jeûnes facultatifs. (Boukhari, Mouslim)" }, // B 1976, 1977
  { question: "Pourquoi le Prophète ﷺ jeûnait-il le lundi ?", choices: ["C'est le jour où il est né et où il a reçu la révélation", "C'est le jour de la bataille de Badr", "C'est le premier jour du Ramadan", "C'est le jour de l'arrivée à Médine"], answer: 0, explain: "C'est ce qu'il a répondu quand on lui a posé la question. (Mouslim)" }, // M 1162
  { question: "Quels sont les « jours blancs », où il est recommandé de jeûner chaque mois ?", choices: ["Les 13e, 14e et 15e jours du mois lunaire", "Les trois premiers jours du mois", "Les trois derniers jours du mois", "Tous les vendredis du mois"], answer: 0, explain: "Ces nuits-là, la pleine lune éclaire le ciel. (Tirmidhi)" }, // T 761
  { question: "Combien d'idoles entouraient la Kaaba quand le Prophète ﷺ est entré à La Mecque pendant le Ramadan de l'an 8 ?", choices: ["360", "7", "40", "1000"], answer: 0, explain: "Il les frappait avec un bâton en disant : « La vérité est venue. » (Boukhari, Mouslim)" }, // B 4287
  { lien: "zayd", question: "Quel compagnon Abou Bakr a-t-il chargé de rassembler le Coran par écrit ?", choices: ["Zayd ibn Thabit", "Abou Hourayra", "Bilal ibn Rabah", "Anas ibn Malik"], answer: 0, explain: "C'était après la bataille de Yamama, où beaucoup de récitateurs étaient morts. (Boukhari)" } // B 4986
];

QUESTION_BANKS.ramadan_dur_vf = [
  { question: "Le mot « Ramadan » n'est cité qu'une seule fois dans le Coran.", answer: true, explain: "Dans la sourate Al-Baqara, verset 185." },
  { question: "Dans la sourate Al-Qadr, l'expression « la nuit d'Al-Qadr » revient trois fois.", answer: true, explain: "Dans les versets 1, 2 et 3." },
  { question: "La sourate Al-Qadr compte sept versets.", answer: false, explain: "Elle en compte cinq. C'est Al-Fatiha qui en a sept." },
  { question: "Le verset qui prescrit le jeûne commence par « Ô les croyants ! ».", answer: true, explain: "Al-Baqara, verset 183." },
  { question: "Il est recommandé de jeûner un ou deux jours juste avant le Ramadan, pour être sûr de ne pas le manquer.", answer: false, explain: "Le Prophète ﷺ l'a interdit, sauf à celui qui a l'habitude de jeûner ces jours-là. (Boukhari, Mouslim)" }, // B 1914
  { lien: "omra", question: "Une omra faite pendant le Ramadan dispense du hajj obligatoire.", answer: false, explain: "Elle en a la récompense, mais le hajj reste à faire. (Boukhari, Mouslim)" }, // B 1782
  { question: "Quand ceux qui jeûnaient seront entrés au Paradis par Ar-Rayyan, cette porte sera refermée.", answer: true, explain: "Personne d'autre n'entrera par cette porte. (Boukhari, Mouslim)" }, // B 1896
  { question: "L'année de sa mort, le Prophète ﷺ a révisé le Coran deux fois avec Jibril.", answer: true, explain: "Les autres années, c'était une seule fois. (Boukhari)" }, // B 4998
  { question: "Le Prophète ﷺ jeûnait aussi le mois de Rajab en entier chaque année.", answer: false, explain: "Aïcha ne l'a jamais vu jeûner un mois entier, sauf le Ramadan. (Boukhari, Mouslim)" }, // B 1969
  { question: "En route vers La Mecque, l'année de la conquête, le Prophète ﷺ a rompu son jeûne pendant le voyage.", answer: true, explain: "Il a rompu son jeûne à Al-Kadid, et les gens l'ont rompu avec lui. (Boukhari, Mouslim)" }, // B 1944
  { question: "On fait l'adhan avant la prière de l'Aïd.", answer: false, explain: "La prière de l'Aïd se fait sans adhan ni iqama. (Mouslim)" }, // M 885, 886
  { question: "Le jour de l'Aïd, le sermon vient après la prière.", answer: true, explain: "C'est l'inverse du vendredi, où le sermon vient avant. (Boukhari, Mouslim)" }, // M 885
  { question: "Il est interdit de jeûner le jour de l'Aïd al-Adha.", answer: true, explain: "Comme le jour de l'Aïd al-Fitr. (Boukhari, Mouslim)" }, // B 1990
  { question: "Le Prophète ﷺ a encouragé 'Abdallah ibn 'Amr à jeûner tous les jours de l'année.", answer: false, explain: "Il lui a dit de jeûner certains jours et pas d'autres : « Ton corps a un droit sur toi. » (Boukhari, Mouslim)" }, // B 1977
  { question: "Pendant son hajj, le Prophète ﷺ a jeûné le jour d'Arafat.", answer: false, explain: "Il a bu du lait devant les gens, sur sa monture. (Boukhari, Mouslim)" }, // B 1988
  { question: "Le Prophète ﷺ a dit que les jours de Tachriq, juste après l'Aïd al-Adha, sont des jours pour manger et boire.", answer: true, explain: "Ce sont les 11e, 12e et 13e jours de Dhou al-Hijja. (Mouslim)" }, // M 1141
  { lien: "enfants", question: "Les compagnons ne faisaient jamais jeûner les enfants, même un seul jour.", answer: false, explain: "Ils les entraînaient à jeûner le jour d'Achoura, avec des jouets pour patienter. (Boukhari, Mouslim)" }, // B 1960
  { lien: "nuits", question: "Le Prophète ﷺ a dit de chercher Laylat al-Qadr, entre autres, la 25e, la 27e et la 29e nuit.", answer: true, explain: "Ce sont trois des nuits impaires des dix dernières. (Boukhari)" } // B 2023
];

QUESTION_BANKS.ramadan_dur_qsj = [
  { lien: "omar", clues: ["Je suis un compagnon de Médine, connu pour ma récitation du Coran.", "Allah a ordonné au Prophète ﷺ de me réciter la sourate Al-Bayyina, et j'en ai pleuré.", "Omar m'a choisi pour diriger la prière des nuits du Ramadan."],
    choices: ["Oubayy ibn Ka'b", "Zayd ibn Thabit", "Abdallah ibn Mas'oud", "Mou'adh ibn Jabal"], answer: 0, explain: "(Boukhari)" }, // B 4959, 2010
  { lien: "zayd", clues: ["Je suis un jeune compagnon de Médine.", "J'ai pris le suhour avec le Prophète ﷺ et je l'ai raconté à Anas.", "Abou Bakr m'a chargé de rassembler le Coran."],
    choices: ["Zayd ibn Thabit", "Oubayy ibn Ka'b", "Abdallah ibn 'Abbas", "Salman al-Farissi"], answer: 0, explain: "J'écrivais déjà la révélation du vivant du Prophète ﷺ. (Boukhari)" }, // B 1921, 4986
  { lien: "alaq", clues: ["Je suis une sourate de 19 versets.", "Mon nom veut dire « l'adhérence ».", "Mes premiers versets sont les premiers révélés du Coran."],
    choices: ["Al-'Alaq", "Al-Qadr", "Al-Fatiha", "Al-Mouddaththir"], answer: 0, explain: "« Lis, au nom de ton Seigneur qui a créé. » (Al-'Alaq, verset 1)" },
  { clues: ["Je me trouve dans une montagne, près de La Mecque.", "Le Prophète ﷺ venait chez moi pour adorer Allah, loin du bruit.", "Jibril y est venu avec les premiers versets du Coran."],
    choices: ["La grotte de Hira", "La grotte de Thawr", "Le mont Ouhoud", "Le mont Arafat"], answer: 0, explain: "La grotte de Thawr, elle, a servi de cachette pendant l'Hégire. (Boukhari)" }, // B 3
  { clues: ["Je suis citée dans la sourate Al-Baqara, au verset 184.", "Je consiste à nourrir un pauvre.", "Je remplace le jeûne pour celui qui ne pourra plus jamais jeûner."],
    choices: ["La fidya", "La zakat al-fitr", "La dot", "Le butin"], answer: 0, explain: "On nourrit un pauvre pour chaque jour non jeûné." },
  { lien: "achoura", clues: ["Je suis le dixième jour d'un mois.", "Moussa a jeûné ce jour-là, car Allah l'avait sauvé avec son peuple.", "On me jeûnait avant que le Ramadan soit obligatoire."],
    choices: ["Achoura", "Le jour d'Arafat", "L'Aïd al-Adha", "Le jour de Badr"], answer: 0, explain: "C'est le 10 Mouharram. (Boukhari, Mouslim)" }, // B 2001, 2004
  { clues: ["Je suis une mesure, comme un petit récipient.", "Je contiens quatre moudd, c'est-à-dire quatre doubles poignées.", "On me remplit de dattes ou d'orge pour la zakat al-fitr."],
    choices: ["Le sa'", "Le dirham", "Le dinar", "Le qintar"], answer: 0, explain: "On donne un sa' pour chaque personne de la famille. (Boukhari, Mouslim)" }, // B 1503
  { lien: "chaban", clues: ["Je suis un mois de l'année musulmane.", "Après le Ramadan, c'est pendant moi que le Prophète ﷺ jeûnait le plus.", "Je viens juste après Rajab."],
    choices: ["Cha'ban", "Chawwal", "Mouharram", "Dhou al-Hijja"], answer: 0, explain: "Je suis le 8e mois, juste avant le Ramadan. (Boukhari, Mouslim)" }, // B 1969
  { clues: ["Je suis le neuvième jour d'un mois.", "Me jeûner efface les péchés de deux années, si on n'est pas en pèlerinage.", "Ce jour-là, les pèlerins se rassemblent sur une grande plaine."],
    choices: ["Le jour d'Arafat", "Achoura", "L'Aïd al-Fitr", "Le premier jour du Ramadan"], answer: 0, explain: "C'est le 9 Dhou al-Hijja. (Mouslim)" }, // M 1162
  { clues: ["Je suis une sourate très courte.", "Mon dernier mot parle de l'aube.", "Je raconte la descente des anges pendant une nuit bénie."],
    choices: ["Al-Qadr", "Al-Falaq", "Al-Fajr", "Ad-Douha"], answer: 0, explain: "« Elle est paix jusqu'à l'apparition de l'aube. » (Al-Qadr, verset 5)" }
];
