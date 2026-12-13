// Réglages généraux du jeu. Modifie ces valeurs pour changer la difficulté / l'équilibrage.
const CONFIG = {
  QUESTION_TIME: 30,        // secondes par question en mode "Calme"
  FAST_QUESTION_TIME: 15,   // secondes par question en mode "Rapide"

  BASE_HERO_HP: 100,        // PV de départ du héros
  BASE_HERO_ATK: 15,        // Attaque de départ du héros

  LEVEL_UP_HP_BONUS: 15,    // PV max gagnés après chaque victoire
  LEVEL_UP_ATK_BONUS: 3,    // Attaque gagnée après chaque victoire

  STREAK_BONUS_PER_HIT: 0.15, // +15% de dégâts par bonne réponse consécutive
  STREAK_BONUS_MAX: 1.0,      // bonus de dégâts maximum (+100%)

  // ----- Mode équipe contre équipe -----
  TEAM_POINTS_CORRECT: 2,          // points pour une bonne réponse à sa propre question
  TEAM_STEAL: true,                // si l'équipe se trompe, l'autre équipe peut "voler" la question
  TEAM_POINTS_STEAL: 1,            // points pour une question volée
  TEAM_QUESTIONS_OPTIONS: [5, 10, 15], // nombre de questions par équipe proposé dans le menu
  TEAM_DEFAULT_NAMES: ['Équipe Bleue', 'Équipe Orange'],
  TEAM_COLORS: ['#29b6f6', '#ffa726']
};
