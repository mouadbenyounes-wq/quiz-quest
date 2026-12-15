// Banques de questions intégrées au jeu. Tu peux aussi ajouter tes propres
// questions directement dans le jeu (menu → « Mes questions ») : elles sont
// gardées dans le navigateur et s'ajoutent à celles-ci.
//
// Format d'une question à choix :
//   { question: "…", choices: ["A", "B", "C", "D"], answer: 1, explain: "facultatif" }
// "answer" est l'index (0 à 3) de la bonne réponse dans "choices".

const QUESTION_BANKS = {};

// ---------- Questions à 4 choix ----------
// Deux niveaux pour que tout le monde puisse participer :
// - petits : 7-10 ans, notions de base
// - grands : 11-15 ans, un peu plus d'histoire et de détails
// "explain" (facultatif) est affiché après la réponse pour apprendre ensemble.

QUESTION_BANKS.petits = [
  { question: "Combien y a-t-il de piliers de l'islam ?", choices: ["3", "5", "7", "10"], answer: 1, explain: "La chahada, la prière, la zakat, le jeûne du Ramadan et le Hajj." },
  { question: "Combien de prières obligatoires fait-on chaque jour ?", choices: ["2", "3", "5", "7"], answer: 2, explain: "Fajr, Dhohr, Asr, Maghrib et Icha." },
  { question: "Quel est le livre saint des musulmans ?", choices: ["Le Coran", "La Torah", "L'Évangile", "Les Psaumes"], answer: 0, explain: "Il a été révélé en arabe au Prophète Mohammed ﷺ." },
  { question: "Pendant quel mois les musulmans jeûnent-ils ?", choices: ["Chawwal", "Ramadan", "Rajab", "Mouharram"], answer: 1, explain: "C'est le neuvième mois du calendrier musulman." },
  { question: "Que dit-on avant de commencer à manger ?", choices: ["Bismillah", "Alhamdoulillah", "Amine", "Inchallah"], answer: 0, explain: "Bismillah veut dire « Au nom d'Allah »." },
  { question: "Que dit-on pour remercier Allah ?", choices: ["Inchallah", "Alhamdoulillah", "Bismillah", "Salam"], answer: 1, explain: "Alhamdoulillah veut dire « Louange à Allah »." },
  { question: "Vers quelle ville se tourne-t-on pour prier ?", choices: ["Médine", "Le Caire", "La Mecque", "Jérusalem"], answer: 2, explain: "On se tourne vers la Kaaba, qui se trouve à La Mecque." },
  { question: "Comment s'appelle la fête à la fin du Ramadan ?", choices: ["Aïd al-Fitr", "Aïd al-Adha", "Achoura", "Le Mawlid"], answer: 0, explain: "C'est la fête de la rupture du jeûne." },
  { question: "Quel prophète a construit une grande arche ?", choices: ["Moussa", "Nouh", "Youssouf", "Issa"], answer: 1, explain: "Allah lui a ordonné de la construire avant le déluge." },
  { question: "Qui est le premier être humain et le premier prophète ?", choices: ["Ibrahim", "Nouh", "Adam", "Idriss"], answer: 2, explain: "Allah l'a créé à partir d'argile." },
  { question: "Comment s'appelle l'endroit où les musulmans prient ensemble ?", choices: ["L'école", "La mosquée", "La bibliothèque", "Le marché"], answer: 1, explain: "En arabe, on dit « masjid » : le lieu où l'on se prosterne." },
  { question: "Comment s'appelle l'appel à la prière ?", choices: ["L'adhan", "La zakat", "Le hajj", "La sadaqa"], answer: 0, explain: "La personne qui fait l'appel s'appelle le muezzin." },
  { question: "Que fait-on avant la prière pour se purifier ?", choices: ["Le jeûne", "Les ablutions (woudou)", "Le tawaf", "La zakat"], answer: 1, explain: "On se lave notamment le visage, les bras et les pieds." },
  { question: "Quel prophète a été avalé par un grand poisson (une baleine) ?", choices: ["Younous", "Ayyoub", "Salih", "Houd"], answer: 0, explain: "Dans l'obscurité, il a invoqué Allah, et Allah l'a sauvé." },
  { question: "Comment s'appelle la première sourate du Coran ?", choices: ["An-Nas", "Al-Ikhlas", "Al-Fatiha", "Al-Baqara"], answer: 2, explain: "Son nom veut dire « L'Ouverture »." },
  { question: "Que dit-on quand on rencontre un musulman ?", choices: ["As-salamou alaykoum", "Bon appétit", "Bismillah", "Alhamdoulillah"], answer: 0, explain: "Cela veut dire « Que la paix soit sur vous »." },
  { question: "Que répond-on à « As-salamou alaykoum » ?", choices: ["Merci", "Wa alaykoum as-salam", "Bismillah", "Au revoir"], answer: 1, explain: "Cela veut dire « Et que la paix soit sur vous »." },
  { question: "Qui est le dernier prophète ?", choices: ["Issa", "Moussa", "Ibrahim", "Mohammed ﷺ"], answer: 3, explain: "Le Coran l'appelle le « sceau des prophètes »." },
  { question: "Comment s'appelle la prière de l'aube ?", choices: ["Al-Fajr", "Al-Asr", "Al-Maghrib", "Al-Icha"], answer: 0, explain: "On la fait avant le lever du soleil." },
  { question: "Dans quelle ville est né le Prophète Mohammed ﷺ ?", choices: ["Médine", "La Mecque", "Damas", "Bagdad"], answer: 1, explain: "Plus tard, il a émigré à Médine : c'est l'Hégire." },
  { question: "Comment s'appelle le pèlerinage à La Mecque ?", choices: ["Le Hajj", "Le Ramadan", "L'Aïd", "La Zakat"], answer: 0, explain: "On le fait au moins une fois dans sa vie, si on en a les moyens." },
  { question: "Comment l'islam nous demande-t-il de traiter nos parents ?", choices: ["Les aider seulement le vendredi", "Être bon et respectueux avec eux", "Être gentil seulement pour avoir un cadeau", "Attendre d'être grand pour les aider"], answer: 1, explain: "Le Coran nous demande d'être bons envers nos parents." },
  { question: "Quel prophète a été jeté dans un puits par ses frères ?", choices: ["Youssouf", "Yaqoub", "Ismaïl", "Loût"], answer: 0, explain: "Plus tard, il leur a pardonné." },
  { question: "Qui est la mère du prophète Issa (Jésus) ?", choices: ["Khadija", "Aïcha", "Maryam", "Fatima"], answer: 2, explain: "Une sourate entière du Coran porte son nom : la sourate Maryam." },
  { question: "Quel prophète a reçu la Torah ?", choices: ["Moussa", "Dawoud", "Issa", "Nouh"], answer: 0, explain: "C'est le prophète le plus souvent cité dans le Coran." },
  { question: "Quelle fête rappelle le sacrifice du prophète Ibrahim ?", choices: ["Aïd al-Fitr", "Aïd al-Adha", "Le Nouvel An", "Achoura"], answer: 1, explain: "On l'appelle aussi la grande fête. Elle a lieu au moment du Hajj." },
  { question: "Combien de rak'at obligatoires compte la prière du Fajr ?", choices: ["2", "3", "4", "5"], answer: 0, explain: "C'est la plus courte des cinq prières obligatoires." },
  { question: "Que dit-on quand on veut faire quelque chose plus tard ?", choices: ["Alhamdoulillah", "Inchallah", "Bismillah", "Salam"], answer: 1, explain: "Inchallah veut dire « Si Allah le veut »." },
  { question: "Quand on aide quelqu'un ou qu'on partage, c'est…", choices: ["Une bonne action (sadaqa)", "Une prière", "Un jeûne", "Un pèlerinage"], answer: 0, explain: "Même un sourire est une sadaqa." },
  { question: "Avec quelle main mange-t-on selon la sunna ?", choices: ["La main gauche", "La main droite", "Toujours les deux mains", "Peu importe"], answer: 1, explain: "On dit Bismillah, puis on mange de la main droite." }
];

QUESTION_BANKS.grands = [
  { question: "Combien de sourates contient le Coran ?", choices: ["99", "100", "114", "120"], answer: 2, explain: "La plus courte est Al-Kawthar, avec 3 versets." },
  { question: "Quel ange a transmis le Coran au Prophète ﷺ ?", choices: ["Mikaïl", "Jibril", "Israfil", "Malik"], answer: 1, explain: "En français, on l'appelle aussi Gabriel." },
  { question: "Dans quelle grotte le Prophète ﷺ a-t-il reçu la première révélation ?", choices: ["La grotte de Thawr", "La grotte de Hira", "La grotte d'Ouhoud", "La grotte des Gens de la Caverne"], answer: 1, explain: "Elle se trouve dans une montagne près de La Mecque." },
  { question: "Quel est le premier mot révélé du Coran ?", choices: ["Qoul (Dis)", "Iqra (Lis)", "Bismillah", "Alhamdoulillah"], answer: 1, explain: "C'est le début de la sourate Al-Alaq." },
  { question: "Quelle est la plus longue sourate du Coran ?", choices: ["Al-Fatiha", "Al-Baqara", "Al-Kahf", "Yasin"], answer: 1, explain: "Elle contient 286 versets." },
  { question: "Comment s'appelle l'émigration du Prophète ﷺ de La Mecque à Médine ?", choices: ["L'Hégire", "Le Hajj", "L'Isra", "La Omra"], answer: 0, explain: "Le calendrier musulman commence avec l'Hégire." },
  { question: "Combien de rak'at obligatoires compte la prière du Maghrib ?", choices: ["2", "3", "4", "5"], answer: 1, explain: "On la fait juste après le coucher du soleil." },
  { question: "Combien de rak'at obligatoires compte la prière du Dhohr ?", choices: ["2", "3", "4", "6"], answer: 2, explain: "Asr et Icha en comptent 4 aussi." },
  { question: "Combien y a-t-il de piliers de la foi (arkan al-iman) ?", choices: ["4", "5", "6", "7"], answer: 2, explain: "Croire en Allah, Ses anges, Ses livres, Ses messagers, le Jour dernier et le destin." },
  { question: "Comment s'appelle l'aumône obligatoire, un des piliers de l'islam ?", choices: ["La sadaqa", "La zakat", "Le waqf", "La fidya"], answer: 1, explain: "La sadaqa, elle, est un don libre." },
  { question: "Quelle nuit est « meilleure que mille mois » ?", choices: ["La nuit du Destin (Laylat al-Qadr)", "La nuit de l'Aïd", "La nuit d'Achoura", "La première nuit de l'année"], answer: 0, explain: "On la cherche dans les dix dernières nuits du Ramadan." },
  { question: "Quel prophète a reçu le Zabour (les Psaumes) ?", choices: ["Souleiman", "Dawoud", "Moussa", "Zakariya"], answer: 1, explain: "Il était aussi roi, et le père du prophète Souleiman." },
  { question: "Avec quel fils le prophète Ibrahim a-t-il construit la Kaaba ?", choices: ["Ishaq", "Ismaïl", "Yaqoub", "Youssouf"], answer: 1, explain: "Ils en ont élevé les murs ensemble." },
  { question: "Qui est la première épouse du Prophète ﷺ ?", choices: ["Aïcha", "Khadija", "Hafsa", "Sawda"], answer: 1, explain: "Elle a été la première personne à croire en son message." },
  { question: "Qui est devenu le premier calife après la mort du Prophète ﷺ ?", choices: ["Omar", "Othman", "Ali", "Abou Bakr"], answer: 3, explain: "Après lui, il y a eu Omar, Othman, puis Ali." },
  { question: "Combien de prophètes sont cités par leur nom dans le Coran ?", choices: ["15", "25", "40", "100"], answer: 1, explain: "Il y en a eu d'autres, dont le Coran ne donne pas les noms." },
  { question: "Quelle sourate ne commence pas par « Bismillah » ?", choices: ["At-Tawba", "Al-Fatiha", "Yasin", "Al-Mulk"], answer: 0, explain: "C'est la sourate numéro 9." },
  { question: "Quel prophète est connu pour sa grande patience face à la maladie ?", choices: ["Ayyoub", "Younous", "Loût", "Houd"], answer: 0, explain: "Il a invoqué Allah, et Allah l'a guéri." },
  { question: "Quel prophète comprenait le langage des oiseaux et a entendu parler une fourmi ?", choices: ["Dawoud", "Souleiman", "Salih", "Chouaïb"], answer: 1, explain: "Cette histoire est dans la sourate An-Naml (Les Fourmis)." },
  { question: "Quelle est la dernière sourate du Coran ?", choices: ["Al-Falaq", "An-Nas", "Al-Ikhlas", "Al-Kawthar"], answer: 1, explain: "C'est la sourate numéro 114. Son nom veut dire « Les Hommes »." },
  { question: "Quelle sourate équivaut au tiers du Coran ?", choices: ["Al-Ikhlas", "Al-Kawthar", "Al-Asr", "An-Nasr"], answer: 0, explain: "Elle a 4 versets et parle de l'unicité d'Allah." },
  { question: "Dans quelle ville le Prophète ﷺ est-il enterré ?", choices: ["La Mecque", "Médine", "Jérusalem", "Taïf"], answer: 1, explain: "Sa tombe se trouve dans la Mosquée du Prophète ﷺ." },
  { question: "Quel compagnon appelait à la prière au temps du Prophète ﷺ ?", choices: ["Bilal", "Omar", "Khalid", "Salman"], answer: 0, explain: "Il a été le premier muezzin de l'islam." },
  { question: "Pendant quel mois a lieu le Hajj ?", choices: ["Ramadan", "Mouharram", "Dhoul-Hijja", "Rajab"], answer: 2, explain: "C'est le douzième et dernier mois du calendrier musulman." },
  { question: "Combien de tours fait-on autour de la Kaaba pendant le tawaf ?", choices: ["3", "5", "7", "10"], answer: 2, explain: "Chaque tour commence au niveau de la Pierre noire." },
  { question: "Quel prophète est surnommé « Khalil Allah » (l'ami intime d'Allah) ?", choices: ["Ibrahim", "Moussa", "Nouh", "Issa"], answer: 0, explain: "Ce surnom vient du Coran, dans la sourate An-Nisa." },
  { question: "Comment s'appelle le voyage nocturne du Prophète ﷺ de La Mecque à Jérusalem ?", choices: ["L'Hégire", "Al-Isra", "Le Hajj", "La Omra"], answer: 1, explain: "Son ascension au ciel s'appelle Al-Mi'raj." },
  { question: "Quelle mosquée de Jérusalem est le troisième lieu saint de l'islam ?", choices: ["Al-Aqsa", "Al-Azhar", "La mosquée de Qouba", "La mosquée des Omeyyades"], answer: 0, explain: "Les deux premiers sont les mosquées de La Mecque et de Médine." },
  { question: "Pendant combien d'années environ le Coran a-t-il été révélé ?", choices: ["3 ans", "10 ans", "23 ans", "40 ans"], answer: 2, explain: "Environ 13 ans à La Mecque, puis 10 ans à Médine." },
  { question: "Quel est le premier pilier de l'islam ?", choices: ["La prière", "Le jeûne", "L'attestation de foi (chahada)", "Le pèlerinage"], answer: 2, explain: "On atteste qu'il n'y a de dieu qu'Allah et que Mohammed ﷺ est Son messager." }
];


// ---------- Manche « Vrai ou Faux » ----------
// Format : { question: "affirmation", answer: true | false, explain: "facultatif" }

QUESTION_BANKS.vraifaux = [
  { question: "Le Coran est le livre saint des musulmans.", answer: true, explain: "Il contient 114 sourates." },
  { question: "On fait 3 prières obligatoires par jour.", answer: false, explain: "On en fait 5 : Fajr, Dhohr, Asr, Maghrib et Icha." },
  { question: "Le Ramadan est le mois du jeûne.", answer: true, explain: "On jeûne de l'aube jusqu'au coucher du soleil." },
  { question: "Avant de prier, on fait les ablutions (woudou).", answer: true, explain: "On se lave notamment le visage, les bras et les pieds." },
  { question: "La Kaaba se trouve à Médine.", answer: false, explain: "La Kaaba se trouve à La Mecque." },
  { question: "Le prophète Moussa a construit une grande arche.", answer: false, explain: "C'est le prophète Nouh qui a construit l'arche." },
  { question: "Le prophète Younous a été avalé par un lion.", answer: false, explain: "C'est un grand poisson (une baleine) qui l'a avalé." },
  { question: "On dit « Bismillah » avant de manger.", answer: true, explain: "Et après avoir mangé, on dit « Alhamdoulillah »." },
  { question: "Al-Fatiha est la dernière sourate du Coran.", answer: false, explain: "Al-Fatiha est la première sourate. La dernière est An-Nas." },
  { question: "Sourire à son frère est une aumône (sadaqa).", answer: true, explain: "C'est un enseignement du Prophète ﷺ." },
  { question: "Le Prophète Mohammed ﷺ est né à La Mecque.", answer: true, explain: "Il a ensuite émigré à Médine." },
  { question: "Le Coran contient 50 sourates.", answer: false, explain: "Il en contient 114." },
  { question: "L'Aïd al-Fitr est la fête qui termine le Ramadan.", answer: true, explain: "C'est la fête de la rupture du jeûne." },
  { question: "Le prophète Moussa a reçu l'Évangile (Injil).", answer: false, explain: "Moussa a reçu la Torah. L'Injil a été donné à Issa." },
  { question: "L'islam nous demande d'être bons avec nos voisins.", answer: true, explain: "Le Prophète ﷺ a beaucoup insisté sur les droits du voisin." },
  { question: "Les musulmans prient tournés vers Médine.", answer: false, explain: "On se tourne vers la Kaaba, à La Mecque." },
  { question: "L'ange Jibril a transmis le Coran au Prophète ﷺ.", answer: true, explain: "La révélation a duré environ 23 ans." },
  { question: "Le prophète Ibrahim a construit la Kaaba avec son fils Ishaq.", answer: false, explain: "C'est avec son fils Ismaïl." },
  { question: "Le Hajj a lieu pendant le mois de Ramadan.", answer: false, explain: "Le Hajj a lieu pendant le mois de Dhoul-Hijja." },
  { question: "Adam est le premier être humain et le premier prophète.", answer: true, explain: "Le dernier prophète est Mohammed ﷺ." }
];

// ---------- Manche « Qui suis-je ? » ----------
// Les indices s'affichent un par un : moins il en faut, plus on gagne de points.
// Format : { clues: ["indice 1", "indice 2", "indice 3"], choices: [4 noms], answer: index }

QUESTION_BANKS.quisuisje = [
  { clues: ["Mes frères étaient jaloux de moi.", "Ils m'ont jeté dans un puits.", "Je savais expliquer les rêves, et le roi d'Égypte m'a confié les réserves du pays."],
    choices: ["Youssouf", "Yaqoub", "Moussa", "Haroun"], answer: 0, explain: "Une sourate du Coran porte son nom." },
  { clues: ["J'ai appelé mon peuple à adorer Allah pendant très longtemps.", "Très peu de gens m'ont écouté.", "J'ai construit une grande arche avant le déluge."],
    choices: ["Houd", "Nouh", "Salih", "Idriss"], answer: 1, explain: "Il a appelé son peuple pendant 950 ans." },
  { clues: ["J'ai grandi dans le palais de Pharaon.", "Allah m'a parlé directement.", "Avec mon bâton, la mer s'est ouverte par la permission d'Allah."],
    choices: ["Haroun", "Issa", "Moussa", "Chouaïb"], answer: 2, explain: "Son frère Haroun était prophète lui aussi." },
  { clues: ["Mon peuple adorait des statues, et je les ai brisées.", "On m'a jeté dans un grand feu, mais il est devenu frais et paisible.", "J'ai construit la Kaaba avec mon fils."],
    choices: ["Loût", "Ishaq", "Ismaïl", "Ibrahim"], answer: 3, explain: "On le surnomme « l'ami intime d'Allah »." },
  { clues: ["J'ai quitté mon peuple sans attendre l'ordre d'Allah.", "Je me suis retrouvé dans l'obscurité.", "Un grand poisson m'a avalé, puis Allah m'a sauvé."],
    choices: ["Younous", "Ayyoub", "Zakariya", "Yahya"], answer: 0, explain: "Une sourate du Coran porte son nom." },
  { clues: ["J'étais roi et prophète, et mon père aussi était prophète.", "Le vent m'obéissait par la permission d'Allah.", "J'ai entendu une fourmi parler aux autres fourmis."],
    choices: ["Dawoud", "Souleiman", "Idriss", "Haroun"], answer: 1, explain: "Son père était le prophète Dawoud." },
  { clues: ["Je suis né sans père, par un miracle d'Allah.", "J'ai parlé alors que j'étais encore un bébé.", "Ma mère s'appelle Maryam."],
    choices: ["Yahya", "Zakariya", "Issa", "Moussa"], answer: 2, explain: "Allah lui a donné l'Injil (l'Évangile)." },
  { clues: ["Je n'ai eu ni père ni mère.", "Allah m'a appris le nom de toutes les choses.", "Je suis le premier être humain."],
    choices: ["Nouh", "Idriss", "Ibrahim", "Adam"], answer: 3, explain: "Allah l'a créé à partir d'argile." },
  { clues: ["J'étais un esclave, et on me faisait souffrir pour que je quitte l'islam.", "Je répétais : « Ahad, Ahad » (Un, Un).", "Le Prophète ﷺ m'a choisi pour faire l'appel à la prière."],
    choices: ["Bilal", "Salman", "Omar", "Abou Bakr"], answer: 0, explain: "Abou Bakr l'a racheté et libéré." },
  { clues: ["J'étais le meilleur ami du Prophète ﷺ.", "Je l'ai accompagné dans la grotte de Thawr pendant l'Hégire.", "Je suis devenu le premier calife."],
    choices: ["Omar", "Abou Bakr", "Othman", "Ali"], answer: 1, explain: "On le surnomme « As-Siddiq », le véridique." },
  { clues: ["J'étais une commerçante respectée de La Mecque.", "J'ai été la première épouse du Prophète ﷺ.", "J'ai été la première personne à croire en son message."],
    choices: ["Aïcha", "Fatima", "Khadija", "Maryam"], answer: 2, explain: "Elle a soutenu le Prophète ﷺ dès la première révélation." },
  { clues: ["J'étais riche et j'avais beaucoup d'enfants.", "J'ai tout perdu et je suis tombé très malade.", "Je suis resté patient, et Allah m'a guéri."],
    choices: ["Younous", "Yaqoub", "Loût", "Ayyoub"], answer: 3, explain: "Il est un exemple de patience." }
];
