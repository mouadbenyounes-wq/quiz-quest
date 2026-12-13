// Réglages du jeu. Modifie ces valeurs pour changer le rythme ou les points.
const CONFIG = {
  QUESTION_TIME: 30,        // secondes pour répondre en mode "Calme"
  FAST_QUESTION_TIME: 15,   // secondes pour répondre en mode "Rapide"

  // Points (on ne perd jamais de points)
  TEAM_POINTS_CORRECT: 2,   // bonne réponse à sa propre question
  TEAM_POINTS_STEAL: 1,     // bonne réponse après l'erreur de l'autre équipe

  // Longueur des manches
  TEAM_QUESTIONS_OPTIONS: [3, 5, 8], // questions par équipe dans la manche principale (choix du menu)
  ROUND_VF_PER_TEAM: 3,              // manche Vrai ou Faux
  ROUND_QSJ_PER_TEAM: 2,             // manche Qui suis-je ?
  ROUND_BUZZER_QUESTIONS: 6,         // manche Buzzer (au total)

  BUZZER_KEYS: ['a', 'l'],  // touche de buzzer de l'équipe 1 et de l'équipe 2

  // Lanternes de la salle : une s'allume à chaque bonne réponse, quelle que soit l'équipe.
  // Objectif = ce pourcentage du nombre total de questions (entre 6 et 16 lanternes).
  HALL_LANTERNS_RATIO: 0.6,

  TEAM_DEFAULT_NAMES: ['Équipe Bleue', 'Équipe Orange'],
  TEAM_COLORS: ['#29b6f6', '#ffa726']
};
