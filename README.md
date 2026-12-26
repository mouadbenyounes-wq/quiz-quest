# Quiz Quest

Quiz équipe contre équipe sur la religion, pour les enfants de 7 à 15 ans, pensé pour être projeté (vidéoprojecteur) pendant une activité. La Lanterne du Savoir pose les questions, les équipes répondent à tour de rôle, et chaque bonne réponse allume une lanterne de la salle : si toute la salle est illuminée à la fin, tout le monde a gagné.

## Lancer le jeu

- **Mac** : double-clique `Lancer le jeu (Mac).command`.
- **Windows** : double-clique `Lancer le jeu (Windows).bat` (Python doit être installé).

Le navigateur s'ouvre sur `http://localhost:8000`. Garde la petite fenêtre noire ouverte pendant la partie ; ferme-la pour arrêter le jeu. Appuie sur **F** pour passer en plein écran.

Le jeu fonctionne sans internet (police, 3D et sons sont dans le dossier). L'accès au jeu est libre, sans mot de passe, en local comme en ligne.

Sans les scripts : `python3 -m http.server 8000` dans ce dossier, puis ouvre `http://localhost:8000`. (Ouvrir `index.html` en double-clic ne marche pas : le navigateur bloque le chargement des fichiers 3D.)

## Préparer le match (menu)

- **Équipes** : de 2 à 4 équipes (**+ Ajouter une équipe**, ✕ pour en retirer une). Chaque équipe choisit sa couleur parmi 8 : elle colore sa carte et les lanternes quand c'est son tour. Tu peux aussi donner un nom à l'équipe et, si tu veux, les prénoms des joueurs : le jeu les appelle alors à tour de rôle.
- **Niveau** : **Ramadan normal** ou **Ramadan difficile** (le jeûne, le Coran, la Nuit du Destin, l'Aïd…), d'après le Coran et des hadiths authentiques, avec des questions différentes dans chaque niveau : `js/data/ramadan.js` et `js/data/ramadan-difficile.js`.
- Thèmes cachés : **Religion (général)** (`js/data/questions.js`) et **Histoire de Youssouf** (`js/data/youssouf.js`) sont toujours dans les fichiers mais n'apparaissent plus dans le menu. Pour en remettre un, enlève `hidden: true` à son entrée dans `THEMES` (et aux banques correspondantes dans `BANK_INFO` pour l'éditeur), en haut de `js/game.js`.
- **Manches** : la manche Questions est toujours là ; Vrai ou Faux, Qui suis-je ?, Buzzer et Question finale peuvent être activées ou non.
- **Temps pour répondre** : libre, 30 s ou 15 s (modifiable aussi pendant la pause).

## Les manches

| Manche | Principe | Points |
|---|---|---|
| 🏮 Questions | À tour de rôle, 4 réponses au choix | +2, ou +1 si l'équipe suivante rattrape une erreur |
| ⚖️ Vrai ou Faux | Une phrase, vrai ou faux ? | +1 |
| ❓ Qui suis-je ? | Les indices apparaissent un par un (touche I) | +3 / +2 / +1 selon le nombre d'indices |
| 🔔 Buzzer | Un joueur de chaque équipe, le premier qui buzze répond | +2, ou +1 pour l'équipe suivante |
| ⭐ Question finale | Une question par équipe | Points doublés |

On ne perd jamais de points. Chaque équipe a un **joker 50/50** pour tout le match. Rien ne passe tout seul : après une erreur, c'est l'animateur qui donne la main à l'équipe suivante ; quand le chrono arrive à zéro, le jeu attend (**T** ou **+10 s** pour donner 10 secondes de plus, **Entrée** pour continuer) ; après la réponse, il attend **Entrée** pour passer à la question suivante.

## Clavier

`1`–`4` répondre A à D · `Entrée` suivant · `T` +10 secondes · `I` indice · `J` joker 50/50 · `A` / `L` / `Q` / `M` buzzer des équipes 1 à 4 · `S` passer la question · `Z` annuler · `R` relire la question · `V` couper/remettre la voix · `F` plein écran · `P` ou `Échap` pause

**Annuler** (`Z`) revient en arrière sur la question en cours : mauvais clic, mauvais buzz, joker… **Passer** (`S`) affiche la réponse sans donner de points, par exemple si personne ne buzze.

En plein écran, utilise plutôt `P` pour la pause : `Échap` fait d'abord quitter le plein écran.

Si la page est rechargée ou si tu quittes le match, il est gardé : **Reprendre ce match** apparaît en haut du menu.

Les petits boutons **+ / −** sur les cartes d'équipe (au survol) servent à corriger un score à la main.

## Vue animateur (2e écran)

Bouton **📺 Vue animateur** dans le menu ou la pause. Elle s'ouvre dans une nouvelle fenêtre : mets la fenêtre principale du jeu sur le vidéoprojecteur et garde la vue animateur sur l'écran du portable. Elle montre la bonne réponse, les indices à venir et l'explication avant tout le monde, et permet de piloter le jeu (réponses, indices, joker, buzzer, suivant, passer, annuler, scores, pause, revanche).

## Ajouter des questions

- **Dans le jeu** : menu → **✏️ Mes questions**. Les questions ajoutées sont gardées dans le navigateur. **Exporter** crée un fichier `.json` à **importer** sur un autre ordinateur (celui du vidéoprojecteur, par exemple).
- **Dans le code** : `js/data/questions.js` (banques `petits`, `grands`, `vraifaux`, `quisuisje`, avec le format expliqué en haut du fichier).

## Réglages

`js/config.js` : durée du chrono, points, longueur des manches, touches du buzzer, nombre maximum d'équipes et couleurs proposées, nombre de lanternes à allumer.

## Crédits

- Sol et colonnes : pack CC0 [Mini Arena de Kenney](https://kenney.nl) (`assets/kenney-mini-arena/`) ; éléments d'interface : Kenney UI RPG (`assets/kenney-ui-rpg/`).
- Les lanternes sont construites en code dans `js/scene3d.js`.
- L'animateur a été créé avec Meshy AI (licence privée du compte) puis allégé (30 000 faces, texture couleur seule). Il est debout sur une petite estrade construite en code : `assets/presentateur/presentateur-debout.glb` a un squelette et 10 animations Meshy debout (attente, quatre gestes de parole, salut, deux encouragements, haussement d'épaules, victoire). Avec `?pose=assis` dans l'adresse, il est assis : `assets/presentateur/presentateur-anime.glb` a 10 animations Meshy, toutes assises (attente calme, deux gestes de parole, salut, deux gestes « bravo » pour une bonne réponse, trois gestes « dommage » pour une mauvaise, victoire, la plupart créées par « texte vers mouvement ») ; il est alors dans un fauteuil à dossier de velours construit en code et mesuré pour que rien ne le traverse, les mains posées sur les cuisses ; pendant que la voix parle, il fait des gestes de parole; `presentateur.glb`, sans squelette et animé en code, sert de secours si le premier ne se charge pas.
- La voix du présentateur (thème Ramadan) a été générée avec ElevenLabs, voix sur mesure « Vieux sage - Quiz Quest » (modèle eleven_v4) : un MP3 par question, par indice et par petite phrase, dans `assets/voix/`. Les mots arabes y sont écrits en arabe avec le tachkil pour être bien prononcés. `js/data/voix.js` relie chaque texte à son fichier ; une question sans fichier (ajoutée dans l'éditeur) est simplement affichée, sans voix.
- Le présentateur lit aussi les propositions (« Réponse A. … », dans l'ordre affiché) et le chrono ne démarre qu'à la fin de la lecture. Une réponse, la pause ou `V` coupent la lecture ; `R` relit tout. Les Vrai/Faux ne sont pas lus. `js/data/voix-choix.js` relie chaque proposition à son fichier `choix_N.mp3` (`lettre_a` à `lettre_d` pour « Réponse A. » à « D. »). Pour une nouvelle banque : `node outils/voix-choix.cjs` affiche les textes à enregistrer (arabe avec tachkil, nombres en lettres), puis `node outils/voix-choix.cjs --index` met à jour l'index sans changer les numéros existants.
- Les deux participants (une fille en abaya et hijab, un garçon en qamis) et le buzzer ont été créés avec Meshy AI, puis allégés (`assets/participants/`, 30 000 faces, texture couleur seule). Chacun a 7 animations Meshy (attente, joie, poing levé, applaudissements, haussement d'épaules, victoire…). Ils se tiennent un peu en avant du présentateur, sur une petite estrade, derrière un pupitre construit en code (légèrement tourné vers le centre), avec le buzzer et la lanterne de l'équipe posés dessus. Le blanc de leurs habits, le dôme du buzzer et le panneau du pupitre prennent la couleur de l'équipe ; à 3 ou 4 équipes, les deux prennent celle de l'équipe qui répond. Au repos, ils gardent les deux mains posées sur le buzzer (pose fixe, sans balancement), avec une collision qui empêche les mains et les doigts d'entrer dans le dôme ; à chaque réponse, le participant appuie dessus (bras animé en code) avant le verdict ; il se réjouit ou hausse les épaules, l'autre applaudit une bonne réponse. Dans le menu, « Sur la scène » choisit fille ou garçon à gauche et à droite.
- Annonce de la réponse : quand une équipe répond, le chrono s'arrête, son participant appuie sur le buzzer et dit sa lettre (« Réponse B ! », ou « Vrai ! » / « Faux ! »), le présentateur répète la réponse choisie puis fait durer le suspense avant le verdict. La réponse choisie clignote en doré pendant l'annonce ; « Voir la réponse » (ou Entrée) passe directement au verdict. Voix des enfants générées avec ElevenLabs (voix « Philippine » pour la fille, « Piku » pour le garçon) : `assets/voix/enfant_*.mp3` ; répliques du présentateur : `choisi_*`, `dit_vrai`, `dit_faux`, `suspense_*`.
- Mode Français + Allemand (menu « Langue de l'écrit », aussi dans la pause) : la traduction allemande s'affiche en petit sous le français (questions, réponses, indices, explications, règles des manches, messages et défis de la roue). La voix reste en français. Traductions : `js/data/deutsch.js` (clé = texte français exact ; si on change un texte français, il faut changer sa clé aussi). Les questions ajoutées dans « Mes questions » restent en français seulement.
- Roue des challenges (option du menu, aussi dans la pause) : à la fin d'une question, chaque équipe qui a donné une mauvaise réponse fait tourner la roue (pas pour un temps écoulé). 8 catégories : sport, Coran, invocations, noms d'Allah, prophètes, savoir, mime et bonté — des défis amusants mais jamais humiliants. Le présentateur lit le défi (`assets/voix/roue_intro.mp3`, `defi_*.mp3`) ; l'animateur valide (« Challenge réussi », applaudissements) ou passe (S). La vue animateur affiche la réponse attendue. Liste des défis : `js/data/challenges.js` (si tu ajoutes un défi, il reste muet tant que son fichier voix n'existe pas).
- Bruitages (`assets/sons/`), générés avec ElevenLabs : le buzzer, la bonne réponse, la mauvaise réponse (son doux) et les applaudissements ; les autres sons sont synthétisés dans `js/sound.js`. Au verdict, le dôme du buzzer s'allume en vert (juste) ou en rouge (faux) pendant 2,6 secondes.
- Police : Press Start 2P, licence SIL OFL (`assets/fonts/`).
