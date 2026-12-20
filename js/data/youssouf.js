// Thème « Histoire de Youssouf » : niveau moyen à difficile, pour adolescents.
//
// Règle de ce fichier : uniquement ce que dit le Coran (la sourate 12, et
// quelques versets sur Youssouf et sa famille : 6:84-89, 11:71 et 40:34). Pas de prénom ni de détail venu
// d'ailleurs. Chaque explication finit par le verset, pour pouvoir vérifier.
// L'ordre des questions dans chaque liste est celui de l'histoire : le jeu les pose
// dans cet ordre. Pour en ajouter une, la placer au bon endroit du récit.
// L'épisode de la femme d'Al-Aziz (versets 23 à 32) est volontairement réduit à :
// Youssouf est accusé à tort, reste pieux, et son innocence est reconnue.
// « intro: true » : question d'échauffement, posée seulement au début du match.
// La bonne réponse est toujours écrite en premier (answer: 0) : le jeu mélange l'ordre.

QUESTION_BANKS.youssouf = [
  // --- Échauffement (intro: true) : des questions plus simples qui ouvrent le match
  { intro: true, question: "Quel est le numéro de la sourate Youssouf dans le Coran ?", choices: ["12", "2", "19", "36"], answer: 0, explain: "Elle compte 111 versets. (Sourate 12)" },
  { intro: true, question: "Au début de la sourate, en quelle langue est-il dit que le Coran est descendu ?", choices: ["En arabe", "En hébreu", "En persan", "En grec"], answer: 0, explain: "« Un Coran en arabe, afin que vous raisonniez. » (Verset 2)" },
  { intro: true, question: "Comment Allah présente-t-Il le récit fait dans cette sourate ?", choices: ["Comme le meilleur des récits", "Comme le plus long des récits", "Comme le premier de tous les récits", "Comme un récit secret"], answer: 0, explain: "En arabe : « ahsan al-qasas ». (Verset 3)" },
  { intro: true, question: "Comment s'appelle le père de Youssouf ?", choices: ["Yaqoub", "Ishaq", "Ismaïl", "Zakariya"], answer: 0, explain: "Il est prophète, lui aussi. (Versets 4 à 6 et 38)" },
  { intro: true, question: "Comment s'appelle le grand-père de Youssouf ?", choices: ["Ishaq", "Ismaïl", "Loût", "Nouh"], answer: 0, explain: "Ishaq est le père de Yaqoub. (Verset 38 et sourate 11, verset 71)" },
  { intro: true, question: "Comment s'appelle l'arrière-grand-père de Youssouf ?", choices: ["Ibrahim", "Nouh", "Idriss", "Adam"], answer: 0, explain: "Ibrahim, puis Ishaq, puis Yaqoub, puis Youssouf. (Verset 38 et sourate 11, verset 71)" },
  { intro: true, question: "Quel point commun ont Youssouf, son père, son grand-père et son arrière-grand-père ?", choices: ["Ils sont tous prophètes", "Ils ont tous gouverné l'Égypte", "Ils sont tous allés en prison", "Ils ont tous été vendus"], answer: 0, explain: "Quatre générations de prophètes à la suite. (Sourate 6, versets 84 à 89)" },
  { intro: true, question: "À qui Youssouf raconte-t-il son rêve ?", choices: ["À son père", "À sa mère", "À l'aîné de ses frères", "À un ami"], answer: 0, explain: "« Ô mon père, j'ai vu onze étoiles, le soleil et la lune… » (Verset 4)" },

  // --- Le rêve et le complot
  { question: "Dans son rêve, que voit Youssouf se prosterner devant lui ?", choices: ["Onze étoiles, le soleil et la lune", "Douze étoiles, le soleil et la lune", "Sept étoiles et le soleil", "Onze étoiles, mais ni soleil ni lune"], answer: 0, explain: "Il raconte ce rêve à son père. (Verset 4)" },
  { question: "Quel conseil Yaqoub donne-t-il à Youssouf après son rêve ?", choices: ["Ne pas le raconter à ses frères", "Le raconter d'abord à ses frères", "L'oublier", "Quitter le pays avant la nuit"], answer: 0, explain: "Il craint que ses frères préparent un complot contre lui. (Verset 5)" },
  { question: "Quand Yaqoub met Youssouf en garde, qui appelle-t-il « l'ennemi déclaré » de l'homme ?", choices: ["Le Diable", "Le loup", "La jalousie", "Le roi"], answer: 0, explain: "À la fin, Youssouf dira que le Diable avait semé la discorde entre ses frères et lui. (Versets 5 et 100)" },
  { question: "Pourquoi les frères en veulent-ils à Youssouf ?", choices: ["Ils pensent que leur père l'aime plus qu'eux", "Il a refusé de travailler", "Il a raconté à leur père un de leurs secrets", "Il leur a pris de l'argent"], answer: 0, explain: "Ils le disent de Youssouf et de son frère. (Verset 8)" },
  { question: "Certains frères parlent de tuer Youssouf. Que propose l'un d'eux à la place ?", choices: ["Le jeter au fond d'un puits", "L'enfermer dans une grotte", "Le perdre dans le désert", "Le vendre au marché"], answer: 0, explain: "Il pense qu'une caravane pourra le recueillir. (Verset 10)" },
  { question: "Avant de laisser partir Youssouf, que craint Yaqoub ?", choices: ["Qu'un loup le dévore", "Qu'il tombe dans un puits", "Qu'il se noie", "Qu'il se perde dans la nuit"], answer: 0, explain: "Les frères reprendront cette idée pour leur mensonge. (Versets 13 et 17)" },
  { question: "Dans l'épreuve du puits, qu'est-ce qu'Allah révèle à Youssouf ?", choices: ["Qu'un jour, il rappellera à ses frères ce qu'ils ont fait", "Qu'il deviendra roi d'Égypte", "Que son père viendra le chercher avant la tombée de la nuit", "Que ses frères seront punis le soir même"], answer: 0, explain: "Cela se réalise des années plus tard, en Égypte. (Versets 15 et 89)" },
  { question: "Comment les frères reviennent-ils auprès de leur père ?", choices: ["Le soir, en pleurant", "Le matin, en courant", "Le soir, en silence", "Le lendemain, en colère"], answer: 0, explain: "Leurs larmes font partie du mensonge. (Verset 16)" },
  { question: "Que disent les frères avoir fait pendant que Youssouf était seul ?", choices: ["Une course", "Une sieste", "La prière", "Du commerce"], answer: 0, explain: "Ils disent l'avoir laissé auprès de leurs affaires. (Verset 17)" },
  { question: "Quelle fausse preuve les frères apportent-ils à leur père ?", choices: ["La tunique de Youssouf tachée de faux sang", "Une sandale de Youssouf trouvée près du puits", "La peau d'un loup", "Le bâton de Youssouf"], answer: 0, explain: "Yaqoub comprend que leurs âmes leur ont suggéré quelque chose. (Verset 18)" },
  { question: "Que choisit Yaqoub face à la perte de Youssouf ?", choices: ["Une « belle patience »", "La vengeance", "De chasser ses fils", "De partir seul en Égypte"], answer: 0, explain: "En arabe : « sabr jamil ». Et il demande l'aide d'Allah. (Verset 18)" },

  // --- L'arrivée en Égypte
  { question: "Qui découvre Youssouf dans le puits ?", choices: ["Le chercheur d'eau d'une caravane", "Un berger qui cherchait ses moutons", "Un soldat du roi", "L'un de ses frères"], answer: 0, explain: "Il fait descendre son seau et s'écrie : « Bonne nouvelle ! » (Verset 19)" },
  { question: "Dans quel pays vit l'homme qui achète Youssouf ?", choices: ["En Égypte", "Au Yémen", "En Perse", "En Inde"], answer: 0, explain: "C'est là que Youssouf va grandir. (Verset 21)" },
  { question: "À quel prix Youssouf est-il vendu ?", choices: ["Quelques dirhams", "Un sac d'or", "La charge d'un chameau", "Sept vaches"], answer: 0, explain: "Le Coran parle d'un prix très bas. (Verset 20)" },
  { question: "Que demande à sa femme l'homme d'Égypte qui a acheté Youssouf ?", choices: ["De bien l'accueillir", "De le faire travailler dur", "De le renvoyer chez lui", "De le surveiller jour et nuit"], answer: 0, explain: "Il espère qu'il leur sera utile, ou l'adopter comme un fils. (Verset 21)" },
  { question: "Que donne Allah à Youssouf quand il atteint sa maturité ?", choices: ["La sagesse et le savoir", "La richesse et le commandement", "Une grande maison", "La force et la célébrité"], answer: 0, explain: "« C'est ainsi que Nous récompensons les bienfaisants. » (Verset 22)" },
  { question: "Youssouf est accusé à tort. Qu'est-ce qui prouve son innocence ?", choices: ["Sa tunique déchirée par derrière", "Une lettre écrite par son père", "Le témoignage de ses frères", "Un objet retrouvé dans son sac"], answer: 0, explain: "Cela montrait qu'il s'enfuyait et qu'il disait la vérité. (Versets 25 à 28)" },
  { question: "Plutôt que de désobéir à Allah, que préfère Youssouf ?", choices: ["La prison", "L'exil", "La pauvreté", "Retourner dans le puits"], answer: 0, explain: "Il le dit dans une invocation, et Allah l'exauce. (Versets 33 et 34)" },

  // --- La prison
  { question: "En prison, un compagnon rêve qu'il presse du raisin. Que voit l'autre dans son rêve ?", choices: ["Du pain sur sa tête, mangé par des oiseaux", "Sept vaches maigres", "Un puits sans eau, au milieu du désert", "Un loup qui le poursuit"], answer: 0, explain: "Ils demandent à Youssouf d'expliquer leurs rêves. (Verset 36)" },
  { question: "Avant d'expliquer les rêves de ses compagnons, que fait Youssouf ?", choices: ["Il les appelle à n'adorer qu'Allah", "Il leur demande de l'argent", "Il leur demande de l'aider à s'évader de la prison", "Il leur raconte son propre rêve"], answer: 0, explain: "Même en prison, il transmet le message. (Versets 37 à 40)" },
  { question: "De quels ancêtres Youssouf dit-il suivre la religion ?", choices: ["Ibrahim, Ishaq et Yaqoub", "Nouh, Houd et Salih", "Ibrahim, Ismaïl et Loût", "Adam, Idriss et Nouh"], answer: 0, explain: "Il le dit à ses deux compagnons de prison. (Verset 38)" },
  { question: "Que demande Youssouf au compagnon qui va être libéré ?", choices: ["De parler de lui à son maître", "D'aller prévenir son père Yaqoub", "De lui apporter à manger", "De retrouver ses frères"], answer: 0, explain: "Mais cela est oublié, et Youssouf reste en prison. (Verset 42)" },
  { question: "Combien de temps Youssouf reste-t-il encore en prison après cette demande ?", choices: ["Quelques années", "Quelques jours", "Quarante jours", "Toute sa vie"], answer: 0, explain: "Le Coran ne donne pas le nombre exact. (Verset 42)" },

  // --- Le rêve du roi
  { question: "Dans le rêve du roi, qu'arrive-t-il aux sept vaches grasses ?", choices: ["Sept vaches maigres les mangent", "Elles se noient", "Elles s'enfuient", "Des loups les attaquent"], answer: 0, explain: "Il voit aussi sept épis verts et d'autres secs. (Verset 43)" },
  { question: "Que répondent les notables quand le roi raconte son rêve ?", choices: ["Que c'est un amas de rêves confus", "Que le roi va bientôt perdre son trône", "Qu'une guerre arrive", "Qu'il faut demander à Youssouf"], answer: 0, explain: "Ils reconnaissent ne pas savoir interpréter les rêves. (Verset 44)" },
  { question: "Quel surnom le compagnon libéré donne-t-il à Youssouf en venant l'interroger ?", choices: ["Le véridique", "Le patient", "Le généreux", "Le savant"], answer: 0, explain: "En arabe : « as-siddiq ». (Verset 46)" },
  { question: "Comment Youssouf conseille-t-il de garder la récolte ?", choices: ["En la laissant en épis", "En la réduisant en farine", "En l'enterrant sous le sable", "En la vendant aux voisins"], answer: 0, explain: "Sauf la petite quantité à manger. (Verset 47)" },
  { question: "Selon Youssouf, combien d'années difficiles suivront les bonnes récoltes ?", choices: ["Sept", "Trois", "Dix", "Quatorze"], answer: 0, explain: "Il faudra vivre sur les réserves des sept premières années. (Versets 47 et 48)" },
  { question: "Qu'annonce Youssouf après les sept années difficiles ?", choices: ["Une année où les gens seront secourus", "Sept autres années encore plus difficiles", "Une grande guerre", "Le départ du roi"], answer: 0, explain: "Cette année-là, les gens iront de nouveau au pressoir. (Verset 49)" },
  { question: "Le roi fait appeler Youssouf en prison. Que fait d'abord Youssouf ?", choices: ["Il demande que son innocence soit reconnue", "Il sort aussitôt pour remercier le roi de sa bonté", "Il refuse de parler au messager", "Il demande une récompense"], answer: 0, explain: "La vérité est établie avant sa sortie. (Versets 50 et 51)" },
  { question: "Quelle responsabilité Youssouf demande-t-il au roi ?", choices: ["S'occuper des dépôts du pays", "Commander l'armée du pays", "Diriger la prison", "Construire un nouveau palais"], answer: 0, explain: "Ce sont les réserves du pays. (Verset 55)" },
  { question: "Quelles qualités Youssouf cite-t-il pour gérer les réserves ?", choices: ["Bon gardien et savant", "Fort et courageux", "Riche et généreux", "Jeune et rapide"], answer: 0, explain: "En arabe : « hafidh » et « alim ». (Verset 55)" },

  // --- Le retour des frères
  { question: "Que se passe-t-il quand les frères arrivent devant Youssouf en Égypte ?", choices: ["Il les reconnaît, mais pas eux", "Ils le reconnaissent aussitôt", "Personne ne se reconnaît", "Il refuse de les recevoir"], answer: 0, explain: "Il garde le silence sur son identité. (Verset 58)" },
  { question: "Que doivent faire les frères pour recevoir encore des provisions ?", choices: ["Amener leur autre frère", "Payer le double", "Amener leur père", "Travailler un an en Égypte"], answer: 0, explain: "Sinon, il n'y aura plus rien pour eux. (Versets 59 et 60)" },
  { question: "Que fait remettre Youssouf dans les sacs de ses frères, à leur premier voyage ?", choices: ["Les marchandises qu'ils avaient apportées", "Une lettre pour son père, sans signer son nom", "Sa tunique", "Des pièces d'or"], answer: 0, explain: "Il espère ainsi qu'ils reviendront. (Verset 62)" },
  { question: "Qu'exige Yaqoub avant de confier un autre fils aux frères ?", choices: ["Un engagement au nom d'Allah", "Une somme d'argent", "Un message du roi", "Que l'aîné reste avec lui en garantie"], answer: 0, explain: "Ils doivent promettre de le ramener, sauf s'ils en sont vraiment empêchés. (Verset 66)" },
  { question: "Quel conseil Yaqoub donne-t-il à ses fils pour leur entrée en ville ?", choices: ["Entrer par des portes différentes", "Entrer de nuit, sans être vus", "Rester toujours tous ensemble", "Cacher leur nom"], answer: 0, explain: "Mais il rappelle que la décision n'appartient qu'à Allah. (Verset 67)" },
  { question: "Quelle récompense est promise à qui rapportera la coupe du roi ?", choices: ["La charge d'un chameau", "Cent dirhams", "Une maison en Égypte", "Sept vaches"], answer: 0, explain: "L'annonceur s'en porte garant. (Verset 72)" },
  { question: "Comment Youssouf peut-il garder son frère auprès de lui ?", choices: ["La coupe du roi est retrouvée dans son sac", "Il le cache dans un puits", "Il paie ses autres frères", "Il dit au roi que son frère est malade"], answer: 0, explain: "Allah lui a inspiré ce plan. (Verset 76)" },
  { question: "Que proposent les frères pour que celui qu'on retient soit libéré ?", choices: ["Que l'un d'eux soit gardé à sa place", "De payer une rançon", "De rendre toutes leurs marchandises", "De travailler sept ans"], answer: 0, explain: "Ils pensent à leur père, très âgé. Youssouf refuse. (Versets 78 et 79)" },
  { question: "Qu'arrive-t-il aux yeux de Yaqoub à cause de son chagrin ?", choices: ["Ils blanchissent", "Ils deviennent rouges", "Ils ne se ferment plus", "Il ne leur arrive rien"], answer: 0, explain: "Il retrouvera la vue plus tard. (Versets 84 et 96)" },
  { question: "À qui Yaqoub dit-il se plaindre de sa tristesse ?", choices: ["À Allah seul", "À ses voisins", "À ses fils", "Au roi"], answer: 0, explain: "« Je ne me plains qu'à Allah de mon chagrin. » (Verset 86)" },
  { question: "En envoyant ses fils chercher Youssouf, que leur interdit Yaqoub ?", choices: ["De désespérer de la miséricorde d'Allah", "De parler au roi sans être tous ensemble", "De voyager la nuit", "De revenir sans provisions"], answer: 0, explain: "Après toutes ces années, il garde espoir. (Verset 87)" },

  // --- Le pardon
  { question: "Touchés par la misère, avec quoi les frères reviennent-ils devant Youssouf ?", choices: ["Une marchandise de peu de valeur", "Un coffre rempli d'or", "Un troupeau de chameaux", "Une lettre signée du roi"], answer: 0, explain: "Ils lui demandent d'être charitable envers eux. (Verset 88)" },
  { question: "Selon Youssouf, quelles qualités Allah ne laisse-t-Il pas sans récompense ?", choices: ["La piété et la patience", "La force et la ruse", "La richesse et le pouvoir", "La beauté et la jeunesse"], answer: 0, explain: "Il le dit au moment où il révèle son identité. (Verset 90)" },
  { question: "Que dit Youssouf à ses frères quand ils reconnaissent leur faute ?", choices: ["Qu'il n'y a aucun reproche contre eux aujourd'hui", "Qu'ils iront en prison comme lui", "Qu'ils doivent d'abord rendre tout ce qu'ils ont pris", "Qu'il ne veut plus les voir"], answer: 0, explain: "Et il demande à Allah de leur pardonner. (Verset 92)" },
  { question: "Que perçoit Yaqoub dès que la caravane se met en route avec la tunique ?", choices: ["L'odeur de Youssouf", "La voix de Youssouf", "Une lumière dans le ciel", "Le bruit des chameaux"], answer: 0, explain: "Son entourage ne le croit pas. (Versets 94 et 95)" },
  { question: "Comment Yaqoub retrouve-t-il la vue ?", choices: ["On pose la tunique de Youssouf sur son visage", "Il se lave avec l'eau du puits où était Youssouf", "Youssouf pose la main sur ses yeux", "Il boit dans la coupe du roi"], answer: 0, explain: "Youssouf avait demandé de le faire. (Versets 93 et 96)" },
  { question: "Que demandent les frères à leur père à la fin de l'histoire ?", choices: ["De demander pardon à Allah pour eux", "De partager ses biens entre eux", "De ne rien raconter à leurs voisins", "De les laisser partir"], answer: 0, explain: "Yaqoub promet de le faire. (Versets 97 et 98)" },
  { question: "Quand le rêve que Youssouf avait raconté à son père se réalise-t-il ?", choices: ["Quand sa famille se prosterne devant lui en Égypte", "Quand il sort du puits", "Quand il sort de prison et devient libre", "Quand le roi lui donne une place de confiance"], answer: 0, explain: "« Ô mon père, voilà l'interprétation de mon rêve de jadis. » (Verset 100)" },
  { question: "Dans sa dernière invocation, que demande Youssouf à Allah ?", choices: ["De mourir soumis à Lui et de rejoindre les vertueux", "De garder son pouvoir pour toujours", "De devenir plus riche", "De punir un jour tous ceux qui lui ont fait du mal"], answer: 0, explain: "Il le demande alors qu'il a le pouvoir et sa famille près de lui. (Verset 101)" },

  // --- Vue d'ensemble (les plus difficiles)
  { question: "Combien de rêves différents sont racontés dans la sourate Youssouf ?", choices: ["4", "2", "3", "6"], answer: 0, explain: "Celui de Youssouf, ceux des deux prisonniers et celui du roi. (Versets 4, 36 et 43)" },
  { question: "Dans la sourate Youssouf, quel titre porte celui qui gouverne l'Égypte ?", choices: ["Le roi", "Pharaon", "Le calife", "Le sultan"], answer: 0, explain: "Le mot « Pharaon » n'apparaît pas dans cette sourate. (Versets 43, 50 et 54)" },
  { question: "Quelle autre sourate rappelle que Youssouf est venu avec des preuves évidentes ?", choices: ["Ghafir", "Al-Kahf", "Yasin", "Maryam"], answer: 0, explain: "Il est aussi cité dans la sourate Al-An'am, verset 84. (Sourate 40, verset 34)" }
];

QUESTION_BANKS.youssouf_vf = [
  { question: "Youssouf reçoit une révélation d'Allah au moment de l'épreuve du puits.", answer: true, explain: "Allah lui annonce qu'il rappellera un jour cette affaire à ses frères. (Verset 15)" },
  { question: "Les frères rentrent le matin pour annoncer la disparition de Youssouf.", answer: false, explain: "Ils viennent le soir, en pleurant. (Verset 16)" },
  { question: "Yaqoub croit l'histoire du loup racontée par ses fils.", answer: false, explain: "Il leur répond que leurs âmes leur ont suggéré quelque chose. (Verset 18)" },
  { question: "L'homme qui a acheté Youssouf pense à l'adopter comme un fils.", answer: true, explain: "« Il se peut qu'il nous soit utile ou que nous l'adoptions. » (Verset 21)" },
  { question: "On emprisonne Youssouf alors qu'on avait vu des preuves de son innocence.", answer: true, explain: "La décision est prise après avoir vu les preuves. (Verset 35)" },
  { question: "Les deux compagnons de prison ont fait le même rêve.", answer: false, explain: "L'un pressait du raisin, l'autre portait du pain sur sa tête. (Verset 36)" },
  { question: "Les notables du roi ont su expliquer son rêve.", answer: false, explain: "Ils ont dit ne pas savoir interpréter les rêves. (Verset 44)" },
  { question: "Youssouf quitte la prison dès que le roi l'appelle pour la première fois.", answer: false, explain: "Il demande d'abord que son innocence soit reconnue. (Verset 50)" },
  { question: "Les frères reconnaissent Youssouf dès leur première visite en Égypte.", answer: false, explain: "Lui les reconnaît, mais eux ne le reconnaissent pas. (Verset 58)" },
  { question: "Youssouf révèle à son frère qui il est avant que la coupe soit cherchée.", answer: true, explain: "« Je suis ton frère. Ne te chagrine donc pas. » (Versets 69 et 70)" },
  { question: "Quand ses frères l'accusent d'avoir volé autrefois, Youssouf se met en colère devant eux.", answer: false, explain: "Il garde sa pensée pour lui et ne la montre pas. (Verset 77)" },
  { question: "L'aîné des frères refuse de quitter le pays sans la permission de son père.", answer: true, explain: "Ou jusqu'à ce qu'Allah juge en sa faveur. (Verset 80)" },
  { question: "Même après avoir perdu un autre fils, Yaqoub garde espoir de tous les revoir.", answer: true, explain: "« Il se peut qu'Allah me les ramène tous. » (Verset 83)" },
  { question: "Yaqoub parle de « belle patience » à deux moments de l'histoire.", answer: true, explain: "Quand il perd Youssouf, puis quand un autre fils est retenu. (Versets 18 et 83)" },
  { question: "Une fois au pouvoir, Youssouf se venge de ses frères.", answer: false, explain: "Il leur pardonne et leur demande d'amener toute la famille. (Versets 92 et 93)" },
  { question: "Youssouf fait monter ses parents sur le trône.", answer: true, explain: "C'est à ce moment que son rêve se réalise. (Verset 100)" }
];

// Volontairement, aucun prophète ne parle à la première personne ici.
QUESTION_BANKS.youssouf_qsj = [
  { clues: ["On m'accuse, mais je suis innocent.", "Yaqoub avait peur de moi pour son fils.", "Les frères ont dit que j'avais dévoré Youssouf."],
    choices: ["Le loup", "Le chercheur d'eau", "Un oiseau", "Le gardien de la prison"], answer: 0, explain: "Le sang sur la tunique était faux. (Versets 13, 17 et 18)" },
  { clues: ["Une caravane s'est arrêtée près de moi.", "Un seau est descendu en moi, et on a crié : « Bonne nouvelle ! »", "Les frères ont jeté Youssouf au fond de moi."],
    choices: ["Le puits", "La prison", "Le marché", "La grotte"], answer: 0, explain: "C'est là que la caravane trouve Youssouf. (Versets 10, 15 et 19)" },
  { clues: ["Je voyageais avec une caravane.", "J'ai fait descendre mon seau.", "J'ai crié : « Bonne nouvelle ! Voilà un garçon ! »"],
    choices: ["Le chercheur d'eau", "Un marchand d'Égypte", "L'un des frères", "Le crieur"], answer: 0, explain: "Il cherchait de l'eau et a trouvé Youssouf. (Verset 19)" },
  { clues: ["J'ai fait un rêve, et Youssouf me l'a expliqué.", "Je me suis souvenu de Youssouf bien plus tard.", "Je suis retourné le voir pour qu'il explique le rêve du roi."],
    choices: ["Le compagnon de prison libéré", "Le roi", "Le témoin", "L'un des notables"], answer: 0, explain: "Il l'appelle « Youssouf, le véridique ». (Versets 36, 45 et 46)" },
  { clues: ["J'ai posé une question à mes notables, et aucun n'a su répondre.", "J'ai mené l'enquête pour connaître la vérité sur Youssouf.", "J'ai rêvé de sept vaches grasses et de sept vaches maigres."],
    choices: ["Le roi", "Al-Aziz", "Un compagnon de prison", "L'aîné des frères"], answer: 0, explain: "Il donne ensuite à Youssouf une place de confiance. (Versets 43, 44, 51 et 54)" },
  { clues: ["Mon père a exigé une promesse avant de me laisser partir.", "Youssouf m'a dit qui il était avant de le dire aux autres.", "La coupe du roi a été retrouvée dans mon sac."],
    choices: ["Le frère gardé par Youssouf", "L'aîné des frères", "Le chercheur d'eau", "Le compagnon de prison libéré"], answer: 0, explain: "Le Coran ne donne pas son prénom. (Versets 66, 69 et 76)" },
  { clues: ["On a promis la charge d'un chameau à qui me rapporterait.", "On m'a cherchée dans les sacs des frères.", "J'appartiens au roi."],
    choices: ["La coupe", "La tunique", "La couronne", "La clé des réserves"], answer: 0, explain: "Youssouf l'avait mise dans le sac de son frère. (Versets 70, 72 et 76)" },
  { clues: ["J'ai rappelé aux autres une promesse faite au nom d'Allah.", "J'ai refusé de quitter le pays sans la permission de mon père.", "Je suis le plus âgé de ma fratrie."],
    choices: ["L'aîné des frères", "Un compagnon de prison", "Le crieur", "Le chercheur d'eau"], answer: 0, explain: "Il envoie les autres prévenir leur père. (Versets 80 et 81)" },
  { clues: ["On s'est servi de moi pour mentir, puis j'ai prouvé la vérité.", "J'ai été déchirée par derrière.", "Posée sur le visage de Yaqoub, j'ai été là quand il a retrouvé la vue."],
    choices: ["La tunique de Youssouf", "La coupe du roi", "Le seau du puits", "Le sac d'un des frères"], answer: 0, explain: "Elle revient à trois moments de l'histoire. (Versets 18, 25 et 96)" }
];
