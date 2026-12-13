// Les lanternes rencontrées dans l'ordre (mode solo). Chaque lanterne pioche
// ses questions dans QUESTION_BANKS[subject] (voir questions.js).
// Pour en ajouter une : ajoute un objet ici avec un "subject" existant (ou nouveau).
//
// - emoji : icône de la matière (menus)
// - model.color : couleur du verre de la lanterne dans la scène 3D (js/scene3d.js)
// - model.scaleMul : la lanterne flotte un peu plus haut si > 1

const ENEMIES = [
  { id: 'nombres',   name: 'Lanterne des Nombres',      emoji: '🔢', hp: 40,  atk: 6,  subject: 'maths',    difficulty: 'Facile',
    model: { color: 0x4fc3f7 } },
  { id: 'mots',      name: 'Lanterne des Mots',         emoji: '✏️', hp: 55,  atk: 9,  subject: 'francais', difficulty: 'Moyen',
    model: { color: 0x81c784 } },
  { id: 'sciences',  name: 'Lanterne des Sciences',     emoji: '🔬', hp: 70,  atk: 11, subject: 'sciences', difficulty: 'Moyen',
    model: { color: 0xba68c8 } },
  { id: 'histoire',  name: "Lanterne de l'Histoire",    emoji: '📜', hp: 85,  atk: 13, subject: 'histoire', difficulty: 'Difficile',
    model: { color: 0xff8a65 } },
  { id: 'savoir',    name: 'Grande Lanterne du Savoir', emoji: '🌟', hp: 110, atk: 16, subject: 'culture',  difficulty: 'Final', boss: true,
    model: { color: 0xffd54f, scaleMul: 1.2 } },
  { id: 'prophetes', name: 'Lanterne des Prophètes',    emoji: '📖', hp: 130, atk: 18, subject: 'prophetes', difficulty: 'Défi bonus', boss: true,
    model: { color: 0x2e9e5b, scaleMul: 1.2 } }
];
